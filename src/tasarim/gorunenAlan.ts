/**
 * Görünen alan izleyicisi: ekran klavyesinin kapladığı yüksekliği CSS'e yazar.
 *
 * Telefonda klavye açılınca sayfanın yerleşim alanı küçülmez. Yalnız görünen alan küçülür
 * (`window.visualViewport`). Alta yapışık katman o zaman klavyenin altında kalır.
 * Bu izleyici aradaki farkı `--klavye-payi` değişkenine piksel olarak yazar.
 * Katman sözleşmesi (`katman.css`) alt sayfayı bu kadar yukarı taşır ve boyunu kısaltır.
 *
 * Klavye yokken değer `0px` olur. Kullanıcı sayfayı parmakla büyütürse değer yine `0px` olur:
 * büyütme klavye değildir.
 */
export const KLAVYE_PAYI_DEGISKENI = '--klavye-payi';

/** Bu değerin altındaki fark klavye sayılmaz. Örneğin adres çubuğunun küçülmesi böyledir. */
const EN_KUCUK_KLAVYE = 80;

export interface GorunenAlanOlcusu {
  /** Yerleşim alanının yüksekliği: `window.innerHeight`. */
  pencereYuksekligi: number;
  /** Görünen alanın yüksekliği. */
  yukseklik: number;
  /** Görünen alanın yerleşim alanına göre üstten kayması. */
  ustKayma: number;
  /** Parmakla büyütme oranı. Büyütme yoksa 1 olur. */
  olcek: number;
}

/** Klavyenin yerleşim alanının altından kapladığı yükseklik, CSS piksel. */
export function klavyePayi({
  pencereYuksekligi,
  yukseklik,
  ustKayma,
  olcek,
}: GorunenAlanOlcusu): number {
  if (olcek > 1.01) return 0;
  const fark = Math.round(pencereYuksekligi - yukseklik - ustKayma);
  return fark >= EN_KUCUK_KLAVYE ? fark : 0;
}

/**
 * İzlemeyi başlatır ve değeri verilen öğelere yazar. Dönen işlev izlemeyi durdurur ve değeri siler.
 * Tarayıcı görünen alanı bildirmiyorsa hiçbir şey yapmaz.
 */
export function gorunenAlaniIzle(hedefler: readonly Element[]): () => void {
  const alan = typeof window === 'undefined' ? null : window.visualViewport;
  if (!alan) return () => undefined;
  const yazilabilir = hedefler.filter(
    (hedef): hedef is HTMLElement | SVGElement => 'style' in hedef,
  );
  let sonDeger = -1;
  const yaz = () => {
    const pay = klavyePayi({
      pencereYuksekligi: window.innerHeight,
      yukseklik: alan.height,
      ustKayma: alan.offsetTop,
      olcek: alan.scale,
    });
    if (pay === sonDeger) return;
    sonDeger = pay;
    for (const hedef of yazilabilir) hedef.style.setProperty(KLAVYE_PAYI_DEGISKENI, `${pay}px`);
  };
  yaz();
  alan.addEventListener('resize', yaz);
  alan.addEventListener('scroll', yaz);
  return () => {
    alan.removeEventListener('resize', yaz);
    alan.removeEventListener('scroll', yaz);
    for (const hedef of yazilabilir) hedef.style.removeProperty(KLAVYE_PAYI_DEGISKENI);
  };
}
