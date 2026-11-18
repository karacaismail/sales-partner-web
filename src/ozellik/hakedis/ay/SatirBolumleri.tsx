import { Link } from '@tanstack/react-router';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { TarihMetni } from '@/katalog/TarihMetni';
import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import { donemSozu, katkiSozu, satirTuruSozu } from '../parcalar/sozler';
import type { SatirGrubu, SatirModeli } from './useAy';
import stiller from './AySayfasi.module.css';

const TUTAR = '{{tutar}}';

function NedenBaglantisi({ satir }: { satir: SatirModeli }) {
  const { t } = useTranslation();
  return (
    <Link to={satir.adres.yol} search={satir.adres.arama} className={stiller.neden}>
      {t('hakedis:ay.satirlar.neden')}
    </Link>
  );
}

function NormalSatir({ satir, personel }: { satir: SatirModeli; personel: boolean }) {
  const { t } = useTranslation();
  return (
    <li className={stiller.satir} data-satir={satir.no}>
      <p className={stiller.satirBilgi}>
        <TarihMetni deger={satir.tarih} />
        <span className={stiller.katki}>{katkiSozu(t, satir.katki)}</span>
      </p>
      <p className={stiller.satirTutar}>
        <TutarCumlesi
          deger={satir.hakedis}
          kalip={
            personel
              ? t('hakedis:ay.satirlar.personelTutar', { ortak: satir.ortakAdi, tutar: TUTAR })
              : t('hakedis:ay.satirlar.tutar', { tutar: TUTAR })
          }
        />
      </p>
      <NedenBaglantisi satir={satir} />
    </li>
  );
}

/** Normal satırlar. Her grup bir müşteri ve dönemdir. */
export function SatirBolumu({ gruplar, personel }: { gruplar: SatirGrubu[]; personel: boolean }) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  return (
    <section className={stiller.bolum} aria-labelledby={baslikKimligi} data-bolum="satirlar">
      <h2 id={baslikKimligi} className={stiller.bolumBasligi}>
        {t('hakedis:ay.satirlar.baslik')}
      </h2>
      <p className={stiller.metin}>{t('hakedis:ay.satirlar.aciklama')}</p>
      <ul className={stiller.gruplar}>
        {gruplar.map((grup) => (
          <li key={grup.anahtar} className={stiller.grup}>
            <h3 className={stiller.grupBasligi}>
              <span>{grup.musteriAdi}</span>{' '}
              <span className={stiller.donem}>{donemSozu(t, grup.donem)}</span>
            </h3>
            <ul className={stiller.satirlar}>
              {grup.satirlar.map((satir) => (
                <NormalSatir key={satir.kimlik} satir={satir} personel={personel} />
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Düzeltme ve geri alma satırları. Normal satırlardan ayrı ve farklı görünür. */
export function DuzeltmeBolumu({
  satirlar,
  personel,
}: {
  satirlar: SatirModeli[];
  personel: boolean;
}) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  return (
    <section
      className={stiller.duzeltmeBolumu}
      aria-labelledby={baslikKimligi}
      data-bolum="duzeltmeler"
    >
      <h2 id={baslikKimligi} className={stiller.bolumBasligi}>
        {t('hakedis:ay.duzeltmeler.baslik')}
      </h2>
      <p className={stiller.metin}>{t('hakedis:ay.duzeltmeler.aciklama')}</p>
      <ul className={stiller.satirlar}>
        {satirlar.map((satir) => (
          <li
            key={satir.kimlik}
            className={stiller.duzeltmeSatiri}
            data-satir={satir.no}
            data-satir-turu={satir.satirTuru}
          >
            <p className={stiller.satirBilgi}>
              <DurumEtiketi durum="uyari" metin={satirTuruSozu(t, satir.satirTuru)} />
              <TarihMetni deger={satir.tarih} />
            </p>
            <p className={stiller.satirMetni}>
              <strong>{satir.musteriAdi}</strong>
            </p>
            {personel ? (
              <p className={stiller.satirMetni}>
                {t('hakedis:ay.duzeltmeler.ortak', { ortak: satir.ortakAdi })}
              </p>
            ) : null}
            {satir.ilgiliNo !== null ? (
              <p className={stiller.satirMetni}>
                {satir.satirTuru === 'geri_alma'
                  ? t('hakedis:ay.duzeltmeler.geriAlir', { no: satir.ilgiliNo })
                  : t('hakedis:ay.duzeltmeler.duzeltir', { no: satir.ilgiliNo })}
              </p>
            ) : null}
            <p className={stiller.satirTutar}>
              <TutarCumlesi
                deger={satir.hakedis}
                kalip={t('hakedis:ay.duzeltmeler.tutar', { tutar: TUTAR })}
              />
            </p>
            <NedenBaglantisi satir={satir} />
          </li>
        ))}
      </ul>
    </section>
  );
}
