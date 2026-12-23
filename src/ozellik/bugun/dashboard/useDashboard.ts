import { useNavigate, useSearch } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { donemOku, useDashboardSorgusu, type Donem, type GrafikKimligi } from './model';

/**
 * Dashboard sayfasının görünüm modeli: dönem seçimi ve sayfanın parçaları.
 *
 * Dönem adreste durur: `?donem=bu-ay`. Böylece adres paylaşılabilir ve geri düğmesi çalışır.
 * Hangi parçanın görüneceğine sunucu karar verir. Bu kanca hesap yapmaz.
 */
export interface DonemSecenegi {
  kod: Donem;
  ad: string;
}

export type DashboardModeli =
  | { durum: 'yukleniyor'; donem: Donem }
  | { durum: 'hata'; donem: Donem; tekrarDene: () => void }
  | {
      durum: 'hazir';
      donem: Donem;
      donemler: DonemSecenegi[];
      donemSec: (donem: Donem) => void;
      /** Dönemi tek cümleyle anlatır. */
      ozet: string;
      /** Dönemin ilk ve son gününü söyler. */
      aralik: string;
      /** Rakamların hangi dönemle karşılaştırıldığını söyler. */
      karsilastirma: string;
      grafikler: { kimlik: GrafikKimligi; baslik: string }[];
      hakedisVar: boolean;
    };

export function useDashboard(): DashboardModeli {
  const { t } = useTranslation();
  const arama: Record<string, unknown> = useSearch({ strict: false });
  const navigate = useNavigate();
  const donem = donemOku(arama.donem);
  const sorgu = useDashboardSorgusu(donem);
  if (sorgu.isPending) return { durum: 'yukleniyor', donem };
  if (sorgu.isError) return { durum: 'hata', donem, tekrarDene: () => void sorgu.refetch() };
  const veri = sorgu.data;
  return {
    durum: 'hazir',
    donem,
    donemler: veri.donemler,
    donemSec: (secilen) =>
      void navigate({ to: '.', search: { donem: secilen }, resetScroll: false }),
    ozet: veri.ozet_cumlesi,
    aralik: veri.aralik_cumlesi,
    karsilastirma: t('bugun:dashboard.donem.karsilastirma', { onceki: veri.onceki_donem_adi }),
    grafikler: veri.grafikler,
    hakedisVar: veri.hakedis_var,
  };
}
