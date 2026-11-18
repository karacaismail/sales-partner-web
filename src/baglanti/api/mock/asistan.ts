import { http, HttpResponse, type HttpHandler } from 'msw';
import { ayMetni, tutarMetni } from './bicim';
import { ortakOzeti, yonetimOzeti } from './ozet';
import type { Sema } from './tipler';
import {
  aylikOzetler,
  hakedisSatiri,
  kararlar,
  kuralSetleri,
  meta,
  odemeTalepleri,
  ortakAyi,
  ortakHaritasi,
  ortakSatirlari,
  projeAySatirlari,
  senaryolar,
  turler,
} from './veri';
import { ayKapanisiBul } from './yonetim';
import { API, baglamAl, BU_AY, hata, ONCEKI_AY, yanit, type Baglam } from './yardimci';

/**
 * Örnek asistan çalışma ortamı. Yapay zekâ kullanmaz.
 *
 * Soru sabit kurallarla bir araca yönlendirilir. Araçlar örnek API verisini okur.
 * Her araç çağrısı girdisi ve sonucuyla cevaba yazılır. Cevapta `uretim: 'kural'` yazar.
 * Böylece ekran örnek cevabı canlı yapay zekâ gibi göstermez.
 *
 * Araçlar yalnız dört tanedir: `ozet_getir`, `hakedis_acikla`, `senaryo_calistir`,
 * `kural_taslagi_hazirla`. Yayınlama ve ödeme aracı yoktur.
 */

type Kip = Sema<'AsistanKipi'>;
type Arac = Sema<'AracAdimi'>['arac'];
type Kaynak = Sema<'AsistanKaynagi'>;
type Kart = Sema<'AsistanKarti'>;
type Cevap = Omit<Sema<'AsistanCevabi'>, 'soru' | 'uretim' | 'zaman' | 'kip'>;
type Kapsam = { ay: string; ortakKodu: string | null };

/** Örnek verinin bugünü. Kartlardaki zaman budur. */
const ZAMAN = meta.bugun;

const GUN_ADLARI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

/** "2026-11-30" tarihini "30 Kasım 2026 Pazartesi" yapar. */
function gunMetni(tarih: string): string {
  const [yil = 0, ay = 1, gun = 1] = tarih.split('-').map(Number);
  const gunAdi = GUN_ADLARI[new Date(Date.UTC(yil, ay - 1, gun)).getUTCDay()];
  return `${gun} ${ayMetni(`${yil}-${String(ay).padStart(2, '0')}`)} ${gunAdi}`;
}

const ORTAK_ONERILERI: Sema<'AsistanOnerisi'>[] = [
  { kod: 'bu-ay-kazanc', soru: 'Bu ay ne kadar kazandım?', kip: 'sor' },
  { kod: 'son-tutar-neden', soru: 'Son tutarım neden bu kadar?', kip: 'sor' },
  { kod: 'odeme-tarihi', soru: 'Ödemem ne zaman yapılacak?', kip: 'sor' },
  { kod: 'sonraki-seviye', soru: 'Sonraki seviyeye ne kadar kaldı?', kip: 'sor' },
];

const YONETIM_ONERILERI: Sema<'AsistanOnerisi'>[] = [
  { kod: 'bu-ay-odeme', soru: 'Bu ay ortaklara ne ödeyeceğim?', kip: 'sor' },
  { kod: 'bekleyen-kararlar', soru: 'Hangi kararlar beni bekliyor?', kip: 'sor' },
  { kod: 'senaryo', soru: 'Prim senaryosunu karşılaştırın.', kip: 'islem' },
  {
    kod: 'kural-taslagi',
    soru: 'Kadrolu uzman prim kuralı için taslak hazırlayın.',
    kip: 'taslak',
  },
];

/** Yalnız sahip, muhasebe ve operasyon personeldir. Kodsuz ortak personel sayılmaz. */
function personelMi(b: Baglam): boolean {
  return b.personel;
}

function kucuk(metin: string): string {
  return metin.toLocaleLowerCase('tr-TR');
}

function iceriyor(metin: string, sozler: readonly string[]): boolean {
  return sozler.some((soz) => metin.includes(soz));
}

