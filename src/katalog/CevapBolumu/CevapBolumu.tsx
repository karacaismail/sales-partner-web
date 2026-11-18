import { useId, type ReactNode } from 'react';
import { KoyuBolum } from '@/tasarim';
import stiller from './CevapBolumu.module.css';

export interface CevapBolumuOzellikleri {
  /** Ana cevap. İlk paragraf büyük yazıyla çizilir. */
  children: ReactNode;
  /** Bölümün başlığı. Verilirse bölüm bu başlıkla adlandırılır. */
  baslik?: string;
}

/**
 * Ekranın ana cevabını koyu bölümde gösterir.
 * Bir ekranda en çok bir tane kullanılır.
 */
export function CevapBolumu({ children, baslik }: CevapBolumuOzellikleri) {
  const baslikKimligi = useId();
  return (
    <section
      className={stiller.kok}
      data-katalog="cevap-bolumu"
      aria-labelledby={baslik ? baslikKimligi : undefined}
    >
      <KoyuBolum as="div">
        <div className={stiller.ic}>
          {baslik ? (
            <h2 id={baslikKimligi} className={stiller.baslik}>
              {baslik}
            </h2>
          ) : null}
          <div className={stiller.cevap}>{children}</div>
        </div>
      </KoyuBolum>
    </section>
  );
}
