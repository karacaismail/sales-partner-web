import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IkincilDugme } from '@/katalog/IkincilDugme';
import { MarkaliSecim } from '@/katalog/MarkaliSecim';
import type { EklenebilirBlok } from '../../useKuralSurumu';
import stiller from './BlokDuzenleyici.module.css';

export interface BlokEkleOzellikleri {
  bloklar: EklenebilirBlok[];
  islemde: boolean;
  onEkle: (tur: string) => Promise<void>;
}

/** Katalogdan bir blok seçer ve listenin sonuna ekler. */
export function BlokEkle({ bloklar, islemde, onEkle }: BlokEkleOzellikleri) {
  const { t } = useTranslation();
  const [secim, setSecim] = useState<string | undefined>(undefined);
  return (
    <div className={stiller.alan}>
      <MarkaliSecim
        etiket={t('yonetim-turler:blok.ekleEtiketi')}
        placeholder={t('yonetim-turler:blok.ekleYerTutucu')}
        value={secim}
        onChange={(deger) => setSecim(deger)}
        options={bloklar.map((b) => ({
          value: b.tur,
          label: b.devreDisi ? t('yonetim-turler:blok.zatenVar', { ad: b.ad }) : b.ad,
          disabled: b.devreDisi,
        }))}
      />
      <IkincilDugme
        disabled={!secim || islemde}
        loading={islemde}
        className={stiller.dugme}
        onClick={() => {
          if (!secim) return;
          void onEkle(secim).then(() => setSecim(undefined));
        }}
      >
        {t('yonetim-turler:blok.ekleyin')}
      </IkincilDugme>
    </div>
  );
}
