import { http, HttpResponse, type HttpHandler } from 'msw';
import { ayinSonGunu, ayMetni, odemeTarihi, tutarMetni } from './bicim';
import { ayKapanisiBul, bekleyenKararSayisi } from './yonetim';
import { ekToplam, etkinOrtakKodu, odemeBicimi, projeEkToplami, sonHareketler } from './hakedis';
import type { Sema } from './tipler';
import {
  aylikOzetler,
  kadrolu,
  odemeTalepleri,
  oduller,
  ortakAyi,
  ortakHaritasi,
  projeOrtaklari,
} from './veri';
import { API, baglamAl, BU_AY, ONCEKI_AY, yanit, type Baglam } from './yardimci';

function yuvarla(sayi: number): number {
  return Math.round(sayi * 100) / 100;
}

/**
 * Bu ay ortaklara ödenecek tutarın türlere dağılımı.
 * Ortağın ay özeti ile örnek geri almalar türüne göre toplanır.
 * Böylece toplam, ortaklara ödenecek tutara eşit olur.
 */
function ortakOdemesiTurleri(b: Baglam): Sema<'OrtakOdemesiTuru'>[] {
  const turler = new Map<string, Sema<'OrtakOdemesiTuru'>>();
  const ekle = (ortakKodu: string, tutar: number) => {
    const ortak = ortakHaritasi.get(ortakKodu);
    if (!ortak || tutar === 0) return;
    const kayit = turler.get(ortak.tur) ?? { tur: ortak.tur, tur_adi: ortak.tur_adi, tutar: 0 };
    kayit.tutar += tutar;
    turler.set(ortak.tur, kayit);
  };
  for (const o of projeOrtaklari(b.proje)) {
    ekle(o.kod, ortakAyi(o.kod, BU_AY)?.toplam_hakedis ?? 0);
    ekle(o.kod, ekToplam(o.kod, BU_AY));
  }
  return [...turler.values()]
    .map((t) => ({ ...t, tutar: yuvarla(t.tutar) }))
    .filter((t) => t.tutar !== 0)
    .sort((x, y) => y.tutar - x.tutar);
}

function yonetimOzeti(b: Baglam): Sema<'YonetimOzeti'> {
  const ay = aylikOzetler.projeler.find((p) => p.proje === b.proje && p.ay === BU_AY);
  const ek = projeEkToplami(b.proje, BU_AY);
  return {
    tur: 'yonetim',
    ay: BU_AY,
    ortaklara_odenecek: yuvarla((ay?.ortaklara_odenecek ?? 0) + ek),
    sirkete_kalan: yuvarla((ay?.sirkete_kalan ?? 0) - ek),
    tahsilat: ay?.tahsilat ?? 0,
    // Karar sayısının tek kaynağı yönetim işleyicisidir.
    bekleyen_karar_sayisi: bekleyenKararSayisi(b.proje),
    ay_kapanisi_durumu: ayKapanisiBul(b.proje, BU_AY)?.durum ?? 'acik',
    ortak_odemesi_turleri: ortakOdemesiTurleri(b),
  };
}

type YapilacakTaslagi = Omit<Sema<'Yapilacak'>, 'no'>;

function numarala(liste: YapilacakTaslagi[]): Sema<'Yapilacak'>[] {
  return liste.map((y, i) => ({ no: i + 1, ...y }));
}

function bekleyenBelge(ortakKodu: string): YapilacakTaslagi | null {
  const talep = odemeTalepleri.find(
    (t) => t.ortak_kodu === ortakKodu && t.ay === ONCEKI_AY && t.belge_durumu === 'bekleniyor',
  );
  return talep ? { metin: `${ayMetni(ONCEKI_AY)} belgenizi kesin.`, adres: '/belgeler' } : null;
}

const PROFIL_ISI: YapilacakTaslagi = {
  metin: 'Profil bilgilerinizi kontrol edin.',
  adres: '/profil',
};

