import type { TFunction } from 'i18next';
import { ORNEK_VERI_ETKIN } from '@/baglanti/api';
import type { AiBaglami, AiEylemTuru, AiUretim } from '@/katalog/ai';
import { ay } from '@/uygulama/bicim';

/**
 * Bugün ekranındaki kayıtların AI bağlamı.
 *
 * Tutarları sunucunun kuralları hesaplar. Örnek veri açıksa tutarlar örnek sunucudan gelir.
 * O zaman üretim "ornek" olur. Konu yalnız kaydın yalın adıdır. Tutar konuya yazılmaz.
 */
export const VERI_URETIMI: AiUretim = ORNEK_VERI_ETKIN ? 'ornek' : 'kural';

/** Açıklama ve soru. Açıklama sunucunun hesap izini gösterir. */
export const ACIKLA_SOR: readonly AiEylemTuru[] = ['acikla', 'sor'];

/** Ortağın ayı. Kimlik ay kodudur. Sunucu ortağı oturumdan bulur. */
export function hakedisAyiAi(t: TFunction, ayKodu: string, eylemler = ACIKLA_SOR): AiBaglami {
  return {
    nesne: { tur: 'hakedis-ayi', kimlik: ayKodu },
    konu: t('aciklama:konu.hakedisAyi', { ay: ay(ayKodu) }),
    uretim: VERI_URETIMI,
    eylemler,
  };
}

/**
 * Ortağın bir hakediş satırı. Kimlik satırın kimliğidir.
 * Geri alma ve düzeltme satırlarının açıklama izi yoktur. Bu satırlarda yalnız soru sunulur.
 */
export function hakedisSatiriAi(
  t: TFunction,
  kimlik: string,
  no: number,
  eylemler = ACIKLA_SOR,
): AiBaglami {
  return {
    nesne: { tur: 'hakedis-satiri', kimlik },
    konu: t('aciklama:konu.hakedisSatiri', { no }),
    uretim: VERI_URETIMI,
    eylemler,
  };
}

/** Şirketin ayı. Yönetim ekibi ayın kapanışını ve ödeme toplamını görür. */
export function ayKapanisiAi(t: TFunction, ayKodu: string, eylemler = ACIKLA_SOR): AiBaglami {
  return {
    nesne: { tur: 'ay-kapanisi', kimlik: ayKodu },
    konu: t('aciklama:konu.ayKapanisi', { ay: ay(ayKodu) }),
    uretim: VERI_URETIMI,
    eylemler,
  };
}

/** Bekleyen bir karar. Kararı yalnız normal ekranda bir insan verir. */
export function kararAi(no: string, baslik: string): AiBaglami {
  return {
    nesne: { tur: 'karar', kimlik: no },
    konu: baslik,
    uretim: VERI_URETIMI,
    eylemler: ACIKLA_SOR,
  };
}
