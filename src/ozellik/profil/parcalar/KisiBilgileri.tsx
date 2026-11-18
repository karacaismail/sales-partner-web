import { useTranslation } from 'react-i18next';
import type { Sema } from '@/baglanti/api';
import stiller from '../profil.module.css';
import { rolAdi } from './metinler';

export interface KisiBilgileriOzellikleri {
  kullanici: Sema<'Kullanici'>;
  roller: Sema<'Rol'>[];
  /** Ortak kodu. Yönetim ekibinde yoktur. Bu durumda roller yazılır. */
  ortakKodu: string | null;
}

/** Kişinin değiştiremediği bilgileri okunur bir listede gösterir. */
export function KisiBilgileri({ kullanici, roller, ortakKodu }: KisiBilgileriOzellikleri) {
  const { t } = useTranslation();
  return (
    <section className={stiller.bolum} aria-labelledby="profil-kisi-basligi">
      <h2 id="profil-kisi-basligi" className={stiller.baslik}>
        {t('profil:kisi.baslik')}
      </h2>
      <dl className={stiller.liste}>
        <div className={stiller.satir}>
          <dt className={stiller.ad}>{t('profil:kisi.ad')}</dt>
          <dd className={stiller.deger}>{kullanici.ad}</dd>
        </div>
        <div className={stiller.satir}>
          <dt className={stiller.ad}>{t('profil:kisi.eposta')}</dt>
          <dd className={stiller.deger}>{kullanici.eposta}</dd>
        </div>
        {ortakKodu ? (
          <div className={stiller.satir}>
            <dt className={stiller.ad}>{t('profil:kisi.ortakKodu')}</dt>
            <dd className={stiller.deger}>{ortakKodu}</dd>
          </div>
        ) : (
          <div className={stiller.satir}>
            <dt className={stiller.ad}>{t('profil:kisi.roller')}</dt>
            <dd className={stiller.deger}>{roller.map((r) => rolAdi(r, t)).join(', ')}</dd>
          </div>
        )}
      </dl>
      <p className={stiller.metin}>{t('profil:kisi.aciklama')}</p>
    </section>
  );
}