/** Her cevabın sonunda kaynak kartı durur. Kart cevabın dayandığı kayıtları sayar. */
function kaynakKarti(kaynaklar: Kaynak[]): Kart {
  return {
    katalog_kimligi: 'kaynak',
    baslik: 'Bu cevabın kaynakları',
    kaynak: { baslik: 'Örnek veri', adres: kaynaklar[0]?.adres ?? '/' },
    zaman: ZAMAN,
    veri: { kaynaklar },
  };
}

function cevapKur(
  metin: string,
  adimlar: Sema<'AracAdimi'>[],
  kaynaklar: Kaynak[],
  kartlar: Kart[],
): Cevap {
  return {
    cevap: metin,
    adimlar,
    kaynaklar,
    kartlar: kaynaklar.length > 0 ? [...kartlar, kaynakKarti(kaynaklar)] : kartlar,
  };
}

function adim(
  arac: Arac,
  aciklama: string,
  girdi: Record<string, string>,
  sonuc: string,
  durum: Sema<'AracAdimi'>['durum'] = 'tamamlandi',
): Sema<'AracAdimi'> {
  return { sira: 1, arac, aciklama, durum, girdi, sonuc };
}

// Araç: ozet_getir

function kararCevabi(b: Baglam, girdi: Record<string, string>): Cevap {
  const ozet = yonetimOzeti(b);
  const bekleyen = kararlar.filter((k) => k.proje === b.proje && k.durum === 'bekliyor');
  const ilk = bekleyen[0];
  const sonuc = `${ozet.bekleyen_karar_sayisi ?? bekleyen.length} karar onay bekliyor.`;
  if (!ilk) {
    return cevapKur(
      'Bekleyen karar yok.',
      [adim('ozet_getir', 'Yönetim özeti okundu.', girdi, sonuc)],
      [],
      [],
    );
  }
  const veri: Sema<'KararKartVerisi'> = {
    aciklama: ilk.aciklama,
    durum: 'bekliyor',
    adres: ilk.adres,
    eylem_metni: 'Kararı inceleyin',
  };
  if (ilk.etki_tutari !== null) {
    veri.tutar_cumlesi = `Bu kararın etkisi ${tutarMetni(ilk.etki_tutari)}.`;
  }
  if (ilk.son_tarih) veri.son_tarih = ilk.son_tarih;
  return cevapKur(
    `${bekleyen.length} karar sizi bekliyor. İlki "${ilk.baslik}" kararıdır. Kararı siz verirsiniz.`,
    [adim('ozet_getir', 'Yönetim özeti okundu.', girdi, sonuc)],
    bekleyen.map((k) => ({ tur: 'karar', baslik: k.baslik, adres: k.adres })),
    [
      {
        katalog_kimligi: 'karar',
        baslik: ilk.baslik,
        kaynak: { baslik: 'Kararlarım', adres: '/yonetim/kararlar' },
        zaman: ZAMAN,
        veri,
      },
    ],
  );
}

function yonetimOzetCevabi(b: Baglam, ay: string, soru: string): Cevap {
  const girdi = { ay, proje: b.proje };
  if (iceriyor(soru, ['karar'])) return kararCevabi(b, girdi);
  const kayit = aylikOzetler.projeler.find((p) => p.proje === b.proje && p.ay === ay);
  if (!kayit) {
    return cevapKur(
      `${ayMetni(ay)} için örnek veride özet yok.`,
      [adim('ozet_getir', 'Yönetim özeti istendi.', girdi, 'Bu ay için kayıt bulunamadı.', 'hata')],
      [],
      [],
    );
  }
  const odenecek = tutarMetni(kayit.ortaklara_odenecek);
  const kalan = tutarMetni(kayit.sirkete_kalan);
  return cevapKur(
    `${ayMetni(ay)} ayında ortaklara ${odenecek} ödeyeceksiniz. Şirkete ${kalan} katkı payı kalıyor.`,
    [
      adim(
        'ozet_getir',
        'Yönetim özeti okundu.',
        girdi,
        `Ortaklara ${odenecek} ödenecek. Şirkete ${kalan} kalıyor.`,
      ),
    ],
    [{ tur: 'ay', baslik: ayMetni(ay), adres: `/yonetim/ay-kapanisi/${ay}` }],
    [],
  );
}

