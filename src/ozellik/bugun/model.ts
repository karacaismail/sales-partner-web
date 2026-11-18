import { useQuery } from '@tanstack/react-query';
import { api, sorguAnahtari } from '@/baglanti/api';

/**
 * Bugün ekranının model katmanı.
 *
 * Özet sunucudan rolüne göre gelir. Ortak kendi ayını, yönetim ekibi şirketin ayını alır.
 * Bu kanca hesap yapmaz.
 */
export function useOzetSorgusu() {
  return useQuery({
    queryKey: sorguAnahtari.ozet(),
    queryFn: async () => {
      const { data } = await api.GET('/ozet');
      if (!data) throw new Error('Özet boş geldi.');
      return data;
    },
  });
}
