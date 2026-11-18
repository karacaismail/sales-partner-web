import { useId, type ReactNode } from 'react';
import { KoyuBolum } from '@/tasarim';
import stiller from './CevapBolumu.module.css';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { tanim } from './tanim';

export interface CevapBolumuOzellikleri {
  /** Ana cevap. İlk paragraf büyük yazıyla çizilir. */
  children: ReactNode;
  /** Bölümün başlığı. Verilirse bölüm bu başlıkla adlandırılır. */
  baslik?: string;
  /** Parçanın AI bağlamı: kayıt, konu, üretim ve izin verilen eylemler. */
  ai?: AiBaglami;
}

/**
 * Ekranın ana cevabını koyu bölümde gösterir.
 * Bir ekranda en çok bir tane kullanılır.
 */
export function CevapBolumu({ children, baslik, ai }: CevapBolumuOzellikleri) {
  const baslikKimligi = useId();
  return (
    <section
      className={stiller.kok}
      {...aiOznitelikleri('cevap-bolumu', ai, tanim.ai.eylemler)}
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
