import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import type { Cumle } from '../useBugun';

/**
 * Her cümleyi ayrı bir öğe yapar. Tutarı TutarCumlesi yazar.
 * Bağlantı içinde `div` kullanılır. Böylece bağlantıda paragraf olmaz.
 */
export function Cumleler({
  cumleler,
  className,
  oge: Oge = 'p',
}: {
  cumleler: readonly Cumle[];
  className?: string;
  oge?: 'p' | 'div';
}) {
  return cumleler.map((cumle, sira) => (
    <Oge key={sira} className={className}>
      {cumle.tur === 'tutar' ? (
        <TutarCumlesi deger={cumle.deger} kalip={cumle.kalip} />
      ) : (
        cumle.metin
      )}
    </Oge>
  ));
}
