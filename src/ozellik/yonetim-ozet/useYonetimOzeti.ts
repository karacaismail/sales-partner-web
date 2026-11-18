import { ApiHatasi, type Sema } from '@/baglanti/api';
import { ay as ayMetni } from '@/uygulama/bicim';
import { useKararlarSorgusu, useOzetSorgusu } from './model';

/** Ekranda en çok bu kadar bekleyen karar listelenir. */
const LISTELENEN_KARAR = 3;

export type KapanisDurumu = Sema<'AyKapanisiDurumu'>;

/** Bir uygulama içi adresin yolu ve arama değerleri. */
export interface AdresHedefi {
  yol: string;
  arama: Record<string, string>;
}

/** Bir ortak türüne bu ay ödenecek tutar. Sunucudan gelir. */
export interface OdemeTuru {
  tur: string;
  turAdi: string;
  tutar: number;
}

export interface OzetGorunumu {
  /** `2026-11` biçimindeki ay. */
  ay: string;
  /** "Kasım 2026". */
  ayAdi: string;
  ortaklaraOdenecek: number;
  sirketeKalan: number;
  tahsilat: number;
  bekleyenKararSayisi: number;
  kapanisDurumu: KapanisDurumu;
  kapanisAdresi: string;
  /** Ortaklara ödenecek tutarın türlere dağılımı. Büyük tutar öncedir. */
  odemeTurleri: OdemeTuru[];
}

export interface BekleyenKararOgesi {
  no: string;
  baslik: string;
  hedef: AdresHedefi;
}

export interface YonetimOzetiModeli {
  yukleniyor: boolean;
  /** 403 dışındaki hata. */
  hata: ApiHatasi | Error | null;
  /** Sunucu yönetim özeti vermedi. Ekran yetki yok sayfasına gider. */
  yetkiYok: boolean;
  ozet: OzetGorunumu | null;
  bekleyenKararlar: BekleyenKararOgesi[];
  /** Karar listesi yüklenemedi. Özet yine görünür. */
  kararlarHatali: boolean;
  tekrarDene: () => void;
}

/** Sunucunun verdiği adresi (`/yol?ay=2026-10`) yol ve arama değerlerine ayırır. */
export function adresiAyir(adres: string): AdresHedefi {
  const [yol = adres, sorgu = ''] = adres.split('?');
  return { yol, arama: Object.fromEntries(new URLSearchParams(sorgu)) };
}

function yetkiHatasiMi(hata: unknown): boolean {
  return hata instanceof ApiHatasi && hata.durum === 403;
}

/** Yönetim özeti ekranının görünüm modeli. Hesap yapmaz. Sunucunun sayılarını hazırlar. */
export function useYonetimOzeti(): YonetimOzetiModeli {
  const ozetSorgusu = useOzetSorgusu();
  const veri = ozetSorgusu.data;
  const yonetimOzeti = veri?.tur === 'yonetim' ? veri : null;
  const kararSorgusu = useKararlarSorgusu(yonetimOzeti !== null);

  const yetkiYok =
    yetkiHatasiMi(ozetSorgusu.error) || (veri !== undefined && veri.tur !== 'yonetim');
  const hata = ozetSorgusu.error && !yetkiYok ? ozetSorgusu.error : null;

  const ozet: OzetGorunumu | null = yonetimOzeti
    ? {
        ay: yonetimOzeti.ay,
        ayAdi: ayMetni(yonetimOzeti.ay),
        ortaklaraOdenecek: yonetimOzeti.ortaklara_odenecek,
        sirketeKalan: yonetimOzeti.sirkete_kalan,
        tahsilat: yonetimOzeti.tahsilat,
        bekleyenKararSayisi: yonetimOzeti.bekleyen_karar_sayisi,
        kapanisDurumu: yonetimOzeti.ay_kapanisi_durumu,
        kapanisAdresi: `/yonetim/ay-kapanisi/${yonetimOzeti.ay}`,
        odemeTurleri: yonetimOzeti.ortak_odemesi_turleri.map((t) => ({
          tur: t.tur,
          turAdi: t.tur_adi,
          tutar: t.tutar,
        })),
      }
    : null;

  const bekleyenKararlar: BekleyenKararOgesi[] = (kararSorgusu.data?.kararlar ?? [])
    .filter((k) => k.durum === 'bekliyor')
    .slice(0, LISTELENEN_KARAR)
    .map((k) => ({ no: k.no, baslik: k.baslik, hedef: adresiAyir(k.adres) }));

  return {
    yukleniyor: ozetSorgusu.isPending,
    hata,
    yetkiYok,
    ozet,
    bekleyenKararlar,
    kararlarHatali: kararSorgusu.isError,
    tekrarDene: () => void ozetSorgusu.refetch(),
  };
}
