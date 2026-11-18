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

/** Son olayların sorgu anahtarı. Yalnız bu özellik kullanır. */
export const hareketlerAnahtari = ['hareketler'] as const;

/**
 * Son olaylar: yeni müşteri, müşteri ödemesi, seviye ve yapılan ödeme.
 * Liste sunucudan yeni olay önce gelir. Bu kanca hesap yapmaz.
 */
export function useHareketlerSorgusu() {
  return useQuery({
    queryKey: hareketlerAnahtari,
    queryFn: async () => {
      const { data } = await api.GET('/hareketler');
      if (!data) throw new Error('Son olaylar boş geldi.');
      return data.hareketler;
    },
  });
}
