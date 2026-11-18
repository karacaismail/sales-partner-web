/**
 * Ortaklar ekranlarının TanStack Query kancaları.
 *
 * Bu dosya Model katmanıdır. Ekranlar API'yi yalnız bu kancalarla çağırır.
 * Tutar ve performans cümleleri her zaman sunucudan gelir. Burada hesap yapılmaz.
 */
import { useQuery } from '@tanstack/react-query';
import { api, sorguAnahtari, type Sema } from '@/baglanti/api';

export type OrtakListeSatiri = Sema<'OrtakListeSatiri'>;
export type OrtakAyrintisi = Sema<'OrtakAyrintisi'>;
export type OrtakMusterisi = OrtakAyrintisi['musteriler'][number];
export type AyToplami = Sema<'AyToplami'>;
export type OrtakDurumu = Sema<'Ortak'>['durum'];

/** openapi-fetch hata yanıtında ApiHatasi fırlatır. Başarılı yanıtta veri her zaman vardır. */
function veri<T>(sonuc: { data?: T }): T {
  if (sonuc.data === undefined) {
    throw new Error('Sunucu boş yanıt döndü.');
  }
  return sonuc.data;
}

/** Ortakları sunucu süzgeçleriyle getirir. Ad ve kod araması ekranda yapılır. */
export function useOrtaklar(tur?: string, durum?: OrtakDurumu) {
  return useQuery({
    queryKey: sorguAnahtari.ortaklar(tur, durum),
    queryFn: async () => veri(await api.GET('/ortaklar', { params: { query: { tur, durum } } })),
  });
}

export function useOrtak(kod: string) {
  return useQuery({
    queryKey: sorguAnahtari.ortak(kod),
    queryFn: async () => veri(await api.GET('/ortaklar/{kod}', { params: { path: { kod } } })),
    enabled: kod.length > 0,
  });
}

/** Tür süzgecinin seçenekleri için türleri getirir. */
export function useTurler() {
  return useQuery({
    queryKey: sorguAnahtari.turler(),
    queryFn: async () => veri(await api.GET('/turler')),
  });
}

/** Türün alan şemasını getirir. Alan adları ve seçenek adları bu şemadan okunur. */
export function useOrtakTuruSemasi(tur: string | undefined) {
  return useQuery({
    queryKey: sorguAnahtari.ortakTuruSemasi(tur ?? ''),
    queryFn: async () =>
      veri(await api.GET('/sema/ortak-turu/{tur}', { params: { path: { tur: tur ?? '' } } })),
    enabled: tur !== undefined && tur.length > 0,
    staleTime: Number.POSITIVE_INFINITY,
  });
}
