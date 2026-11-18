/**
 * Uygulamanın tek adres tablosu.
 *
 * Yeni adres yalnız bu dosyaya eklenir.
 * Bu dosya saf veridir ve başka dosya içe aktarmaz.
 * Denetim betikleri ve Playwright testleri bu dosyayı doğrudan okur.
 *
 * Başlık ve soru metni `src/ceviri/tr/<ozellik>.json` dosyasındadır:
 * `rotalar.<kimlik>.baslik` ve `rotalar.<kimlik>.soru` anahtarları.
 */

export const OZELLIKLER = [
  'bugun',
  'hakedis',
  'ag',
  'musteriler',
  'baglantilar',
  'odemeler',
  'belgeler',
  'profil',
  'yardim',
  'giris',
  'hata',
  'yonetim-ozet',
  'yonetim-kararlar',
  'yonetim-ay-kapanisi',
  'yonetim-odemeler',
  'yonetim-vergi',
  'yonetim-ortaklar',
  'yonetim-turler',
  'yonetim-senaryolar',
  'yonetim-karlilik',
  'asistan',
] as const;

export type OzellikAdi = (typeof OZELLIKLER)[number];

export type AdresBolumu = 'ortak' | 'yonetim' | 'genel';

export interface AdresTanimi {
  /** Sabit kimlik. Çeviri anahtarında ve testlerde kullanılır. */
  kimlik: string;
  /** TanStack Router yolu. Parametre `$ad` biçimindedir. */
  yol: string;
  /** Sayfayı çizen özellik klasörü: `src/ozellik/<ozellik>/index.tsx`. */
  ozellik: OzellikAdi;
  bolum: AdresBolumu;
  /** Testlerde açılan örnek adres. */
  ornekYol: string;
  /** Giriş gerektirmeyen adres mi? */
  acik?: boolean;
}

