import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  type AnyRoute,
  type ErrorComponentProps,
  type RouterHistory,
} from '@tanstack/react-router';
import { Suspense } from 'react';
import { HataDurumu } from '@/katalog/HataDurumu';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import {
  ADRESLER,
  AY_BICIMI,
  BULUNAMADI_KIMLIGI,
  type AdresTanimi,
  type OzellikAdi,
} from './adresler';
import { KokDuzen } from './kabuk/KokDuzen';
import { ozellikBileseni } from './ozellikYukleyici';
import { useYerlesim } from './hooks/useYerlesim';

/**
 * Yönlendirici.
 *
 * Rota ağacı yalnız `adresler.ts` tablosundan kurulur. Burada yol yazılmaz.
 * Her rota kendi özelliğinin sayfasını gerektiğinde yükler.
 * Rol denetimi yoktur. Veri kapsamını sunucu belirler.
 */

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /** Adres tablosundaki kimlik. */
    adresKimligi?: string;
    /** Giriş istemeyen ve menüsüz açılan ekran. */
    acik?: boolean;
  }
}

/** Özelliğin sayfasını tembel yükleyen rota bileşenini kurar. */
function sayfaKur(ozellik: OzellikAdi, kimlik: string) {
  return function OzellikSayfasi() {
    // Yerleşim değişince öteki kabuğun parçası ilk kez o an indirilir.
    const Sayfa = ozellikBileseni(ozellik, useYerlesim());
    return (
      <Suspense fallback={<YukleniyorDurumu />}>
        <Sayfa adresKimligi={kimlik} />
      </Suspense>
    );
  };
}

const BulunamadiSayfasi = sayfaKur('hata', BULUNAMADI_KIMLIGI);

function HataSayfasi({ reset }: ErrorComponentProps) {
  return <HataDurumu tekrarDene={reset} />;
}

/** `$ay` parametresi `2026-11` biçiminde değilse bulunamadı ekranı açılır. */
function ayiDenetle({ params }: { params: Record<string, string> }) {
  if ('ay' in params && !AY_BICIMI.test(params.ay)) {
    throw notFound();
  }
}

const kokRota = createRootRoute({
  component: KokDuzen,
  notFoundComponent: BulunamadiSayfasi,
  errorComponent: HataSayfasi,
});

function rotaKur(adres: AdresTanimi): AnyRoute {
  return createRoute({
    getParentRoute: () => kokRota,
    path: adres.yol,
    staticData: { adresKimligi: adres.kimlik, acik: adres.acik === true },
    beforeLoad: ayiDenetle,
    component: sayfaKur(adres.ozellik, adres.kimlik),
  });
}

const rotaAgaci = kokRota.addChildren(ADRESLER.map(rotaKur));

export function yonlendiriciOlustur(gecmis?: RouterHistory) {
  return createRouter({
    routeTree: rotaAgaci,
    history: gecmis,
    defaultNotFoundComponent: BulunamadiSayfasi,
    defaultErrorComponent: HataSayfasi,
    defaultPendingComponent: YukleniyorDurumu,
    scrollRestoration: true,
    /*
     * Kaydırma yeri yola göre saklanır, arama parametrelerine göre değil.
     * Süzgeç ya da sekme değişince sayfa başa kaymaz. Yeni bir sayfaya geçince başa gider.
     */
    getScrollRestorationKey: (konum) => konum.pathname,
  });
}

export const yonlendirici = yonlendiriciOlustur();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof yonlendirici;
  }
}
