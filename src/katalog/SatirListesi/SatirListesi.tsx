import { birincilSutun } from '@/katalog/VeriGorunumu/model';
import type { VeriModeli } from '@/katalog/VeriGorunumu/model';
import stiller from './SatirListesi.module.css';

export interface SatirListesiOzellikleri<T> {
  model: VeriModeli<T>;
  /** Listenin erişilebilir adı. */
  baslik?: string;
}

/** Telefon görünümü. Her satır bir liste öğesidir. Tablo kullanılmaz. */
export function SatirListesi<T>({ model, baslik }: SatirListesiOzellikleri<T>) {
  const birincil = birincilSutun(model.sutunlar);
  const digerleri = model.sutunlar.filter((s) => s !== birincil);

  return (
    <ul className={stiller.liste} aria-label={baslik}>
      {model.satirlar.map((satir) => {
        const icerik = (
          <>
            {birincil ? <span className={stiller.birincil}>{birincil.deger(satir)}</span> : null}
            <dl className={stiller.ciftler}>
              {digerleri.map((sutun) => (
                <div key={sutun.anahtar} className={stiller.cift}>
                  <dt className={stiller.etiket}>{sutun.baslik}</dt>
                  <dd className={stiller.deger} data-tur={sutun.tur ?? 'metin'}>
                    {sutun.deger(satir)}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        );
        const adres = model.satirBaglantisi?.(satir);
        return (
          <li key={model.satirAnahtari(satir)} className={stiller.satir}>
            {adres ? (
              <a href={adres} className={stiller.baglanti}>
                {icerik}
              </a>
            ) : (
              <div className={stiller.govde}>{icerik}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
