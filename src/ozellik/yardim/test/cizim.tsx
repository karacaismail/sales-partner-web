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

/** Testler için bellekte çalışan oturum portu. */
function sahteOturumPortu(oturum: Oturum | null): OturumPortu {
  return {
    mevcutOturum: () => Promise.resolve(oturum),
    girisYap: () => Promise.reject(new Error('Testte giriş yapılmaz.')),
    cikisYap: () => Promise.resolve(),
    csrfBelirteci: () => null,
  };
}

/** Yardım ekranını yönlendirici, sorgu istemcisi ve sahte oturumla çizer. */
export function yardimCiz(icerik: ReactNode, { oturum = null }: { oturum?: Oturum | null } = {}) {
  const kok = createRootRoute({ component: () => <>{icerik}</> });
  const yonlendirici = createRouter({
    routeTree: kok,
    history: createMemoryHistory({ initialEntries: ['/yardim'] }),
  });
  const istemci = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={istemci}>
      <OturumPortuSaglayici port={sahteOturumPortu(oturum)}>
        <RouterProvider router={yonlendirici} />
      </OturumPortuSaglayici>
    </QueryClientProvider>,
  );
}
