import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Sema } from '@/baglanti/api';
import type { EtiketDurumu } from '@/katalog/DurumEtiketi';
import { ay } from '@/uygulama/bicim';
import { baglantiCoz, type BaglantiModeli } from '../ortak/baglanti';
import { satirModeli, type SatirModeli } from '../ortak/satir';
import { gostergeModeli, type GostergeModeli } from './gosterge';
import { grafikModeli, type GrafikModeli } from './grafik';
import { useHakedisSorgusu, type Donem } from './model';

/**
 * Dashboard sayfasındaki "Hakediş" bölümünün görünüm modeli.
 *
 * Bölüm dönemin bittiği ayı gösterir. Rol yalnız sunucunun gönderdiği parçaları görür.
 * Ortak kendi hakedişini, yönetim ekibi şirketin ayını alır. Bu kanca hesap yapmaz.
 */
export interface KapanisModeli {
  etiket: EtiketDurumu;
  durumAdi: string;
  cumle: string;
  baglanti: BaglantiModeli | null;
}

export interface KararlarModeli {
  cumle: string;
  satirlar: SatirModeli[];
  fazlasi: string | null;
  tumu: BaglantiModeli | null;
}

export type HakedisModeli =
  | { durum: 'yukleniyor' }
  | { durum: 'hata'; tekrarDene: () => void }
  | {
      durum: 'hazir';
      baslik: string;
      /** "Kasım 2026" biçiminde ay. */
      ayAdi: string;
      cumle: string;
      rakamlar: GostergeModeli[];
      dagilim: GrafikModeli | null;
      kapanis: KapanisModeli | null;
      kararlar: KararlarModeli | null;
    };

const KAPANIS_ETIKETI: Record<Sema<'AyKapanisiDurumu'>, EtiketDurumu> = {
  acik: 'acik',
  on_kapanis: 'on-kapanis',
  onayli: 'onayli',
  odeme_talebi_acildi: 'kapandi',
};

export function useHakedis(donem: Donem): HakedisModeli {
  const { t } = useTranslation();
  const sorgu = useHakedisSorgusu(donem);
  const veri = sorgu.data;
  // Grafik seçeneği yalnız veri değişince yeniden kurulur.
  const dagilim = useMemo(() => (veri?.dagilim ? grafikModeli(veri.dagilim) : null), [veri]);
  if (sorgu.isError) return { durum: 'hata', tekrarDene: () => void sorgu.refetch() };
  if (!veri) return { durum: 'yukleniyor' };
  return {
    durum: 'hazir',
    baslik: veri.baslik,
    ayAdi: ay(veri.ay),
    cumle: veri.cumle,
    rakamlar: veri.rakamlar.map((r) => gostergeModeli(r, t)),
    dagilim,
    kapanis: veri.kapanis
      ? {
          etiket: KAPANIS_ETIKETI[veri.kapanis.durum],
          durumAdi: veri.kapanis.durum_adi,
          cumle: veri.kapanis.cumle,
          baglanti: baglantiCoz(veri.kapanis.baglanti),
        }
      : null,
    kararlar: veri.kararlar
      ? {
          cumle: veri.kararlar.cumle,
          satirlar: veri.kararlar.satirlar.map((satir) => satirModeli(satir, t, false)),
          fazlasi:
            veri.kararlar.toplam > veri.kararlar.satirlar.length
              ? t('bugun:bolum.fazlasi', {
                  toplam: veri.kararlar.toplam,
                  gorunen: veri.kararlar.satirlar.length,
                })
              : null,
          tumu: baglantiCoz(veri.kararlar.tumu),
        }
      : null,
  };
}
