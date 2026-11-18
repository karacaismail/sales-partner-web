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
 * Ay kapanışının AI bağlamı. Kimlik ay kodudur, örneğin `2026-11`.
 * `eylemler` boş dizi ise kayıt yalnız ekran bağlamına girer. Yanında satır içi eylemler vardır.
 * Ayı kapatmak hiçbir AI eyleminde yoktur. Bu işi normal ekranda bir insan onaylar.
 */
export function ayKapanisiAi(
  t: TFunction,
  ayKodu: string,
  eylemler?: readonly AiEylemTuru[],
): AiBaglami {
  return {
    nesne: { tur: 'ay-kapanisi', kimlik: ayKodu },
    konu: t('aciklama:konu.ayKapanisi', { ay: ay(ayKodu) }),
    uretim: VERI_URETIMI,
    eylemler,
  };
}

/**
 * Bir farkın ortağının o ayki hakedişi. Kimlik `ORTAK-AY` olur.
 * Açıklama ucu bu kimlikten ortağın ayını bulur.
 */
export function farkAi(
  t: TFunction,
  ayKodu: string,
  ortak: { kod: string; ad: string },
): AiBaglami {
  return {
    nesne: { tur: 'hakedis-ayi', kimlik: `${ortak.kod}-${ayKodu}` },
    konu: t('aciklama:konu.ortakHakedisAyi', { ortak: ortak.ad, ay: ay(ayKodu) }),
    uretim: VERI_URETIMI,
  };
}
