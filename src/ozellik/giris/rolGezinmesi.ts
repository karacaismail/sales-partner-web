import type { Rol } from '@/baglanti/oturum';
import { ADRESLER, type AdresTanimi } from '@/uygulama/adresler';

/**
 * Rolüne göre gezinme verisi: hangi rol hangi ekranı menüde görür?
 *
 * Bu bir kolaylıktır, güvenlik önlemi değildir. Yetkiyi sunucu denetler.
 * Adres her rolde açılır. Sunucu yetkisiz isteğe 403 döner.
 * Kabuk menüsü bu listeyi kullanarak yalnız rolün işine yarayan ekranları gösterir.
 *
 * Açık ekranlar (giriş ve hata ekranları) her rolde görünür.
 * Kimlikler `src/uygulama/adresler.ts` tablosundaki kimliklerdir.
 */

const HAKEDIS = ['hakedis-aylar', 'hakedis-ay', 'hakedis-satir'] as const;
const AG = ['ag', 'ag-ortak'] as const;
const GENEL = ['yardim', 'asistan'] as const;

/** Ortağın kendi işleri: kazancı, müşterileri, bağlantıları, ödemeleri, belgeleri ve profili. */
const ORTAK_EKRANLARI = [
  'bugun',
  ...HAKEDIS,
  'musteriler',
  'baglantilar',
  'odemeler',
  'belgeler',
  'profil',
  ...GENEL,
] as const;

/** Yönetim ekibinin ortak ekranları. Ekip bütün ortakların verisini görür. */
const PERSONEL_EKRANLARI = ['bugun', ...HAKEDIS, ...AG, 'musteriler', ...GENEL] as const;

/**
 * Eski "Özet" adresi. Özet artık "Bugün" ekranındadır.
 * Adres yalnız paylaşılmış bağlantılar için durur ve "Bugün" ekranına yönlenir. Menüde yoktur.
 */
const ESKI_OZET = 'yonetim-ozet';

const YONETIM_ORTAKLAR = ['yonetim-ortaklar', 'yonetim-ortak'] as const;

export const ROL_ADRESLERI: Readonly<Record<Rol, readonly string[]>> = {
  sahip: [
    ...PERSONEL_EKRANLARI,
    ...ADRESLER.filter((a) => a.bolum === 'yonetim' && a.kimlik !== ESKI_OZET).map((a) => a.kimlik),
  ],
  /** Muhasebe: ödeme, vergi, ay kapanışı ve karlılık. Kural tasarımı Sahip'tedir. */
  muhasebe: [
    ...PERSONEL_EKRANLARI,
    'yonetim-kararlar',
    'yonetim-ay-kapanisi',
    'yonetim-odemeler',
    'yonetim-vergi',
    ...YONETIM_ORTAKLAR,
    'yonetim-karlilik',
  ],
  /** Operasyon: ortaklar, ortak türleri ve kural denemeleri. Para işleri muhasebededir. */
  operasyon: [
    ...PERSONEL_EKRANLARI,
    'yonetim-kararlar',
    ...YONETIM_ORTAKLAR,
    'yonetim-turler',
    'yonetim-tur',
    'yonetim-kural-surumu',
    'yonetim-senaryolar',
    'yonetim-senaryo',
  ],
  /** Ağ lideri ortaktır. Ayrıca altındaki ortakları görür. */
  'ag-lideri': [...ORTAK_EKRANLARI, ...AG],
  /** Ortağın altında ortak yoktur. Bu yüzden "Ağım" ekranı görünmez. */
  ortak: ORTAK_EKRANLARI,
};

export function adresGorunurMu(rol: Rol, kimlik: string): boolean {
  const adres = ADRESLER.find((a) => a.kimlik === kimlik);
  if (adres?.acik) return true;
  return ROL_ADRESLERI[rol].includes(kimlik);
}

/** Rolün menüde gördüğü adresler. Sıra adres tablosunun sırasıdır. */
export function gorunurAdresler(rol: Rol): AdresTanimi[] {
  return ADRESLER.filter((a) => !a.acik && adresGorunurMu(rol, a.kimlik));
}
