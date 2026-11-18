import { WarningOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import stiller from './UyariKutusu.module.css';

export interface UyariKutusuOzellikleri {
  baslik?: string;
  children: ReactNode;
}

/**
 * Dikkat isteyen durumu gösterir. Bilgi kutusundan ayrı görünür.
 * Rol: `status`.
 * Acil olmayan uyarı ekranı kesmez. Bu yüzden `alert` kullanılmaz.
 */
export function UyariKutusu({ baslik, children }: UyariKutusuOzellikleri) {
  const { t } = useTranslation();
  return (
    <div className={stiller.kok} role="status" data-tur="uyari" data-katalog="uyari-kutusu">
      <WarningOutlined className={stiller.ikon} aria-hidden="true" />
      <div className={stiller.govde}>
        <span className={stiller.etiket}>{t('katalog:kutu.uyari')}</span>
        {baslik ? <strong className={stiller.baslik}>{baslik}</strong> : null}
        <div className={stiller.icerik}>{children}</div>
      </div>
    </div>
  );
}
