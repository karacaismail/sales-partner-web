import type { Page } from '@playwright/test';

/**
 * Tema testlerinin yardımcıları: yüzey renklerini örnekler ve parlaklığı hesaplar.
 * "Yüzey" geniş bir alanı boyayan öğedir. Düğme ve rozet gibi küçük dolgular yüzey değildir.
 */
export interface YuzeyOrnegi {
  /** Öğeyi tanıtan kısa ad: etiket ve sınıf. */
  oge: string;
  renk: string;
  /** WCAG göreli parlaklık. 0 siyah, 1 beyazdır. */
  parlaklik: number;
  alan: number;
}

/** Yüzey sayılan en küçük alan, CSS piksel kare. Tam genişlikte bir düğme bundan küçüktür. */
export const YUZEY_ALANI = 20_000;

/**
 * Kökün içindeki bütün yüzeyleri örnekler. `haric` seçicisinin içindekiler atlanır.
 * Belge önizlemeleri böyle atlanır. Onlar kâğıttır ve her temada beyazdır.
 */
export async function yuzeyleriOrnekle(
  page: Page,
  kok: string,
  haric: string,
  enKucukAlan: number = YUZEY_ALANI,
): Promise<YuzeyOrnegi[]> {
  return page.evaluate(
    ([kokSecici, haricSecici, esik]) => {
      const kanal = (deger: number) => {
        const oran = deger / 255;
        return oran <= 0.04045 ? oran / 12.92 : ((oran + 0.055) / 1.055) ** 2.4;
      };
      const ornekler: YuzeyOrnegi[] = [];
      for (const kokOge of document.querySelectorAll(kokSecici as string)) {
        for (const oge of [kokOge, ...kokOge.querySelectorAll('*')]) {
          if (oge.closest(haricSecici as string)) continue;
          const kutu = oge.getBoundingClientRect();
          const alan = kutu.width * kutu.height;
          if (alan < (esik as number)) continue;
          const stil = getComputedStyle(oge);
          if (stil.visibility !== 'visible' || stil.display === 'none') continue;
          const eslesme = /rgba?\(([^)]+)\)/.exec(stil.backgroundColor);
          if (!eslesme) continue;
          const [r, g, b, a = 1] = eslesme[1]
            .split(/[,\s/]+/)
            .filter(Boolean)
            .map(Number);
          // Saydam ve yarı saydam dolgu alttaki yüzeyi gösterir. Kendisi yüzey değildir.
          if (a < 0.9) continue;
          ornekler.push({
            oge: `${oge.tagName.toLowerCase()}.${String(oge.getAttribute('class') ?? '').slice(0, 60)}`,
            renk: stil.backgroundColor,
            parlaklik: 0.2126 * kanal(r) + 0.7152 * kanal(g) + 0.0722 * kanal(b),
            alan: Math.round(alan),
          });
        }
      }
      return ornekler;
    },
    [kok, haric, enKucukAlan] as const,
  );
}

/** Belge önizlemeleri. Teklif belgesi ve e-posta önizlemesi kâğıttır, her temada açık kalır. */
export const BELGE_ONIZLEMELERI = '[class*="epostaKutusu"], [class*="belgeKutusu"]';

/** Karanlık temada bir yüzeyin en büyük parlaklığı. Karanlık temanın en açık yüzeyi bunun altındadır. */
export const KARANLIK_YUZEY_SINIRI = 0.12;
