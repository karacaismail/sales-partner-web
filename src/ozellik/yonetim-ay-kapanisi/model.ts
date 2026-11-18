import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, sorguAnahtari, type Sema } from '@/baglanti/api';

/**
 * Ay kapanışı ekranının model katmanı.
 *
 * Bu kancalar yalnız API ile konuşur. Hesap yapmaz.
 * Sayfa açılınca yalnız okuma yapılır. Adımlar yalnız kullanıcı onaylayınca çalışır.
 */

export type AyKapanisi = Sema<'AyKapanisi'>;
export type AyKapanisiIslemi = Sema<'AyKapanisiIslemi'>;

/** Bir ayın kapanış bilgisi. */
export function useAyKapanisiSorgusu(ay: string) {
  return useQuery({
    queryKey: sorguAnahtari.ayKapanisi(ay),
    enabled: ay !== '',
    queryFn: async () => {
      const { data } = await api.GET('/yonetim/ay-kapanisi/{ay}', {
        params: { path: { ay } },
      });
      if (!data) throw new Error('Kapanış bilgisi boş geldi.');
      return data;
    },
  });
}

async function islemiGonder(ay: string, islem: AyKapanisiIslemi): Promise<AyKapanisi> {
  if (islem === 'on_kapanis') {
    const { data } = await api.POST('/ay-kapanisi/{ay}/baslat', {
      params: { path: { ay } },
    });
    if (!data) throw new Error('Ön kapanış yanıtı boş geldi.');
    return data;
  }
  const { data } = await api.PATCH('/yonetim/ay-kapanisi/{ay}', {
    params: { path: { ay } },
    body: { islem },
  });
  if (!data) throw new Error('Kapanış yanıtı boş geldi.');
  return data;
}

/** Sıradaki kapanış adımını sunucuya gönderir. Başarıda ilgili sorguları yeniler. */
export function useKapanisIslemi(ay: string) {
  const istemci = useQueryClient();
  return useMutation({
    mutationFn: (islem: AyKapanisiIslemi) => islemiGonder(ay, islem),
    onSuccess: (yanit) => {
      istemci.setQueryData(sorguAnahtari.ayKapanisi(ay), yanit);
    },
    // Hata da olsa yenilenir. Örneğin 409 durumunda ekran sunucunun güncel halini gösterir.
    onSettled: () => {
      void istemci.invalidateQueries({ queryKey: ['yonetim'] });
      void istemci.invalidateQueries({ queryKey: ['ozet'] });
    },
  });
}
