import { Link } from '@tanstack/react-router';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { TarihMetni } from '@/katalog/TarihMetni';
import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import { tarih, tutar } from '@/uygulama/bicim';
import { donemSozu, katkiSozu, satirTuruSozu } from '../parcalar/sozler';
import type { OrtakGrubu, SatirGrubu, SatirModeli } from './useAy';
import stiller from './AySayfasi.module.css';

const TUTAR = '{{tutar}}';

/**
 * Satırın hesabına giden bağlantı.
 * Görünen söz her satırda aynıdır. Gizli ek müşteriyi, tarihi ve tutarı söyler.
 * Böylece ekran okuyucu bağlantıları birbirinden ayırır.
 */
function HesapBaglantisi({ satir, personel }: { satir: SatirModeli; personel: boolean }) {
  const { t } = useTranslation();
  const baglam = personel
    ? t('hakedis:ay.satirlar.personelNedenBaglam', {
        ortak: satir.ortakAdi,
        musteri: satir.musteriAdi,
        tarih: tarih(satir.tarih),
        tutar: tutar(satir.hakedis),
      })
    : t('hakedis:ay.satirlar.nedenBaglam', {
        musteri: satir.musteriAdi,
        tarih: tarih(satir.tarih),
        tutar: tutar(satir.hakedis),
      });
  return (
    <Link to={satir.adres.yol} search={satir.adres.arama} className={stiller.neden}>
      {t('hakedis:ay.satirlar.neden')} <span className={stiller.gizli}>({baglam})</span>
    </Link>
  );
}

function SatirNumarasi({ no }: { no: number }) {
  const { t } = useTranslation();
  return <span className={stiller.no}>{t('hakedis:ay.satirlar.no', { no })}</span>;
}

function NormalSatir({ satir, personel }: { satir: SatirModeli; personel: boolean }) {
  const { t } = useTranslation();
  return (
    <li className={stiller.satir} data-satir={satir.no}>
      <p className={stiller.satirBilgi}>
        <SatirNumarasi no={satir.no} />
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
      <HesapBaglantisi satir={satir} personel={personel} />
    </li>
  );
}

/** Müşteri ve dönem grupları. Başlık düzeyi üstteki gruba göre seçilir. */
function MusteriGruplari({
  gruplar,
  personel,
  altBaslik,
}: {
  gruplar: SatirGrubu[];
  personel: boolean;
  altBaslik: boolean;
}) {
  const { t } = useTranslation();
  const Baslik = altBaslik ? 'h4' : 'h3';
  return (
    <ul className={stiller.gruplar}>
      {gruplar.map((grup) => (
        <li key={grup.anahtar} className={stiller.grup}>
          <Baslik className={stiller.grupBasligi}>
            <span>{grup.musteriAdi}</span>{' '}
            <span className={stiller.donem}>{donemSozu(t, grup.donem)}</span>
          </Baslik>
          <ul className={stiller.satirlar}>
            {grup.satirlar.map((satir) => (
              <NormalSatir key={satir.kimlik} satir={satir} personel={personel} />
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/**
 * Normal satırlar. Tek ortakta gruplar müşteri ve dönemdir.
 * Süzgeçsiz bakan yönetim ekibinde önce ortak, sonra müşteri gelir.
 */
export function SatirBolumu({
  gruplar,
  ortaklar,
  personel,
}: {
  gruplar: SatirGrubu[];
  ortaklar: OrtakGrubu[] | null;
  personel: boolean;
}) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  return (
    <section className={stiller.bolum} aria-labelledby={baslikKimligi} data-bolum="satirlar">
      <h2 id={baslikKimligi} className={stiller.bolumBasligi}>
        {t('hakedis:ay.satirlar.baslik')}
      </h2>
      <p className={stiller.metin}>
        {ortaklar ? t('hakedis:ay.satirlar.personelAciklama') : t('hakedis:ay.satirlar.aciklama')}
      </p>
      {ortaklar ? (
        <ul className={stiller.ortaklar}>
          {ortaklar.map((ortak) => (
            <li key={ortak.kod} className={stiller.ortak} data-ortak={ortak.kod}>
              <div className={stiller.ortakBasi}>
                <h3 className={stiller.ortakBasligi}>{ortak.ad}</h3>
                <Link to={ortak.adres.yol} search={ortak.adres.arama} className={stiller.neden}>
                  {t('hakedis:ay.satirlar.ortakAyi')}{' '}
                  <span className={stiller.gizli}>({ortak.ad})</span>
                </Link>
              </div>
              <MusteriGruplari gruplar={ortak.gruplar} personel={personel} altBaslik />
            </li>
          ))}
        </ul>
      ) : (
        <MusteriGruplari gruplar={gruplar} personel={personel} altBaslik={false} />
      )}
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
      <ul className={stiller.duzeltmeListesi}>
        {satirlar.map((satir) => (
          <li
            key={satir.kimlik}
            className={stiller.duzeltmeSatiri}
            data-satir={satir.no}
            data-satir-turu={satir.satirTuru}
          >
            <p className={stiller.satirBilgi}>
              <DurumEtiketi durum="uyari" metin={satirTuruSozu(t, satir.satirTuru)} />
              <SatirNumarasi no={satir.no} />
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
            <div className={stiller.baglantilar}>
              {satir.ilgiliAdres && satir.ilgiliNo !== null ? (
                <Link
                  to={satir.ilgiliAdres.yol}
                  search={satir.ilgiliAdres.arama}
                  className={stiller.neden}
                >
                  {t('hakedis:ay.duzeltmeler.ilgiliGorun', { no: satir.ilgiliNo })}
                </Link>
              ) : null}
              <HesapBaglantisi satir={satir} personel={personel} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