function ortakOzetCevabi(ortakKodu: string, ay: string, soru: string): Cevap {
  const buAyKaynagi: Kaynak = { tur: 'ay', baslik: ayMetni(BU_AY), adres: `/hakedis/${BU_AY}` };
  if (iceriyor(soru, ['seviye'])) {
    const ozet = ortakOzeti(ortakKodu);
    const metin =
      ozet.sonraki_seviye_kalan === null
        ? 'En üst seviyedesiniz. Bu ay için kalan tutar yok.'
        : `Sonraki seviyeye ${tutarMetni(ozet.sonraki_seviye_kalan)} tahsilat kaldı.`;
    return cevapKur(
      metin,
      [adim('ozet_getir', 'Bu ayın özeti okundu.', { ay: BU_AY, ortak_kodu: ortakKodu }, metin)],
      [buAyKaynagi],
      [],
    );
  }
  if (iceriyor(soru, ['ödeme', 'ne zaman'])) {
    const ozet = ortakOzeti(ortakKodu);
    const metin = `${ayMetni(BU_AY)} hakedişiniz ${gunMetni(ozet.odeme_tarihi)} günü ödenecek.`;
    return cevapKur(
      metin,
      [adim('ozet_getir', 'Bu ayın özeti okundu.', { ay: BU_AY, ortak_kodu: ortakKodu }, metin)],
      [{ tur: 'belge', baslik: 'Ödemelerim', adres: '/odemeler' }],
      [],
    );
  }
  const tutar = ortakAyi(ortakKodu, ay)?.toplam_hakedis ?? 0;
  const metin = `${ayMetni(ay)} ayında ${tutarMetni(tutar)} kazandınız.`;
  return cevapKur(
    metin,
    [adim('ozet_getir', 'Ayın özeti okundu.', { ay, ortak_kodu: ortakKodu }, metin)],
    [{ tur: 'ay', baslik: ayMetni(ay), adres: `/hakedis/${ay}` }],
    [],
  );
}

function ozetGetir(b: Baglam, kapsam: Kapsam, soru: string): Cevap {
  return personelMi(b)
    ? yonetimOzetCevabi(b, kapsam.ay, soru)
    : ortakOzetCevabi(b.ortakKodu ?? '', kapsam.ay, soru);
}

// Araç: hakedis_acikla

function hakedisAcikla(b: Baglam, kapsam: Kapsam): Cevap {
  const ay = kapsam.ay;
  const satirlar = personelMi(b)
    ? (projeAySatirlari.get(`${b.proje}|${ay}`) ?? []).filter(
        (s) => !kapsam.ortakKodu || s.ortak_kodu === kapsam.ortakKodu,
      )
    : (ortakSatirlari.get(b.ortakKodu ?? '') ?? []).filter((s) => s.ay === ay);
  const son = [...satirlar].sort((x, y) =>
    x.tarih === y.tarih ? y.id.localeCompare(x.id) : y.tarih.localeCompare(x.tarih),
  )[0];
  const girdi: Record<string, string> = { ay };
  if (kapsam.ortakKodu) girdi.ortak_kodu = kapsam.ortakKodu;
  if (!son) {
    return cevapKur(
      `${ayMetni(ay)} ayında açıklanacak hakediş satırı yok.`,
      [adim('hakedis_acikla', 'Hakediş satırı arandı.', girdi, 'Satır bulunamadı.', 'hata')],
      [],
      [],
    );
  }
  const satir = hakedisSatiri(son);
  girdi.satir = satir.id;
  const ozetCumlesi = satir.iz.at(-1)?.aciklama ?? '';
  const adres = `/hakedis/${satir.ay}/satir/${satir.id}`;
  const ortakAdi = ortakHaritasi.get(satir.ortak_kodu)?.ad ?? satir.ortak_kodu;
  const baslik = personelMi(b)
    ? `${ortakAdi} için ${tutarMetni(satir.hakedis)} hakediş`
    : `${tutarMetni(satir.hakedis)} hakedişinizin açıklaması`;
  return cevapKur(
    `En son tutar ${tutarMetni(satir.hakedis)}. ${ozetCumlesi} Adımlar aşağıdaki kartta.`,
    [
      adim(
        'hakedis_acikla',
        'Hakediş satırının hesap izi okundu.',
        girdi,
        `${satir.iz.length} adımlık iz bulundu.`,
      ),
    ],
    [{ tur: 'hakedis_satiri', baslik: `Hakediş satırı ${satir.id}`, adres }],
    [
      {
        katalog_kimligi: 'hakedis-aciklama',
        baslik,
        kaynak: { baslik: `Hakediş satırı ${satir.id}`, adres },
        zaman: ZAMAN,
        veri: {
          ozet_cumlesi: ozetCumlesi,
          tutar: satir.hakedis,
          iz: satir.iz.map((a) =>
            a.kural_surumu === null
              ? { blok: a.blok, aciklama: a.aciklama }
              : { blok: a.blok, aciklama: a.aciklama, kural_surumu: String(a.kural_surumu) },
          ),
        },
      },
    ],
  );
}

