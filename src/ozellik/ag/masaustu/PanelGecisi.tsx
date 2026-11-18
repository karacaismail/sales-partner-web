import { useEffect, useRef, useState, type ReactNode } from 'react';
import stiller from './PanelGecisi.module.css';

/** Çıkan içeriğin ekranda kalma süresi. CSS'teki çıkış süresiyle aynıdır (uzun kapanış). */
const CIKIS_SURESI = 280;

/**
 * Sağ paneldeki içerik değişince eski içerik yumuşakça çıkar, yenisi yumuşakça girer.
 * Saydamlık kullanılmaz. Hareket kaydırma ve kırpmayla olur.
 * Eğri ve süreler hareket tokenlarından gelir. Az hareket tercihinde içerik hemen değişir.
 */
export function PanelGecisi({ anahtar, children }: { anahtar: string; children: ReactNode }) {
  const [cikan, setCikan] = useState<{ anahtar: string; icerik: ReactNode } | null>(null);
  const onceki = useRef<{ anahtar: string; icerik: ReactNode }>({ anahtar, icerik: children });

  useEffect(() => {
    if (onceki.current.anahtar !== anahtar) {
      setCikan(onceki.current);
      const zamanlayici = setTimeout(() => setCikan(null), CIKIS_SURESI);
      onceki.current = { anahtar, icerik: children };
      return () => clearTimeout(zamanlayici);
    }
    onceki.current = { anahtar, icerik: children };
    return undefined;
  }, [anahtar, children]);

  return (
    <div className={stiller.kap}>
      {cikan ? (
        <div key={`cikan-${cikan.anahtar}`} className={stiller.cikan} aria-hidden="true" inert>
          {cikan.icerik}
        </div>
      ) : null}
      <div key={anahtar} className={stiller.giren}>
        {children}
      </div>
    </div>
  );
}
