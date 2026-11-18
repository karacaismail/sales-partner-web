import stiller from './AsistanKarakteri.module.css';

/** Karakterin "bakma" anında gözlerini çevirdiği yön. Soru kutusu bu yöndedir. */
export type AsistanBakisi = 'sag' | 'asagi';

/**
 * Asistanın küçük robot yüzü. Süs amaçlıdır, ekran okuyucu görmez.
 * Gözler ara sıra sağa sola bakar ve kırpışır. Baş hafifçe eğilir.
 * Üstteki düğmenin üzerine gelince ya da asistan düşünürken gözler soru kutusuna bakar.
 * Bütün hareket CSS ile yapılır. Az hareket tercihinde yüz durağandır.
 */
export function AsistanKarakteri({
  bakis,
  bakiyor = false,
}: {
  bakis: AsistanBakisi;
  /** Doğruysa gözler sürekli soru kutusuna bakar. Örneğin asistan düşünürken. */
  bakiyor?: boolean;
}) {
  return (
    <svg
      className={stiller.kok}
      data-bakis={bakis}
      data-bakiyor={bakiyor ? '' : undefined}
      viewBox="0 0 24 24"
      aria-hidden
      focusable="false"
    >
      <g className={stiller.kafa}>
        <line className={stiller.cizgi} x1="12" y1="2.6" x2="12" y2="5" />
        <circle className={stiller.dolgu} cx="12" cy="2.2" r="1.3" />
        <rect className={stiller.dolgu} x="1.4" y="10" width="2" height="4.4" rx="1" />
        <rect className={stiller.dolgu} x="20.6" y="10" width="2" height="4.4" rx="1" />
        <rect className={stiller.cizgi} x="3.6" y="5" width="16.8" height="14.4" rx="4.6" />
        <g className={stiller.bakis}>
          <g className={stiller.gozler}>
            <circle className={`${stiller.dolgu} ${stiller.goz}`} cx="9" cy="11.4" r="1.7" />
            <circle className={`${stiller.dolgu} ${stiller.goz}`} cx="15" cy="11.4" r="1.7" />
          </g>
        </g>
        <path className={stiller.cizgi} d="M9.6 15.4q2.4 1.5 4.8 0" />
      </g>
    </svg>
  );
}
