import type { ReactNode } from 'react';
import stiller from './SayfaBasligi.module.css';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { tanim } from './tanim';

export interface SayfaBasligiOzellikleri {
  /** Ekranın adı. Ekranda tek `<h1>` olur. */
  baslik: string;
  /** Ekranın cevapladığı soru. Düz paragraf olarak yazılır. */
  aciklama?: string;
  /** Başlığın üstündeki yuva. Örneğin geri bağlantısı. */
  ust?: ReactNode;
  /** Parçanın AI bağlamı: kayıt, konu, üretim ve izin verilen eylemler. */
  ai?: AiBaglami;
}

export function SayfaBasligi({ baslik, aciklama, ust, ai }: SayfaBasligiOzellikleri) {
  return (
    <header className={stiller.kok} {...aiOznitelikleri('sayfa-basligi', ai, tanim.ai.eylemler)}>
      {ust ? <div className={stiller.ust}>{ust}</div> : null}
      <h1 className={stiller.baslik}>{baslik}</h1>
      {aciklama ? <p className={stiller.aciklama}>{aciklama}</p> : null}
    </header>
  );
}
