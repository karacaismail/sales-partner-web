import { yonetimRoluMu, type Rol } from '@/baglanti/oturum';
import { adresGorunurMu } from '@/ozellik/giris/rolGezinmesi';
import { adresBul } from '@/uygulama/adresler';

/**
 * Telefon ve masaüstü kabuğunun ortak gezinme modeli.
 *
 * Yollar yalnız `adresler.ts` tablosundan okunur.
 * Etiket anahtarları açık yazılır. Böylece çeviri denetimi her anahtarı görür.
 * Menü yalnız rolün görebileceği adresleri gösterir. Bu bir kolaylıktır.
 * Yetkiyi sunucu denetler. Rol listesi `src/ozellik/giris/rolGezinmesi.ts` dosyasındadır.
 */

export type Cevirmen = (anahtar: string) => string;

export interface GezinmeOgesi {
  /** Adres tablosundaki kimlik. */
  kimlik: string;
  /** Açılacak yol. */
  yol: string;
  etiket: string;
}

export interface TelefonSekmesi {
  kimlik: string;
  /** `null` ise sekme "Daha fazla" listesini açar. */
  yol: string | null;
  etiket: string;
}

export interface GezinmeModeli {
  telefonSekmeleri: TelefonSekmesi[];
  dahaFazla: GezinmeOgesi[];
  masaustuAna: GezinmeOgesi[];
  yonetim: GezinmeOgesi[];
  genel: GezinmeOgesi[];
}

export const DAHA_FAZLA_KIMLIGI = 'daha-fazla';

/** Yönetim grubunu görenler: Sahip, Muhasebe ve Operasyon. */
export function personelMi(rol: Rol): boolean {
  return yonetimRoluMu(rol);
}

export function rolAdi(rol: Rol, t: Cevirmen): string {
  switch (rol) {
    case 'sahip':
      return t('ortak:roller.sahip');
    case 'muhasebe':
      return t('ortak:roller.muhasebe');
    case 'operasyon':
      return t('ortak:roller.operasyon');
    case 'ag-lideri':
      return t('ortak:roller.agLideri');
    case 'ortak':
      return t('ortak:roller.ortak');
  }
}

/** Kimlikten yolu bulur. `$ay` parametresini seçili ayla doldurur. */
function yolBul(kimlik: string, ay: string): string {
  const adres = adresBul(kimlik);
  if (!adres) {
    throw new Error(`Adres tablosunda "${kimlik}" yok.`);
  }
  return adres.yol.replace('$ay', ay);
}

function oge(kimlik: string, etiket: string, ay: string): GezinmeOgesi {
  return { kimlik, yol: yolBul(kimlik, ay), etiket };
}

export function gezinmeModeli(rol: Rol, t: Cevirmen, ay: string): GezinmeModeli {
  const bugun = oge('bugun', t('ortak:gezinme.bugun'), ay);
  const hakedis = oge('hakedis-aylar', t('ortak:gezinme.hakedis'), ay);
  const musteriler = oge('musteriler', t('ortak:gezinme.musteriler'), ay);
  const baglantilar = oge('baglantilar', t('ortak:gezinme.baglantilar'), ay);
  const odemeler = oge('odemeler', t('ortak:gezinme.odemeler'), ay);
  const belgeler = oge('belgeler', t('ortak:gezinme.belgeler'), ay);

  const gorunur = <T extends { kimlik: string }>(ogeler: T[]): T[] =>
    ogeler.filter((o) => adresGorunurMu(rol, o.kimlik));
  const ag = gorunur([oge('ag', t('ortak:gezinme.ag'), ay)]);

  const yonetim = personelMi(rol)
    ? gorunur([
        oge('yonetim-ozet', t('ortak:gezinme.yonetimOzet'), ay),
        oge('yonetim-kararlar', t('ortak:gezinme.yonetimKararlar'), ay),
        oge('yonetim-ay-kapanisi', t('ortak:gezinme.yonetimAyKapanisi'), ay),
        oge('yonetim-odemeler', t('ortak:gezinme.yonetimOdemeler'), ay),
        oge('yonetim-vergi', t('ortak:gezinme.yonetimVergi'), ay),
        oge('yonetim-ortaklar', t('ortak:gezinme.yonetimOrtaklar'), ay),
        oge('yonetim-turler', t('ortak:gezinme.yonetimTurler'), ay),
        oge('yonetim-senaryolar', t('ortak:gezinme.yonetimSenaryolar'), ay),
        oge('yonetim-karlilik', t('ortak:gezinme.yonetimKarlilik'), ay),
      ])
    : [];

  const genel = gorunur([
    oge('asistan', t('ortak:gezinme.asistan'), ay),
    oge('yardim', t('ortak:gezinme.yardim'), ay),
    oge('profil', t('ortak:gezinme.profil'), ay),
  ]);

  // Ağı görmeyen rolde telefonun üçüncü sekmesi "Ödemeler" olur.
  const ucuncuSekme: GezinmeOgesi | undefined = ag[0]
    ? oge('ag', t('ortak:gezinme.agim'), ay)
    : gorunur([odemeler])[0];
  const isler = gorunur([musteriler, baglantilar, odemeler, belgeler]);

  return {
    telefonSekmeleri: [
      bugun,
      hakedis,
      ...(ucuncuSekme ? [ucuncuSekme] : []),
      { kimlik: DAHA_FAZLA_KIMLIGI, yol: null, etiket: t('ortak:kabuk.dahaFazla') },
    ],
    dahaFazla: [...isler.filter((o) => o.kimlik !== ucuncuSekme?.kimlik), ...yonetim, ...genel],
    masaustuAna: [...gorunur([bugun, hakedis]), ...ag, ...isler],
    yonetim,
    genel,
  };
}
