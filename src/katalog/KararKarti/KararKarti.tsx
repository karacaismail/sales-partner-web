import { useId, type ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { tarihGunu } from '@/uygulama/bicim';
import stiller from './KararKarti.module.css';

export type KararDurumu = 'bekliyor' | 'gecikti' | 'tamamlandi';

export interface KararKartiOzellikleri {
  baslik: string;
  aciklama: string;
  /** Kararın neden beklediğini anlatan yalın cümle. */
  neden?: string;
  /**
   * Başlığın kimliği. Verilmezse kart kendisi üretir.
   * Karttaki düğmeler `aria-describedby` ile bu kimliği gösterir.
   * Böylece tekrar eden düğmeler hangi karta ait olduğunu söyler.
   */
  baslikKimligi?: string;
  /** Tutarı anlatan yalın cümle. Örneğin "Ayşe Demir'e 6.620 ₺ ödenecek." */
  tutarCumlesi?: string;
  /** "YYYY-AA-GG" biçiminde son gün. */
  sonTarih?: string;
  /** Tek ana eylem. Genellikle AnaDugme. */
  eylem?: ReactNode;
  durum?: KararDurumu;
  seviye?: 2 | 3;
}

/** Karar kuyruğundaki tek kararı gösterir. */
export function KararKarti({
  baslik,
  aciklama,
  neden,
  baslikKimligi,
  tutarCumlesi,
  sonTarih,
  eylem,
  durum,
  seviye = 2,
}: KararKartiOzellikleri) {
  const { t } = useTranslation();
  const Baslik = seviye === 3 ? 'h3' : 'h2';
  const uretilen = useId();
  const kimlik = baslikKimligi ?? `karar-${uretilen}`;
  const durumMetni: Record<KararDurumu, string> = {
    bekliyor: t('liste:karar.durum.bekliyor'),
    gecikti: t('liste:karar.durum.gecikti'),
    tamamlandi: t('liste:karar.durum.tamamlandi'),
  };
  return (
    <article className={stiller.kart} aria-labelledby={kimlik}>
      <div className={stiller.ust}>
        <Baslik id={kimlik} className={stiller.baslik}>
          {baslik}
        </Baslik>
        {durum ? (
          <span className={stiller.durum} data-durum={durum}>
            {durumMetni[durum]}
          </span>
        ) : null}
      </div>
      <p className={stiller.aciklama}>{aciklama}</p>
      {neden ? <p className={stiller.aciklama}>{neden}</p> : null}
      {tutarCumlesi ? <p className={stiller.tutar}>{tutarCumlesi}</p> : null}
      {sonTarih ? (
        <p className={stiller.sonTarih}>
          <Trans
            i18nKey="liste:karar.sonTarih"
            values={{ tarih: tarihGunu(sonTarih) }}
            components={{ tarih: <time dateTime={sonTarih} /> }}
          />
        </p>
      ) : null}
      {eylem ? <div className={stiller.eylem}>{eylem}</div> : null}
    </article>
  );
}