/** Kadrolu uzman: maaş, kota ve prim. Prim bordroya eklenir. */
function bordroOzeti(ortakKodu: string): Sema<'OrtakOzeti'> {
  const aylar = kadrolu
    .filter((k) => k.ortak_kodu === ortakKodu && k.ay <= BU_AY)
    .sort((a, b) => b.ay.localeCompare(a.ay));
  const buAy = aylar.find((k) => k.ay === BU_AY);
  const kotayaKalan = buAy && !buAy.kota_tamam ? yuvarla(buAy.kota - buAy.ciro) : null;
  const yapilacaklar: YapilacakTaslagi[] = [];
  if (kotayaKalan !== null) {
    yapilacaklar.push({
      metin: `Kotanın dolmasına ${tutarMetni(kotayaKalan)} satış kaldı. Müşterilerinizle görüşün.`,
      adres: '/musteriler',
    });
  }
  yapilacaklar.push(PROFIL_ISI);
  return {
    tur: 'ortak',
    ay: BU_AY,
    bu_ay_hakedis: buAy?.prim ?? 0,
    odeme_tarihi: ayinSonGunu(BU_AY),
    tahsilat: buAy?.ciro ?? 0,
    oran: null,
    kota_seviyesi: null,
    sonraki_seviye_kalan: null,
    sonraki_oran: null,
    yapilacaklar: numarala(yapilacaklar),
    son_hareketler: [],
    odeme_bicimi: 'bordro',
    bordro: buAy
      ? {
          maas: buAy.maas,
          kota: buAy.kota,
          ciro: buAy.ciro,
          kota_tamam: buAy.kota_tamam,
          prim: buAy.prim,
          kotaya_kalan: kotayaKalan,
          son_aylar: aylar.slice(0, 3),
        }
      : null,
    ucretsiz_kullanim: null,
  };
}

/** Mevcut müşteri: ödül nakit değildir, ücretsiz kullanım ayıdır. */
function ucretsizOzeti(ortakKodu: string): Sema<'OrtakOzeti'> {
  const kendi = oduller
    .filter((o) => o.ortak_kodu === ortakKodu)
    .sort((a, b) => b.tarih.localeCompare(a.tarih));
  const kazanilan = kendi.filter((o) => o.durum === 'kazandi');
  const bekleyen = kendi.filter((o) => o.durum === 'bekliyor').length;
  const yapilacaklar: YapilacakTaslagi[] = [
    { metin: 'Tanıdığınız bir firmaya bizi tavsiye edin.', adres: '/baglantilar' },
    PROFIL_ISI,
  ];
  return {
    tur: 'ortak',
    ay: BU_AY,
    bu_ay_hakedis: 0,
    odeme_tarihi: odemeTarihi(BU_AY),
    tahsilat: 0,
    oran: null,
    kota_seviyesi: null,
    sonraki_seviye_kalan: null,
    sonraki_oran: null,
    yapilacaklar: numarala(yapilacaklar),
    son_hareketler: [],
    odeme_bicimi: 'ucretsiz_kullanim',
    bordro: null,
    ucretsiz_kullanim: {
      bu_ay_ucretsiz_ay: kazanilan
        .filter((o) => o.tarih.startsWith(BU_AY))
        .reduce((t, o) => t + o.tavsiye_eden_ucretsiz_ay, 0),
      toplam_ucretsiz_ay: kazanilan.reduce((t, o) => t + o.tavsiye_eden_ucretsiz_ay, 0),
      bekleyen_tavsiye: bekleyen,
      son_oduller: kendi.slice(0, 3).map((o) => ({ ...o, deger: null })),
    },
  };
}

function ortakOzeti(ortakKodu: string): Sema<'OrtakOzeti'> {
  const bicim = odemeBicimi(ortakKodu);
  if (bicim === 'bordro') return bordroOzeti(ortakKodu);
  if (bicim === 'ucretsiz_kullanim') return ucretsizOzeti(ortakKodu);
  const ay = ortakAyi(ortakKodu, BU_AY);
  const yapilacaklar: YapilacakTaslagi[] = [];
  const belge = bekleyenBelge(ortakKodu);
  if (belge) yapilacaklar.push(belge);
  if (ay?.sonraki_seviye_kalan != null) {
    yapilacaklar.push({
      metin: `Sonraki seviyeye ${tutarMetni(ay.sonraki_seviye_kalan)} kaldı. Bağlantınızı paylaşın.`,
      adres: '/baglantilar',
    });
  }
  yapilacaklar.push(PROFIL_ISI);
  return {
    tur: 'ortak',
    ay: BU_AY,
    bu_ay_hakedis: yuvarla((ay?.toplam_hakedis ?? 0) + ekToplam(ortakKodu, BU_AY)),
    odeme_tarihi: odemeTarihi(BU_AY),
    tahsilat: ay?.tahsilat ?? 0,
    oran: ay?.oran ?? null,
    kota_seviyesi: ay?.kota_seviyesi ?? null,
    sonraki_seviye_kalan: ay?.sonraki_seviye_kalan ?? null,
    sonraki_oran: ay?.sonraki_oran ?? null,
    yapilacaklar: numarala(yapilacaklar),
    son_hareketler: sonHareketler(ortakKodu, 3),
    odeme_bicimi: bicim,
    bordro: null,
    ucretsiz_kullanim: null,
  };
}

export const ozetIsleyicileri: HttpHandler[] = [
  http.get(`${API}/ozet`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const kod = etkinOrtakKodu(b);
    if (!kod) return yanit(yonetimOzeti(b));
    return yanit(ortakOzeti(kod));
  }),
];

/** Asistan da aynı özeti kullanır. */
export { ortakOzeti, yonetimOzeti };
