import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import type { Sema } from '@/baglanti/api';
import { ay, tarihGunu, tutar, yuzde } from '@/uygulama/bicim';
import { useOzetSorgusu } from './model';

/**
 * "Bugün" ekranının görünüm modeli.
 *
 * Sunucunun özetini ekran cümlelerine çevirir. Hesap yapmaz.
 * Tutarlar yalnız biçimlenir. Sıra sunucudan geldiği gibi kalır.
 */

const TUTAR_YERI = '{{tutar}}';

/** Ekrandaki tek cümle. Tutarlı cümlede tutarın yeri `{{tutar}}` ile gösterilir. */
export type Cumle =
  { tur: 'metin'; metin: string } | { tur: 'tutar'; kalip: string; deger: number };

export interface Yapilacak {
  no: number;
  metin: string;
  adres: string | null;
}

export interface HareketSatiri {
  anahtar: string;
  baslik: string;
  /** "YYYY-AA-GG" biçiminde tarih. */
  tarih: string | null;
  etiket: { tur: 'geri_alma' | 'duzeltme'; metin: string } | null;
  katki: string | null;
  cumleler: Cumle[];
  adres: string | null;
}

export interface IkinciBolum {
  baslik: string;
  /** Terimin ilk geçtiği yerdeki kısa açıklama. */
  aciklama: string[];
  cumleler: Cumle[];
}

export interface OrtakGorunumu {
  tur: 'ortak';
  bicim: Sema<'OdemeBicimi'>;
  cevapBasligi: string;
  cevap: Cumle[];
  ikinci: IkinciBolum | null;
  yapilacaklar: { baslik: string; bos: string; isler: Yapilacak[] };
  hareketler: {
    baslik: string;
    bos: string;
    satirlar: HareketSatiri[];
    hepsi: { metin: string; adres: string };
  };
}

export interface BordroYokGorunumu {
  tur: 'bordroYok';
  baslik: string;
  aciklama: string;
}

export interface YonetimGorunumu {
  tur: 'yonetim';
  cevapBasligi: string;
  cevap: Cumle[];
  baglanti: { metin: string; adres: string };
}

export type BugunGorunumu = OrtakGorunumu | BordroYokGorunumu | YonetimGorunumu;

export type BugunDurumu =
  | { durum: 'yukleniyor' }
  | { durum: 'hata'; tekrarDene: () => void }
  | { durum: 'hazir'; gorunum: BugunGorunumu };

/** Cümlenin düz metni. Testler ve ekran okuyucu metni kullanır. */
export function cumleMetni(cumle: Cumle): string {
  return cumle.tur === 'metin' ? cumle.metin : cumle.kalip.replace(TUTAR_YERI, tutar(cumle.deger));
}

function metin(m: string): Cumle {
  return { tur: 'metin', metin: m };
}

function tutarli(kalip: string, deger: number): Cumle {
  return { tur: 'tutar', kalip, deger };
}

/** Çeviri tutarın yerini `{{tutar}}` olarak bırakır. Tutarı TutarCumlesi yazar. */
const YER = { tutar: TUTAR_YERI };

function yapilacaklar(t: TFunction, o: Sema<'OrtakOzeti'>): OrtakGorunumu['yapilacaklar'] {
  return {
    baslik: t('bugun:yapilacaklar.baslik'),
    bos: t('bugun:yapilacaklar.bos'),
    isler: o.yapilacaklar.map((y) => ({ no: y.no, metin: y.metin, adres: y.adres })),
  };
}

function hareketCumleleri(t: TFunction, h: Sema<'HakedisHareketi'>): Cumle[] {
  switch (h.satir_turu) {
    case 'hakedis':
      return [tutarli(t('bugun:hareketler.kazanc', YER), h.hakedis)];
    case 'geri_alma':
      return [
        tutarli(t('bugun:hareketler.satirTutari', YER), h.hakedis),
        metin(t('bugun:hareketler.geriAlmaAciklamasi')),
      ];
    case 'duzeltme':
      return [
        tutarli(t('bugun:hareketler.satirTutari', YER), h.hakedis),
        metin(t('bugun:hareketler.duzeltmeAciklamasi')),
      ];
  }
}

function hareketEtiketi(t: TFunction, tur: Sema<'SatirTuru'>): HareketSatiri['etiket'] {
  if (tur === 'geri_alma') return { tur, metin: t('bugun:hareketler.geriAlma') };
  if (tur === 'duzeltme') return { tur, metin: t('bugun:hareketler.duzeltme') };
  return null;
}

function hareketBolumu(
  t: TFunction,
  satirlar: HareketSatiri[],
  baslik: string,
  bos: string,
): OrtakGorunumu['hareketler'] {
  return {
    baslik,
    bos,
    satirlar,
    hepsi: { metin: t('bugun:hareketler.hepsi'), adres: '/hakedis' },
  };
}

