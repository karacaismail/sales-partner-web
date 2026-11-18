import { useOturum, yonetimRoluMu } from '@/baglanti/oturum';
import type { Sema } from '@/baglanti/api';
import { gecerliAyMi } from '@/uygulama/bicim';
import { useHakedisAyiSorgusu, useKadroluPrimleriSorgusu, useOdullerSorgusu } from '../model';

/**
 * Aylık hakediş ekranının görünüm modeli.
 *
 * Satırları yalnız gruplar ve ayırır. Tutar hesaplamaz.
 * Bütün tutarlar sunucudan geldiği gibi görünüme verilir.
 */

/** Satır ekranına giden bağlantı. Yönetim ekibi ortağın kodunu da taşır. */
export type SatirAdresi = { yol: string; arama?: { ortak: string } };

export type SatirModeli = {
  kimlik: string;
  no: number;
  tarih: string;
  katki: Sema<'Katki'>;
  donem: Sema<'Donem'>;
  satirTuru: Sema<'SatirTuru'>;
  hakedis: number;
  musteriAdi: string;
  ortakAdi: string;
  /** Düzeltme ya da geri alma satırının bağlı olduğu eski satırın numarası. */
  ilgiliNo: number | null;
  adres: SatirAdresi;
};

export type SatirGrubu = {
  anahtar: string;
  musteriAdi: string;
  donem: Sema<'Donem'>;
  satirlar: SatirModeli[];
};

export type SeviyeModeli = { tahsilat: number; seviye: number; oran: number };

export type BolumDurumu<T> =
  { durum: 'yukleniyor' } | { durum: 'hata'; tekrarDene: () => void } | { durum: 'hazir'; veri: T };

export type HazirAy = {
  durum: 'hazir';
  ay: string;
  /** Sahip, muhasebe ya da operasyon ise doğrudur. */
  personel: boolean;
  /** Yönetim ekibi tek ortağı seçtiyse ortağın adı. */
  ortakAdi: string | null;
  ozet: Sema<'Ay'>;
  seviye: SeviyeModeli | null;
  gruplar: SatirGrubu[];
  duzeltmeler: SatirModeli[];
  /** Nakit ayında hiç satır yoksa doğrudur. */
  bos: boolean;
  /** Yalnız bordrolu ortakta dolar. */
  bordro: BolumDurumu<Sema<'KadroluAyi'> | null> | null;
  /** Yalnız ücretsiz kullanım ortağında dolar. */
  oduller: BolumDurumu<Sema<'UcretsizKullanimOdulu'>[]> | null;
};

export type AyModeli =
  { durum: 'yukleniyor' } | { durum: 'hata'; tekrarDene: () => void } | HazirAy;

/** Adresteki ayı okur. Ay yoksa ya da biçimi bozuksa `null` döner. */
export function ayParametresi(deger: unknown): string | null {
  return typeof deger === 'string' && gecerliAyMi(deger) ? deger : null;
}

/** Adresteki ortak kodunu okur. Boşsa `null` döner. */
export function ortakParametresi(deger: unknown): string | null {
  return typeof deger === 'string' && deger.length > 0 ? deger : null;
}

function satirModeli(s: Sema<'HakedisSatiri'>, ay: string, personel: boolean): SatirModeli {
  const yol = `/hakedis/${ay}/satir/${s.no}`;
  return {
    kimlik: s.id,
    no: s.no,
    tarih: s.tarih,
    katki: s.katki,
    donem: s.donem,
    satirTuru: s.satir_turu,
    hakedis: s.hakedis,
    musteriAdi: s.musteri_adi,
    ortakAdi: s.ortak_adi,
    ilgiliNo: s.ilgili_satir?.no ?? null,
    // Satır numarası ortak ve ay içinde verilir. Yönetim ekibi bu yüzden ortağı da bildirir.
    adres: personel ? { yol, arama: { ortak: s.ortak_kodu } } : { yol },
  };
}

