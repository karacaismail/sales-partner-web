import { InfoCircleOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import stiller from './BilgiKutusu.module.css';

export interface BilgiKutusuOzellikleri {
  baslik?: string;
  children: ReactNode;
}

/**
 * Yardımcı bilgiyi gösterir. Uyarı kutusundan ayrı görünür.
 * Rol: `note`.
 */
export function BilgiKutusu({ baslik, children }: BilgiKutusuOzellikleri) {
  const { t } = useTranslation();
  return (
    <div className={stiller.kok} role="note" data-tur="bilgi" data-katalog="bilgi-kutusu">
      <InfoCircleOutlined className={stiller.ikon} aria-hidden="true" />
      <div className={stiller.govde}>
        <span className={stiller.etiket}>{t('katalog:kutu.bilgi')}</span>
        {baslik ? <strong className={stiller.baslik}>{baslik}</strong> : null}
        <div className={stiller.icerik}>{children}</div>
      </div>
    </div>
  );
}
