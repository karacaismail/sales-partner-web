import { InboxOutlined } from '@ant-design/icons';
import { Empty } from 'antd';
import type { ReactNode } from 'react';
import stiller from './BosDurum.module.css';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { tanim } from './tanim';

export interface BosDurumOzellikleri {
  /** Ne olmadığını söyleyen tam cümle. Örneğin "Bu ay hareket yok." */
  baslik: string;
  /** Ne zaman dolacağını ya da ne yapılacağını söyler. */
  aciklama?: string;
  /** Tek eylem. Örneğin bir IkincilDugme. */
  eylem?: ReactNode;
  /** Parçanın AI bağlamı: kayıt, konu, üretim ve izin verilen eylemler. */
  ai?: AiBaglami;
}

/** antd Empty parçası. Sade ikon, başlık cümlesi ve isteğe bağlı tek eylem. */
export function BosDurum({ baslik, aciklama, eylem, ai }: BosDurumOzellikleri) {
  return (
    <Empty
      {...aiOznitelikleri('bos-durum', ai, tanim.ai.eylemler)}
      className={stiller.kok}
      image={
        <span className={stiller.ikon} aria-hidden="true">
          <InboxOutlined />
        </span>
      }
      description={
        <span className={stiller.metinler}>
          <h2 className={stiller.baslik}>{baslik}</h2>
          {aciklama ? <p className={stiller.aciklama}>{aciklama}</p> : null}
        </span>
      }
      styles={{
        root: {
          margin: 0,
          paddingBlock: 'var(--sp-bosluk-b6)',
          paddingInline: 'var(--sp-bosluk-b5)',
          background: 'var(--sp-renk-yuzey-ikincil)',
          borderRadius: 'var(--sp-yaricap-buyuk)',
        },
        image: { height: 'auto', marginBlockEnd: 'var(--sp-bosluk-b4)' },
        footer: { marginBlockStart: 'var(--sp-bosluk-b5)' },
      }}
    >
      {eylem ?? null}
    </Empty>
  );
}
