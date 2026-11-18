import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { TasarimSaglayici, markaSec } from '@/tasarim';
import i18n from './i18n';
import { yonlendirici } from './yonlendirici';

export function sorguIstemcisiOlustur(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: !import.meta.env.DEV,
      },
    },
  });
}

/** Uygulamanın bütün sağlayıcıları: sorgu, tasarım, çeviri ve yönlendirici. */
export function Saglayicilar() {
  const [istemci] = useState(sorguIstemcisiOlustur);
  const [marka] = useState(() => markaSec(window.location.hostname));
  return (
    <QueryClientProvider client={istemci}>
      <TasarimSaglayici marka={marka}>
        <I18nextProvider i18n={i18n}>
          <RouterProvider router={yonlendirici} />
        </I18nextProvider>
      </TasarimSaglayici>
    </QueryClientProvider>
  );
}
