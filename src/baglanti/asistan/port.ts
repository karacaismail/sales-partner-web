/**
 * Asistan bağlantı noktası. Yalnız sözleşmedir. Uyarlayıcıyı P6 ekler.
 *
 * Kurallar:
 * - Ekranın temel işi asistan olmadan da çalışır.
 * - Asistan yalnız taslak hazırlar. Kural yayınlayamaz. Ödeme onaylayamaz.
 * - Asistanın her cevabı kaynağını gösterir. Cevap en az bir `kaynak` olayı içerir.
 * - Asistan özel düşüncesini göstermez. `adim` olayları yalnız gerçek araç adımlarıdır.
 * - Örnek veri ya da simülasyon cevabı açıkça etiketlenir. Gerçek işlem gibi gösterilmez.
 */

export type AsistanBaglami = {
  /** Sorunun sorulduğu ekranın kimliği. Örnek: `ortak-bugun`. */
  ekranKimligi: string;
  /** `YYYY-AA` biçiminde ay. Örnek: `2026-11`. */
  ay?: string;
  ortakKodu?: string;
};

export type OnerilenSoru = {
  kimlik: string;
  /** Ekranda gösterilen soru. Örnek: "Bu ay neden az kazandım?" */
  metin: string;
};

export type AsistanSorusu = {
  metin: string;
  baglam: AsistanBaglami;
  /** Önerilen sorudan geldiyse onun kimliği. */
  oneriKimligi?: string;
};

/** Gerçek bir araç adımı. Özel düşünce değildir. */
export type AsistanAdimOlayi = {
  tur: 'adim';
  arac: string;
  durum: 'basladi' | 'bitti' | 'hata';
  ozet: string;
  /** Adımın sırası. 1'den başlar. */
  sira?: number;
  /** Araca verilen girdiler. Ad ve değer düz metindir. */
  girdi?: Readonly<Record<string, string>>;
  /** Aracın sonucunu anlatan kısa cümle. */
  sonuc?: string;
};

export type AsistanMetinOlayi = { tur: 'metin'; parca: string };

/**
 * Yapılandırılmış kart. Yalnız onaylı katalogdaki bir kartın kimliği ve verisidir.
 * Asla JSX ya da HTML taşımaz. Ekran veriyi katalog tanımıyla doğrulayıp çizer.
 */
export type AsistanKartOlayi = { tur: 'kart'; katalogKimligi: string; veri: unknown };

export type AsistanKaynakOlayi = { tur: 'kaynak'; baslik: string; adres: string };

export type AsistanBittiOlayi = { tur: 'bitti' };

export type AsistanOlayi =
  AsistanAdimOlayi | AsistanMetinOlayi | AsistanKartOlayi | AsistanKaynakOlayi | AsistanBittiOlayi;

export type AsistanSoruSecenekleri = { sinyal?: AbortSignal };

export interface AsistanPortu {
  oneriler(baglam: AsistanBaglami): Promise<OnerilenSoru[]>;
  /**
   * Cevabı olay akışı olarak verir. Akış `bitti` olayıyla kapanır.
   * Kullanıcı durdurursa `sinyal` iptal edilir. Uyarlayıcı isteği keser ve akışı bitirir.
   */
  sor(soru: AsistanSorusu, secenekler?: AsistanSoruSecenekleri): AsyncIterable<AsistanOlayi>;
}
