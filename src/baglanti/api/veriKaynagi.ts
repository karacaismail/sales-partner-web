/**
 * Veri kaynağı anahtarı. Ayrıntı `docs/kararlar/0010-veri-kaynagi.md` belgesindedir.
 *
 * `VITE_API_KAYNAGI` üç değer alır:
 * - `ornek`: Bütün API örnek veriden (MSW) gelir. Varsayılan budur.
 * - `karma`: 2. aşama uçları gerçek sunucuya gider. Diğer uçlar örnek veriden gelir.
 * - `sunucu`: Bütün API gerçek sunucuya gider. MSW başlamaz.
 *
 * Eski `VITE_ORNEK_VERI=kapali` ayarı `sunucu` anlamına gelir.
 * Ekranlar bu dosyayı bilmez. Seçimi istemci, MSW kurulumu ve kabuk okur.
 */
export const VERI_KAYNAKLARI = ['ornek', 'karma', 'sunucu'] as const;
export type VeriKaynagi = (typeof VERI_KAYNAKLARI)[number];

/** Ortam değerlerinden veri kaynağını seçer. Tanınmayan değer `ornek` olur. */
export function veriKaynagiSec(kaynak: unknown, ornekVeri?: unknown): VeriKaynagi {
  if (typeof kaynak === 'string' && (VERI_KAYNAKLARI as readonly string[]).includes(kaynak)) {
    return kaynak as VeriKaynagi;
  }
  return ornekVeri === 'kapali' ? 'sunucu' : 'ornek';
}

export const VERI_KAYNAGI: VeriKaynagi = veriKaynagiSec(
  import.meta.env.VITE_API_KAYNAGI,
  import.meta.env.VITE_ORNEK_VERI,
);

/**
 * `karma` kipinde gerçek sunucuya giden yollar. Yollar aynı kökene göredir.
 * `*` yolun geri kalanını eşler. Örneğin `/api/v1/taslaklar/*` taslağın bütün alt yollarını eşler.
 *
 * Giriş, çıkış ve oturum da sunucuya gider. Böylece kullanıcı gerçek hesapla girer.
 * Kararlar listesi ve karar onayı birlikte gider. Taslak sunucudaki kararı gösterir.
 */
export const KARMA_SUNUCU_YOLLARI: readonly string[] = [
  '/api/method/login',
  '/api/method/logout',
  '/api/v1/oturum',
  '/api/v1/yetkiler',
  '/api/v1/asistan/calismalar',
  '/api/v1/asistan/calismalar/*',
  '/api/v1/taslaklar',
  '/api/v1/taslaklar/*',
  '/api/v1/yonetim/kararlar',
];

/** Bu kaynakta verilen yol gerçek sunucuya mı gider? Yol sorgu içermez. */
export function sunucuyaGiderMi(yol: string, kaynak: VeriKaynagi = VERI_KAYNAGI): boolean {
  if (kaynak === 'sunucu') return true;
  if (kaynak === 'ornek') return false;
  return KARMA_SUNUCU_YOLLARI.some((desen) =>
    desen.endsWith('/*') ? yol.startsWith(desen.slice(0, -1)) : yol === desen,
  );
}

/** Örnek rol seçimi ve örnek kişi listesi yalnız bu kipte vardır. */
export const ORNEK_OTURUM: boolean = VERI_KAYNAGI === 'ornek';

/**
 * Asistan olaylarının taşıma yolu.
 * - `akis`: SSE akışı. Örnek sunucu böyle gönderir.
 * - `yoklama`: Olay listesi aralıklarla `Accept: application/json` ile istenir.
 *
 * 2. aşama sunucusu akış göndermez. Bu yüzden `karma` ve `sunucu` kipinde yoklama kullanılır.
 * `VITE_ASISTAN_TASIMA` bu seçimi değiştirir.
 */
export type AsistanTasimasi = 'akis' | 'yoklama';

export function asistanTasimasiSec(kaynak: VeriKaynagi, ayar?: unknown): AsistanTasimasi {
  if (ayar === 'akis' || ayar === 'yoklama') return ayar;
  return kaynak === 'ornek' ? 'akis' : 'yoklama';
}

export const ASISTAN_TASIMASI: AsistanTasimasi = asistanTasimasiSec(
  VERI_KAYNAGI,
  import.meta.env.VITE_ASISTAN_TASIMA,
);
