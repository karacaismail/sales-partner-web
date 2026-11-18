import { useId, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Grafik, type GrafikSecenegi } from '@/katalog/Grafik';
import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import { tutar } from '@/uygulama/bicim';
import type { OdemeTuru, OzetGorunumu } from '../useYonetimOzeti';
import stiller from './OdemeHalkasi.module.css';

/** TutarCumlesi kalıbı için yer tutucu. */
const TUTAR_YERI = '{{tutar}}';

/** Tasarım tokenını CSS değişkeninden okur. Dilimlerin arası yüzey rengiyle açılır. */
function tokenOku(ad: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(ad).trim();
}

/** Halka grafiğin ECharts seçeneği. Dilim renkleri tokenlardan gelir. */
function halkaSecenegi(turler: OdemeTuru[]): GrafikSecenegi {
  return {
    legend: { show: false },
    // Ortak tema eksen çizer. Halkada eksen yoktur.
    xAxis: { show: false },
    yAxis: { show: false },
    tooltip: {
      trigger: 'item',
      valueFormatter: (v: unknown) => (typeof v === 'number' ? tutar(v) : ''),
    },
    series: [
      {
        type: 'pie',
        radius: ['52%', '82%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        label: { show: false },
        labelLine: { show: false },
        itemStyle: { borderColor: tokenOku('--sp-renk-yuzey'), borderWidth: 3 },
        data: turler.map((t) => ({ name: t.turAdi, value: t.tutar })),
      },
    ],
  };
}

/**
 * Bu ay ortaklara ödenecek tutarın türlere dağılımı.
 * Halka görsel yardımdır. Her türün tutarı altında düz cümleyle yazılır.
 */
export function OdemeHalkasi({ ozet }: { ozet: OzetGorunumu }) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  const turler = ozet.odemeTurleri;
  const secenek = useMemo(() => halkaSecenegi(turler), [turler]);
  const enBuyuk = turler[0];
  if (!enBuyuk) return null;
  const ozetCumlesi = t('yonetim-ozet:telefon.halka.ozet', {
    ay: ozet.ayAdi,
    tur: enBuyuk.turAdi,
    sayi: turler.length,
  });
  return (
    <section className={stiller.kok} aria-labelledby={baslikKimligi}>
      <h2 id={baslikKimligi} className={stiller.baslik}>
        {t('yonetim-ozet:telefon.halka.baslik')}
      </h2>
      <Grafik ozet={ozetCumlesi} secenek={secenek} yukseklik={220}>
        <ul className={stiller.liste} role="list">
          {turler.map((tur, sira) => (
            <li key={tur.tur} className={stiller.oge}>
              <span className={stiller.isaret} data-sira={sira} aria-hidden="true" />
              <span className={stiller.metin}>
                <span className={stiller.turAdi}>{tur.turAdi}</span>
                <TutarCumlesi
                  deger={tur.tutar}
                  kalip={t('yonetim-ozet:telefon.halka.tur', { tutar: TUTAR_YERI })}
                />
              </span>
            </li>
          ))}
        </ul>
      </Grafik>
    </section>
  );
}
