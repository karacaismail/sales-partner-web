/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Veri kaynağı: `ornek`, `karma` ya da `sunucu`. Varsayılan `ornek`. */
  readonly VITE_API_KAYNAGI?: string;
  /** Eski ayar. `kapali` ise veri kaynağı `sunucu` olur. */
  readonly VITE_ORNEK_VERI?: string;
  /** Asistan olay taşıması: `akis` ya da `yoklama`. Yoksa veri kaynağına göre seçilir. */
  readonly VITE_ASISTAN_TASIMA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
