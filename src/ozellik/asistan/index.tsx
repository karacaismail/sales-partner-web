import type { SenderRef } from './parcalar/senderRef';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { CalismaSeridi } from './CalismaSeridi';
import { useKisayol } from './model/useKisayol';
import stiller from './parcalar/parcalar.module.css';

/** Panel ağırdır. Başlık hemen görünür. Panel ayrı parça olarak iner. */
const TembelPanel = lazy(() =>
  import('./AsistanPaneli').then((modul) => ({ default: modul.AsistanPaneli })),
);

/** Asistan sayfası: niyet yüzeyi, konuşma ve süren işler. Ctrl+K soru kutusuna gider. */
export default function AsistanSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  const girdi = useRef<SenderRef>(null);
  const odakla = useCallback(() => girdi.current?.focus(), []);
  useKisayol(odakla);
  // Başlık önce çizilir. Ağır panel ilk çizimden hemen sonra inmeye başlar.
  const [panelHazir, panelHazirAyarla] = useState(false);
  useEffect(() => {
    const zamanlayici = window.setTimeout(() => panelHazirAyarla(true), 0);
    return () => window.clearTimeout(zamanlayici);
  }, []);
  return (
    <div className={stiller.sayfa}>
      <SayfaBasligi
        baslik={t(`asistan:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`asistan:rotalar.${adresKimligi}.soru`)}
      />
      {panelHazir ? (
        <Suspense fallback={<YukleniyorDurumu />}>
          <TembelPanel girdiRef={girdi} />
        </Suspense>
      ) : (
        <YukleniyorDurumu />
      )}
      <CalismaSeridi />
    </div>
  );
}
