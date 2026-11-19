import { useId } from 'react';
import type { AiBaglami } from '@/katalog/ai';
import { Cumleler } from '../parcalar/Cumleler';
import type { IkinciBolum } from '../useBugun';
import stiller from './masaustu.module.css';

/** Seviye, kota ya da tavsiye bölümü. Beyaz yüzeyde durur. */
export function SeviyeBolumu({ bolum, ai }: { bolum: IkinciBolum; ai?: AiBaglami }) {
  const baslikKimligi = useId();
  return (
    <section className={stiller.kart} data-bolum="ikinci" aria-labelledby={baslikKimligi}>
      <h2 id={baslikKimligi} className={stiller.kartBasligi}>
        {bolum.baslik}
      </h2>
      <div className={stiller.buyukCumleler}>
        <Cumleler cumleler={bolum.cumleler} className={stiller.cumle} ai={bolum.ai ?? ai} />
      </div>
      {bolum.aciklama.length > 0 ? (
        <div className={stiller.aciklama}>
          {bolum.aciklama.map((m) => (
            <p key={m} className={stiller.cumle}>
              {m}
            </p>
          ))}
        </div>
      ) : null}
    </section>
  );
}