/** Satırları müşteri ve döneme göre gruplar. Gruplar ilk görülme sırasıyla gelir. */
export function satirlariGrupla(satirlar: SatirModeli[]): SatirGrubu[] {
  const gruplar = new Map<string, SatirGrubu>();
  for (const satir of satirlar) {
    const anahtar = `${satir.musteriAdi}|${satir.donem}`;
    const grup = gruplar.get(anahtar);
    if (grup) grup.satirlar.push(satir);
    else {
      gruplar.set(anahtar, {
        anahtar,
        musteriAdi: satir.musteriAdi,
        donem: satir.donem,
        satirlar: [satir],
      });
    }
  }
  return [...gruplar.values()];
}

function bolumDurumu<T>(sorgu: {
  isPending: boolean;
  isError: boolean;
  data: T | undefined;
  refetch: () => unknown;
}): BolumDurumu<T> {
  if (sorgu.isError) return { durum: 'hata', tekrarDene: () => void sorgu.refetch() };
  if (sorgu.isPending || sorgu.data === undefined) return { durum: 'yukleniyor' };
  return { durum: 'hazir', veri: sorgu.data };
}

/** Hazır bölümün verisini dönüştürür. Yükleniyor ve hata durumu olduğu gibi kalır. */
function bolumuDonustur<T, U>(bolum: BolumDurumu<T>, donustur: (veri: T) => U): BolumDurumu<U> {
  return bolum.durum === 'hazir' ? { durum: 'hazir', veri: donustur(bolum.veri) } : bolum;
}

export function useAy(ay: string, ortak: string | null): AyModeli {
  const { oturum, yukleniyor: oturumYukleniyor } = useOturum();
  const ayi = useHakedisAyiSorgusu(ay, ortak ?? undefined);
  const odemeBicimi = ayi.data?.ay.odeme_bicimi;
  const kadrolu = useKadroluPrimleriSorgusu(ay, odemeBicimi === 'bordro');
  const oduller = useOdullerSorgusu(odemeBicimi === 'ucretsiz_kullanim');

  if (ayi.isError) return { durum: 'hata', tekrarDene: () => void ayi.refetch() };
  if (ayi.isPending || oturumYukleniyor) return { durum: 'yukleniyor' };

  const personel = oturum ? yonetimRoluMu(oturum.aktifRol) : false;
  const { ay: ozet, satirlar } = ayi.data;
  // Yönetim ekibi başka ortakları da görür. Seçilen ortağın kaydı bu yüzden süzülür.
  const kod = personel ? ortak : null;
  const modeller = satirlar.map((s) => satirModeli(s, ay, personel));

  const seviye =
    ozet.odeme_bicimi === 'nakit' &&
    ozet.kota_seviyesi !== null &&
    ozet.tahsilat !== null &&
    ozet.oran !== null
      ? // Sunucu ilk seviyeyi 0 olarak verir. Okur ilk seviyeyi "1. seviye" diye bilir.
        { tahsilat: ozet.tahsilat, seviye: ozet.kota_seviyesi + 1, oran: ozet.oran }
      : null;

  return {
    durum: 'hazir',
    ay,
    personel,
    ortakAdi: kod ? (satirlar[0]?.ortak_adi ?? kod) : null,
    ozet,
    seviye,
    gruplar: satirlariGrupla(modeller.filter((s) => s.satirTuru === 'hakedis')),
    duzeltmeler: modeller.filter((s) => s.satirTuru !== 'hakedis'),
    bos: ozet.odeme_bicimi === 'nakit' && satirlar.length === 0,
    bordro:
      ozet.odeme_bicimi === 'bordro'
        ? bolumuDonustur(
            bolumDurumu(kadrolu),
            (veri) =>
              veri.satirlar.find((k) => k.ay === ay && (kod === null || k.ortak_kodu === kod)) ??
              null,
          )
        : null,
    oduller:
      ozet.odeme_bicimi === 'ucretsiz_kullanim'
        ? bolumuDonustur(bolumDurumu(oduller), (veri) =>
            veri.oduller.filter(
              (o) => o.tarih.startsWith(ay) && (kod === null || o.ortak_kodu === kod),
            ),
          )
        : null,
  };
}
