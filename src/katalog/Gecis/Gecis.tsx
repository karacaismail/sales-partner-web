import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import stiller from './Gecis.module.css';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { tanim } from './tanim';

export interface GecisOzellikleri {
  /** İçeriğin kimliği. Kimlik değişince eski içerik hemen gider ve yeni içerik girer. */
  anahtar: string;
  children: ReactNode;
  /**
   * Sabit kabın sınıfı. Yüzeyi (zemin, gölge, dolgu) bu kaba verin.
   * Böylece içerik değişirken yüzey yerinde kalır ve yalnız içerik girer.
   */
  className?: string;
  /** Parçanın AI bağlamı: kayıt, konu, üretim ve izin verilen eylemler. */
  ai?: AiBaglami;
}

/**
 * Yerinde değişim parçası. Aynı yerde duran içerik değişince hareket bu parçadan gelir.
 *
 * Kurallar (`docs/tasarim/HAREKET.md`):
 * - Ekranda aynı anda yalnız bir içerik durur. Eski içerik hemen gider, üst üste binme olmaz.
 * - Yeni içerik hemen çizilir. Anlam, odak ve adres hareketi beklemez.
 * - Hareket yalnız yeni içeriğin kısa girişidir: saydamlık 0'dan 1'e çıkar. Boyut hareket etmez.
 * - İlk çizimde hareket yoktur. Az hareket tercihinde de hareket yoktur.
 * - Parça zamanlayıcı kurmaz. Hızlı art arda değişimde son içerik hemen kazanır.
 * - Yeni içerik henüz yükleniyorsa kap eski yüksekliğini tutar. Böylece sayfa kısalıp uzamaz,
 *   kaydırma yeri ve tıklanan öğe yerinde kalır. İçerik gelince kap yeni boyunu hemen alır.
 */
export function Gecis({ anahtar, children, className, ai }: GecisOzellikleri) {
  // İlk kimlik saklanır. Kimlik bir kez değişince giriş hareketi açılır.
  const [ilkAnahtar] = useState(anahtar);
  const [degisti, degistiAyarla] = useState(false);
  if (!degisti && anahtar !== ilkAnahtar) degistiAyarla(true);

  const kap = useRef<HTMLDivElement>(null);
  /** Kabın ekranda son görülen yüksekliği. Yer tutulurken güncellenmez. */
  const sonYukseklik = useRef(0);
  const oncekiAnahtar = useRef(anahtar);

  useEffect(() => {
    const oge = kap.current;
    if (!oge || typeof ResizeObserver === 'undefined') return undefined;
    const izleyici = new ResizeObserver(() => {
      if (!oge.style.minBlockSize) sonYukseklik.current = oge.offsetHeight;
    });
    izleyici.observe(oge);
    return () => izleyici.disconnect();
  }, []);

  // Bu iş boyamadan önce yapılır. Böylece kısalmış kap hiçbir karede görünmez.
  useLayoutEffect(() => {
    const oge = kap.current;
    if (!oge || oncekiAnahtar.current === anahtar) return undefined;
    oncekiAnahtar.current = anahtar;
    // Katalogdaki yükleniyor parçası `aria-busy="true"` taşır.
    const yukleniyor = () => oge.querySelector('[aria-busy="true"]') !== null;
    if (!yukleniyor() || sonYukseklik.current <= 0) return undefined;
    oge.style.minBlockSize = `${sonYukseklik.current}px`;
    const izleyici = new MutationObserver(() => {
      if (!yukleniyor()) birak();
    });
    function birak() {
      izleyici.disconnect();
      if (oge) oge.style.minBlockSize = '';
    }
    izleyici.observe(oge, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-busy'],
    });
    return birak;
  }, [anahtar]);

  return (
    <div
      ref={kap}
      className={[stiller.kap, className].filter(Boolean).join(' ')}
      {...aiOznitelikleri('gecis', ai, tanim.ai.eylemler)}
    >
      <div key={anahtar} className={stiller.icerik} data-gecis={degisti ? 'belir' : undefined}>
        {children}
      </div>
    </div>
  );
}
