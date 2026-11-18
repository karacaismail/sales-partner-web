import { Spin } from 'antd';
import { useTranslation } from 'react-i18next';
import stiller from './YukleniyorDurumu.module.css';

export interface YukleniyorDurumuOzellikleri {
  /** Görünür metin. Varsayılan: "Yükleniyor". */
  metin?: string;
}

/**
 * Veri gelirken görünür. Dönen ikonun yanında her zaman yazı vardır.
 * Hareket azaltma tercihinde süre tokenları sıfırlanır.
 */
export function YukleniyorDurumu({ metin }: YukleniyorDurumuOzellikleri) {
  const { t } = useTranslation();
  return (
    <div className={stiller.kok} role="status" aria-busy="true" data-katalog="yukleniyor-durumu">
      <Spin className={stiller.donen} aria-hidden="true" />
      <span className={stiller.metin}>{metin ?? t('katalog:yukleniyor.metin')}</span>
    </div>
  );
}
