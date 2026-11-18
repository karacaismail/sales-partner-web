/**
 * Kabul cümlesi:
 * Ekranın başlığı her durumda "Aylık hakediş" kalır ve soru metni görünür.
 * Ay açılınca ayın adı, kazanç cümlesi ve satır grupları görünür.
 * Geri alma satırı "Düzeltmeler ve geri almalar" bölümünde ayrı durur.
 * Her satırın "Bu tutar neden bu kadar?" bağlantısı tek tutar ekranına gider.
 */
import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { oturumDurumunuSifirla } from '@/baglanti/api/mock/oturumDurumu';
import { sunucu } from '@/baglanti/api/mock/sunucu';
import { adresteCiz } from './testOrtami';

beforeAll(() => sunucu.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  sunucu.resetHandlers();
  oturumDurumunuSifirla();
  window.localStorage.clear();
});
afterAll(() => sunucu.close());

describe('AySayfasi', () => {
  it('ay parametresi yoksa yalnız başlık ve soru görünür', async () => {
    adresteCiz('/', 'sahip', false);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Aylık hakediş' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Bu ayki hakedişim nereden geldi?')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('ortak ayın özetini, gruplarını ve ayrı geri alma bölümünü görür', async () => {
    adresteCiz('/hakedis/2026-11', 'ortak');
    expect(await screen.findByText('Kasım 2026', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aylık hakediş');
    expect(screen.getByText(/Kasım 2026 ayında/)).toHaveTextContent(
      'Kasım 2026 ayında 55.171,75 ₺ kazandınız.',
    );
    expect(
      screen.getByText('Ödemeniz 31 Aralık 2026 Perşembe günü yapılacak.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bütün aylara dönün' })).toHaveAttribute(
      'href',
      '/hakedis',
    );

    const duzeltme = screen.getByRole('region', { name: 'Düzeltmeler ve geri almalar' });
    expect(within(duzeltme).getByText('Bu satır 14. satırı geri alır.')).toBeInTheDocument();
    expect(
      within(duzeltme).getByRole('link', { name: 'Bu tutar neden bu kadar?' }),
    ).toHaveAttribute('href', '/hakedis/2026-11/satir/15');

    const satirlar = screen.getByRole('region', { name: 'Bu ayın satırları' });
    expect(
      within(satirlar).getAllByRole('link', { name: 'Bu tutar neden bu kadar?' }),
    ).toHaveLength(14);
    expect(within(satirlar).getByRole('heading', { name: /Doğan Gıda/ })).toHaveTextContent(
      'İlk 12 ay',
    );
  });

  it('yönetim ekibi tek ortağı görünce bağlantı ortak kodunu taşır', async () => {
    adresteCiz('/hakedis/2026-11?ortak=istoc-cozum-05', 'sahip');
    const duzeltme = await screen.findByRole(
      'region',
      { name: 'Düzeltmeler ve geri almalar' },
      { timeout: 4000 },
    );
    expect(
      within(duzeltme).getByRole('link', { name: 'Bu tutar neden bu kadar?' }),
    ).toHaveAttribute('href', '/hakedis/2026-11/satir/15?ortak=istoc-cozum-05');
    expect(screen.getByText(/hakediş yazıldı\./)).toBeInTheDocument();
  });

  it('satırı olmayan ay boş durumu gösterir', async () => {
    sunucu.use(
      http.get('*/api/v1/hakedis', () =>
        HttpResponse.json({
          ay: {
            ay: '2026-11',
            toplam_hakedis: 0,
            satir_sayisi: 0,
            odeme_tarihi: '2026-12-31',
            durum: 'acik',
            odeme_bicimi: 'nakit',
            tahsilat: null,
            kota_seviyesi: null,
            oran: null,
            maas: null,
            ucretsiz_ay: null,
          },
          satirlar: [],
        }),
      ),
    );
    adresteCiz('/hakedis/2026-11', 'ortak');
    expect(
      await screen.findByText('Bu ayda satır yok.', {}, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aylık hakediş');
  });

  it('hata olunca başlık kalır ve hata görünür', async () => {
    sunucu.use(
      http.get('*/api/v1/hakedis', () =>
        HttpResponse.json({ kod: 'sunucu-hatasi', mesaj: 'Sorun oldu.' }, { status: 500 }),
      ),
    );
    adresteCiz('/hakedis/2026-11', 'ortak');
    expect(await screen.findByRole('alert', {}, { timeout: 4000 })).toHaveTextContent(
      'Hakediş bilgileriniz gelmedi.',
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aylık hakediş');
    expect(screen.getByText('Bu ayki hakedişim nereden geldi?')).toBeInTheDocument();
  });
});
