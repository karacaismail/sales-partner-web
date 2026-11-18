/**
 * Kabul cümlesi:
 * Ortak bir satırın adresini açınca tutarın neden bu kadar olduğunu görür.
 * Görünüm modeli satırı ay verisinde numarasıyla bulur. Sonra sunucunun hesap izini alır.
 * İz adımları sunucunun sırasıyla ve sunucunun cümleleriyle gelir. Model tutar hesaplamaz.
 * Geri alma ve düzeltme satırı eski satıra bağlanır. Sonradan geri alınan satır yeni satıra bağlanır.
 * Satır yoksa ya da açıklama 404 dönerse "bulunamadı" durumu gelir.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { api, type Sema } from '@/baglanti/api';
import { sunucu } from '@/baglanti/api/mock/sunucu';
import { ornekRolSec } from '@/baglanti/api/mock/oturumSecimi';
import { oturumDurumunuSifirla } from '@/baglanti/api/mock/oturumDurumu';
import { useSatir, type SatirGirdisi } from './useSatir';

/** Testte yeniden deneme kapalıdır. Böylece hata hemen görünür. */
function testSorguIstemcisi() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

beforeAll(() => sunucu.listen());
afterEach(() => {
  sunucu.resetHandlers();
  oturumDurumunuSifirla();
  window.localStorage.clear();
  ornekRolSec('sahip');
});
afterAll(() => sunucu.close());

