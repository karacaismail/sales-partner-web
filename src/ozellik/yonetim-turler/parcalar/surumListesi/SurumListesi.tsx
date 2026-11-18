import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { VeriGorunumu, type VeriModeli } from '@/katalog/VeriGorunumu';
import type { SurumSatiri } from '../../useTurSayfasi';
import stiller from './baglanti.module.css';

export interface SurumListesiOzellikleri {
  surumler: SurumSatiri[];
  baslik: string;
}

/** Türün kural sürümleri. Telefonda satır listesi, geniş ekranda tablo olur. */
export function SurumListesi({ surumler, baslik }: SurumListesiOzellikleri) {
  const { t } = useTranslation();
  const model: VeriModeli<SurumSatiri> = {
    satirlar: surumler,
    satirAnahtari: (s) => s.anahtar,
    sutunlar: [
      {
        anahtar: 'surum',
        baslik: t('yonetim-turler:surum.sutun.surum'),
        birincil: true,
        tur: 'kimlik',
        enAzGenislik: 8,
        deger: (s) => (
          <Link to={s.adres} className={stiller.baglanti}>
            {s.ad}
          </Link>
        ),
      },
      {
        anahtar: 'durum',
        baslik: t('yonetim-turler:surum.sutun.durum'),
        tur: 'durum',
        enAzGenislik: 10,
        deger: (s) => <DurumEtiketi durum={s.etiket.durum} metin={s.etiket.metin} ai={s.ai} />,
      },
      {
        anahtar: 'yururluk',
        baslik: t('yonetim-turler:surum.sutun.yururluk'),
        tur: 'aciklama',
        deger: (s) => s.yururluk,
      },
      {
        anahtar: 'aciklama',
        baslik: t('yonetim-turler:surum.sutun.aciklama'),
        tur: 'aciklama',
        deger: (s) => s.aciklama,
      },
    ],
  };
  return <VeriGorunumu model={model} baslik={baslik} satirAi={(s) => s.ai} />;
}
