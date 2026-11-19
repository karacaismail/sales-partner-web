import type { TFunction } from 'i18next';
import { ORNEK_VERI_ETKIN, type Sema } from '@/baglanti/api';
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

/** Ortağın ayının seviyesi. Kimlik ay kodudur. Sunucu ortağı oturumdan bulur. */
export function seviyeAi(t: TFunction, ayKodu: string): AiBaglami {
  return {
    nesne: { tur: 'seviye', kimlik: ayKodu },
    konu: t('aciklama:konu.seviye', { ay: ay(ayKodu) }),
    uretim: VERI_URETIMI,
    eylemler: ACIKLA_SOR,
  };
}

/** Sunucunun verdiği asıl kayıt: tür ve kimlik. */
export type AciklamaHedefi = Sema<'AciklamaHedefi'>;

/** Ekrandaki kaydın adını yazan bilgiler. Hepsi isteğe bağlıdır. Tutar yoktur. */
export interface HedefAdlari {
  /** Yönetim ekibinin baktığı ortağın adı. */
  ortak?: string | null;
  /** Müşterinin adı. Ad gizliyse boştur. */
  musteri?: string | null;
  /** Kaydın ay kodu. Kimlikte ay yoksa buradan okunur. */
  ay?: string | null;
}

const AY_KODU = /^[0-9]{4}-[0-9]{2}$/;

/** Kimliğin sonundaki ay kodunu bulur. Örneğin `ORTAK-2026-11` ya da `2026-11`. */
function kimliktekiAy(kimlik: string): string | null {
  const son = kimlik.slice(-7);
  return AY_KODU.test(son) ? son : null;
}

/** Asıl kaydın konusu. Konu yalnız kaydın yalın adıdır. Tutar konuya yazılmaz. */
function hedefKonusu(t: TFunction, hedef: AciklamaHedefi, adlar: HedefAdlari): string {
  const ayKodu = adlar.ay ?? kimliktekiAy(hedef.kimlik);
  const ayAdi = ayKodu ? ay(ayKodu) : '';
  const ortak = adlar.ortak ?? null;
  switch (hedef.nesne) {
    case 'musteri':
      return adlar.musteri
        ? t('aciklama:konu.musteri', { musteri: adlar.musteri })
        : t('bugun:hareketler.gizliMusteri');
    case 'seviye':
      return ortak
        ? t('aciklama:konu.ortakSeviye', { ortak, ay: ayAdi })
        : t('aciklama:konu.seviye', { ay: ayAdi });
    case 'odeme':
      if (!ayKodu) return t('aciklama:konu.odemeTalebi', { no: hedef.kimlik });
      return ortak
        ? t('aciklama:konu.ortakOdeme', { ortak, ay: ayAdi })
        : t('aciklama:konu.odeme', { ay: ayAdi });
    case 'karar':
      return t('aciklama:konu.siradakiKarar');
    case 'ay-kapanisi':
      return t('aciklama:konu.ayKapanisi', { ay: ayAdi });
    case 'hakedis-ayi':
      return ortak
        ? t('aciklama:konu.ortakHakedisAyi', { ortak, ay: ayAdi })
        : t('aciklama:konu.hakedisAyi', { ay: ayAdi });
    default:
      return hedef.kimlik;
  }
}

/**
 * Sunucunun verdiği asıl kaydın AI bağlamı.
 * Olay ve iş satırları bunu kullanır. Asıl kayıt yoksa bağlam da yoktur.
 */
export function hedefAi(
  t: TFunction,
  hedef: AciklamaHedefi | null | undefined,
  adlar: HedefAdlari = {},
): AiBaglami | undefined {
  if (!hedef) return undefined;
  return {
    nesne: { tur: hedef.nesne, kimlik: hedef.kimlik },
    konu: hedefKonusu(t, hedef, adlar),
    uretim: VERI_URETIMI,
    eylemler: ACIKLA_SOR,
  };
}
