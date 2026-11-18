import { InboxOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import stiller from './BosDurum.module.css';

export interface BosDurumOzellikleri {
  /** Ne olmadığını söyleyen tam cümle. Örneğin "Bu ay hareket yok." */
  baslik: string;
  /** Ne zaman dolacağını ya da ne yapılacağını söyler. */
  aciklama?: string;
  /** Tek eylem. Örneğin bir IkincilDugme. */
  eylem?: ReactNode;
}

export function BosDurum({ baslik, aciklama, eylem }: BosDurumOzellikleri) {
  return (
    <div className={stiller.kok} data-katalog="bos-durum">
      <InboxOutlined className={stiller.ikon} aria-hidden="true" />
      <h2 className={stiller.baslik}>{baslik}</h2>
      {aciklama ? <p className={stiller.aciklama}>{aciklama}</p> : null}
      {eylem ? <div className={stiller.eylem}>{eylem}</div> : null}
    </div>
  );
}
