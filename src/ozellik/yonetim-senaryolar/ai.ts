/**
 * Senaryolar ekranının kayıtlarına verilen AI bağlamı.
 * Konu yalnız senaryonun adıdır. Tutar konuya yazılmaz.
 * Senaryo bir benzetimdir. Açıklama bunu ayrıca söyler.
 */
import type { TFunction } from 'i18next';
import type { AiBaglami } from '@/katalog/ai';
import { kayitAi } from '@/uygulama/hooks/useAsistanBaglami';

export function senaryoAi(t: TFunction, no: string, baslik: string): AiBaglami {
  return kayitAi('senaryo', no, t('yonetim-senaryolar:ai.senaryo', { no, baslik }));
}
