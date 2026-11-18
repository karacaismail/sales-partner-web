import { ay } from '@/uygulama/bicim';

export interface AyMetniOzellikleri {
  /** "YYYY-AA" biçiminde ay. */
  deger: string;
}

/** Ayı "Kasım 2026" biçiminde yazar. */
export function AyMetni({ deger }: AyMetniOzellikleri) {
  return <time dateTime={deger}>{ay(deger)}</time>;
}
