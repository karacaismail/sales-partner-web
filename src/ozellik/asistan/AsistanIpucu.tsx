import { useTranslation } from 'react-i18next';
import stiller from './AsistanIpucu.module.css';

/** Asistanın yerini gösteren yer tutucu. Canlı bir asistan değildir. */
export function AsistanIpucu() {
  const { t } = useTranslation();
  return (
    <p className={stiller.kok} aria-disabled="true">
      {t('asistan:yuva.ipucu')}
    </p>
  );
}
