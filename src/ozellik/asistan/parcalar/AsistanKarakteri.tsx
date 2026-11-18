import { useEffect, useState } from 'react';
import stiller from './AsistanKarakteri.module.css';

/** İki dikkat hareketi arasındaki bekleme, milisaniye. Her seferinde bu aralıkta rastgele seçilir. */
const ARA = { en_az: 1000, en_cok: 4000 } as const;
/** Yakın durma süresi, milisaniye. Her seferinde bu aralıkta rastgele seçilir. */
const YAKIN = { en_az: 500, en_cok: 1000 } as const;

/**
 * Dikkat hareketleri ve süreleri (milisaniye).
 * - yakin: yüz büyür, bekler, küçülür.
 * - dalga: sarı halkalar dışa yayılıp kaybolur.
 * - kalp: daire iki kez kalp gibi atar.
 * - titre: daire kısa süre sağa sola titrer.
 * Süreler CSS'teki animasyon süreleriyle aynıdır.
 */
export type DikkatHareketi = 'yakin' | 'dalga' | 'kalp' | 'titre';
const HAREKETLER: readonly DikkatHareketi[] = ['yakin', 'dalga', 'kalp', 'titre'];
const SURE: Record<Exclude<DikkatHareketi, 'yakin'>, number> = {
  dalga: 1440,
  kalp: 1080,
  titre: 540,
};

function rastgele(aralik: { en_az: number; en_cok: number }): number {
  return aralik.en_az + Math.random() * (aralik.en_cok - aralik.en_az);
}

function azHareketMi(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Arada bir rastgele bir dikkat hareketi seçer ve oynatır.
 * Bekleme süresi her seferinde 1 ile 4 saniye arasında rastgeledir.
 * Az hareket tercihinde hiç hareket oynatılmaz.
 */
export function useDikkatHareketi(): DikkatHareketi | null {
  const [hareket, setHareket] = useState<DikkatHareketi | null>(null);
  useEffect(() => {
    if (azHareketMi()) return undefined;
    let zamanlayici: ReturnType<typeof setTimeout>;
    const oynat = () => {
      const secilen = HAREKETLER[Math.floor(Math.random() * HAREKETLER.length)] ?? 'yakin';
      setHareket(secilen);
      const sure = secilen === 'yakin' ? rastgele(YAKIN) : SURE[secilen];
      zamanlayici = setTimeout(bitir, sure);
    };
    const bitir = () => {
      setHareket(null);
      zamanlayici = setTimeout(oynat, rastgele(ARA));
    };
    zamanlayici = setTimeout(oynat, rastgele(ARA));
    return () => clearTimeout(zamanlayici);
  }, []);
  return hareket;
}

/** Karakterin "bakma" anında gözlerini çevirdiği yön. Soru kutusu bu yöndedir. */
export type AsistanBakisi = 'sag' | 'asagi';

/**
 * Asistanın küçük robot yüzü. Süs amaçlıdır, ekran okuyucu görmez.
 * Gözler ara sıra sağa sola bakar ve kırpışır. Baş hafifçe eğilir.
 * Üstteki düğmenin üzerine gelince ya da asistan düşünürken gözler soru kutusuna bakar.
 * Yüz arada bir rastgele zamanda yakınlaşır ve uzaklaşır. Bu zamanlamayı küçük bir zamanlayıcı yapar.
 * Öteki hareketler CSS ile yapılır. Az hareket tercihinde yüz durağandır.
 */
export function AsistanKarakteri({
  bakis,
  bakiyor = false,
  hareket = null,
}: {
  bakis: AsistanBakisi;
  /** Doğruysa gözler sürekli soru kutusuna bakar. Örneğin asistan düşünürken. */
  bakiyor?: boolean;
  /** Dışarıdan verilen dikkat hareketi. Daireyi taşıyan bileşen aynı hareketi kullanır. */
  hareket?: DikkatHareketi | null;
}) {
  const yakin = hareket === 'yakin';
  return (
    <svg
      className={stiller.kok}
      data-bakis={bakis}
      data-yakin={yakin ? '' : undefined}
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
