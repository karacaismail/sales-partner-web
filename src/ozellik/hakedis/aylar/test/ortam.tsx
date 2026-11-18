import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router';
import { render } from '@testing-library/react';
import type { FunctionComponent } from 'react';
import { OturumPortuSaglayici, type Oturum, type OturumPortu, type Rol } from '@/baglanti/oturum';

/**
 * Yalnız bu klasörün testleri içindir.
 * Katman kuralı özellik testlerinin `uygulama/test` yardımcılarını almasına izin vermez.
 * Bu yüzden küçük bir sorgu istemcisi, sahte oturum ve yönlendirici burada kurulur.
 */

function sahteOturum(rol: Rol): Oturum {
  return {
    kullanici: { ad: 'Deneme Kişi', eposta: 'deneme@ornek.com' },
    roller: [rol],
    aktifRol: rol,
    ortakKodu: rol === 'ortak' ? 'istoc-cozum-05' : null,
    proje: 'istoc',
  };
}

function sahtePort(oturum: Oturum): OturumPortu {
  return {
    mevcutOturum: () => Promise.resolve(oturum),
    girisYap: () => Promise.resolve(oturum),
    cikisYap: () => Promise.resolve(),
    csrfBelirteci: () => null,
  };
}

/** Bir bileşeni verilen adreste, sorgu istemcisi ve sahte oturumla çizer. */
export function adresteCiz(Bilesen: FunctionComponent, yol: string, rol: Rol = 'ortak') {
  const yonlendirici = createRouter({
    routeTree: createRootRoute({ component: Bilesen }),
    history: createMemoryHistory({ initialEntries: [yol] }),
  });
  const istemci = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={istemci}>
      <OturumPortuSaglayici port={sahtePort(sahteOturum(rol))}>
        <RouterProvider router={yonlendirici} />
      </OturumPortuSaglayici>
    </QueryClientProvider>,
  );
  return yonlendirici;
}

/** Ekran genişliğini sabitler. VeriGorunumu 1024 piksel sorgusunu okur. */
export function genislikSabitle(genislik: number): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (sorgu: string) => {
      const enAz = /min-width:\s*(\d+)px/.exec(sorgu);
      return {
        matches: enAz ? genislik >= Number(enAz[1]) : false,
        media: sorgu,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      };
    },
  });
}
