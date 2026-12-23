import { useTranslation } from 'react-i18next';
import { gostergeModeli, type GostergeModeli } from './gosterge';
import { useGostergelerSorgusu, type Donem } from './model';

/** Dönemin ana rakamlarının görünüm modeli. Rakamları ve sırayı sunucu verir. */
export type GostergelerModeli =
  | { durum: 'yukleniyor' }
  | { durum: 'hata'; tekrarDene: () => void }
  | { durum: 'hazir'; gostergeler: GostergeModeli[] };

export function useGostergeler(donem: Donem): GostergelerModeli {
  const { t } = useTranslation();
  const sorgu = useGostergelerSorgusu(donem);
  if (sorgu.isPending) return { durum: 'yukleniyor' };
  if (sorgu.isError) return { durum: 'hata', tekrarDene: () => void sorgu.refetch() };
  return {
    durum: 'hazir',
    gostergeler: sorgu.data.gostergeler.map((g) => gostergeModeli(g, t)),
  };
}
