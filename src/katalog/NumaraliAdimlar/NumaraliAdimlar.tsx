import { CheckCircleOutlined } from '@ant-design/icons';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import stiller from './NumaraliAdimlar.module.css';

export type AdimDurumu = 'yapildi' | 'siradaki' | 'bekliyor';

export interface Adim {
  /** Tek bir iş. Fiille biten tam cümle. */
  metin: string;
  durum?: AdimDurumu;
}

export interface NumaraliAdimlarOzellikleri {
  adimlar: readonly Adim[];
  baslik?: string;
}

/** Sıralı işleri numaralı liste olarak gösterir. Her adımda bir iş olur. */
export function NumaraliAdimlar({ adimlar, baslik }: NumaraliAdimlarOzellikleri) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  return (
    <div className={stiller.kok} data-katalog="numarali-adimlar">
      {baslik ? (
        <h2 id={baslikKimligi} className={stiller.baslik}>
          {baslik}
        </h2>
      ) : null}
      <ol className={stiller.liste} aria-labelledby={baslik ? baslikKimligi : undefined}>
        {adimlar.map((adim, sira) => {
          const durum = adim.durum ?? 'bekliyor';
          return (
            <li key={`${sira}-${adim.metin}`} className={stiller.adim} data-durum={durum}>
              <span className={stiller.numara}>{sira + 1}.</span>
              <span className={stiller.govde}>
                <span className={stiller.metin}>{adim.metin}</span>
                {durum === 'yapildi' ? (
                  <span className={stiller.durum}>
                    <CheckCircleOutlined aria-hidden="true" data-ikon="yapildi" />
                    {t('katalog:adimlar.durum.yapildi')}
                  </span>
                ) : null}
                {durum === 'siradaki' ? (
                  <span className={stiller.durum}>{t('katalog:adimlar.durum.siradaki')}</span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
