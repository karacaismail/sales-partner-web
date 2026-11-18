import { Collapse } from 'antd';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { AiBaglami } from '@/katalog/ai';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { ay, tarihGunu } from '@/uygulama/bicim';
import { DokumCumlesi } from '../parcalar/DokumCumlesi';
import type { OdemeSatiri } from '../useOdemeler';
import stiller from './telefon.module.css';

/**
 * Bekleyen bir ödemenin kartı. Önce tarih ve yatacak tutar görünür.
 * Vergi dökümü açılır bölümde durur. Kart kendi yüzeyiyle ayrılır.
 */
export function BekleyenKarti({
  odeme,
  personel,
  ai,
}: {
  odeme: OdemeSatiri;
  personel: boolean;
  /** Ödemenin AI bağlamı. Kabuk katmanı eylemleri durumda ve tutarda sunar. */
  ai?: AiBaglami;
}) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  const ayMetni = ay(odeme.ay);
  const dokumVar = odeme.satirlar.length > 1;
  return (
    <article className={stiller.kart} aria-labelledby={baslikKimligi}>
      <div className={stiller.kartUst}>
        <h3 id={baslikKimligi} className={stiller.kartBasligi}>
          {personel
            ? t('odemeler:bekleyen.blokBaslikOrtak', { ad: odeme.ortakAdi, ay: ayMetni })
            : t('odemeler:bekleyen.blokBaslik', { ay: ayMetni })}
        </h3>
        <DurumEtiketi durum={odeme.etiket} ai={ai} />
      </div>
      <p className={stiller.vurguluCumle}>
        {t('odemeler:bekleyen.tarihYapilacak', { tarih: tarihGunu(odeme.odemeTarihi) })}
      </p>
      <p className={stiller.cumle}>
        <DokumCumlesi satir={odeme.tutarSatiri} personel={personel} ai={ai} />
      </p>
      {dokumVar ? (
        <Collapse
          ghost
          size="large"
          className={stiller.dokumAcilir}
          items={[
            {
              key: 'dokum',
              label: t('odemeler:telefon.bekleyen.dokum'),
              children: (
                <ol className={stiller.dokum}>
                  {odeme.satirlar.map((satir) => (
                    <li key={satir.tur}>
                      <DokumCumlesi satir={satir} personel={personel} ai={ai} />
                    </li>
                  ))}
                </ol>
              ),
            },
          ]}
        />
      ) : null}
    </article>
  );
}
