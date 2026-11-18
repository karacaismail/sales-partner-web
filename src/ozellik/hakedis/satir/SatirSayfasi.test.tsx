/**
 * Kabul cümlesi:
 * Sayfa her durumda "Tek tutar" başlığını ve "Bu tutar neden bu kadar?" sorusunu gösterir.
 * Geri alma satırında koyu cevap, "Uyarı" kutusu, eski satır bağlantısı ve numaralı adımlar görünür.
 * Adres bilgisi yoksa bulunamadı durumu ve dönüş bağlantısı görünür.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import { render, screen, within } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { api } from '@/baglanti/api';
import { sunucu } from '@/baglanti/api/mock/sunucu';
import { ornekRolSec } from '@/baglanti/api/mock/oturumSecimi';
import { oturumDurumunuSifirla } from '@/baglanti/api/mock/oturumDurumu';
import { SatirSayfasi } from './SatirSayfasi';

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

function ciz(yol: string) {
  const kok = createRootRoute();
  const satir = createRoute({
    getParentRoute: () => kok,
    path: '/hakedis/$ay/satir/$no',
    component: SatirSayfasi,
  });
  const bos = createRoute({ getParentRoute: () => kok, path: '/', component: SatirSayfasi });
  const yonlendirici = createRouter({
    routeTree: kok.addChildren([satir, bos]),
    history: createMemoryHistory({ initialEntries: [yol] }),
  });
  return render(
    <QueryClientProvider client={testSorguIstemcisi()}>
      <RouterProvider router={yonlendirici} />
    </QueryClientProvider>,
  );
}

describe('SatirSayfasi', () => {
  it('geri alma satırını uyarı, bağlantı ve numaralı adımlarla çizer', async () => {
    ornekRolSec('ortak');
    const { data } = await api.GET('/hakedis', { params: { query: { ay: '2026-11' } } });
    const eskiNo = data?.satirlar.find((s) => s.no === 15)?.ilgili_satir?.no;

    ciz('/hakedis/2026-11/satir/15');
    expect(await screen.findByRole('heading', { level: 1, name: 'Tek tutar' })).toBeVisible();
    expect(screen.getByText('Bu tutar neden bu kadar?', { exact: true })).toBeVisible();

    const uyariBasligi = await screen.findByText('Bu satır bir geri almadır.');
    const uyari = uyariBasligi.closest('[data-katalog="uyari-kutusu"]') as HTMLElement;
    expect(uyari).toHaveTextContent('Uyarı');
    expect(within(uyari).getByRole('link')).toHaveAttribute(
      'href',
      `/hakedis/2026-11/satir/${String(eskiNo)}`,
    );
    expect(screen.getByText('Bu tutar hakedişinizden düşer.')).toBeVisible();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(0);
    expect(screen.getByText('Bu hesapta 1. sürüm kurallar kullanıldı.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Kasım 2026 hakedişine dönün' })).toHaveAttribute(
      'href',
      '/hakedis/2026-11',
    );
    expect(document.querySelectorAll('[data-katalog="cevap-bolumu"]')).toHaveLength(1);
  });

  it('adres bilgisi yokken başlığı ve bulunamadı durumunu gösterir', async () => {
    ciz('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Tek tutar' })).toBeVisible();
    expect(screen.getByText('Bu tutar neden bu kadar?', { exact: true })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Bu satırı bulamadık.' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Hakediş aylarına dönün' })).toHaveAttribute(
      'href',
      '/hakedis',
    );
  });
});
