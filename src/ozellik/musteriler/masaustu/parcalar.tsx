import { Avatar, type ThemeConfig } from 'antd';
import { useId, type ReactNode } from 'react';
import type { EtiketDurumu } from '@/katalog/DurumEtiketi';
import type { MusteriDurumu } from '../sorgular';
import stiller from './masaustu.module.css';

/** Müşteri durumu katalogdaki etiket görünümüne eşlenir. Söz her zaman yazılır. */
export const DURUM_ETIKETLERI: Record<MusteriDurumu, EtiketDurumu> = {
  aktif: 'onayli',
  ayrildi: 'kapandi',
  iade: 'iptal',
};

/** Masaüstü tablolarının antd bileşen tokenları. Değerler merkezi CSS değişkenlerinden gelir. */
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

/** Başlıklı bölüm. Başlık bölümün erişilebilir adıdır. */
export function Bolum({ baslik, children }: { baslik: string; children: ReactNode }) {
  const kimlik = useId();
  return (
    <section className={stiller.bolum} aria-labelledby={kimlik}>
      <h3 id={kimlik} className={stiller.altBaslik}>
        {baslik}
      </h3>
      {children}
    </section>
  );
}
