/**
 * Kabul cümlesi: "Bugün" ekranı yukarıdan aşağıya dört bölüm gösterir.
 * Önce koyu cevap bölümü, sonra seviye, sonra yapılacaklar, en sonda son hareketler gelir.
 * Yükleniyor ve hata durumunda da başlık ve soru görünür.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router';
import { render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ORNEK_ORTAK_ANAHTARI } from '@/baglanti/api/mock/hakedis';
import { oturumDurumunuSifirla } from '@/baglanti/api/mock/oturumDurumu';
import { ornekRolSec } from '@/baglanti/api/mock/oturumSecimi';
import { sunucu } from '@/baglanti/api/mock/sunucu';
import { BugunSayfasi } from './BugunSayfasi';

beforeAll(() => sunucu.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  sunucu.resetHandlers();
  oturumDurumunuSifirla();
  window.localStorage.clear();
  ornekRolSec('sahip');
});
afterAll(() => sunucu.close());

/** Sayfayı bellekteki yönlendirici ve yeni bir sorgu istemcisiyle çizer. */
function ciz() {
  const kok = createRootRoute({ component: () => <BugunSayfasi adresKimligi="bugun" /> });
  const yonlendirici = createRouter({
    routeTree: kok,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });
  const istemci = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={istemci}>
      <RouterProvider router={yonlendirici} />
    </QueryClientProvider>,
  );
}

const SORU = 'Bu ay ne kadar kazandım? Ne zaman ödenecek?';

/** Tutar kalın yazıldığı için cümle birkaç öğeye bölünür. Paragrafın tüm metni aranır. */
function cumle(beklenen: string | RegExp) {
  return (_: string, oge: Element | null) =>
    oge?.tagName === 'P' &&
    (typeof beklenen === 'string'
      ? oge.textContent === beklenen
      : beklenen.test(oge.textContent ?? ''));
}

describe('BugunSayfasi', () => {
  it('nakit ortak için dört bölümü doğru sırayla çizer', async () => {
    ornekRolSec('ortak');
    const { container } = ciz();
    expect(
      await screen.findByText(cumle('Bu ay 55.171,75 ₺ kazandınız.'), undefined, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Bugün' })).toBeInTheDocument();
    expect(screen.getByText(SORU)).toBeInTheDocument();

    const bolumler = [...container.querySelectorAll('[data-bolum]')].map((b) =>
      b.getAttribute('data-bolum'),
    );
    expect(bolumler).toEqual(['cevap', 'ikinci', 'yapilacaklar', 'hareketler']);
    expect(container.querySelectorAll('[data-katalog="cevap-bolumu"]')).toHaveLength(1);

    expect(container.querySelector('a p, span p')).toBeNull();

    const isler = screen.getByRole('list', { name: 'Yapılacaklar' });
    expect(isler).toHaveAttribute('role', 'list');
    expect(
      within(isler).getByRole('link', { name: /Profil bilgilerinizi kontrol edin/ }),
    ).toHaveAttribute('href', '/profil');

    const hareketler = screen.getByRole('list', { name: 'Son hareketler' });
    const satirlar = within(hareketler).getAllByRole('listitem');
    expect(satirlar).toHaveLength(3);
    const [geriAlma] = satirlar;
    if (!geriAlma) throw new Error('geri alma satırı beklenirdi');
    const baglanti = within(geriAlma).getByRole('link');
    expect(baglanti).toHaveAttribute('href', '/hakedis/2026-11/satir/15');
    expect(baglanti).toHaveAccessibleName('Öztürk Ayakkabı 18 Kasım 2026 Çarşamba');
    expect(baglanti).toHaveAccessibleDescription(/Geri alma.*Bu tutar hakedişinizden çıkarılır\./);
    expect(within(geriAlma).getByText('Geri alma')).toBeInTheDocument();
    expect(within(geriAlma).getByText('Bu tutar hakedişinizden çıkarılır.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Hepsini görün' })).toHaveAttribute('href', '/hakedis');
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('mevcut müşteriye hiçbir tutar göstermez', async () => {
    ornekRolSec('ortak');
    window.localStorage.setItem(ORNEK_ORTAK_ANAHTARI, 'istoc-musteri-03');
    const { container } = ciz();
    expect(
      await screen.findByText('Bugüne kadar 12 ay ücretsiz kullanım kazandınız.', undefined, {
        timeout: 5000,
      }),
    ).toBeInTheDocument();
    expect(container.textContent).not.toContain('₺');
  });

  it('yönetim ekibine özet ve yönetim bağlantısını gösterir', async () => {
    ornekRolSec('sahip');
    const { container } = ciz();
    expect(
      await screen.findByText(cumle(/ortaklara .* ödeyeceksiniz\./), undefined, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Yönetim özetini görün' })).toHaveAttribute(
      'href',
      '/yonetim',
    );
    expect(container.querySelector('[data-bolum="hareketler"]')).toBeNull();
  });

  it('hata olursa başlığı, soruyu ve yeniden deneme düğmesini gösterir', async () => {
    ornekRolSec('ortak');
    sunucu.use(
      http.get('*/api/v1/ozet', () =>
        HttpResponse.json({ kod: 'sunucu-hatasi', mesaj: 'Sorun oldu.' }, { status: 500 }),
      ),
    );
    ciz();
    expect(await screen.findByRole('alert', undefined, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Bugün' })).toBeInTheDocument();
    expect(screen.getByText(SORU)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tekrar deneyin' })).toBeInTheDocument();
  });
});
