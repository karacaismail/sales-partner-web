/**
 * Tek semantik token kaynağı.
 *
 * Bu dosya antd temasını ve CSS değişkenlerini besler.
 * Denetim betikleri (kontrast, hareket) bu dosyayı Node ile doğrudan okur.
 * Bu yüzden bu dosya başka dosya içe aktarmaz ve yalnız silinebilir TypeScript sözdizimi kullanır.
 *
 * Kurallar:
 * - Gövde metni çiftleri en az 7:1 kontrast verir.
 * - Büyük başlık en az 4,5:1, kontrol kenarı en az 3:1 verir.
 * - Marka sarısı açık zeminde yalnız dolgu olur, asla metin olmaz.
 */

export type MarkaKimligi = 'istoc' | 'segika';

/** Bir yüzey bölgesinin (açık sayfa ya da koyu bölüm) renk seti. */
export interface RenkSeti {
  /** Sayfa ya da bölüm zemini. */
  zemin: string;
  /** Zeminden bir kat yukarıdaki yüzey, örneğin panel. */
  yuzey: string;
  /** İkinci yüzey tonu, örneğin seçili satır zemini. */
  yuzeyIkincil: string;
  /** Gövde metni. Zemin ve yüzeylerde en az 7:1. */
  metin: string;
  /** İkincil metin. Yine en az 7:1. */
  metinIkincil: string;
  /** Başlık metni. */
  baslik: string;
  /** Form alanı ve düğme kenarı. Zeminde en az 3:1. */
  kenar: string;
  /** Yalnız görsel ayırıcı çizgi. Kontrast şartı yoktur, metin taşımaz. */
  ayirici: string;
  /** Ana düğme zemini. */
  birincil: string;
  /** Ana düğme üstündeki metin. En az 7:1. */
  birincilUstuMetin: string;
  /** Ana düğmenin üzerine gelinmiş hali. */
  birincilUzerinde: string;
  /** Bağlantı metni. En az 7:1. */
  baglanti: string;
  /** Marka vurgusu dolgusu. */
  vurguDolgu: string;
  /** Vurgu dolgusunun üstündeki metin. En az 7:1. */
  vurguUstuMetin: string;
  /** Koyu bölümde vurgu metni. Açık sette metin olarak kullanılmaz. */
  vurguMetin: string;
  /** Klavye odak göstergesi (çevrelemeyen alt çizgi). Zeminde en az 3:1. */
  odakGosterge: string;
  /** Devre dışı metin. Okunur kalır: en az 4,5:1. */
  devreDisiMetin: string;
}

export interface DurumRengi {
  zemin: string;
  metin: string;
  ikon: string;
}

export interface DurumRenkleri {
  uyari: DurumRengi;
  bilgi: DurumRengi;
  basari: DurumRengi;
  hata: DurumRengi;
}

export interface MarkaPaketi {
  kimlik: MarkaKimligi;
  /** Ekranda görünen marka adı. */
  ad: string;
  /** Marka vurgu dolgusu (açık ve koyu bölüm). */
  vurguDolgu: string;
  /** Vurgu dolgusu üstündeki metin. */
  vurguUstuMetin: string;
  /** Koyu bölümdeki vurgu metni. */
  koyuVurguMetin: string;
}

export const markalar: Record<MarkaKimligi, MarkaPaketi> = {
  istoc: {
    kimlik: 'istoc',
    ad: 'iStoc',
    vurguDolgu: '#FFC20E',
    vurguUstuMetin: '#161616',
    koyuVurguMetin: '#FFD45C',
  },
  segika: {
    kimlik: 'segika',
    ad: 'Segika',
    vurguDolgu: '#5FD3C6',
    vurguUstuMetin: '#161616',
    koyuVurguMetin: '#7FE3D8',
  },
};

export const acikRenkler: RenkSeti = {
  zemin: '#F6F5F2',
  yuzey: '#FFFFFF',
  yuzeyIkincil: '#ECEAE4',
  metin: '#161616',
  metinIkincil: '#383838',
  baslik: '#0F0F0F',
  kenar: '#6B6B6B',
  ayirici: '#D9D6CE',
  birincil: '#161616',
  birincilUstuMetin: '#FFFFFF',
  birincilUzerinde: '#333333',
  baglanti: '#0A4A8F',
  vurguDolgu: markalar.istoc.vurguDolgu,
  vurguUstuMetin: markalar.istoc.vurguUstuMetin,
  vurguMetin: '#161616',
  odakGosterge: '#0A4A8F',
  devreDisiMetin: '#5E5E5E',
};

export const koyuRenkler: RenkSeti = {
  zemin: '#151515',
  yuzey: '#202020',
  yuzeyIkincil: '#2B2B2B',
  metin: '#F5F5F3',
  metinIkincil: '#D2D2CE',
  baslik: '#FFFFFF',
  kenar: '#9A9A96',
  ayirici: '#3A3A3A',
  birincil: markalar.istoc.vurguDolgu,
  birincilUstuMetin: '#161616',
  birincilUzerinde: '#FFD45C',
  baglanti: '#9CC8FF',
  vurguDolgu: markalar.istoc.vurguDolgu,
  vurguUstuMetin: markalar.istoc.vurguUstuMetin,
  vurguMetin: markalar.istoc.koyuVurguMetin,
  odakGosterge: markalar.istoc.koyuVurguMetin,
  devreDisiMetin: '#A8A8A4',
};

