import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { OturumPortuSaglayici, type Oturum, type OturumPortu } from '@/baglanti/oturum';

/** Testler için bellekte çalışan oturum portu. Ekran oturumu API'den okur. */
function sahteOturumPortu(oturum: Oturum | null): OturumPortu {
  return {
    mevcutOturum: () => Promise.resolve(oturum),
    girisYap: () => Promise.reject(new Error('Testte giriş yapılmaz.')),
    cikisYap: () => Promise.resolve(),
    csrfBelirteci: () => null,
  };
}

export function testSorguIstemcisi(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

/** Sorgu istemcisi ve oturum sağlayıcısıyla sarar. `renderHook` için kullanılır. */
export function sarmalayiciKur(istemci: QueryClient = testSorguIstemcisi()) {
  return function Sarmalayici({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={istemci}>
        <OturumPortuSaglayici port={sahteOturumPortu(null)}>{children}</OturumPortuSaglayici>
      </QueryClientProvider>
    );
  };
}

/** Bir parçayı yönlendirici, sorgu istemcisi ve sahte oturumla çizer. */
export function yonlendiriciIleCiz(icerik: ReactNode, { yol = '/profil' }: { yol?: string } = {}) {
  const kok = createRootRoute({ component: () => <>{icerik}</> });
  const yonlendirici = createRouter({
    routeTree: kok,
    history: createMemoryHistory({ initialEntries: [yol] }),
  });
  const istemci = testSorguIstemcisi();
  return render(
    <QueryClientProvider client={istemci}>
      <OturumPortuSaglayici port={sahteOturumPortu(null)}>
        <RouterProvider router={yonlendirici} />
      </OturumPortuSaglayici>
    </QueryClientProvider>,
  );
}
