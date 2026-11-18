import { tarih, tarihGunu } from '@/uygulama/bicim';

export interface TarihMetniOzellikleri {
  /** "YYYY-AA-GG" biçiminde tarih. */
  deger: string;
  /** true ise cümle içi biçim: "30 Kasım 2026 Pazartesi günü". */
  gunu?: boolean;
}

/** Tarihi "30 Kasım 2026 Pazartesi" biçiminde yazar. Sayısal tarih yazmaz. */
export function TarihMetni({ deger, gunu = false }: TarihMetniOzellikleri) {
  return <time dateTime={deger}>{gunu ? tarihGunu(deger) : tarih(deger)}</time>;
}
