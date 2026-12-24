import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  useMatch,
  type AnyRoute,
  type ErrorComponentProps,
  type RouterHistory,
} from '@tanstack/react-router';
import { Suspense, type ReactElement } from 'react';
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

type SayfaBileseni = () => ReactElement;

const ozellikSayfalari = new Map<OzellikAdi, SayfaBileseni>();

/**
 * Özelliğin sayfasını tembel yükleyen rota bileşenini verir.
 *
 * Aynı özelliğin bütün adresleri aynı bileşeni kullanır. Örneğin "/musteriler" ve
 * "/musteriler/IST-0001" tek bir sayfadır. Adres bu ikisi arasında değişince sayfa
 * sökülüp yeniden kurulmaz: liste, kaydırma yeri ve yazılan metin yerinde kalır.
 * Sayfa hangi adreste olduğunu etkin rotadan okur.
 */
function sayfaKur(ozellik: OzellikAdi, sabitKimlik?: string): SayfaBileseni {
  if (sabitKimlik !== undefined) return sayfaUret(ozellik, sabitKimlik);
  let sayfa = ozellikSayfalari.get(ozellik);
  if (!sayfa) {
    sayfa = sayfaUret(ozellik);
    ozellikSayfalari.set(ozellik, sayfa);
  }
  return sayfa;
}

function sayfaUret(ozellik: OzellikAdi, sabitKimlik?: string): SayfaBileseni {
  return function OzellikSayfasi() {
    const etkinKimlik = useMatch({
      strict: false,
      select: (eslesme) => eslesme.staticData.adresKimligi,
    });
    // Yerleşim değişince öteki kabuğun parçası ilk kez o an indirilir.
    const Sayfa = ozellikBileseni(ozellik, useYerlesim());
    return (
      <Suspense fallback={<YukleniyorDurumu />}>
        <Sayfa adresKimligi={sabitKimlik ?? etkinKimlik ?? BULUNAMADI_KIMLIGI} />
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
    component: sayfaKur(adres.ozellik),
  });
}

const rotaAgaci = kokRota.addChildren(ADRESLER.map(rotaKur));

/**
 * Bir yolun "ekran kökü". Aynı kökteki adresler aynı ekranın durumlarıdır.
 * Örnek: "/yonetim/ortaklar" ve "/yonetim/ortaklar/istoc-cozum-04" aynı ekrandır.
 */
export function ekranKoku(yol: string): string {
  const parcalar = yol.split('/').filter(Boolean);
  return parcalar[0] === 'yonetim' ? parcalar.slice(0, 2).join('/') : (parcalar[0] ?? '');
}

export function yonlendiriciOlustur(gecmis?: RouterHistory) {
  const yonlendirici = createRouter({
    routeTree: rotaAgaci,
    // Yayın kök yolu. GitHub Pages'te `/sales-partner-web`, yerelde `/`.
    // Frappe içinde dosyalar `/assets/...`, sayfalar `/panel` altındadır. O derleme kökü ayrıca verir.
    basepath:
      (import.meta.env.VITE_ADRES_KOKU ?? import.meta.env.BASE_URL).replace(/\/$/, '') || '/',
    history: gecmis,
    defaultNotFoundComponent: BulunamadiSayfasi,
    defaultErrorComponent: HataSayfasi,
    defaultPendingComponent: YukleniyorDurumu,
    scrollRestoration: true,
    /*
     * Kaydırma yeri ekran köküne göre saklanır.
     * Süzgeç, sekme ya da seçim değişince sayfa başa kaymaz. Başka bir ekrana geçince başa gider.
     */
    getScrollRestorationKey: (konum) => ekranKoku(konum.pathname),
  });

  /*
   * Aynı ekranın içinde bir durum değişince sayfa başa kaymaz.
   * Örneğin listeden bir kişi seçmek, süzgeç ya da sekme değiştirmek sayfayı zıplatmaz.
   * Bağlantı kendi isteğini açıkça verirse o geçerlidir.
   */
  const asilKayit = yonlendirici.commitLocation;
  yonlendirici.commitLocation = (sonraki) =>
    asilKayit({
      ...sonraki,
      resetScroll:
        sonraki.resetScroll ??
        ekranKoku(yonlendirici.state.location.pathname) !== ekranKoku(sonraki.pathname),
    });

  return yonlendirici;
}

export const yonlendirici = yonlendiriciOlustur();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof yonlendirici;
  }
}