/** Durum renkleri açık sayfa için. Uyarı ve bilgi hem renkte hem ikonda ayrıdır. */
export const acikDurumRenkleri: DurumRenkleri = {
  uyari: { zemin: '#FFF1CC', metin: '#4D3200', ikon: '#8A5A00' },
  bilgi: { zemin: '#E3EEFA', metin: '#0A3566', ikon: '#0A4A8F' },
  basari: { zemin: '#E2F2E7', metin: '#0F4421', ikon: '#1C6B37' },
  hata: { zemin: '#FBE5E5', metin: '#6E0F0F', ikon: '#A61B1B' },
};

/** Durum renkleri koyu bölüm için. */
export const koyuDurumRenkleri: DurumRenkleri = {
  uyari: { zemin: '#3A2C00', metin: '#FFE7A3', ikon: '#FFD45C' },
  bilgi: { zemin: '#0D2744', metin: '#CFE3FF', ikon: '#9CC8FF' },
  basari: { zemin: '#0F2E1A', metin: '#C9F0D6', ikon: '#7FD89C' },
  hata: { zemin: '#3D1010', metin: '#FFD3D3', ikon: '#FF9C9C' },
};

export const yazi = {
  aile: "'Outfit', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  aileKod: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
  /** CSS piksel. Gövde 16, okunur metin tabanı 14. */
  boyut: {
    taban: 14,
    govde: 16,
    buyuk: 18,
    baslik3: 20,
    baslik2: 24,
    baslik1: 28,
    cevap: 32,
  },
  satirYuksekligi: {
    govde: 1.5,
    baslik: 1.25,
  },
  agirlik: {
    normal: 400,
    orta: 500,
    kalin: 600,
  },
} as const;

/** Boşluk ölçeği, CSS piksel. */
export const bosluk = {
  b1: 4,
  b2: 8,
  b3: 12,
  b4: 16,
  b5: 24,
  b6: 32,
  b7: 48,
} as const;

/** Sayfa kenarı (gutter) ve öğe arası (gap). Yoğunluğa göre ayrıdır. */
export const yerlesim = {
  sayfaKenari: { telefon: 16, tablet: 24, masaustu: 32 },
  ogeArasi: { rahat: 24, normal: 16, yogun: 8 },
  bolumArasi: { telefon: 32, masaustu: 48 },
  tabloHucreDolgusu: { rahat: 16, yogun: 8 },
  /** Kabuk ölçüleri. */
  solMenuGenisligi: 264,
  denetciGenisligi: 360,
  altSekmeYuksekligi: 64,
  /** Bu genişlikten sonra sayfa kenarı tablet değerini alır (CSS piksel). */
  tabletEsigi: 768,
  /** İçerik yeterince genişse masaüstü kabuğu açılır (CSS piksel). */
  masaustuEsigi: 1024,
} as const;

export const yaricap = {
  kucuk: 4,
  orta: 8,
  buyuk: 12,
  tam: 999,
} as const;

/** Görsel boyut ve gerçek dokunma alanı ayrı tokenlardır. */
export const dokunma = {
  /** Görünen kontrol yüksekliği. */
  kontrolYuksekligi: 44,
  /** İnce işaretçide (fare) en küçük dokunma alanı. */
  alanInce: 44,
  /** Kaba işaretçide (parmak) en küçük dokunma alanı. */
  alanKaba: 48,
} as const;

/** Hareket tokenları. Varsayılan eğri simetrik easeInOut Cubic. */
export const hareket = {
  egri: {
    varsayilan: 'cubic-bezier(.65, 0, .35, 1)',
    /** Yalnız belgeli güçlü geçiş profili. */
    guclu: 'cubic-bezier(.76, 0, .24, 1)',
  },
  /** Milisaniye. Açılış ve kapanış için ayrı ve pozitif. */
  sure: {
    kisaAcilis: 160,
    kisaKapanis: 120,
    ortaAcilis: 240,
    ortaKapanis: 180,
    uzunAcilis: 360,
    uzunKapanis: 280,
  },
} as const;

/** Klavye odak göstergesi: öğenin altında düz çizgi. Çevreleyen halka yasaktır. */
export const odak = {
  cizgiKalinligi: 3,
  cizgiAraligi: 2,
} as const;

export const golge = {
  yuzey: '0 1px 2px rgba(0, 0, 0, 0.06), 0 2px 8px rgba(0, 0, 0, 0.06)',
  acilir: '0 6px 24px rgba(0, 0, 0, 0.16)',
} as const;

/** Bir markanın vurgu renklerini açık ve koyu setlere uygular. */
export function markaliRenkler(marka: MarkaKimligi): { acik: RenkSeti; koyu: RenkSeti } {
  const paket = markalar[marka];
  return {
    acik: {
      ...acikRenkler,
      vurguDolgu: paket.vurguDolgu,
      vurguUstuMetin: paket.vurguUstuMetin,
    },
    koyu: {
      ...koyuRenkler,
      birincil: paket.vurguDolgu,
      vurguDolgu: paket.vurguDolgu,
      vurguUstuMetin: paket.vurguUstuMetin,
      vurguMetin: paket.koyuVurguMetin,
      odakGosterge: paket.koyuVurguMetin,
    },
  };
}