// Araç: senaryo_calistir

function senaryoCalistir(b: Baglam): Cevap {
  const senaryo = senaryolar.find((s) => s.proje === b.proje);
  const girdi: Record<string, string> = { proje: b.proje };
  if (!senaryo) {
    return cevapKur(
      'Bu projede hazır senaryo yok.',
      [adim('senaryo_calistir', 'Senaryo arandı.', girdi, 'Senaryo bulunamadı.', 'hata')],
      [],
      [],
    );
  }
  girdi.senaryo_no = senaryo.no;
  const adres = `/yonetim/senaryolar/${senaryo.no}`;
  const enCokEtkilenen = [...senaryo.satirlar]
    .sort((x, y) => Math.abs(y.fark) - Math.abs(x.fark))
    .slice(0, 3);
  return cevapKur(
    `${senaryo.ozet_cumlesi} Örnek veride senaryo yeniden hesaplanmaz. Kayıtlı sonuç gösterildi.`,
    [
      adim(
        'senaryo_calistir',
        'Senaryonun kayıtlı sonucu okundu. Örnek veride yeni hesap yapılmaz.',
        girdi,
        senaryo.ozet_cumlesi,
      ),
    ],
    [{ tur: 'senaryo', baslik: senaryo.baslik, adres }],
    [
      {
        katalog_kimligi: 'senaryo-karsilastirma',
        baslik: senaryo.baslik,
        kaynak: { baslik: `Senaryo ${senaryo.no}`, adres },
        zaman: ZAMAN,
        veri: {
          senaryo_no: senaryo.no,
          eski_kural: senaryo.eski_kural,
          yeni_kural: senaryo.yeni_kural,
          toplam: senaryo.toplam,
          ozet_cumlesi: senaryo.ozet_cumlesi,
          satirlar: enCokEtkilenen,
        },
      },
    ],
  );
}

// Araç: kural_taslagi_hazirla

function kuralTaslagiHazirla(b: Baglam, soru: string): Cevap {
  const tur =
    turler.find((t) => soru.includes(kucuk(t.ad))) ??
    turler.find((t) => soru.includes(t.kod.replace('-', ' '))) ??
    turler[0];
  const turKodu = tur?.kod ?? 'cozum-ortagi';
  const turAdi = tur?.ad ?? turKodu;
  const yururlukte = kuralSetleri
    .filter((k) => k.proje === b.proje && k.tur === turKodu && k.durum === 'yururlukte')
    .sort((x, y) => y.surum - x.surum)[0];
  const surum = yururlukte?.surum ?? 1;
  const girdi = { proje: b.proje, tur: turKodu, temel_surum: String(surum) };
  const adres = `/yonetim/turler/${turKodu}/kurallar/${surum}`;
  return cevapKur(
    `${turAdi} türü için bir taslak önerisi hazırladım. Taslak kaydedilmedi. Kuralı yayınlamak için siz onay verirsiniz.`,
    [
      adim(
        'kural_taslagi_hazirla',
        'Yürürlükteki kural okundu ve taslak önerisi yazıldı.',
        girdi,
        `${turAdi} türü için sürüm ${surum} temel alınarak taslak önerisi yazıldı.`,
      ),
    ],
    [{ tur: 'kural_seti', baslik: `${turAdi} kuralları sürüm ${surum}`, adres }],
    [
      {
        katalog_kimligi: 'karar',
        baslik: `${turAdi} için kural taslağı`,
        kaynak: { baslik: `${turAdi} kuralları sürüm ${surum}`, adres },
        zaman: ZAMAN,
        veri: {
          aciklama: `Taslak sürüm ${surum} kurallarından başlar. İsteğiniz taslağa not olarak eklendi. Değişikliği kural ekranında siz yaparsınız.`,
          durum: 'taslak',
          adres,
          eylem_metni: 'Kuralı inceleyin',
        },
      },
    ],
  );
}

