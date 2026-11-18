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
 * Bir ödeme talebinin AI bağlamı. Kimlik talep numarasıdır. Tutar gönderilmez.
 * `eylemler` boş dizi ise kayıt yalnız ekran bağlamına girer. Yanında satır içi eylemler vardır.
 */
export function odemeAi(
  t: TFunction,
  odeme: { no: string; ay: string; ortakAdi: string },
  personel: boolean,
  eylemler?: readonly AiEylemTuru[],
): AiBaglami {
  return {
    nesne: { tur: 'odeme', kimlik: odeme.no },
    konu: personel
      ? t('aciklama:konu.ortakOdeme', { ortak: odeme.ortakAdi, ay: ay(odeme.ay) })
      : t('aciklama:konu.odeme', { ay: ay(odeme.ay) }),
    uretim: VERI_URETIMI,
    eylemler,
  };
}
