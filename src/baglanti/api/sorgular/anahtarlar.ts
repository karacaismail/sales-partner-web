/**
 * TanStack Query anahtarları.
 *
 * Her uç noktanın anahtarı burada bir kez tanımlanır. Ekranlar anahtarı elle yazmaz.
 * Oturum anahtarı `['oturum']` oturum bağlantı noktasındadır.
 */
export const sorguAnahtari = {
  ozet: () => ['ozet'] as const,
  hakedisAylari: () => ['hakedis', 'aylar'] as const,
  hakedisAyi: (ay: string, ortak?: string) => ['hakedis', 'ay', ay, ortak ?? null] as const,
  hakedisAciklamasi: (id: string) => ['hakedis', 'aciklama', id] as const,
  aciklama: (nesne: string, kimlik: string, ortak?: string | null) =>
    ['aciklama', nesne, kimlik, ortak ?? null] as const,
  rapor: (nesne: string, kimlik: string, ortak?: string | null) =>
    ['rapor', nesne, kimlik, ortak ?? null] as const,
  kadroluPrimleri: (ay?: string) => ['hakedis', 'prim', ay ?? null] as const,
  oduller: () => ['hakedis', 'oduller'] as const,
  ag: () => ['ag'] as const,
  agOrtagi: (ortakKodu: string) => ['ag', ortakKodu] as const,
  musteriler: (durum?: string) => ['musteriler', durum ?? null] as const,
  musteri: (kod: string) => ['musteriler', 'kayit', kod] as const,
  musteriOdemeleri: (kod: string) => ['musteriler', kod, 'odemeler'] as const,
  baglantilar: () => ['baglantilar'] as const,
  odemeler: () => ['odemeler'] as const,
  belgeler: () => ['belgeler'] as const,
  profil: () => ['profil'] as const,
  kararlar: () => ['yonetim', 'kararlar'] as const,
  ayKapanisi: (ay: string) => ['yonetim', 'ay-kapanisi', ay] as const,
  odemeTalepleri: (ay?: string) => ['yonetim', 'odemeler', ay ?? null] as const,
  ortaklar: (tur?: string, durum?: string) => ['ortaklar', tur ?? null, durum ?? null] as const,
  ortak: (kod: string) => ['ortaklar', kod] as const,
  ortakOdemeleri: (kod: string) => ['ortaklar', kod, 'odemeler'] as const,
  turler: () => ['turler'] as const,
  tur: (tur: string) => ['turler', tur] as const,
  kuralSeti: (tur: string, surum: number) => ['turler', tur, 'kurallar', surum] as const,
  kuralBloklari: () => ['kural-bloklari'] as const,
  senaryolar: () => ['senaryolar'] as const,
  senaryo: (no: string) => ['senaryolar', no] as const,
  karlilik: () => ['karlilik'] as const,
  vergiProfilleri: () => ['vergi', 'profiller'] as const,
  /** Süren işler. Liste role göre değişir. Bu yüzden rol anahtardadır. */
  asistanIsleri: (rol?: string | null) => ['asistan', 'isler', rol ?? null] as const,
  asistanOnerileri: (adres?: string) => ['asistan', 'oneriler', adres ?? null] as const,
  /** Süzgeç kutusunun örnek cümleleri. Ekrana göre değişir. */
  suzgecOnerileri: (ekran: string) => ['suzgec', 'oneriler', ekran] as const,
  ortakTuruSemasi: (tur: string) => ['sema', 'ortak-turu', tur] as const,
  kuralBloguSemasi: (tur: string) => ['sema', 'kural-blogu', tur] as const,
  /** Asistan taslağı. Sürüm yanıtın içindedir. */
  taslak: (kimlik: string) => ['taslaklar', kimlik] as const,
};
