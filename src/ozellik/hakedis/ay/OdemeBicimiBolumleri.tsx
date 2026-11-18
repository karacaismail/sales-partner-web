import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Sema } from '@/baglanti/api';
import type { AiBaglami } from '@/katalog/ai';
import { HataDurumu } from '@/katalog/HataDurumu';
import { TarihMetni } from '@/katalog/TarihMetni';
import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { sayi } from '@/uygulama/bicim';
import type { BolumDurumu } from './useAy';
import stiller from './AySayfasi.module.css';

const TUTAR = '{{tutar}}';

/** Bölümün başlığını, yükleniyor ve hata durumunu tek yerde çizer. */
function Bolum<T>({
  baslik,
  veriBolumu,
  bolum,
  children,
}: {
  baslik: string;
  veriBolumu: string;
  bolum: BolumDurumu<T>;
  children: (veri: T) => ReactNode;
}) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  return (
    <section className={stiller.bolum} aria-labelledby={baslikKimligi} data-bolum={veriBolumu}>
      <h2 id={baslikKimligi} className={stiller.bolumBasligi}>
        {baslik}
      </h2>
      {bolum.durum === 'yukleniyor' ? (
        <YukleniyorDurumu metin={t('hakedis:ortak.yukleniyor')} />
      ) : bolum.durum === 'hata' ? (
        <HataDurumu
          baslik={t('hakedis:ortak.hataBaslik')}
          aciklama={t('hakedis:ortak.hataAciklama')}
          tekrarDene={bolum.tekrarDene}
        />
      ) : (
        children(bolum.veri)
      )}
    </section>
  );
}

/**
 * Kadrolu uzmanın maaş, kota, satış ve primi. Her sayı bir cümlenin içindedir.
 * Her tutar cümlesi ayın AI bağlamını taşır. Kabuk katmanı eylemleri orada sunar.
 */
export function BordroBolumu({
  bolum,
  personel,
  ai,
}: {
  bolum: BolumDurumu<Sema<'KadroluAyi'> | null>;
  personel: boolean;
  ai?: AiBaglami;
}) {
  const { t } = useTranslation();
  return (
    <Bolum baslik={t('hakedis:ay.bordro.baslik')} veriBolumu="bordro" bolum={bolum}>
      {(kayit) =>
        kayit ? (
          <ul className={stiller.cumleler}>
            <li>
              <TutarCumlesi
                deger={kayit.maas}
                ai={ai}
                kalip={
                  personel
                    ? t('hakedis:ay.bordro.personelMaas', { tutar: TUTAR })
                    : t('hakedis:ay.bordro.maas', { tutar: TUTAR })
                }
              />
            </li>
            <li>
              <TutarCumlesi
                deger={kayit.kota}
                ai={ai}
                kalip={
                  personel
                    ? t('hakedis:ay.bordro.personelKota', { tutar: TUTAR })
                    : t('hakedis:ay.bordro.kota', { tutar: TUTAR })
                }
              />{' '}
              <span>{t('hakedis:ay.bordro.kotaTerimi')}</span>
            </li>
            <li>
              <TutarCumlesi
                deger={kayit.ciro}
                ai={ai}
                kalip={
                  personel
                    ? t('hakedis:ay.bordro.personelCiro', { tutar: TUTAR })
                    : t('hakedis:ay.bordro.ciro', { tutar: TUTAR })
                }
              />
            </li>
            <li data-kota-tamam={kayit.kota_tamam}>
              {kayit.kota_tamam
                ? personel
                  ? t('hakedis:ay.bordro.personelKotaTamam')
                  : t('hakedis:ay.bordro.kotaTamam')
                : personel
                  ? t('hakedis:ay.bordro.personelKotaEksik')
                  : t('hakedis:ay.bordro.kotaEksik')}
            </li>
            <li>
              <TutarCumlesi
                deger={kayit.prim}
                ai={ai}
                kalip={
                  personel
                    ? t('hakedis:ay.bordro.personelPrim', { tutar: TUTAR })
                    : t('hakedis:ay.bordro.prim', { tutar: TUTAR })
                }
              />
            </li>
            <li>
              {personel ? t('hakedis:ay.bordro.personelBordroya') : t('hakedis:ay.bordro.bordroya')}
            </li>
          </ul>
        ) : (
          <p className={stiller.metin}>{t('hakedis:ay.bordro.yok')}</p>
        )
      }
    </Bolum>
  );
}

function OdulCumleleri({
  odul,
  personel,
}: {
  odul: Sema<'UcretsizKullanimOdulu'>;
  personel: boolean;
}) {
  const { t } = useTranslation();
  switch (odul.durum) {
    case 'kazandi':
      return (
        <>
          <p className={stiller.satirMetni}>
            {personel ? t('hakedis:ay.ucretsiz.personelGeldi') : t('hakedis:ay.ucretsiz.geldi')}
          </p>
          <p className={stiller.satirMetni}>
            {personel
              ? t('hakedis:ay.ucretsiz.personelKazandi', {
                  adet: sayi(odul.tavsiye_eden_ucretsiz_ay),
                })
              : t('hakedis:ay.ucretsiz.kazandi', { adet: sayi(odul.tavsiye_eden_ucretsiz_ay) })}
          </p>
          <p className={stiller.satirMetni}>
            {t('hakedis:ay.ucretsiz.yeniMusteri', { adet: sayi(odul.yeni_musteri_ucretsiz_ay) })}
          </p>
        </>
      );
    case 'sinir_doldu':
      return (
        <p className={stiller.satirMetni}>
          {personel
            ? t('hakedis:ay.ucretsiz.personelSinirDoldu')
            : t('hakedis:ay.ucretsiz.sinirDoldu')}
        </p>
      );
    case 'kosul_yok':
      return (
        <p className={stiller.satirMetni}>
          {t('hakedis:ay.ucretsiz.kosulYok', { musteri: odul.musteri_adi })}
        </p>
      );
    case 'bekliyor':
      return <p className={stiller.satirMetni}>{t('hakedis:ay.ucretsiz.bekliyor')}</p>;
  }
}

/**
 * Ücretsiz kullanım ödülleri. Ödül nakit değildir.
 * Bu yüzden ödülün parasal değeri hiç yazılmaz.
 */
export function OdulBolumu({
  bolum,
  personel,
}: {
  bolum: BolumDurumu<Sema<'UcretsizKullanimOdulu'>[]>;
  personel: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Bolum baslik={t('hakedis:ay.ucretsiz.baslik')} veriBolumu="oduller" bolum={bolum}>
      {(oduller) =>
        oduller.length > 0 ? (
          <ul className={stiller.odulListesi}>
            {oduller.map((odul) => (
              <li key={`${odul.musteri_kodu}-${odul.tarih}`} className={stiller.odul}>
                <h3 className={stiller.grupBasligi}>{odul.musteri_adi}</h3>
                <p className={stiller.satirBilgi}>
                  <TarihMetni deger={odul.tarih} />
                </p>
                <OdulCumleleri odul={odul} personel={personel} />
              </li>
            ))}
          </ul>
        ) : (
          <p className={stiller.metin}>{t('hakedis:ay.ucretsiz.bos')}</p>
        )
      }
    </Bolum>
  );
}
