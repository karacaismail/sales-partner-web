/**
 * Ortak türleri ekranının kayıtlarına verilen AI bağlamı.
 * Konu yalnız türün adı ve sürüm numarasıdır.
 * Tür ve kural sürümü için sunucuda açıklama izi yoktur. Bu yüzden eylemler soru ve özettir.
 */
import type { TFunction } from 'i18next';
import type { AiBaglami, AiEylemTuru } from '@/katalog/ai';
import { kayitAi } from '@/uygulama/hooks/useAsistanBaglami';

const EYLEMLER: readonly AiEylemTuru[] = ['sor', 'ozetle'];

export function turAi(t: TFunction, kod: string, ad: string): AiBaglami {
  return kayitAi('ortak-turu', kod, t('yonetim-turler:ai.tur', { ad }), { eylemler: EYLEMLER });
}

export function surumAi(t: TFunction, tur: string, surum: number): AiBaglami {
  return kayitAi('kural-surumu', `${tur}-${surum}`, t('yonetim-turler:ai.surum', { tur, surum }), {
    eylemler: EYLEMLER,
  });
}
