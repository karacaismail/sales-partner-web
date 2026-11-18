import { http, HttpResponse, type HttpHandler } from 'msw';
import { ayMetni, odemeTarihi, tutarMetni } from './bicim';
import { ayKapanisiBul } from './yonetim';
import type { Sema } from './tipler';
import {
  aylikOzetler,
  kararlar,
  musteriHaritasi,
  odemeTalepleri,
  ortakAyi,
  ortakSatirlari,
} from './veri';
import { API, baglamAl, BU_AY, ONCEKI_AY, yanit, type Baglam } from './yardimci';

function yonetimOzeti(b: Baglam): Sema<'YonetimOzeti'> {
  const ay = aylikOzetler.projeler.find((p) => p.proje === b.proje && p.ay === BU_AY);
  return {
    tur: 'yonetim',
    ay: BU_AY,
    ortaklara_odenecek: ay?.ortaklara_odenecek ?? 0,
    sirkete_kalan: ay?.sirkete_kalan ?? 0,
    tahsilat: ay?.tahsilat ?? 0,
    bekleyen_karar_sayisi: kararlar.filter((k) => k.proje === b.proje && k.durum === 'bekliyor')
      .length,
    ay_kapanisi_durumu: ayKapanisiBul(b.proje, BU_AY)?.durum ?? 'acik',
  };
}

function ortakOzeti(ortakKodu: string): Sema<'OrtakOzeti'> {
  const ay = ortakAyi(ortakKodu, BU_AY);
  const yapilacaklar: Array<Omit<Sema<'Yapilacak'>, 'no'>> = [];
  const bekleyenBelge = odemeTalepleri.find(
    (t) => t.ortak_kodu === ortakKodu && t.ay === ONCEKI_AY && t.belge_durumu === 'bekleniyor',
  );
  if (bekleyenBelge) {
    yapilacaklar.push({ metin: `${ayMetni(ONCEKI_AY)} belgenizi kesin.`, adres: '/belgeler' });
  }
  if (ay?.sonraki_seviye_kalan != null) {
    yapilacaklar.push({
      metin: `Sonraki seviyeye ${tutarMetni(ay.sonraki_seviye_kalan)} kaldı. Bağlantınızı paylaşın.`,
      adres: '/baglantilar',
    });
  }
  yapilacaklar.push({ metin: 'Profil bilgilerinizi kontrol edin.', adres: '/profil' });
  const sonHareketler = [...(ortakSatirlari.get(ortakKodu) ?? [])]
    .sort((a, b) =>
      a.tarih === b.tarih ? b.id.localeCompare(a.id) : b.tarih.localeCompare(a.tarih),
    )
    .slice(0, 3)
    .map((s) => ({
      id: s.id,
      tarih: s.tarih,
      musteri_adi: musteriHaritasi.get(s.musteri_kodu)?.ad ?? null,
      katki: s.katki,
      hakedis: s.hakedis,
    }));
  return {
    tur: 'ortak',
    ay: BU_AY,
    bu_ay_hakedis: ay?.toplam_hakedis ?? 0,
    odeme_tarihi: odemeTarihi(BU_AY),
    tahsilat: ay?.tahsilat ?? 0,
    oran: ay?.oran ?? null,
    kota_seviyesi: ay?.kota_seviyesi ?? null,
    sonraki_seviye_kalan: ay?.sonraki_seviye_kalan ?? null,
    sonraki_oran: ay?.sonraki_oran ?? null,
    yapilacaklar: yapilacaklar.map((y, i) => ({ no: i + 1, ...y })),
    son_hareketler: sonHareketler,
  };
}

export const ozetIsleyicileri: HttpHandler[] = [
  http.get(`${API}/ozet`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    if (b.personel || !b.ortakKodu) return yanit(yonetimOzeti(b));
    return yanit(ortakOzeti(b.ortakKodu));
  }),
];

/** Asistan da aynı özeti kullanır. */
export { ortakOzeti, yonetimOzeti };
