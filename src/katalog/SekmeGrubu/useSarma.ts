import { useLayoutEffect, useState } from 'react';

/**
 * Sekme ya da seçim şeridi kabına sığıyor mu?
 *
 * Şerit tek satırdır. Dar ekranda seçenekler sığmazsa son seçenek kesilir ve kullanıcı onu görmez.
 * Bu kanca seçeneklerin doğal genişliğini kabın genişliğiyle karşılaştırır.
 * Sığmıyorsa `true` döner. Şerit o zaman seçenekleri alt satıra geçirir. Yazı küçülmez.
 * Kap genişleyince şerit yeniden tek satıra döner.
 *
 * `ogeSecici` her seçeneğin içerik kutusunu seçer. Kutunun `scrollWidth` değeri sarılıyken de
 * doğal genişliği verir. `dolguSecici` verilirse o öğenin yan dolgusu da eklenir.
 */
export function useSarma(
  /** Şeridin kök öğesini verir. Çizimden sonra çağrılır. */
  kokuOku: () => HTMLElement | null,
  ogeSecici: string,
  { etkin = true, dolguSecici }: { etkin?: boolean; dolguSecici?: string } = {},
  /** Seçenekler değişince ölçüm yenilenir. */
  bagimlilik?: unknown,
): boolean {
  const [sarili, sariliAyarla] = useState(false);
  useLayoutEffect(() => {
    const oge = kokuOku();
    const kap = oge?.parentElement;
    if (!etkin || !oge || !kap || typeof ResizeObserver === 'undefined') return undefined;
    const olc = () => {
      let dogal = 0;
      for (const secenek of Array.from(oge.querySelectorAll<HTMLElement>(ogeSecici))) {
        dogal += secenek.scrollWidth;
        const dolgulu = dolguSecici ? secenek.closest<HTMLElement>(dolguSecici) : null;
        if (dolgulu) {
          const stil = getComputedStyle(dolgulu);
          dogal += parseFloat(stil.paddingLeft) + parseFloat(stil.paddingRight);
        }
      }
      const kapStili = getComputedStyle(kap);
      const yer =
        kap.clientWidth - parseFloat(kapStili.paddingLeft) - parseFloat(kapStili.paddingRight);
      sariliAyarla(dogal > yer + 0.5);
    };
    // Gözlemci ilk ölçümü kendisi yapar: izleme başlayınca boyamadan önce bir kez çağrılır.
    const gozlemci = new ResizeObserver(olc);
    gozlemci.observe(kap);
    return () => gozlemci.disconnect();
    // `kokuOku` her çizimde yeni işlevdir ama aynı öğeyi verir. Bağımlılık listesine girmez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ogeSecici, dolguSecici, etkin, bagimlilik]);
  return etkin && sarili;
}
