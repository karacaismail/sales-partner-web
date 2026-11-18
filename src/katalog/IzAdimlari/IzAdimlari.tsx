import { ConfigProvider, Timeline } from 'antd';
import type { TimelineProps } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { bosluk } from '@/tasarim';
import stiller from './IzAdimlari.module.css';

export interface IzAdimi {
  /** Sunucudaki hesap bloğunun adı. Ekranda gösterilmez. */
  blok: string;
  /** Sunucunun yazdığı yalın cümle. Olduğu gibi gösterilir. */
  aciklama: string;
  kuralSurumu?: string;
}

export interface IzAdimlariOzellikleri {
  adimlar: IzAdimi[];
  baslik?: string;
  seviye?: 2 | 3;
}

/** Adım numarasının dairesi. Boyut boşluk ölçeğinden gelir. */
const ZAMAN_CIZGISI_TEMASI = { components: { Timeline: { dotSize: bosluk.b6 } } };

/**
 * Cümledeki tutarları ve oranları bulur. Örneğin "22.068 ₺" ya da "%30".
 * Yalnız görünümü vurgular. Sayıyı değiştirmez, hesap yapmaz.
 */
const TUTAR_KALIBI = /(\d{1,3}(?:\.\d{3})*(?:,\d+)?\s?₺|%\s?\d+(?:,\d+)?)/;

function tutarlariVurgula(cumle: string): ReactNode[] {
  return cumle
    .split(TUTAR_KALIBI)
    .filter((parca) => parca !== '')
    .map((parca, sira) =>
      TUTAR_KALIBI.test(parca) ? (
        <strong key={sira} className={stiller.tutar}>
          {parca}
        </strong>
      ) : (
        parca
      ),
    );
}

/**
 * Hesap izini antd Timeline ile numaralı adımlarla gösterir.
 * Bu parça hesap yapmaz. Cümleleri sunucudan geldiği gibi yazar.
 * Tutarlar ve oranlar kalın yazılır. Son adım sonucu taşır ve öne çıkar.
 */
export function IzAdimlari({ adimlar, baslik, seviye = 2 }: IzAdimlariOzellikleri) {
  const { t } = useTranslation();
  const Baslik = seviye === 3 ? 'h3' : 'h2';
  const sonSira = adimlar.length - 1;

  const ogeler: NonNullable<TimelineProps['items']> = adimlar.map((adim, sira) => ({
    key: `${adim.blok}-${sira}`,
    className: sira === sonSira ? stiller.sonuc : undefined,
    icon: <span className={stiller.numaraMetni}>{sira + 1}</span>,
    content: (
      <>
        <p className={stiller.cumle}>{tutarlariVurgula(adim.aciklama)}</p>
        {adim.kuralSurumu ? (
          <p className={stiller.meta}>{t('liste:iz.kuralSurumu', { surum: adim.kuralSurumu })}</p>
        ) : null}
      </>
    ),
  }));

  return (
    <section className={stiller.bolum}>
      <Baslik className={stiller.baslik}>{baslik ?? t('liste:iz.baslik')}</Baslik>
      <ConfigProvider theme={ZAMAN_CIZGISI_TEMASI}>
        <Timeline
          className={stiller.liste}
          classNames={{
            item: stiller.adim,
            itemIcon: stiller.numara,
            itemContent: stiller.icerik,
          }}
          items={ogeler}
        />
      </ConfigProvider>
    </section>
  );
}
