import { useTranslation } from 'react-i18next';
import { ApiHatasi, type Sema } from '@/baglanti/api';
import { ay as ayAdi, gecerliAyMi, tarih } from '@/uygulama/bicim';
import { useHakedisAciklamasiSorgusu, useHakedisAyiSorgusu } from '../model';
import { donemSozu, katkiCumlesi } from '../parcalar/sozler';

/**
 * "Bu tutar neden bu kadar?" ekranının görünüm modeli.
 *
 * Önce ay verisinde satırı numarasıyla bulur. Sonra sunucunun hesap izini alır.
 * Bu dosya tutar hesaplamaz. Cümleleri çeviri kalıplarıyla kurar.
 * İz cümleleri sunucunun yazdığı gibi kalır.
 */

export interface SatirGirdisi {
  /** Adresteki ay, örneğin "2026-11". */
  ay?: string;
  /** Adresteki satır numarası. Ay içinde ve ortak içinde verilir. */
  no?: string;
  /** Yönetim ekibi için ortak kodu. Adresin `?ortak=` kısmından gelir. */
  ortak?: string;
}

export interface SatirBaglantisi {
  metin: string;
  yol: string;
  arama?: { ortak: string };
}

export interface IlgiliSatirBilgisi {
  tur: 'geri_alma' | 'duzeltme';
  baslik: string;
  cumle: string;
  baglanti: SatirBaglantisi | null;
}

export interface SonrakiSatirBilgisi {
  baslik: string;
  baglanti: SatirBaglantisi;
}

export interface KaynakBilgisi {
  baslik: string;
  cumle: string;
  numaraCumlesi: string;
  odemeTutari: number;
  odemeKalibi: string;
  tarihCumlesi: string;
  katkiCumlesi: string;
  donemCumlesi: string;
}

export interface SatirIcerigi {
  tutar: number;
  tutarKalibi: string;
  dususCumlesi: string | null;
  musteriCumlesi: string;
  tarihCumlesi: string;
  izBasligi: string;
  adimlar: Array<{ blok: string; aciklama: string }>;
  surumCumlesi: string;
  kaynak: KaynakBilgisi;
  ilgili: IlgiliSatirBilgisi | null;
  sonraki: SonrakiSatirBilgisi | null;
}

export type SatirDurumu = 'yukleniyor' | 'hata' | 'bulunamadi' | 'hazir';

export interface SatirModeli {
  durum: SatirDurumu;
  geri: SatirBaglantisi;
  icerik: SatirIcerigi | null;
  tekrarDene: () => void;
}

const SATIR_NO = /^[1-9]\d{0,8}$/;

function arama(ortak: string | undefined): { arama?: { ortak: string } } {
  return ortak ? { arama: { ortak } } : {};
}

function satirYolu(ay: string, no: number): string {
  return `/hakedis/${ay}/satir/${String(no)}`;
}

export function useSatir({ ay, no, ortak }: SatirGirdisi): SatirModeli {
  const { t } = useTranslation();
  const ayGecerli = typeof ay === 'string' && gecerliAyMi(ay);
  const noGecerli = typeof no === 'string' && SATIR_NO.test(no);
  const sorgulanacakAy = ayGecerli ? ay : '';
  const satirNo = noGecerli ? Number(no) : 0;

  const ayAdresi = ayGecerli ? `/hakedis/${sorgulanacakAy}` : '/hakedis';
  const geri: SatirBaglantisi = ayGecerli
    ? {
        metin: t('hakedis:satir.geriDon', { ay: ayAdi(sorgulanacakAy) }),
        yol: ayAdresi,
        ...arama(ortak),
      }
    : { metin: t('hakedis:satir.aylaraDon'), yol: '/hakedis' };

  // Adres geçersizse istek atılmaz.
  const aySorgusu = useHakedisAyiSorgusu(sorgulanacakAy, ortak, ayGecerli && noGecerli);
  const satirlar = ayGecerli && noGecerli ? (aySorgusu.data?.satirlar ?? []) : [];
  const bulunan = satirlar.find((s) => s.no === satirNo) ?? null;
  const aciklamaSorgusu = useHakedisAciklamasiSorgusu(bulunan?.id ?? null);

  const tekrarDene = () => {
    void aySorgusu.refetch();
    if (bulunan) void aciklamaSorgusu.refetch();
  };

  const sonuc = (durum: SatirDurumu, icerik: SatirIcerigi | null = null): SatirModeli => ({
    durum,
    geri,
    icerik,
    tekrarDene,
  });

  if (!ayGecerli || !noGecerli) return sonuc('bulunamadi');
  if (aySorgusu.isPending) return sonuc('yukleniyor');
  if (aySorgusu.isError) return sonuc('hata');
  if (!bulunan) return sonuc('bulunamadi');
  if (aciklamaSorgusu.isPending) return sonuc('yukleniyor');
  if (aciklamaSorgusu.isError) {
    const hata = aciklamaSorgusu.error;
    return sonuc(hata instanceof ApiHatasi && hata.durum === 404 ? 'bulunamadi' : 'hata');
  }

  const satir = aciklamaSorgusu.data.satir;
  // Personel ortaksız açtıysa ay verisinde birden çok ortak olabilir.
  // Bağlantılar doğru satıra gitsin diye satırın ortağı adrese eklenir.
  const cokOrtakli = new Set(satirlar.map((s) => s.ortak_kodu)).size > 1;
  const baglantiOrtagi = ortak ?? (cokOrtakli ? satir.ortak_kodu : undefined);

  const icerik: SatirIcerigi = {
    tutar: satir.hakedis,
    tutarKalibi: tutarKalibi(t, satir.satir_turu),
    dususCumlesi: satir.satir_turu === 'geri_alma' ? t('hakedis:satir.dusus') : null,
    musteriCumlesi: t('hakedis:satir.musteri', { musteri: satir.musteri_adi }),
    tarihCumlesi: t('hakedis:satir.tarih', { tarih: tarih(satir.tarih) }),
    izBasligi: t('hakedis:satir.izBasligi'),
    adimlar: [...aciklamaSorgusu.data.iz]
      .sort((a, b) => a.sira - b.sira)
      .map((a) => ({ blok: a.blok, aciklama: a.aciklama })),
    surumCumlesi: t('hakedis:satir.surum', { surum: satir.kural_surumu }),
    kaynak: {
      baslik: t('hakedis:satir.kaynak.baslik'),
      cumle:
        satir.satir_turu === 'geri_alma'
          ? t('hakedis:satir.kaynak.iade', { musteri: satir.musteri_adi })
          : t('hakedis:satir.kaynak.odeme', { musteri: satir.musteri_adi }),
      numaraCumlesi: t('hakedis:satir.kaynak.numara', { kimlik: satir.odeme_kimligi }),
      odemeTutari: satir.odeme_tutari,
      odemeKalibi: t('hakedis:satir.kaynak.tutar'),
      tarihCumlesi: t('hakedis:satir.kaynak.tarih', { tarih: tarih(satir.tarih) }),
      katkiCumlesi: katkiCumlesi(t, satir.katki),
      donemCumlesi: t('hakedis:satir.kaynak.donem', {
        donem: donemSozu(t, satir.donem).toLocaleLowerCase('tr-TR'),
      }),
    },
    ilgili: ilgiliBilgisi(t, satir, sorgulanacakAy, baglantiOrtagi),
    sonraki: sonrakiBilgisi(t, satir, satirlar, baglantiOrtagi),
  };
  return sonuc('hazir', icerik);
}

