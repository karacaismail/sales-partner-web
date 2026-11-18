import { useRouter } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { KapsamCubugu } from '@/katalog/KapsamCubugu';
import { useAsistanBaglami } from '@/uygulama/hooks/useAsistanBaglami';
import stiller from './SayfaBasligi.module.css';
import { tanim } from './tanim';

export interface SayfaBasligiOzellikleri {
  /** Ekranın adı. Ekranda tek `<h1>` olur. */
  baslik: string;
  /** Ekranın cevapladığı soru. Düz paragraf olarak yazılır. */
  aciklama?: string;
  /** Başlığın üstündeki yuva. Örneğin geri bağlantısı. */
  ust?: ReactNode;
  /**
   * Kapsam çubuğu. Varsayılan olarak açıktır ve yönlendiriciden kurulur.
   * `false` verilirse çizilmez. Yönlendirici yoksa da çizilmez.
   */
  kapsam?: boolean;
  /** Parçanın AI bağlamı: kayıt, konu, üretim ve izin verilen eylemler. */
  ai?: AiBaglami;
}

/** Kapsam çubuğunu ekranın asistan bağlamına bağlar. Asistan aynı bağlamı görür. */
function EkranKapsami() {
  const { parcalar, parcayiKaldir } = useAsistanBaglami();
  return <KapsamCubugu parcalar={parcalar} kaldir={parcayiKaldir} />;
}

export function SayfaBasligi({
  baslik,
  aciklama,
  ust,
  kapsam = true,
  ai,
}: SayfaBasligiOzellikleri) {
  // Katalog örnekleri ve testler yönlendiricisiz çizilir. O zaman kapsam çubuğu çizilmez.
  const yonlendirici = useRouter({ warn: false }) as ReturnType<typeof useRouter> | undefined;
  return (
    <header className={stiller.kok} {...aiOznitelikleri('sayfa-basligi', ai, tanim.ai.eylemler)}>
      {ust ? <div className={stiller.ust}>{ust}</div> : null}
      <h1 className={stiller.baslik}>{baslik}</h1>
      {aciklama ? <p className={stiller.aciklama}>{aciklama}</p> : null}
      {kapsam && yonlendirici ? <EkranKapsami /> : null}
    </header>
  );
}
