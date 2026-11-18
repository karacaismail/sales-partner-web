import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { AiEylemleri, type AiEylemleriOzellikleri } from '@/katalog/AiEylemleri';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { ay, tarihGunu } from '@/uygulama/bicim';
import type { OdemeSatiri } from '../useOdemeler';
import { DokumCumlesi } from './DokumCumlesi';
import stiller from './OdemeBlogu.module.css';

/**
 * Bekleyen bir ödemeyi başlık, durum, tarih cümlesi ve döküm satırlarıyla gösterir.
 * `eylemler` verilirse dökümün altında "Açıklayın" ve "Asistana sorun" durur.
 */
export function OdemeBlogu({
  odeme,
  personel,
  eylemler,
}: {
  odeme: OdemeSatiri;
  personel: boolean;
  eylemler?: AiEylemleriOzellikleri;
}) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  const ayMetni = ay(odeme.ay);
  const tarih = tarihGunu(odeme.odemeTarihi);
  return (
    <section className={stiller.blok} aria-labelledby={baslikKimligi}>
      <div className={stiller.ust}>
        <h3 id={baslikKimligi} className={stiller.baslik}>
          {personel
            ? t('odemeler:bekleyen.blokBaslikOrtak', { ad: odeme.ortakAdi, ay: ayMetni })
            : t('odemeler:bekleyen.blokBaslik', { ay: ayMetni })}
        </h3>
        <DurumEtiketi durum={odeme.etiket} />
      </div>
      <p className={stiller.tarih}>
        {odeme.yapildi
          ? t('odemeler:bekleyen.tarihYapildi', { tarih })
          : t('odemeler:bekleyen.tarihYapilacak', { tarih })}
      </p>
      <ul className={stiller.dokum}>
        {odeme.satirlar.map((satir) => (
          <li key={satir.tur} className={stiller.satir}>
            <DokumCumlesi satir={satir} personel={personel} />
          </li>
        ))}
      </ul>
      {eylemler ? <AiEylemleri {...eylemler} /> : null}
    </section>
  );
}