export const ADRESLER: readonly AdresTanimi[] = [
  // Ortağın adresleri
  { kimlik: 'bugun', yol: '/', ozellik: 'bugun', bolum: 'ortak', ornekYol: '/' },
  {
    kimlik: 'hakedis-aylar',
    yol: '/hakedis',
    ozellik: 'hakedis',
    bolum: 'ortak',
    ornekYol: '/hakedis',
  },
  {
    kimlik: 'hakedis-ay',
    yol: '/hakedis/$ay',
    ozellik: 'hakedis',
    bolum: 'ortak',
    ornekYol: '/hakedis/2026-11',
  },
  {
    kimlik: 'hakedis-satir',
    yol: '/hakedis/$ay/satir/$no',
    ozellik: 'hakedis',
    bolum: 'ortak',
    ornekYol: '/hakedis/2026-11/satir/1',
  },
  {
    kimlik: 'musteriler',
    yol: '/musteriler',
    ozellik: 'musteriler',
    bolum: 'ortak',
    ornekYol: '/musteriler',
  },
  {
    kimlik: 'musteri',
    yol: '/musteriler/$musteriKodu',
    ozellik: 'musteriler',
    bolum: 'ortak',
    ornekYol: '/musteriler/IST-0001',
  },
  { kimlik: 'ag', yol: '/ag', ozellik: 'ag', bolum: 'ortak', ornekYol: '/ag' },
  {
    kimlik: 'ag-ortak',
    yol: '/ag/$ortakKodu',
    ozellik: 'ag',
    bolum: 'ortak',
    ornekYol: '/ag/istoc-cozum-02',
  },
  {
    kimlik: 'baglantilar',
    yol: '/baglantilar',
    ozellik: 'baglantilar',
    bolum: 'ortak',
    ornekYol: '/baglantilar',
  },
  {
    kimlik: 'odemeler',
    yol: '/odemeler',
    ozellik: 'odemeler',
    bolum: 'ortak',
    ornekYol: '/odemeler',
  },
  {
    kimlik: 'belgeler',
    yol: '/belgeler',
    ozellik: 'belgeler',
    bolum: 'ortak',
    ornekYol: '/belgeler',
  },
  { kimlik: 'profil', yol: '/profil', ozellik: 'profil', bolum: 'ortak', ornekYol: '/profil' },
  { kimlik: 'yardim', yol: '/yardim', ozellik: 'yardim', bolum: 'genel', ornekYol: '/yardim' },
  {
    kimlik: 'asistan',
    yol: '/asistan',
    ozellik: 'asistan',
    bolum: 'genel',
    ornekYol: '/asistan',
  },

  // Murat Bey'in (Sahip) adresleri
  {
    kimlik: 'yonetim-ozet',
    yol: '/yonetim',
    ozellik: 'yonetim-ozet',
    bolum: 'yonetim',
    ornekYol: '/yonetim',
  },
  {
    kimlik: 'yonetim-kararlar',
    yol: '/yonetim/kararlar',
    ozellik: 'yonetim-kararlar',
    bolum: 'yonetim',
    ornekYol: '/yonetim/kararlar',
  },
  {
    kimlik: 'yonetim-ay-kapanisi',
    yol: '/yonetim/ay-kapanisi/$ay',
    ozellik: 'yonetim-ay-kapanisi',
    bolum: 'yonetim',
    ornekYol: '/yonetim/ay-kapanisi/2026-11',
  },
  {
    kimlik: 'yonetim-ortaklar',
    yol: '/yonetim/ortaklar',
    ozellik: 'yonetim-ortaklar',
    bolum: 'yonetim',
    ornekYol: '/yonetim/ortaklar',
  },
  {
    kimlik: 'yonetim-ortak',
    yol: '/yonetim/ortaklar/$ortakKodu',
    ozellik: 'yonetim-ortaklar',
    bolum: 'yonetim',
    ornekYol: '/yonetim/ortaklar/istoc-cozum-01',
  },
  {
    kimlik: 'yonetim-turler',
    yol: '/yonetim/turler',
    ozellik: 'yonetim-turler',
    bolum: 'yonetim',
    ornekYol: '/yonetim/turler',
  },
  {
    kimlik: 'yonetim-tur',
    yol: '/yonetim/turler/$tur',
    ozellik: 'yonetim-turler',
    bolum: 'yonetim',
    ornekYol: '/yonetim/turler/cozum-ortagi',
  },
  {
    kimlik: 'yonetim-kural-surumu',
    yol: '/yonetim/turler/$tur/kurallar/$surum',
    ozellik: 'yonetim-turler',
    bolum: 'yonetim',
    ornekYol: '/yonetim/turler/cozum-ortagi/kurallar/1',
  },
  {
    kimlik: 'yonetim-senaryolar',
    yol: '/yonetim/senaryolar',
    ozellik: 'yonetim-senaryolar',
    bolum: 'yonetim',
    ornekYol: '/yonetim/senaryolar',
  },
  {
    kimlik: 'yonetim-senaryo',
    yol: '/yonetim/senaryolar/$no',
    ozellik: 'yonetim-senaryolar',
    bolum: 'yonetim',
    ornekYol: '/yonetim/senaryolar/S-0001',
  },
  {
    kimlik: 'yonetim-odemeler',
    yol: '/yonetim/odemeler',
    ozellik: 'yonetim-odemeler',
    bolum: 'yonetim',
    ornekYol: '/yonetim/odemeler',
  },
  {
    kimlik: 'yonetim-karlilik',
    yol: '/yonetim/karlilik',
    ozellik: 'yonetim-karlilik',
    bolum: 'yonetim',
    ornekYol: '/yonetim/karlilik',
  },
  {
    kimlik: 'yonetim-vergi',
    yol: '/yonetim/vergi',
    ozellik: 'yonetim-vergi',
    bolum: 'yonetim',
    ornekYol: '/yonetim/vergi',
  },

  // Genel adresler
  {
    kimlik: 'giris',
    yol: '/giris',
    ozellik: 'giris',
    bolum: 'genel',
    ornekYol: '/giris',
    acik: true,
  },
  {
    kimlik: 'hata-403',
    yol: '/yetki-yok',
    ozellik: 'hata',
    bolum: 'genel',
    ornekYol: '/yetki-yok',
    acik: true,
  },
  {
    kimlik: 'hata-500',
    yol: '/sorun',
    ozellik: 'hata',
    bolum: 'genel',
    ornekYol: '/sorun',
    acik: true,
  },
  {
    kimlik: 'hata-cevrimdisi',
    yol: '/baglanti-yok',
    ozellik: 'hata',
    bolum: 'genel',
    ornekYol: '/baglanti-yok',
    acik: true,
  },
];

/** Bulunamayan adres (404). Router'ın bulunamadı ekranı bu kimliği kullanır. */
export const BULUNAMADI_KIMLIGI = 'hata-404';
export const BULUNAMADI_ORNEK_YOLU = '/boyle-bir-sayfa-yok';

/** Ay parametresi biçimi: `2026-11`. */
export const AY_BICIMI = /^\d{4}-(0[1-9]|1[0-2])$/;

export function adresBul(kimlik: string): AdresTanimi | undefined {
  return ADRESLER.find((adres) => adres.kimlik === kimlik);
}