function sarmala({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={testSorguIstemcisi()}>{children}</QueryClientProvider>;
}

function ciz(girdi: SatirGirdisi) {
  return renderHook(() => useSatir(girdi), { wrapper: sarmala });
}

async function ayVerisi(ay: string, ortak?: string) {
  const { data } = await api.GET('/hakedis', {
    params: { query: ortak ? { ay, ortak } : { ay } },
  });
  if (!data) throw new Error('ay verisi yok');
  return data;
}

async function hazirOlana(sonuc: { current: ReturnType<typeof useSatir> }) {
  await waitFor(() => expect(sonuc.current.durum).not.toBe('yukleniyor'));
}

describe('useSatir', () => {
  it('ortak 1. satırı bulur ve izi sunucunun sırasıyla verir', async () => {
    ornekRolSec('ortak');
    const veri = await ayVerisi('2026-11');
    const satir = veri.satirlar.find((s) => s.no === 1);
    const { data: aciklama } = await api.GET('/hakedis/{id}/aciklama', {
      params: { path: { id: satir?.id ?? '' } },
    });

    const { result } = ciz({ ay: '2026-11', no: '1' });
    await hazirOlana(result);

    expect(result.current.durum).toBe('hazir');
    const icerik = result.current.icerik;
    const beklenen = [...(aciklama?.iz ?? [])]
      .sort((a, b) => a.sira - b.sira)
      .map((a) => a.aciklama);
    expect(icerik?.adimlar.map((a) => a.aciklama)).toEqual(beklenen);
    expect(icerik?.tutar).toBe(satir?.hakedis);
    expect(icerik?.tutarKalibi).toBe('Bu satırdan {{tutar}} hakediş kazandınız.');
    expect(icerik?.dususCumlesi).toBeNull();
    expect(icerik?.surumCumlesi).toBe(
      `Bu hesapta ${String(satir?.kural_surumu)}. sürüm kurallar kullanıldı.`,
    );
    expect(icerik?.musteriCumlesi).toBe(`Bu satırın müşterisi ${satir?.musteri_adi ?? ''}.`);
    expect(icerik?.kaynak.numaraCumlesi).toBe(`Ödemenin numarası ${satir?.odeme_kimligi ?? ''}.`);
    expect(icerik?.kaynak.odemeTutari).toBe(satir?.odeme_tutari);
    expect(icerik?.ilgili).toBeNull();
    expect(result.current.geri).toEqual({
      metin: 'Kasım 2026 hakedişine dönün',
      yol: '/hakedis/2026-11',
    });
  });

  it('sunucu izi karışık sırada gönderse de adımlar sıra numarasıyla dizilir', async () => {
    ornekRolSec('ortak');
    const veri = await ayVerisi('2026-11');
    const satir = veri.satirlar.find((s) => s.no === 2);
    if (!satir) throw new Error('satır yok');
    const iz: Sema<'IzAdimi'>[] = [
      { sira: 2, blok: 'sonuc', kural_surumu: 1, girdi: {}, sonuc: {}, aciklama: 'İkinci.' },
      { sira: 1, blok: 'olay', kural_surumu: null, girdi: {}, sonuc: {}, aciklama: 'Birinci.' },
    ];
    sunucu.use(
      http.get('*/api/v1/hakedis/:id/aciklama', () =>
        HttpResponse.json({ satir, ozet_cumlesi: 'İkinci.', iz }),
      ),
    );
    const { result } = ciz({ ay: '2026-11', no: '2' });
    await hazirOlana(result);
    expect(result.current.icerik?.adimlar.map((a) => a.aciklama)).toEqual(['Birinci.', 'İkinci.']);
  });

  it.each(['abc', '0', '-1', '1.5', ''])('geçersiz satır numarasında (%s) bulunamadı der', (no) => {
    const { result } = ciz({ ay: '2026-11', no });
    expect(result.current.durum).toBe('bulunamadi');
    expect(result.current.geri.yol).toBe('/hakedis/2026-11');
  });

  it('adres bilgisi yoksa bulunamadı der ve aylar listesine döner', () => {
    const { result } = ciz({});
    expect(result.current.durum).toBe('bulunamadi');
    expect(result.current.geri).toEqual({ metin: 'Hakediş aylarına dönün', yol: '/hakedis' });
  });

  it('ayda olmayan satır numarasında bulunamadı der', async () => {
    ornekRolSec('ortak');
    const { result } = ciz({ ay: '2026-11', no: '999' });
    await hazirOlana(result);
    expect(result.current.durum).toBe('bulunamadi');
  });

  it('geri alma satırı eski satıra bağlanır ve tutar olduğu gibi gelir', async () => {
    ornekRolSec('ortak');
    const veri = await ayVerisi('2026-11');
    const geri = veri.satirlar.find((s) => s.no === 15);
    expect(geri?.satir_turu).toBe('geri_alma');
    const eskiNo = geri?.ilgili_satir?.no;

    const { result } = ciz({ ay: '2026-11', no: '15' });
    await hazirOlana(result);
    const icerik = result.current.icerik;
    expect(icerik?.tutar).toBe(geri?.hakedis);
    expect(icerik?.tutarKalibi).toBe('Bu satırın tutarı {{tutar}}.');
    expect(icerik?.dususCumlesi).toBe('Bu tutar hakedişinizden düşer.');
    expect(icerik?.ilgili).toEqual({
      tur: 'geri_alma',
      baslik: 'Bu satır bir geri almadır.',
      cumle: `Bu satır bu ayın ${String(eskiNo)}. satırını geri alır.`,
      baglanti: {
        metin: `${String(eskiNo)}. satırı görün`,
        yol: `/hakedis/2026-11/satir/${String(eskiNo)}`,
      },
    });
    expect(icerik?.sonraki).toBeNull();
  });

  it('sonradan geri alınan satır geri alma satırına bağlanır', async () => {
    ornekRolSec('ortak');
    const veri = await ayVerisi('2026-11');
    const eskiNo = veri.satirlar.find((s) => s.no === 15)?.ilgili_satir?.no ?? 0;

    const { result } = ciz({ ay: '2026-11', no: String(eskiNo) });
    await hazirOlana(result);
    expect(result.current.icerik?.ilgili).toBeNull();
    expect(result.current.icerik?.sonraki).toEqual({
      baslik: 'Bu satır daha sonra geri alındı.',
      baglanti: { metin: 'Geri alma satırını görün', yol: '/hakedis/2026-11/satir/15' },
    });
  });

  it('personel ?ortak ile o ortağın satırını açar ve bağlantılar ortağı taşır', async () => {
    ornekRolSec('sahip');
    const { result } = ciz({ ay: '2026-11', no: '15', ortak: 'istoc-cozum-05' });
    await hazirOlana(result);
    expect(result.current.durum).toBe('hazir');
    expect(result.current.icerik?.ilgili?.tur).toBe('geri_alma');
    expect(result.current.icerik?.ilgili?.baglanti?.arama).toEqual({ ortak: 'istoc-cozum-05' });
    expect(result.current.geri).toEqual({
      metin: 'Kasım 2026 hakedişine dönün',
      yol: '/hakedis/2026-11',
      arama: { ortak: 'istoc-cozum-05' },
    });
  });

  it('personel ortaksız açınca o numaralı ilk satırı alır', async () => {
    ornekRolSec('sahip');
    const veri = await ayVerisi('2026-11');
    const ilk = veri.satirlar.find((s) => s.no === 1);
    const { result } = ciz({ ay: '2026-11', no: '1' });
    await hazirOlana(result);
    expect(result.current.durum).toBe('hazir');
    expect(result.current.icerik?.musteriCumlesi).toBe(
      `Bu satırın müşterisi ${ilk?.musteri_adi ?? ''}.`,
    );
  });

  it('düzeltme satırı eski satıra "düzeltir" sözüyle bağlanır', async () => {
    ornekRolSec('ortak');
    const veri = await ayVerisi('2026-11');
    const eski = veri.satirlar.find((s) => s.no === 1);
    if (!eski) throw new Error('satır yok');
    const duzeltme: Sema<'HakedisSatiri'> = {
      ...eski,
      id: `${eski.id}-DZ`,
      no: 16,
      satir_turu: 'duzeltme',
      ilgili_satir: { id: eski.id, ay: '2026-10', no: 4 },
    };
    sunucu.use(
      http.get('*/api/v1/hakedis', () =>
        HttpResponse.json({ ...veri, satirlar: [...veri.satirlar, duzeltme] }),
      ),
      http.get('*/api/v1/hakedis/:id/aciklama', () =>
        HttpResponse.json({ satir: duzeltme, ozet_cumlesi: '', iz: duzeltme.iz }),
      ),
    );
    const { result } = ciz({ ay: '2026-11', no: '16' });
    await hazirOlana(result);
    expect(result.current.icerik?.tutarKalibi).toBe('Bu düzeltme satırının tutarı {{tutar}}.');
    expect(result.current.icerik?.ilgili).toEqual({
      tur: 'duzeltme',
      baslik: 'Bu satır bir düzeltmedir.',
      cumle: 'Bu satır Ekim 2026 ayının 4. satırını düzeltir.',
      baglanti: { metin: '4. satırı görün', yol: '/hakedis/2026-10/satir/4' },
    });
  });

  it('eski satır sonradan düzeltildiyse düzeltme satırına bağlanır', async () => {
    ornekRolSec('ortak');
    const veri = await ayVerisi('2026-11');
    const eski = veri.satirlar.find((s) => s.no === 1);
    if (!eski) throw new Error('satır yok');
    const duzeltme: Sema<'HakedisSatiri'> = {
      ...eski,
      id: `${eski.id}-DZ`,
      no: 16,
      satir_turu: 'duzeltme',
      ilgili_satir: { id: eski.id, ay: '2026-11', no: 1 },
    };
    sunucu.use(
      http.get('*/api/v1/hakedis', () =>
        HttpResponse.json({ ...veri, satirlar: [...veri.satirlar, duzeltme] }),
      ),
    );
    const { result } = ciz({ ay: '2026-11', no: '1' });
    await hazirOlana(result);
    expect(result.current.icerik?.sonraki).toEqual({
      baslik: 'Bu satır daha sonra düzeltildi.',
      baglanti: { metin: 'Düzeltme satırını görün', yol: '/hakedis/2026-11/satir/16' },
    });
  });

  it('açıklama 404 dönerse bulunamadı der', async () => {
    ornekRolSec('ortak');
    sunucu.use(
      http.get('*/api/v1/hakedis/:id/aciklama', () =>
        HttpResponse.json({ kod: 'kayit-yok', mesaj: 'Yok.' }, { status: 404 }),
      ),
    );
    const { result } = ciz({ ay: '2026-11', no: '1' });
    await hazirOlana(result);
    expect(result.current.durum).toBe('bulunamadi');
  });

  it('sunucu hatasında hata durumu verir', async () => {
    ornekRolSec('ortak');
    sunucu.use(
      http.get('*/api/v1/hakedis', () =>
        HttpResponse.json({ kod: 'sunucu-hatasi', mesaj: 'Hata.' }, { status: 500 }),
      ),
    );
    const { result } = ciz({ ay: '2026-11', no: '1' });
    await hazirOlana(result);
    expect(result.current.durum).toBe('hata');
  });
});
