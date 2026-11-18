import type { ReactNode } from 'react';
import stiller from './SayfaBasligi.module.css';

export interface SayfaBasligiOzellikleri {
  /** Ekranın adı. Ekranda tek `<h1>` olur. */
  baslik: string;
  /** Ekranın cevapladığı soru. Düz paragraf olarak yazılır. */
  aciklama?: string;
  /** Başlığın üstündeki yuva. Örneğin geri bağlantısı. */
  ust?: ReactNode;
}

export function SayfaBasligi({ baslik, aciklama, ust }: SayfaBasligiOzellikleri) {
  return (
    <header className={stiller.kok}>
      {ust ? <div className={stiller.ust}>{ust}</div> : null}
      <h1 className={stiller.baslik}>{baslik}</h1>
      {aciklama ? <p className={stiller.aciklama}>{aciklama}</p> : null}
    </header>
  );
}