function nakitGorunumu(t: TFunction, o: Sema<'OrtakOzeti'>): OrtakGorunumu {
  const seviye: Cumle[] = [tutarli(t('bugun:seviye.tahsilat', YER), o.tahsilat)];
  const oranVar = o.oran !== null;
  if (o.oran !== null) seviye.push(metin(t('bugun:seviye.oran', { oran: yuzde(o.oran) })));
  if (o.sonraki_seviye_kalan !== null) {
    seviye.push(tutarli(t('bugun:seviye.sonrakiKalan', YER), o.sonraki_seviye_kalan));
    if (o.sonraki_oran !== null) {
      seviye.push(metin(t('bugun:seviye.sonrakiOran', { oran: yuzde(o.sonraki_oran) })));
    }
  } else if (oranVar) {
    seviye.push(metin(t('bugun:seviye.enUst')));
  }
  const satirlar = o.son_hareketler.map((h): HareketSatiri => ({
    anahtar: h.id,
    baslik: h.musteri_adi ?? t('bugun:hareketler.gizliMusteri'),
    tarih: h.tarih,
    etiket: hareketEtiketi(t, h.satir_turu),
    katki: h.katki === 'tanistir' ? t('bugun:hareketler.tanistir') : t('bugun:hareketler.kapatir'),
    cumleler: hareketCumleleri(t, h),
    adres: `/hakedis/${h.ay}/satir/${h.no}`,
  }));
  return {
    tur: 'ortak',
    bicim: o.odeme_bicimi,
    cevapBasligi: ay(o.ay),
    cevap: [
      tutarli(t('bugun:nakit.kazanc', YER), o.bu_ay_hakedis),
      metin(t('bugun:nakit.odemeGunu', { tarih: tarihGunu(o.odeme_tarihi) })),
    ],
    ikinci: {
      baslik: t('bugun:seviye.baslik'),
      aciklama: oranVar
        ? [t('bugun:seviye.aciklama1'), t('bugun:seviye.aciklama2'), t('bugun:seviye.aciklama3')]
        : [],
      cumleler: seviye,
    },
    yapilacaklar: yapilacaklar(t, o),
    hareketler: hareketBolumu(t, satirlar, t('bugun:hareketler.baslik'), t('bugun:hareketler.bos')),
  };
}

function bordroGorunumu(
  t: TFunction,
  o: Sema<'OrtakOzeti'>,
  b: Sema<'BordroOzeti'>,
): OrtakGorunumu {
  const kota: Cumle[] = [
    tutarli(t('bugun:bordro.ciro', YER), b.ciro),
    tutarli(t('bugun:bordro.kota', YER), b.kota),
  ];
  if (b.kota_tamam) {
    kota.push(
      metin(t('bugun:bordro.kotaTamam')),
      tutarli(t('bugun:bordro.prim', YER), b.prim),
      metin(t('bugun:bordro.primBordroda')),
    );
  } else {
    if (b.kotaya_kalan !== null) {
      kota.push(tutarli(t('bugun:bordro.kotayaKalan', YER), b.kotaya_kalan));
    }
    kota.push(metin(t('bugun:bordro.kotaDolarsa')));
  }
  const satirlar = b.son_aylar.map((k): HareketSatiri => ({
    anahtar: k.ay,
    baslik: ay(k.ay),
    tarih: null,
    etiket: null,
    katki: null,
    cumleler: [
      tutarli(t('bugun:bordro.ayMaasi', YER), k.maas),
      tutarli(t('bugun:bordro.ayPrimi', YER), k.prim),
    ],
    adres: `/hakedis/${k.ay}`,
  }));
  return {
    tur: 'ortak',
    bicim: o.odeme_bicimi,
    cevapBasligi: ay(o.ay),
    cevap: [
      tutarli(t('bugun:bordro.maas', YER), b.maas),
      metin(t('bugun:bordro.odemeGunu', { tarih: tarihGunu(o.odeme_tarihi) })),
    ],
    ikinci: {
      baslik: t('bugun:bordro.kotaBasligi'),
      aciklama: [t('bugun:bordro.kotaAciklamasi')],
      cumleler: kota,
    },
    yapilacaklar: yapilacaklar(t, o),
    hareketler: hareketBolumu(
      t,
      satirlar,
      t('bugun:bordro.sonAylarBasligi'),
      t('bugun:hareketler.bos'),
    ),
  };
}

