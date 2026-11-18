import { Skeleton } from 'antd';
import { useTranslation } from 'react-i18next';
import stiller from './YukleniyorDurumu.module.css';

export interface YukleniyorDurumuOzellikleri {
  /** Görünür metin. Varsayılan: "Yükleniyor". */
  metin?: string;
}

/** Satır genişlikleri bir başlık ve kısa bir paragrafa benzer. */
const PARAGRAF_GENISLIKLERI = ['100%', '92%', '64%'];

/**
 * Veri gelirken görünür. antd Skeleton içeriğin yerini tutar.
 * İskeletin üstünde her zaman görünür bir yazı vardır.
 * Hareket azaltma tercihinde iskelet parıltısı durur.
 */
export function YukleniyorDurumu({ metin }: YukleniyorDurumuOzellikleri) {
  const { t } = useTranslation();
  return (
    <div className={stiller.kok} role="status" aria-busy="true" data-katalog="yukleniyor-durumu">
      <span className={stiller.metin}>{metin ?? t('katalog:yukleniyor.metin')}</span>
      <div className={stiller.iskelet} aria-hidden="true">
        <Skeleton
          active
          title={{ width: '40%' }}
          paragraph={{ rows: PARAGRAF_GENISLIKLERI.length, width: PARAGRAF_GENISLIKLERI }}
        />
      </div>
    </div>
  );
}