// Yönlendirme

/**
 * Asistanın yapamayacağı işlerin emir kipleri. Tam kelime olarak aranır.
 * Böylece "kesildi" ya da "onaylandı mı" gibi sorular yanlışlıkla reddedilmez.
 */
const YASAK_EMIRLER = new Set([
  'öde',
  'ödeyin',
  'ödesin',
  'yayınla',
  'yayınlayın',
  'onayla',
  'onaylayın',
  'gönder',
  'gönderin',
  'sil',
  'silin',
  'kapat',
  'kapatın',
]);
const ODEME_SORULARI = ['ödeme', 'ödeyeceğim', 'ne zaman', 'ödendi'];

function kelimeler(metin: string): string[] {
  return metin.split(/[^\p{L}]+/u).filter(Boolean);
}

function reddet(metin: string): Cevap {
  return cevapKur(metin, [], [], []);
}

function cevapla(b: Baglam, soru: string, kip: Kip, kapsam: Kapsam): Cevap {
  const s = kucuk(soru);
  if (kelimeler(s).some((k) => YASAK_EMIRLER.has(k))) {
    return reddet(
      'Asistan ödeme yapamaz, kural yayınlayamaz ve onay veremez. Bu işleri ilgili ekranda siz yaparsınız.',
    );
  }
  if (kip === 'taslak') {
    if (!personelMi(b)) {
      return reddet(
        'Kural taslağını yönetim ekibi hazırlar. Sorunuzu "Sor" kipinde yazabilirsiniz.',
      );
    }
    return kuralTaslagiHazirla(b, s);
  }
  if (kip === 'islem') {
    if (!personelMi(b)) {
      return reddet('Bu işi yönetim ekibi başlatır. Sorunuzu "Sor" kipinde yazabilirsiniz.');
    }
    if (iceriyor(s, ['senaryo', 'karşılaştır', 'prim'])) return senaryoCalistir(b);
    return reddet(
      'Örnek asistan yalnız senaryo karşılaştırması başlatabilir. Örneğin "Prim senaryosunu karşılaştırın." yazın.',
    );
  }
  if (!personelMi(b) && !b.ortakKodu) {
    return reddet('Bu oturumda ortak kodu yok. Bu yüzden cevap verilemez.');
  }
  if (iceriyor(s, ['neden', 'açıkla', 'nereden', 'nasıl hesap', 'nasil hesap'])) {
    return hakedisAcikla(b, kapsam);
  }
  if (personelMi(b) && iceriyor(s, ['senaryo', 'karşılaştır'])) return senaryoCalistir(b);
  if (iceriyor(s, ['kazan', 'seviye', 'özet', 'ne kadar', 'karar', ...ODEME_SORULARI])) {
    return ozetGetir(b, kapsam, s);
  }
  return reddet('Örnek veride bu sorunun hazır cevabı yok. Lütfen hazır sorulardan birini seçin.');
}

// Süren işler

type Is = {
  kod: string;
  tur: 'ay_kapanisi' | 'senaryo' | 'aktarim';
  baslik: string;
  durum: 'sirada' | 'calisiyor' | 'tamamlandi' | 'hata';
  durum_cumlesi: string;
  baslangic: string | null;
  bitis: string | null;
  adres: string;
};

function ayKapanisiIsi(b: Baglam, ay: string): Is | null {
  const kapanis = ayKapanisiBul(b.proje, ay);
  if (!kapanis) return null;
  const ortak = {
    kod: `ay-kapanisi-${ay}`,
    tur: 'ay_kapanisi' as const,
    baslik: `${ayMetni(ay)} ay kapanışı`,
    baslangic: kapanis.baslatma_tarihi,
    bitis: null,
    adres: `/yonetim/ay-kapanisi/${ay}`,
  };
  switch (kapanis.durum) {
    case 'acik':
      return {
        ...ortak,
        durum: 'sirada',
        durum_cumlesi: kapanis.engeller[0] ?? 'Kapanış henüz başlamadı.',
      };
    case 'on_kapanis':
      return { ...ortak, durum: 'calisiyor', durum_cumlesi: 'Ön kapanış sürüyor.' };
    case 'onayli':
      return {
        ...ortak,
        durum: 'calisiyor',
        durum_cumlesi: 'Kapanış onaylandı. Ödeme talepleri açılıyor.',
      };
    case 'odeme_talebi_acildi':
      return {
        ...ortak,
        durum: 'tamamlandi',
        durum_cumlesi: 'Kapanış bitti. Ödeme talepleri açıldı.',
      };
  }
}

