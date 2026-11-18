import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IkincilDugme } from '@/katalog/IkincilDugme';
import type { BlokGorunumu } from '../../useKuralSurumu';
import { ayarlariListele } from './ayarlariListele';
import { AyarGorunumu } from './AyarGorunumu';
import type { TasimaYonu } from './bloklar';
import stiller from './BlokDuzenleyici.module.css';

export interface BlokListesiOzellikleri {
  bloklar: BlokGorunumu[];
  baslik: string;
  duzenlenebilir: boolean;
  islemde: boolean;
  onAyarla: (yer: number) => void;
  onTasi: (yer: number, yon: TasimaYonu) => void;
  onCikar: (yer: number) => void;
}

function SaltOkunurAyarlar({ blok }: { blok: BlokGorunumu }) {
  const { t } = useTranslation();
  const [acik, setAcik] = useState(false);
  const kimlik = useId();
  return (
    <>
      <div className={stiller.eylemler}>
        <IkincilDugme
          aria-expanded={acik}
          aria-controls={kimlik}
          aria-label={
            acik
              ? t('yonetim-turler:blok.erisim.ayarlariGizleyin', { ad: blok.ad })
              : t('yonetim-turler:blok.erisim.ayarlariGorun', { ad: blok.ad })
          }
          onClick={() => setAcik((d) => !d)}
          className={stiller.dugme}
        >
          {acik
            ? t('yonetim-turler:blok.ayarlariGizleyin')
            : t('yonetim-turler:blok.ayarlariGorun')}
        </IkincilDugme>
      </div>
      {acik ? (
        <AyarGorunumu
          kimlik={kimlik}
          satirlar={ayarlariListele(blok.ayarSemasi, blok.ayarlar, t)}
        />
      ) : (
        <div id={kimlik} hidden />
      )}
    </>
  );
}

/** Kural bloklarını çalışma sırasıyla numaralı liste olarak çizer. */
export function BlokListesi({
  bloklar,
  baslik,
  duzenlenebilir,
  islemde,
  onAyarla,
  onTasi,
  onCikar,
}: BlokListesiOzellikleri) {
  const { t } = useTranslation();
  return (
    <ol className={stiller.liste} aria-label={baslik}>
      {bloklar.map((blok, yer) => (
        <li key={blok.anahtar} className={stiller.blok} data-blok={blok.tur}>
          <span className={stiller.numara} aria-hidden="true">
            {yer + 1}.
          </span>
          <div className={stiller.govde}>
            <h3 className={stiller.ad}>{blok.ad}</h3>
            {blok.gorev ? <p className={stiller.gorev}>{blok.gorev}</p> : null}
            <p className={stiller.ozet} data-blok-ozeti="">
              {blok.aciklama}
            </p>
            {duzenlenebilir ? (
              <div className={stiller.eylemler}>
                <IkincilDugme
                  onClick={() => onAyarla(yer)}
                  aria-label={t('yonetim-turler:blok.erisim.ayarlariDegistirin', { ad: blok.ad })}
                  className={stiller.dugme}
                >
                  {t('yonetim-turler:blok.ayarlariDegistirin')}
                </IkincilDugme>
                <IkincilDugme
                  onClick={() => onTasi(yer, 'yukari')}
                  disabled={islemde || yer === 0}
                  aria-label={t('yonetim-turler:blok.erisim.yukariTasiyin', { ad: blok.ad })}
                  className={stiller.dugme}
                >
                  {t('yonetim-turler:blok.yukariTasiyin')}
                </IkincilDugme>
                <IkincilDugme
                  onClick={() => onTasi(yer, 'asagi')}
                  disabled={islemde || yer === bloklar.length - 1}
                  aria-label={t('yonetim-turler:blok.erisim.asagiTasiyin', { ad: blok.ad })}
                  className={stiller.dugme}
                >
                  {t('yonetim-turler:blok.asagiTasiyin')}
                </IkincilDugme>
                <IkincilDugme
                  onClick={() => onCikar(yer)}
                  disabled={islemde}
                  aria-label={t('yonetim-turler:blok.erisim.cikarin', { ad: blok.ad })}
                  className={stiller.dugme}
                >
                  {t('yonetim-turler:blok.cikarin')}
                </IkincilDugme>
              </div>
            ) : (
              <SaltOkunurAyarlar blok={blok} />
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
