import { Card, Statistic } from 'antd';
import type { CSSProperties, ReactNode } from 'react';
import stiller from './RakamKarti.module.css';

export interface RakamKartiOzellikleri {
  /** Rakamın kısa adı. Örneğin "Tahsilat". */
  baslik: string;
  /** Biçimlenmiş değer. Sunucunun sayısıdır. Burada hesap yapılmaz. */
  deger: string;
  /** Rakamın yanındaki düz cümleler. */
  children: ReactNode;
}

/*
 * antd kendi stilini sayfaya ekler. Bu yüzden kart görünümü satır içi verilir.
 * Bütün değerler merkezi tokenlardan gelir.
 */
const KART_STILI: { root: CSSProperties; body: CSSProperties } = {
  root: {
    background: 'var(--sp-renk-yuzey)',
    borderRadius: 'var(--sp-yaricap-buyuk)',
    boxShadow: 'var(--sp-golge-yuzey)',
    minInlineSize: 0,
    blockSize: '100%',
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-bosluk-b2)',
    padding: 'var(--sp-bosluk-b5)',
  },
};

const RAKAM_STILI: { title: CSSProperties; content: CSSProperties } = {
  title: {
    marginBlockEnd: 'var(--sp-bosluk-b1)',
    fontSize: 'var(--sp-yazi-govde)',
    fontWeight: 'var(--sp-agirlik-orta)',
    lineHeight: 'var(--sp-satir-govde)',
    color: 'var(--sp-renk-metin-ikincil)',
  },
  content: {
    fontSize: 'var(--sp-yazi-baslik2)',
    fontWeight: 'var(--sp-agirlik-kalin)',
    lineHeight: 'var(--sp-satir-baslik)',
    color: 'var(--sp-renk-baslik)',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
};

/** Tek rakamı kartta gösterir. Rakamın altında her zaman düz bir cümle durur. */
export function RakamKarti({ baslik, deger, children }: RakamKartiOzellikleri) {
  return (
    <Card variant="borderless" styles={KART_STILI}>
      <Statistic title={baslik} value={deger} formatter={() => deger} styles={RAKAM_STILI} />
      <div className={stiller.cumleler}>{children}</div>
    </Card>
  );
}
