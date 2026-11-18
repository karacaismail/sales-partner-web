import { Avatar, Badge, type ThemeConfig } from 'antd';
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { OrtakDurumu } from '../sorgular';
import stiller from './masaustu.module.css';

/**
 * Masaüstü tablolarının antd bileşen tokenları. Değerler merkezi CSS değişkenlerinden gelir.
 * Başlık hücreleri arasında dikey çizgi yoktur.
 */
export const TABLO_TEMASI: ThemeConfig = {
  components: {
    Table: {
      headerBg: 'var(--sp-renk-yuzey-ikincil)',
      headerColor: 'var(--sp-renk-baslik)',
      headerSplitColor: 'transparent',
      headerBorderRadius: 0,
      rowHoverBg: 'var(--sp-renk-zemin)',
      borderColor: 'var(--sp-renk-ayirici)',
    },
  },
};

/** Adın ilk iki kelimesinin baş harfleri. Yalnız görsel bir işarettir. */
function basHarfler(ad: string): string {
  return ad
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kelime) => kelime.charAt(0).toLocaleUpperCase('tr'))
    .join('');
}

/** Baş harfli yuvarlak. Ad zaten yanında yazılıdır. Ekran okuyucu bunu atlar. */
export function BasHarf({ ad, buyuk = false }: { ad: string; buyuk?: boolean }) {
  return (
    <Avatar
      aria-hidden="true"
      size={buyuk ? 72 : 40}
      className={[stiller.basHarf, buyuk ? stiller.basHarfBuyuk : ''].filter(Boolean).join(' ')}
    >
      {basHarfler(ad)}
    </Avatar>
  );
}

/** Etkin ya da pasif. Renk tek başına anlam taşımaz, söz her zaman yazılır. */
export function OrtakDurumRozeti({ durum }: { durum: OrtakDurumu }) {
  const { t } = useTranslation();
  return (
    <Badge
      className={stiller.durumMetni}
      status={durum === 'etkin' ? 'success' : 'default'}
      text={
        durum === 'etkin' ? t('yonetim-ortaklar:durum.etkin') : t('yonetim-ortaklar:durum.pasif')
      }
    />
  );
}

/** Başlıklı bölüm. Başlık bölümün erişilebilir adıdır. */
export function Bolum({
  baslik,
  children,
  duzey = 2,
}: {
  baslik: string;
  children: ReactNode;
  duzey?: 2 | 3;
}) {
  const kimlik = useId();
  const Baslik = duzey === 2 ? 'h2' : 'h3';
  return (
    <section className={stiller.bolum} aria-labelledby={kimlik}>
      <Baslik id={kimlik} className={duzey === 2 ? stiller.bolumBasligi : stiller.altBaslik}>
        {baslik}
      </Baslik>
      {children}
    </section>
  );
}
