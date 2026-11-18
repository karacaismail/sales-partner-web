/**
 * Müşteriler ekranının kayıtlarına verilen AI bağlamı.
 * Konu yalnız müşterinin adıdır. Tutar ya da gizli alan konuya yazılmaz.
 * Kabuktaki AI katmanı bu bağlamla açıklama, soru ve özet eylemlerini sunar.
 */
import type { TFunction } from 'i18next';
import type { AiBaglami } from '@/katalog/ai';
import { kayitAi } from '@/uygulama/hooks/useAsistanBaglami';

export function musteriAi(t: TFunction, kod: string, ad: string, veriZamani?: string): AiBaglami {
  return kayitAi('musteri', kod, t('musteriler:ai.musteri', { ad }), { veriZamani });
}
