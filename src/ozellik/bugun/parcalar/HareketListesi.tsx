import { Link } from '@tanstack/react-router';
import { useId } from 'react';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { TarihMetni } from '@/katalog/TarihMetni';
import type { HareketSatiri, OrtakGorunumu } from '../useBugun';
import { Cumleler } from './Cumleler';
import stiller from './HareketListesi.module.css';

function SatirIcerigi({ satir }: { satir: HareketSatiri }) {
  return (
    <>
      <span className={stiller.ust}>
        <span className={stiller.baslik}>{satir.baslik}</span>
        {satir.etiket ? (
          <DurumEtiketi
            durum={satir.etiket.tur === 'geri_alma' ? 'uyari' : 'taslak'}
            metin={satir.etiket.metin}
          />
        ) : null}
      </span>
      {satir.tarih ? (
        <span className={stiller.ikincil}>
          <TarihMetni deger={satir.tarih} />
        </span>
      ) : null}
      {satir.katki ? <span className={stiller.ikincil}>{satir.katki}</span> : null}
      <span className={stiller.cumleler}>
        <Cumleler cumleler={satir.cumleler} className={stiller.cumle} />
      </span>
    </>
  );
}

/** Son hareketler. Telefonda ve geniş ekranda satır listesidir. En çok üç satır vardır. */
export function HareketListesi({ bolum }: { bolum: OrtakGorunumu['hareketler'] }) {
  const baslikKimligi = useId();
  return (
    <section className={stiller.kok} data-bolum="hareketler" aria-labelledby={baslikKimligi}>
      <h2 id={baslikKimligi} className={stiller.bolumBasligi}>
        {bolum.baslik}
      </h2>
      {bolum.satirlar.length === 0 ? (
        <p className={stiller.bos}>{bolum.bos}</p>
      ) : (
        <ul className={stiller.liste} aria-labelledby={baslikKimligi}>
          {bolum.satirlar.map((satir) => (
            <li key={satir.anahtar} className={stiller.satir} data-tur={satir.etiket?.tur}>
              {satir.adres ? (
                <Link to={satir.adres} className={stiller.baglanti}>
                  <SatirIcerigi satir={satir} />
                </Link>
              ) : (
                <div className={stiller.govde}>
                  <SatirIcerigi satir={satir} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className={stiller.hepsi}>
        <Link to={bolum.hepsi.adres} className={stiller.hepsiBaglantisi}>
          {bolum.hepsi.metin}
        </Link>
      </p>
    </section>
  );
}