function odulCumleleri(t: TFunction, odul: Sema<'UcretsizKullanimOdulu'>): Cumle[] {
  const musteri = odul.musteri_adi;
  switch (odul.durum) {
    case 'kazandi':
      return [
        metin(t('bugun:ucretsiz.kazandi1', { musteri })),
        metin(t('bugun:ucretsiz.kazandi2', { sayi: odul.tavsiye_eden_ucretsiz_ay })),
      ];
    case 'kosul_yok':
      return [
        metin(t('bugun:ucretsiz.kosulYok1', { musteri })),
        metin(t('bugun:ucretsiz.kosulYok2')),
      ];
    case 'sinir_doldu':
      return [
        metin(t('bugun:ucretsiz.sinirDoldu1', { musteri })),
        metin(t('bugun:ucretsiz.sinirDoldu2')),
        metin(t('bugun:ucretsiz.sinirDoldu3')),
      ];
    case 'bekliyor':
      return [metin(t('bugun:ucretsiz.bekliyor', { musteri }))];
  }
}

const BOS_UCRETSIZ: Sema<'UcretsizKullanimOzeti'> = {
  bu_ay_ucretsiz_ay: 0,
  toplam_ucretsiz_ay: 0,
  bekleyen_tavsiye: 0,
  son_oduller: [],
};

/** Mevcut müşteri: ödül nakit değildir. Bu görünümde hiçbir tutar yer almaz. */
function ucretsizGorunumu(
  t: TFunction,
  o: Sema<'OrtakOzeti'>,
  u: Sema<'UcretsizKullanimOzeti'>,
): OrtakGorunumu {
  const satirlar = u.son_oduller.map((odul): HareketSatiri => ({
    anahtar: `${odul.musteri_kodu}-${odul.tarih}`,
    baslik: odul.musteri_adi,
    tarih: odul.tarih,
    etiket: null,
    katki: null,
    cumleler: odulCumleleri(t, odul),
    adres: null,
  }));
  return {
    tur: 'ortak',
    bicim: o.odeme_bicimi,
    cevapBasligi: ay(o.ay),
    cevap: [
      metin(t('bugun:ucretsiz.toplam', { sayi: u.toplam_ucretsiz_ay })),
      metin(
        u.bu_ay_ucretsiz_ay > 0
          ? t('bugun:ucretsiz.buAy', { sayi: u.bu_ay_ucretsiz_ay })
          : t('bugun:ucretsiz.buAyYok'),
      ),
    ],
    ikinci: {
      baslik: t('bugun:ucretsiz.baslik'),
      aciklama: [t('bugun:ucretsiz.aciklama1'), t('bugun:ucretsiz.aciklama2')],
      cumleler: [
        metin(
          u.bekleyen_tavsiye > 0
            ? t('bugun:ucretsiz.bekleyen', { sayi: u.bekleyen_tavsiye })
            : t('bugun:ucretsiz.bekleyenYok'),
        ),
      ],
    },
    yapilacaklar: yapilacaklar(t, o),
    hareketler: hareketBolumu(t, satirlar, t('bugun:ucretsiz.sonBasligi'), t('bugun:ucretsiz.bos')),
  };
}

function yonetimGorunumu(t: TFunction, o: Sema<'YonetimOzeti'>): YonetimGorunumu {
  return {
    tur: 'yonetim',
    cevapBasligi: ay(o.ay),
    cevap: [
      tutarli(t('bugun:yonetim.odenecek', YER), o.ortaklara_odenecek),
      tutarli(t('bugun:yonetim.sirketeKalan', YER), o.sirkete_kalan),
      metin(
        o.bekleyen_karar_sayisi > 0
          ? t('bugun:yonetim.kararlar', { sayi: o.bekleyen_karar_sayisi })
          : t('bugun:yonetim.kararYok'),
      ),
    ],
    baglanti: { metin: t('bugun:yonetim.baglanti'), adres: '/yonetim' },
  };
}

/** Özeti role ve ödeme biçimine göre ekran görünümüne çevirir. */
export function bugunGorunumu(t: TFunction, ozet: Sema<'Ozet'>): BugunGorunumu {
  if (ozet.tur === 'yonetim') return yonetimGorunumu(t, ozet);
  switch (ozet.odeme_bicimi) {
    case 'bordro':
      return ozet.bordro
        ? bordroGorunumu(t, ozet, ozet.bordro)
        : {
            tur: 'bordroYok',
            baslik: t('bugun:bordro.yokBaslik'),
            aciklama: t('bugun:bordro.yokAciklama'),
          };
    case 'ucretsiz_kullanim':
      return ucretsizGorunumu(t, ozet, ozet.ucretsiz_kullanim ?? BOS_UCRETSIZ);
    case 'nakit':
      return nakitGorunumu(t, ozet);
  }
}

export function useBugun(): BugunDurumu {
  const { t } = useTranslation();
  const sorgu = useOzetSorgusu();
  if (sorgu.isPending) return { durum: 'yukleniyor' };
  if (sorgu.isError) return { durum: 'hata', tekrarDene: () => void sorgu.refetch() };
  return { durum: 'hazir', gorunum: bugunGorunumu(t, sorgu.data) };
}