type Ceviri = ReturnType<typeof useTranslation>['t'];

function tutarKalibi(t: Ceviri, tur: Sema<'SatirTuru'>): string {
  switch (tur) {
    case 'hakedis':
      return t('hakedis:satir.tutar.hakedis');
    case 'duzeltme':
      return t('hakedis:satir.tutar.duzeltme');
    case 'geri_alma':
      return t('hakedis:satir.tutar.geriAlma');
  }
}

function ilgiliBilgisi(
  t: Ceviri,
  satir: Sema<'HakedisSatiri'>,
  buAy: string,
  ortak: string | undefined,
): IlgiliSatirBilgisi | null {
  if (satir.satir_turu === 'hakedis') return null;
  const geriAlma = satir.satir_turu === 'geri_alma';
  const tur = geriAlma ? 'geri_alma' : 'duzeltme';
  const baslik = geriAlma
    ? t('hakedis:satir.ilgili.geriAlmaBaslik')
    : t('hakedis:satir.ilgili.duzeltmeBaslik');
  const eski = satir.ilgili_satir;
  if (!eski) {
    const cumle = geriAlma
      ? t('hakedis:satir.ilgili.geriAlmaBilinmiyor')
      : t('hakedis:satir.ilgili.duzeltmeBilinmiyor');
    return { tur, baslik, cumle, baglanti: null };
  }
  const ayni = eski.ay === buAy;
  const degerler = { no: eski.no, ay: ayAdi(eski.ay) };
  let cumle: string;
  if (geriAlma) {
    cumle = ayni
      ? t('hakedis:satir.ilgili.geriAlmaAyni', degerler)
      : t('hakedis:satir.ilgili.geriAlmaBaska', degerler);
  } else {
    cumle = ayni
      ? t('hakedis:satir.ilgili.duzeltmeAyni', degerler)
      : t('hakedis:satir.ilgili.duzeltmeBaska', degerler);
  }
  return {
    tur,
    baslik,
    cumle,
    baglanti: {
      metin: t('hakedis:satir.ilgili.eskiSatiriGorun', { no: eski.no }),
      yol: satirYolu(eski.ay, eski.no),
      ...arama(ortak),
    },
  };
}

function sonrakiBilgisi(
  t: Ceviri,
  satir: Sema<'HakedisSatiri'>,
  satirlar: Sema<'HakedisSatiri'>[],
  ortak: string | undefined,
): SonrakiSatirBilgisi | null {
  const sonraki = satirlar.find((s) => s.ilgili_satir?.id === satir.id && s.id !== satir.id);
  if (!sonraki) return null;
  const geriAlma = sonraki.satir_turu === 'geri_alma';
  return {
    baslik: geriAlma
      ? t('hakedis:satir.sonraki.geriAlindi')
      : t('hakedis:satir.sonraki.duzeltildi'),
    baglanti: {
      metin: geriAlma
        ? t('hakedis:satir.sonraki.geriAlmaGorun')
        : t('hakedis:satir.sonraki.duzeltmeGorun'),
      yol: satirYolu(sonraki.ay, sonraki.no),
      ...arama(ortak),
    },
  };
}
