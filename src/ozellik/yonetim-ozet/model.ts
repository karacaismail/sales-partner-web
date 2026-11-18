import { useQuery } from '@tanstack/react-query';
import { api, sorguAnahtari } from '@/baglanti/api';

/** Hata yanıtı istemcide fırlatılır. Bu yüzden başarılı yanıtta gövde vardır. */
function govde<T>(data: T | undefined): T {
  if (data === undefined) throw new Error('Sunucu boş yanıt verdi.');
  return data;
}

/** `GET /ozet`. Yönetim ekibi `tur: 'yonetim'` alır. Ortak `tur: 'ortak'` alır. */
export function useOzetSorgusu() {
  return useQuery({
    queryKey: sorguAnahtari.ozet(),
    queryFn: async () => {
      const { data } = await api.GET('/ozet');
      return govde(data);
    },
  });
}

/** `GET /yonetim/kararlar`. Yalnız özet yönetim özetiyse istenir. */
export function useKararlarSorgusu(etkin: boolean) {
  return useQuery({
    queryKey: sorguAnahtari.kararlar(),
    queryFn: async () => {
      const { data } = await api.GET('/yonetim/kararlar');
      return govde(data);
    },
    enabled: etkin,
  });
}
