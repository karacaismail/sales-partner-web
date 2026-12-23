import { useTranslation } from 'react-i18next';
import { baglantiCoz, type BaglantiModeli } from '../ortak/baglanti';
import { satirModeli, type SatirModeli } from '../ortak/satir';
import { useBugunBolumuSorgusu, type BolumKimligi } from './model';

/**
 * "Bugün" sayfasındaki bir bölümün görünüm modeli.
 *
 * Her bölüm kendi sorgusunu yapar. Bölüm hata verirse yalnız bu model hata döner.
 * Satırları, sırayı ve sayıları sunucu verir. Bu kanca hesap yapmaz.
 */
export type BolumModeli =
  | { durum: 'yukleniyor' }
  | { durum: 'hata'; tekrarDene: () => void }
  | {
      durum: 'hazir';
      /** Bölümü tek cümleyle anlatır. Boş bölümde yokluğu söyler. */
      cumle: string;
      satirlar: SatirModeli[];
      /** Satırların saat sütunu var mı? Yalnız "Bugünün işleri" bölümünde vardır. */
      saatli: boolean;
      /** Bölümde görünenden fazla iş varsa bunu söyleyen cümle. */
      fazlasi: string | null;
      /** Bütün işleri gösteren süzülmüş liste. */
      tumu: BaglantiModeli | null;
    };

export function useBugunBolumu(kimlik: BolumKimligi): BolumModeli {
  const { t } = useTranslation();
  const sorgu = useBugunBolumuSorgusu(kimlik);
  if (sorgu.isPending) return { durum: 'yukleniyor' };
  if (sorgu.isError) return { durum: 'hata', tekrarDene: () => void sorgu.refetch() };
  const veri = sorgu.data;
  const saatli = kimlik === 'isler';
  return {
    durum: 'hazir',
    cumle: veri.cumle,
    satirlar: veri.satirlar.map((satir) => satirModeli(satir, t, saatli)),
    saatli,
    fazlasi:
      veri.toplam > veri.satirlar.length
        ? t('bugun:bolum.fazlasi', { toplam: veri.toplam, gorunen: veri.satirlar.length })
        : null,
    tumu: baglantiCoz(veri.tumu),
  };
}
