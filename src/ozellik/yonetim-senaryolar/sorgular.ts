/**
 * Senaryo uçlarının TanStack Query kancaları.
 *
 * Bu dosya Model katmanıdır. Ekranlar API'yi yalnız bu kancalarla çağırır.
 * Tutar ve cümleler her zaman sunucudan gelir. Burada hesap yapılmaz.
 */
import { useQuery } from '@tanstack/react-query';
import { api, sorguAnahtari, type Sema } from '@/baglanti/api';

export type Senaryo = Sema<'Senaryo'>;
export type SenaryoOzeti = Sema<'SenaryoOzeti'>;
export type SenaryoSatiri = Sema<'SenaryoSatiri'>;
export type SenaryoAyi = Senaryo['aylar'][number];

/** openapi-fetch hata yanıtında ApiHatasi fırlatır. Başarılı yanıtta veri her zaman vardır. */
function veri<T>(sonuc: { data?: T }): T {
  if (sonuc.data === undefined) {
    throw new Error('Sunucu boş yanıt döndü.');
  }
  return sonuc.data;
}

export function useSenaryolar() {
  return useQuery({
    queryKey: sorguAnahtari.senaryolar(),
    queryFn: async () => veri(await api.GET('/senaryolar')),
  });
}

export function useSenaryo(no: string) {
  return useQuery({
    queryKey: sorguAnahtari.senaryo(no),
    queryFn: async () => veri(await api.GET('/senaryolar/{no}', { params: { path: { no } } })),
    enabled: no.length > 0,
  });
}

/**
 * Tür kodlarının adlarını getirir. Liste ekranı türü adıyla yazar.
 * Bu sorgu başarısız olursa ekran tür kodunu gösterir.
 */
export function useTurAdlari() {
  return useQuery({
    queryKey: sorguAnahtari.turler(),
    queryFn: async () => veri(await api.GET('/turler')),
    select: (yanit): Record<string, string> =>
      Object.fromEntries(yanit.turler.map((tur) => [tur.kod, tur.ad])),
  });
}
