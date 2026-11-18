import { useQuery } from '@tanstack/react-query';
import { api, sorguAnahtari, type Sema } from '@/baglanti/api';

export type Musteri = Sema<'Musteri'>;
export type MusteriDurumu = Musteri['durum'];

/** Kullanıcının görebildiği müşterileri getirir. Kapsamı ve süzgeci sunucu uygular. */
export function useMusterilerSorgusu(durum: MusteriDurumu | null, etkin = true) {
  return useQuery({
    queryKey: sorguAnahtari.musteriler(durum ?? undefined),
    queryFn: async (): Promise<Musteri[]> => {
      const { data } = await api.GET('/musteriler', {
        params: { query: durum ? { durum } : {} },
      });
      return data?.musteriler ?? [];
    },
    enabled: etkin,
  });
}
