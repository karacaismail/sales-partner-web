import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { OzellikAdi } from '@/uygulama/adresler';

/**
 * Özellik sayfalarını gerektiğinde yükler.
 *
 * Her özellik `src/ozellik/<ad>/index.tsx` dosyasında varsayılan dışa aktarımla
 * bir sayfa bileşeni verir. Sayfa `adresKimligi` özelliğini alır.
 */
export interface OzellikSayfasiOzellikleri {
  adresKimligi: string;
}

type OzellikModulu = { default: ComponentType<OzellikSayfasiOzellikleri> };
type OzellikBileseni = LazyExoticComponent<ComponentType<OzellikSayfasiOzellikleri>>;

const yukleyiciler = import.meta.glob<OzellikModulu>('../ozellik/*/index.tsx');
const onbellek = new Map<OzellikAdi, OzellikBileseni>();

function yukleyiciBul(ozellik: OzellikAdi): () => Promise<OzellikModulu> {
  const yukleyici = yukleyiciler[`../ozellik/${ozellik}/index.tsx`];
  if (!yukleyici) {
    throw new Error(`"${ozellik}" özelliğinin index.tsx dosyası yok.`);
  }
  return yukleyici;
}

/** Özelliğin tembel yüklenen sayfa bileşenini döner. Aynı özellik için aynı bileşeni verir. */
export function ozellikBileseni(ozellik: OzellikAdi): OzellikBileseni {
  let bilesen = onbellek.get(ozellik);
  if (!bilesen) {
    bilesen = lazy(yukleyiciBul(ozellik));
    onbellek.set(ozellik, bilesen);
  }
  return bilesen;
}

/** Sayfa açılmadan önce özelliğin kodunu indirir. */
export function ozellikOnYukle(ozellik: OzellikAdi): Promise<unknown> {
  return yukleyiciBul(ozellik)();
}
