import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import type { Cumle } from '../useBugun';

/** Her cümleyi ayrı paragraf yapar. Tutarı TutarCumlesi yazar. */
export function Cumleler({
  cumleler,
  className,
}: {
  cumleler: readonly Cumle[];
  className?: string;
}) {
  return cumleler.map((cumle, sira) => (
    <p key={sira} className={className}>
      {cumle.tur === 'tutar' ? (
        <TutarCumlesi deger={cumle.deger} kalip={cumle.kalip} />
      ) : (
        cumle.metin
      )}
    </p>
  ));
}
