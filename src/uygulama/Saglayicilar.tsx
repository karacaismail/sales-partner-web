import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
  keepPreviousData,
} from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { ApiHatasi } from '@/baglanti/api/istemci';
import { OTURUM_SORGU_ANAHTARI } from '@/baglanti/oturum';
import { TasarimSaglayici, markaSec } from '@/tasarim';
import i18n from './i18n';
import { yonlendirici } from './yonlendirici';

function oturumKapandiMi(hata: unknown): boolean {
  return hata instanceof ApiHatasi && hata.durum === 401;
}

/**
 * Sorgu istemcisini kurar.
 * Bir istek 401 alırsa oturum sayfanın ortasında kapanmıştır.
 * Bu durumda istemci oturum sorgusunu yeniden okur. Oturum yoksa koruma giriş sayfasını açar.
 * Uyarlayıcı dönüş adresini saklar. Giriş bitince kullanıcı aynı sayfaya döner.
 */
export function sorguIstemcisiOlustur(): QueryClient {
  const oturumuYenile = () => {
    void istemci.invalidateQueries({ queryKey: OTURUM_SORGU_ANAHTARI });
  };
  const istemci: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (hata, sorgu) => {
        // Oturum sorgusunun kendi hatası yeniden okumayı tetiklemez. Yoksa döngü olur.
        if (sorgu.queryKey[0] === OTURUM_SORGU_ANAHTARI[0]) return;
        if (oturumKapandiMi(hata)) oturumuYenile();
      },
    }),
    mutationCache: new MutationCache({
      onError: (hata) => {
        if (oturumKapandiMi(hata)) oturumuYenile();
      },
    }),
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: !import.meta.env.DEV,
        /*
         * Süzgeç ya da seçim değişince yeni veri gelene kadar eski veri ekranda kalır.
         * Böylece ekran "Yükleniyor" durumuna düşmez ve sayfa yeniden yüklenmiş gibi görünmez.
         */
        placeholderData: keepPreviousData,
      },
    },
  });
  return istemci;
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
