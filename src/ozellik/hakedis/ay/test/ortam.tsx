import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { ornekRolSec } from '@/baglanti/api/mock/oturumSecimi';
import { OturumPortuSaglayici, type Oturum, type OturumPortu, type Rol } from '@/baglanti/oturum';
import { AySayfasi } from './AySayfasi';

/**
 * Bu ekranın testleri için küçük ortam.
 * Özellik klasörü uygulama test yardımcılarını içe aktaramaz. Bu yüzden ortam burada kurulur.
 */

function oturum(rol: Rol): Oturum {
  return {
    kullanici: { ad: 'Deneme Kişi', eposta: 'deneme@ornek.test' },
    roller: [rol],
    aktifRol: rol,
    ortakKodu: rol === 'ortak' ? 'istoc-cozum-05' : null,
    proje: 'istoc',
  };
}

function sahtePort(rol: Rol): OturumPortu {
  const mevcut = oturum(rol);
  return {
    mevcutOturum: () => Promise.resolve(mevcut),
    girisYap: () => Promise.resolve(mevcut),
    cikisYap: () => Promise.resolve(),
    csrfBelirteci: () => null,
  };
}

/** Örnek API'nin rolünü ve oturumun rolünü birlikte seçer. Sarmalayıcı döndürür. */
export function rolSarmalayicisi(rol: Rol) {
  ornekRolSec(rol);
  const istemci = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const port = sahtePort(rol);
  return function Sarmalayici({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={istemci}>
        <OturumPortuSaglayici port={port}>{children}</OturumPortuSaglayici>
      </QueryClientProvider>
    );
  };
}

/**
 * Ekranı verilen adreste çizer.
 * `ayRotasi` yanlışsa yalnız kök rota kurulur. Böylece parametresiz açılış da sınanır.
 */
export function adresteCiz(yol: string, rol: Rol, ayRotasi = true) {
  const Sarmalayici = rolSarmalayicisi(rol);
  const kok = ayRotasi ? createRootRoute() : createRootRoute({ component: AySayfasi });
  const agac = ayRotasi
    ? kok.addChildren([
        createRoute({ getParentRoute: () => kok, path: '/hakedis/$ay', component: AySayfasi }),
      ])
    : kok;
  const yonlendirici = createRouter({
    routeTree: agac,
    history: createMemoryHistory({ initialEntries: [yol] }),
  });
  return render(
    <Sarmalayici>
      <RouterProvider router={yonlendirici} />
    </Sarmalayici>,
  );
}
