import type { TFunction } from 'i18next';
import { ORNEK_VERI_ETKIN } from '@/baglanti/api';
import type { AiBaglami, AiEylemTuru, AiUretim } from '@/katalog/ai';
import { ay } from '@/uygulama/bicim';

/**
 * Ekrandaki tutarları sunucunun kuralları hesaplar.
 * Örnek veri açıksa tutarlar örnek sunucudan gelir. O zaman üretim "örnek" olur.
 */
export const VERI_URETIMI: AiUretim = ORNEK_VERI_ETKIN ? 'ornek' : 'kural';

/**
 * Bir ortak türünün ya da bütün türlerin kârlılığı. Kimlik tür kodudur ya da `toplam` olur.
 * `eylemler` boş dizi ise kayıt yalnız ekran bağlamına girer. Yanında satır içi eylemler vardır.
 */
export function karlilikAi(
  t: TFunction,
  tur: string,
  turAdi: string | null,
  eylemler?: readonly AiEylemTuru[],
): AiBaglami {
  return {
    nesne: { tur: 'karlilik-satiri', kimlik: tur },
    konu: turAdi
      ? t('aciklama:konu.karlilikSatiri', { tur: turAdi })
      : t('aciklama:konu.karlilikToplami'),
    uretim: VERI_URETIMI,
    eylemler,
  };
}

/** Aylık kârlılık grafiği. Açıklama dönemin toplamını anlatır. */
export function karlilikGrafigiAi(t: TFunction): AiBaglami {
  return {
    nesne: { tur: 'karlilik-satiri', kimlik: 'toplam' },
    konu: t('yonetim-karlilik:ai.grafikKonusu'),
    uretim: VERI_URETIMI,
  };
}

/** Tek ayın kârlılığı. Açıklama ucu bu türü açıklamaz. Bu yüzden yalnız soru eylemi vardır. */
export function karlilikAyiAi(t: TFunction, ayKodu: string): AiBaglami {
  return {
    nesne: { tur: 'karlilik-ayi', kimlik: ayKodu },
    konu: t('yonetim-karlilik:ai.ayKonusu', { ay: ay(ayKodu) }),
    uretim: VERI_URETIMI,
    eylemler: ['sor'],
  };
}

/** Tek ortağın kârlılığı. Açıklama ucu bu türü açıklamaz. Bu yüzden yalnız soru eylemi vardır. */
export function ortakKarlilikAi(
  t: TFunction,
  ortak: { ortak_kodu: string; ad: string },
): AiBaglami {
  return {
    nesne: { tur: 'ortak', kimlik: ortak.ortak_kodu },
    konu: t('yonetim-karlilik:ai.ortakKonusu', { ortak: ortak.ad }),
    uretim: VERI_URETIMI,
    eylemler: ['sor'],
  };
}
