import { InfoCircleFilled } from '@ant-design/icons';
import { Alert } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import stiller from './BilgiKutusu.module.css';

export interface BilgiKutusuOzellikleri {
  baslik?: string;
  children: ReactNode;
  /** İsteğe bağlı eylem. Örneğin ikincil bir düğme. Metnin altında durur. */
  eylem?: ReactNode;
  /**
   * "kart": kutu kendi renkli zemininde durur. Varsayılan budur.
   * "yok": kutu zeminsiz durur. İkon, renk ve söz kalır.
   * Kutu zaten bir kartın içindeyse bunu seçin. Kutu içinde kutu olmaz.
   */
  yuzey?: 'kart' | 'yok';
}

/**
 * Yardımcı bilgiyi gösterir. Uyarı kutusundan ayrı görünür.
 * antd Alert üzerine kurulur. Rol: `note`.
 */
export function BilgiKutusu({ baslik, children, eylem, yuzey = 'kart' }: BilgiKutusuOzellikleri) {
  const { t } = useTranslation();
  return (
    <Alert
      type="info"
      variant="filled"
      showIcon
      icon={<InfoCircleFilled aria-hidden="true" />}
      role="note"
      data-tur="bilgi"
      data-katalog="bilgi-kutusu"
      data-yuzey={yuzey}
      className={stiller.kok}
      classNames={{
        icon: stiller.ikon,
        section: stiller.bolum,
        title: stiller.baslikSatiri,
        description: stiller.aciklama,
      }}
      title={
        <>
          <span className={stiller.etiket}>{t('katalog:kutu.bilgi')}</span>
          {baslik ? <strong className={stiller.baslik}>{baslik}</strong> : null}
        </>
      }
      description={
        <>
          <div>{children}</div>
          {eylem ? <div className={stiller.eylem}>{eylem}</div> : null}
        </>
      }
    />
  );
}
