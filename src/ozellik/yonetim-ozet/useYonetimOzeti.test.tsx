import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { api } from '@/baglanti/api';
import { sunucu } from '@/baglanti/api/mock/sunucu';
import { ornekRolSec } from '@/baglanti/api/mock/oturumSecimi';
import { oturumDurumunuSifirla } from '@/baglanti/api/mock/oturumDurumu';
import { ayKapanislariniSifirla } from '@/baglanti/api/mock/yonetim';
import { adresiAyir, useYonetimOzeti } from './useYonetimOzeti';

beforeAll(() => sunucu.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  sunucu.resetHandlers();
  oturumDurumunuSifirla();
  ayKapanislariniSifirla();
  ornekRolSec('sahip');
});
afterAll(() => sunucu.close());

function sarmalayiciKur() {
  const istemci = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  function Sarmalayici({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={istemci}>{children}</QueryClientProvider>;
  }
  return { istemci, Sarmalayici };
}

function zorunlu<T>(deger: T | null | undefined): T {
  if (deger === null || deger === undefined) throw new Error('Değer bekleniyordu.');
  return deger;
}

async function kararListesi() {
  const { data } = await api.GET('/yonetim/kararlar');
  return zorunlu(data).kararlar;
}

async function sunucuOzeti() {
  const { data } = await api.GET('/ozet');
  if (!data || data.tur !== 'yonetim') throw new Error('Yönetim özeti bekleniyordu.');
  return data;
}

describe('useYonetimOzeti', () => {
  it('Sahip için sayıları sunucudan olduğu gibi verir', async () => {
    ornekRolSec('sahip');
    const beklenen = await sunucuOzeti();
    const { Sarmalayici } = sarmalayiciKur();
    const { result } = renderHook(() => useYonetimOzeti(), { wrapper: Sarmalayici });

    expect(result.current.yukleniyor).toBe(true);
    await waitFor(() => expect(result.current.ozet).not.toBeNull());

    const ozet = zorunlu(result.current.ozet);
    expect(ozet.ay).toBe(beklenen.ay);
    expect(ozet.ayAdi).toBe('Kasım 2026');
    expect(ozet.ortaklaraOdenecek).toBe(beklenen.ortaklara_odenecek);
    expect(ozet.sirketeKalan).toBe(beklenen.sirkete_kalan);
    expect(ozet.tahsilat).toBe(beklenen.tahsilat);
    expect(ozet.bekleyenKararSayisi).toBe(beklenen.bekleyen_karar_sayisi);
    expect(ozet.kapanisDurumu).toBe(beklenen.ay_kapanisi_durumu);
    expect(ozet.kapanisAdresi).toBe(`/yonetim/ay-kapanisi/${beklenen.ay}`);
    expect(result.current.yetkiYok).toBe(false);
    expect(result.current.hata).toBeNull();
  });

  it('bekleyen kararlardan en çok üçünü bağlantıya hazır verir', async () => {
    const { Sarmalayici } = sarmalayiciKur();
    const { result } = renderHook(() => useYonetimOzeti(), { wrapper: Sarmalayici });
    await waitFor(() => expect(result.current.bekleyenKararlar.length).toBeGreaterThan(0));

    const bekleyenler = (await kararListesi()).filter((k) => k.durum === 'bekliyor');
    expect(result.current.bekleyenKararlar).toHaveLength(Math.min(3, bekleyenler.length));
    result.current.bekleyenKararlar.forEach((k, i) => {
      const sunucudaki = zorunlu(bekleyenler[i]);
      expect(k.no).toBe(sunucudaki.no);
      expect(k.baslik).toBe(sunucudaki.baslik);
      expect(k.hedef).toEqual(adresiAyir(sunucudaki.adres));
    });
  });

  it('ortak rolünde yetkiYok olur ve özet gelmez', async () => {
    ornekRolSec('ortak');
    const { Sarmalayici } = sarmalayiciKur();
    const { result } = renderHook(() => useYonetimOzeti(), { wrapper: Sarmalayici });
    await waitFor(() => expect(result.current.yetkiYok).toBe(true));
    expect(result.current.ozet).toBeNull();
    expect(result.current.hata).toBeNull();
  });

  it('Sahip bir kararı onaylayınca bekleyen karar sayısı bir azalır', async () => {
    const { istemci, Sarmalayici } = sarmalayiciKur();
    const { result } = renderHook(() => useYonetimOzeti(), { wrapper: Sarmalayici });
    await waitFor(() => expect(result.current.ozet).not.toBeNull());
    const once = zorunlu(result.current.ozet).bekleyenKararSayisi;

    const secilebilir = zorunlu(
      (await kararListesi()).find((k) => k.secenekler.includes('onayla')),
    );
    await api.PATCH('/yonetim/kararlar', { body: { no: secilebilir.no, secim: 'onayla' } });

    await act(() => istemci.invalidateQueries({ queryKey: ['ozet'] }));
    await waitFor(() => expect(result.current.ozet?.bekleyenKararSayisi).toBe(once - 1));
  });
});

describe('adresiAyir', () => {
  it('yolu ve arama değerlerini ayırır', () => {
    expect(adresiAyir('/yonetim/odemeler?ay=2026-10&durum=bekliyor')).toEqual({
      yol: '/yonetim/odemeler',
      arama: { ay: '2026-10', durum: 'bekliyor' },
    });
    expect(adresiAyir('/yonetim/turler/mevcut-musteri')).toEqual({
      yol: '/yonetim/turler/mevcut-musteri',
      arama: {},
    });
  });
});
