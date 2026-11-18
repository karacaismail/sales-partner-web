import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { SayfaSonucu } from '../model/sayfaArama';
import { IcBaglanti } from './IcBaglanti';
import stiller from './parcalar.module.css';

/** "Ara" kipinin sonuçları. Her sonuç bir sayfaya gider. */
export function AramaSonuclari({
  sonuclar,
  secildi,
}: {
  sonuclar: SayfaSonucu[];
  secildi?: () => void;
}) {
  const { t } = useTranslation();
  const baslik = useId();
  return (
    <section aria-labelledby={baslik} className={stiller.arama} aria-live="polite">
      <h3 id={baslik} className={stiller.altBaslik}>
        {t('asistan:niyet.aramaBasligi')}
      </h3>
      {sonuclar.length === 0 ? (
        <p className={stiller.aciklama}>{t('asistan:niyet.aramaBos')}</p>
      ) : (
        <>
          <p className={stiller.aciklama}>{t('asistan:niyet.aramaIpucu')}</p>
          <ul className={stiller.aramaListesi}>
            {sonuclar.map((s) => (
              <li key={s.kimlik}>
                <span onClickCapture={secildi}>
                  <IcBaglanti adres={s.yol} className={stiller.aramaBaglantisi}>
                    <span className={stiller.aramaBasligi}>{s.baslik}</span>
                    <span className={stiller.aramaSorusu}>{s.soru}</span>
                  </IcBaglanti>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