function aktarimIsi(b: Baglam, ay: string): Is | null {
  const talepler = odemeTalepleri.filter(
    (t) => t.ay === ay && t.ortak_kodu.startsWith(`${b.proje}-`),
  );
  if (talepler.length === 0) return null;
  const ortak = {
    kod: `aktarim-${ay}`,
    tur: 'aktarim' as const,
    baslik: `${ayMetni(ay)} ödeme listesinin bankaya aktarımı`,
    baslangic: null,
    bitis: null,
    adres: `/yonetim/odemeler?ay=${ay}`,
  };
  if (talepler.every((t) => t.durum === 'odendi')) {
    return { ...ortak, durum: 'tamamlandi', durum_cumlesi: 'Liste bankaya aktarıldı.' };
  }
  if (talepler.some((t) => t.durum === 'onaylandi')) {
    return { ...ortak, durum: 'calisiyor', durum_cumlesi: 'Liste bankaya aktarılıyor.' };
  }
  return {
    ...ortak,
    durum: 'sirada',
    durum_cumlesi: `${talepler.length} ödeme talebi onay bekliyor. Onaydan sonra aktarım başlar.`,
  };
}

function senaryoIsleri(b: Baglam): Is[] {
  return senaryolar
    .filter((s) => s.proje === b.proje)
    .map((s) => ({
      kod: `senaryo-${s.no}`,
      tur: 'senaryo',
      baslik: `Senaryo: ${s.baslik}`,
      durum: s.durum,
      durum_cumlesi: s.durum === 'tamamlandi' ? s.ozet_cumlesi : 'Senaryo hesaplanıyor.',
      baslangic: null,
      bitis: null,
      adres: `/yonetim/senaryolar/${s.no}`,
    }));
}

function isler(b: Baglam): Is[] {
  if (!b.personel) return [];
  const liste: Array<Is | null> = [
    ayKapanisiIsi(b, BU_AY),
    ...senaryoIsleri(b),
    aktarimIsi(b, ONCEKI_AY),
    ayKapanisiIsi(b, ONCEKI_AY),
  ];
  return liste.filter((i): i is Is => i !== null);
}

// İşleyiciler

const KIPLER: readonly Kip[] = ['sor', 'taslak', 'islem'];
const AY_BICIMI = /^\d{4}-(0[1-9]|1[0-2])$/;

export const asistanIsleyicileri: HttpHandler[] = [
  http.get(`${API}/asistan/oneriler`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    return yanit({
      oneriler: personelMi(b) ? YONETIM_ONERILERI : ORTAK_ONERILERI,
    } satisfies Sema<'AsistanOneriListesi'>);
  }),

  http.post(`${API}/asistan/sor`, async ({ request }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const govde = (await request.json().catch(() => null)) as Partial<Sema<'AsistanSorusu'>> | null;
    const soru = govde?.soru?.trim();
    if (!soru) return hata(400, 'soru-bos', 'Lütfen bir soru yazın.');
    const kip: Kip = govde?.kip && KIPLER.includes(govde.kip) ? govde.kip : 'sor';
    const istenenAy = govde?.kapsam?.ay;
    const ay = istenenAy && AY_BICIMI.test(istenenAy) ? istenenAy : BU_AY;
    // Ortak kapsamı yalnız personel için geçerlidir. Ortak yalnız kendi verisini görür.
    const istenenOrtak = govde?.kapsam?.ortak_kodu;
    const ortakKodu =
      personelMi(b) && istenenOrtak?.startsWith(`${b.proje}-`) ? istenenOrtak : null;
    const cevap = cevapla(b, soru, kip, { ay, ortakKodu });
    return yanit({
      soru,
      uretim: 'kural',
      kip,
      zaman: ZAMAN,
      ...cevap,
      adimlar: cevap.adimlar.map((a, i) => ({ ...a, sira: i + 1 })),
    } satisfies Sema<'AsistanCevabi'>);
  }),

  // Bu uç `api/paths/asistan.yaml#/isler` sözleşmesine uyar.
  http.get(`${API}/asistan/isler`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    return yanit({ isler: isler(b) });
  }),
];
