import { useTranslation } from 'react-i18next';
import stiller from './IzAdimlari.module.css';

export interface IzAdimi {
  /** Sunucudaki hesap bloğunun adı. Ekranda gösterilmez. */
  blok: string;
  /** Sunucunun yazdığı yalın cümle. Olduğu gibi gösterilir. */
  aciklama: string;
  kuralSurumu?: string;
}

export interface IzAdimlariOzellikleri {
  adimlar: IzAdimi[];
  baslik?: string;
  seviye?: 2 | 3;
}

/**
 * Hesap izini numaralı adımlarla gösterir.
 * Bu parça hesap yapmaz. Cümleleri sunucudan geldiği gibi yazar.
 */
export function IzAdimlari({ adimlar, baslik, seviye = 2 }: IzAdimlariOzellikleri) {
  const { t } = useTranslation();
  const Baslik = seviye === 3 ? 'h3' : 'h2';
  return (
    <section className={stiller.bolum}>
      <Baslik className={stiller.baslik}>{baslik ?? t('liste:iz.baslik')}</Baslik>
      <ol className={stiller.liste}>
        {adimlar.map((adim, sira) => (
          <li key={`${adim.blok}-${sira}`} className={stiller.adim}>
            <p className={stiller.cumle}>{adim.aciklama}</p>
            {adim.kuralSurumu ? (
              <p className={stiller.meta}>
                {t('liste:iz.kuralSurumu', { surum: adim.kuralSurumu })}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
