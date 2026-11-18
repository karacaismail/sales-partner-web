import { ExclamationCircleOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { IkincilDugme } from '@/katalog/IkincilDugme';
import stiller from './HataDurumu.module.css';

export interface HataDurumuOzellikleri {
  baslik?: string;
  aciklama?: string;
  /** Verilirse "Tekrar deneyin" düğmesi çizilir. */
  tekrarDene?: () => void;
}

export function HataDurumu({ baslik, aciklama, tekrarDene }: HataDurumuOzellikleri) {
  const { t } = useTranslation();
  return (
    <div className={stiller.kok} role="alert" data-katalog="hata-durumu">
      <ExclamationCircleOutlined className={stiller.ikon} aria-hidden="true" />
      <h2 className={stiller.baslik}>{baslik ?? t('katalog:hata.baslik')}</h2>
      <p className={stiller.aciklama}>{aciklama ?? t('katalog:hata.aciklama')}</p>
      {tekrarDene ? (
        <div className={stiller.eylem}>
          <IkincilDugme onClick={tekrarDene}>{t('katalog:hata.tekrarDene')}</IkincilDugme>
        </div>
      ) : null}
    </div>
  );
}
