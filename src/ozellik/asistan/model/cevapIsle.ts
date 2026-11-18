import {
  aracAdimiMi,
  ayrintiliBittiMi,
  type AsistanOlayi,
  type AsistanUretimi,
} from '@/baglanti/asistan';

/** Bir araç çağrısının ekrandaki hali. Özel düşünce değildir. */
export interface AracGorunumu {
  sira: number;
  arac: string;
  durum: 'basladi' | 'bitti' | 'hata';
  ozet: string;
  /** Girdiler sıralı ad ve değer çiftleridir. */
  girdi: Array<[string, string]>;
  sonuc?: string;
}

export interface KartGorunumu {
  katalogKimligi: string;
  veri: unknown;
}

export interface CevapGorunumu {
  metin: string;
  adimlar: AracGorunumu[];
  kartlar: KartGorunumu[];
  kaynaklar: Array<{ baslik: string; adres: string }>;
  /** Bilinmiyorsa `null` olur. */
  uretim: AsistanUretimi | null;
  zaman: string | null;
  bitti: boolean;
}

export function bosCevap(): CevapGorunumu {
  return {
    metin: '',
    adimlar: [],
    kartlar: [],
    kaynaklar: [],
    uretim: null,
    zaman: null,
    bitti: false,
  };
}

function adimEkle(adimlar: AracGorunumu[], olay: AsistanOlayi & { tur: 'adim' }): AracGorunumu[] {
  const ayrintili = aracAdimiMi(olay) ? olay : null;
  const yeni: AracGorunumu = {
    sira: ayrintili?.sira ?? adimlar.length + 1,
    arac: olay.arac,
    durum: olay.durum,
    ozet: olay.ozet,
    girdi: ayrintili ? Object.entries(ayrintili.girdi) : [],
    ...(ayrintili ? { sonuc: ayrintili.sonuc } : {}),
  };
  const bekleyen = adimlar.findIndex((a) => a.arac === olay.arac && a.durum === 'basladi');
  if (bekleyen >= 0 && olay.durum !== 'basladi') {
    const eski = adimlar[bekleyen];
    return adimlar.map((a, i) => (i === bekleyen ? { ...yeni, sira: eski?.sira ?? yeni.sira } : a));
  }
  return [...adimlar, yeni];
}

/** Olay akışını cevap görünümüne uygular. Saf işlevdir. */
export function olayUygula(cevap: CevapGorunumu, olay: AsistanOlayi): CevapGorunumu {
  switch (olay.tur) {
    case 'adim':
      return { ...cevap, adimlar: adimEkle(cevap.adimlar, olay) };
    case 'metin':
      return { ...cevap, metin: cevap.metin + olay.parca };
    case 'kart':
      return {
        ...cevap,
        kartlar: [...cevap.kartlar, { katalogKimligi: olay.katalogKimligi, veri: olay.veri }],
      };
    case 'kaynak':
      return {
        ...cevap,
        kaynaklar: [...cevap.kaynaklar, { baslik: olay.baslik, adres: olay.adres }],
      };
    case 'bitti':
      return ayrintiliBittiMi(olay)
        ? { ...cevap, bitti: true, uretim: olay.uretim, zaman: olay.zaman }
        : { ...cevap, bitti: true };
  }
}
