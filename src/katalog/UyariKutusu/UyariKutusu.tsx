import { WarningFilled } from '@ant-design/icons';
import { Alert } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import stiller from './UyariKutusu.module.css';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { tanim } from './tanim';

export interface UyariKutusuOzellikleri {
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
  /** Parçanın AI bağlamı: kayıt, konu, üretim ve izin verilen eylemler. */
  ai?: AiBaglami;
}

/**
 * Dikkat isteyen durumu gösterir. Bilgi kutusundan ayrı görünür.
 * antd Alert üzerine kurulur. Rol: `status`.
 * Acil olmayan uyarı ekranı kesmez. Bu yüzden `alert` kullanılmaz.
 */
export function UyariKutusu({
  baslik,
  children,
  eylem,
  yuzey = 'kart',
  ai,
}: UyariKutusuOzellikleri) {
  const { t } = useTranslation();
  return (
    <Alert
      type="warning"
      variant="filled"
      showIcon
      icon={<WarningFilled aria-hidden="true" />}
      role="status"
      data-tur="uyari"
      {...aiOznitelikleri('uyari-kutusu', ai, tanim.ai.eylemler)}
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
          <span className={stiller.etiket}>{t('katalog:kutu.uyari')}</span>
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
