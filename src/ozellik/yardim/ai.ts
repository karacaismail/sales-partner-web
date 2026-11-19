/**
 * Yardım ekranının alanlarına verilen AI bağlamı.
 * Yardım metni sabittir. Sunucuda açıklama izi yoktur. Bu yüzden eylemler soru ve rapordur.
 * Raporun olup olmadığını sunucu söyler. Konu yalnız sorunun ya da konunun kendisidir.
 */
import type { AiBaglami, AiEylemTuru } from '@/katalog/ai';
import { kayitAi } from '@/uygulama/hooks/useAsistanBaglami';

const EYLEMLER: readonly AiEylemTuru[] = ['sor', 'rapor'];

/** Yardım sayfasının özeti. Koyu cevap bölümü bunu taşır. */
export function yardimAi(konu: string): AiBaglami {
  return kayitAi('yardim', 'sayfa', konu, { eylemler: EYLEMLER });
}

/** Kime sorulacağını anlatan bir konu. Örneğin "Ödeme ve belge soruları". */
export function iletisimAi(kimlik: string, konu: string): AiBaglami {
  return kayitAi('yardim-konusu', kimlik, konu, { eylemler: EYLEMLER });
}

/** Sık sorulan bir soru. Konu sorunun kendisidir. */
export function soruAi(kimlik: string, soru: string): AiBaglami {
  return kayitAi('yardim-sorusu', kimlik, soru, { eylemler: EYLEMLER });
}
