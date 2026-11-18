import { useQuery } from '@tanstack/react-query';
import { api, sorguAnahtari, type Sema } from '@/baglanti/api';

export type Baglanti = Sema<'Baglanti'>;

/** Kullanıcının görebildiği bağlantıları getirir. Kapsamı sunucu belirler. */
export function useBaglantilarSorgusu() {
  return useQuery({
    queryKey: sorguAnahtari.baglantilar(),
    queryFn: async (): Promise<Baglanti[]> => {
      const { data } = await api.GET('/baglantilar');
      return data?.baglantilar ?? [];
    },
  });
}
