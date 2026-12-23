import type { TFunction } from 'i18next';
import type { Sema } from '@/baglanti/api';
import { baglantiCoz, type BaglantiModeli } from '../ortak/baglanti';

export type DegisimYonu = Sema<'DashboardDegisimYonu'>;
export type DegisimTonu = Sema<'DashboardDegisimTonu'>;

export interface DegisimModeli {
  yon: DegisimYonu;
  /** Değişimin iş için anlamı: iyi, kötü ya da nötr. Renk buna göre seçilir. */
  ton: DegisimTonu;
  /** Değişimin kısa yazımı. Örnek: "%2 arttı". */
  metin: string;
  /** Önceki dönemin değerini söyleyen cümle. */
  cumle: string;
  /** Yönün adı. Simgenin erişilebilir adıdır. */
  yonAdi: string;
}

/** Tek ana rakamın ekran modeli. Değeri sunucu biçimler. */
export interface GostergeModeli {
  anahtar: string;
  baslik: string;
  deger: string;
  cumle: string;
  degisim: DegisimModeli | null;
  baglanti: BaglantiModeli | null;
}

/** Yönün adı. Her anahtar açık yazılır. Çeviri denetimi böyle ister. */
function yonAdi(yon: DegisimYonu, t: TFunction): string {
  switch (yon) {
    case 'artti':
      return t('bugun:dashboard.degisim.artti');
    case 'azaldi':
      return t('bugun:dashboard.degisim.azaldi');
    case 'ayni':
      return t('bugun:dashboard.degisim.ayni');
    case 'yok':
      return t('bugun:dashboard.degisim.yok');
  }
}

/** Sunucunun rakamını ekran modeline çevirir. Hesap yapmaz. */
export function gostergeModeli(g: Sema<'DashboardGostergesi'>, t: TFunction): GostergeModeli {
  return {
    anahtar: g.anahtar,
    baslik: g.baslik,
    deger: g.deger_metni,
    cumle: g.cumle,
    degisim: g.degisim ? { ...g.degisim, yonAdi: yonAdi(g.degisim.yon, t) } : null,
    baglanti: baglantiCoz(g.baglanti),
  };
}
