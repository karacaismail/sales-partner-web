import { useEffect, useRef, useState } from 'react';
import type { EChartsCoreOption } from 'echarts/core';
import stiller from './Grafik.module.css';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { tanim } from './tanim';

/** ECharts seçeneği. Grafiği kuran özellik bunu sunucu verisinden hazırlar. */
export type GrafikSecenegi = EChartsCoreOption;

export interface GrafikOzellikleri {
  /** Grafiğin söylediği şeyin düz cümlesi. Ekranda görünür ve ekran okuyucu bunu okur. */
  ozet: string;
  /** ECharts seçeneği. Renkleri vermeyin. Renkler tasarım tokenlarından gelir. */
  secenek: GrafikSecenegi;
  /** CSS piksel. Telefonda varsayılan 240. */
  yukseklik?: number;
  /** Grafiğin altında aynı verinin metin hali, örneğin satır listesi. */
  children?: React.ReactNode;
  /**
   * "kart": grafik kendi beyaz kartında durur. Varsayılan budur.
   * "yok": grafik çerçevesiz durur. Grafik zaten bir kartın içindeyse bunu seçin.
   * Kutu içinde kutu olmaz.
   */
  yuzey?: 'kart' | 'yok';
  /** Parçanın AI bağlamı: kayıt, konu, üretim ve izin verilen eylemler. */
  ai?: AiBaglami;
}

/** Tasarım tokenlarını CSS değişkenlerinden okur. Böylece grafik renkleri tek kaynaktan gelir. */
function tokenOku(ad: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(ad).trim();
}

function temaSecenegi(): GrafikSecenegi {
  const metin = tokenOku('--sp-renk-metin');
  const ikincil = tokenOku('--sp-renk-metin-ikincil');
  const ayirici = tokenOku('--sp-renk-ayirici');
  const aile = tokenOku('--sp-yazi-aile');
  return {
    color: [
      tokenOku('--sp-renk-birincil'),
      tokenOku('--sp-renk-vurgu-dolgu'),
      tokenOku('--sp-durum-bilgi-ikon'),
      tokenOku('--sp-durum-basari-ikon'),
      tokenOku('--sp-durum-uyari-ikon'),
      tokenOku('--sp-durum-hata-ikon'),
    ],
    textStyle: { fontFamily: aile, fontSize: 14, color: metin },
    aria: { enabled: true },
    animationDuration: Number.parseInt(tokenOku('--sp-sure-orta-acilis'), 10) || 0,
    animationEasing: 'cubicInOut',
    grid: { left: 8, right: 8, top: 16, bottom: 8, containLabel: true },
    tooltip: { textStyle: { fontFamily: aile, fontSize: 14 } },
    legend: { textStyle: { fontSize: 14, color: ikincil }, itemGap: 16 },
    xAxis: {
      axisLabel: { fontSize: 14, color: ikincil },
      axisLine: { lineStyle: { color: ayirici } },
    },
    yAxis: {
      axisLabel: { fontSize: 14, color: ikincil },
      splitLine: { lineStyle: { color: ayirici } },
    },
  };
}

/**
 * Grafik. ECharts motoru yalnız bu parça ekrana gelince indirilir.
 * Grafik görsel yardımdır. Asıl bilgi `ozet` cümlesinde ve `children` metninde durur.
 */
export function Grafik({
  ozet,
  secenek,
  yukseklik = 240,
  children,
  yuzey = 'kart',
  ai,
}: GrafikOzellikleri) {
  const kap = useRef<HTMLDivElement>(null);
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    let iptal = false;
    let ornek: { dispose: () => void; resize: () => void } | null = null;
    let gozlemci: ResizeObserver | null = null;
    void import('./grafikMotoru').then(({ echarts }) => {
      if (iptal || !kap.current) return;
      const grafik = echarts.init(kap.current, null, { renderer: 'svg' });
      const tema = temaSecenegi();
      grafik.setOption(tema);
      grafik.setOption(secenek);
      ornek = grafik;
      gozlemci = new ResizeObserver(() => grafik.resize());
      gozlemci.observe(kap.current);
      setHazir(true);
    });
    return () => {
      iptal = true;
      gozlemci?.disconnect();
      ornek?.dispose();
    };
  }, [secenek]);

  return (
    <figure
      className={stiller.kok}
      {...aiOznitelikleri('grafik', ai, tanim.ai.eylemler)}
      data-yuzey={yuzey}
    >
      <figcaption className={stiller.ozet}>{ozet}</figcaption>
      <div
        ref={kap}
        className={stiller.tuval}
        style={{ blockSize: yukseklik }}
        aria-hidden="true"
        data-hazir={hazir ? 'evet' : 'hayir'}
      />
      {children ? <div className={stiller.metin}>{children}</div> : null}
    </figure>
  );
}
