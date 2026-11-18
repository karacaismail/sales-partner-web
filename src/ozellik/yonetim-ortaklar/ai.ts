/**
 * Ortaklar ekranının kayıtlarına verilen AI bağlamı.
 * Konu yalnız kaydın adıdır. Tutar ya da gizli alan konuya yazılmaz.
 * Kabuktaki AI katmanı bu bağlamla açıklama, soru ve özet eylemlerini sunar.
 */
import type { TFunction } from 'i18next';
import type { AiBaglami } from '@/katalog/ai';
import { kayitAi } from '@/uygulama/hooks/useAsistanBaglami';

export function ortakAi(t: TFunction, kod: string, ad: string, veriZamani?: string): AiBaglami {
  return kayitAi('ortak', kod, t('yonetim-ortaklar:ai.ortak', { ad }), { veriZamani });
}

export function musteriAi(t: TFunction, kod: string, ad: string, veriZamani?: string): AiBaglami {
  return kayitAi('musteri', kod, t('yonetim-ortaklar:ai.musteri', { ad }), { veriZamani });
}

export function talepAi(t: TFunction, no: string, veriZamani?: string): AiBaglami {
  return kayitAi('odeme-talebi', no, t('yonetim-ortaklar:ai.talep', { no }), { veriZamani });
}
