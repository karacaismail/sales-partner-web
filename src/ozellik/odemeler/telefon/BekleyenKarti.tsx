import { Collapse } from 'antd';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { AiEylemleri, type AiEylemleriOzellikleri } from '@/katalog/AiEylemleri';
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
  eylemler,
}: {
  odeme: OdemeSatiri;
  personel: boolean;
  /** Verilirse kartın sonunda "Açıklayın" ve "Asistana sorun" durur. */
  eylemler?: AiEylemleriOzellikleri;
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
        <DurumEtiketi durum={odeme.etiket} />
      </div>
      <p className={stiller.vurguluCumle}>
        {t('odemeler:bekleyen.tarihYapilacak', { tarih: tarihGunu(odeme.odemeTarihi) })}
      </p>
      <p className={stiller.cumle}>
        <DokumCumlesi satir={odeme.tutarSatiri} personel={personel} />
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
                      <DokumCumlesi satir={satir} personel={personel} />
                    </li>
                  ))}
                </ol>
              ),
            },
          ]}
        />
      ) : null}
      {eylemler ? <AiEylemleri {...eylemler} /> : null}
    </article>
  );
}
