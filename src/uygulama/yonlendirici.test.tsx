import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OturumPortuSaglayici, type Oturum } from '@/baglanti/oturum';
import { ADRESLER } from './adresler';
import { testSorguIstemcisi } from './test/cizim';
import { matchMediaKur } from './test/matchMediaTaklidi';
import { ornekOturum, sahteOturumPortu } from './test/sahteOturum';
import { yonlendiriciOlustur } from './yonlendirici';

function ac(yol: string, oturum: Oturum | null = ornekOturum('sahip')) {
  matchMediaKur(320);
  const yonlendirici = yonlendiriciOlustur(createMemoryHistory({ initialEntries: [yol] }));
  render(
    <QueryClientProvider client={testSorguIstemcisi()}>
      <OturumPortuSaglayici port={sahteOturumPortu(oturum)}>
        <RouterProvider router={yonlendirici} />
      </OturumPortuSaglayici>
    </QueryClientProvider>,
  );
  return yonlendirici;
}

describe('yönlendirici', () => {
  it('adres tablosundaki her yol için bir rota kurar', () => {
    const yonlendirici = yonlendiriciOlustur(createMemoryHistory());
    const yollar = Object.values(yonlendirici.routesById)
      .map((r) => r.fullPath)
      .filter(Boolean);
    for (const adres of ADRESLER) {
      expect(yollar, adres.kimlik).toContain(adres.yol);
    }
  });

  it('sayfayı kabuk içinde açar ve sayfa adını yazar', async () => {
    ac('/hakedis');
    expect(await screen.findByRole('heading', { level: 1, name: 'Aylar' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Ana sekmeler' })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Aylar | Satış Ortaklığı'));
  });

  it('geçersiz ayda bulunamadı ekranını gösterir', async () => {
    ac('/hakedis/2026-13');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sayfa bulunamadı' }),
    ).toBeInTheDocument();
  });

  it('bilinmeyen adreste bulunamadı ekranını gösterir', async () => {
    ac('/boyle-bir-sayfa-yok');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sayfa bulunamadı' }),
    ).toBeInTheDocument();
  });

  it('açık adres kabuksuz açılır', async () => {
    ac('/giris', null);
    expect(await screen.findByRole('heading', { level: 1, name: 'Giriş' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Ana sekmeler' })).not.toBeInTheDocument();
  });

  it('oturum yoksa giriş adresine yönlendirir', async () => {
    const yonlendirici = ac('/hakedis', null);
    await waitFor(() => expect(yonlendirici.state.location.pathname).toBe('/giris'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Giriş' })).toBeInTheDocument();
  });

  it('içeriğe geçiş bağlantısı vardır', async () => {
    ac('/');
    expect(await screen.findByRole('link', { name: 'Ana içeriğe geçin' })).toHaveAttribute(
      'href',
      '#ana-icerik',
    );
  });
});
