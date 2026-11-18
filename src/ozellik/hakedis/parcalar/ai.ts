import type { TFunction } from 'i18next';
import { ORNEK_VERI_ETKIN } from '@/baglanti/api';
import type { AiBaglami, AiEylemTuru, AiUretim } from '@/katalog/ai';

/**
 * Ekrandaki tutarları sunucunun kuralları hesaplar.
 * Örnek veri açıksa tutarlar örnek sunucudan gelir. O zaman üretim "örnek" olur.
 */
export const VERI_URETIMI: AiUretim = ORNEK_VERI_ETKIN ? 'ornek' : 'kural';

/** Yönetim ekibinin baktığı ortak. Süzgeç yoksa `null`. */
export interface AiOrtagi {
  kod: string;
  ad: string;
}

/**
 * Hakediş ayının AI bağlamı.
 * Yönetim ekibi bir ortağa bakıyorsa kimlik `ORTAK-AY` olur. Açıklama ucu bunu tanır.
 * `eylemler` boş dizi ise kayıt yalnız ekran bağlamına girer. Yanında satır içi eylemler vardır.
 */
export function hakedisAyiAi(
  t: TFunction,
  ay: string,
  ayAdi: string,
  ortak: AiOrtagi | null = null,
  eylemler?: readonly AiEylemTuru[],
): AiBaglami {
  return {
    nesne: { tur: 'hakedis-ayi', kimlik: ortak ? `${ortak.kod}-${ay}` : ay },
    konu: ortak
      ? t('aciklama:konu.ortakHakedisAyi', { ay: ayAdi, ortak: ortak.ad })
      : t('aciklama:konu.hakedisAyi', { ay: ayAdi }),
    uretim: VERI_URETIMI,
    eylemler,
  };
}

/** Tek hakediş satırının AI bağlamı. Kimlik satırın kimliğidir, tutar değildir. */
export function hakedisSatiriAi(
  t: TFunction,
  kimlik: string,
  no: number,
  ortakAdi: string | null,
  eylemler?: readonly AiEylemTuru[],
): AiBaglami {
  return {
    nesne: { tur: 'hakedis-satiri', kimlik },
    konu: ortakAdi
      ? t('aciklama:konu.ortakHakedisSatiri', { ortak: ortakAdi, no })
      : t('aciklama:konu.hakedisSatiri', { no }),
    uretim: VERI_URETIMI,
    eylemler,
  };
}

/**
 * Son 12 ayın grafiği. Açıklama ucu bu türü açıklamaz.
 * Bu yüzden yalnız soru ve özet eylemleri vardır.
 */
export function aylarGrafigiAi(t: TFunction): AiBaglami {
  return {
    nesne: { tur: 'hakedis-aylari', kimlik: 'son-12-ay' },
    konu: t('hakedis:ai.grafikKonusu'),
    uretim: VERI_URETIMI,
    eylemler: ['sor', 'ozetle'],
  };
}
