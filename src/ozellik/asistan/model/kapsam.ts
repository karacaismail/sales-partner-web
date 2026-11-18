import type { AsistanBaglami } from '@/baglanti/asistan';
import { ay as ayMetni } from '@/uygulama/bicim';

/** Kapsam düğmeleri. Soru hangi sayfa, ay ve ortak için sorulduysa onu gösterir. */
export type KapsamTuru = 'sayfa' | 'ay' | 'ortak';

export interface KapsamCipi {
  tur: KapsamTuru;
  /** Soruya giden değer. */
  deger: string;
  /** Ekranda görünen ad. */
  ad: string;
}

export interface KapsamGirdisi {
  ekranKimligi: string;
  ekranAdi: string;
  ay: string;
  ortakKodu?: string | null;
}

/** Sayfa kapsamı kapalıysa soru genel sayılır. */
export const GENEL_EKRAN = 'genel';

export function kapsamCipleri(girdi: KapsamGirdisi): KapsamCipi[] {
  const cipler: KapsamCipi[] = [
    { tur: 'sayfa', deger: girdi.ekranKimligi, ad: girdi.ekranAdi },
    { tur: 'ay', deger: girdi.ay, ad: ayMetni(girdi.ay) },
  ];
  if (girdi.ortakKodu) cipler.push({ tur: 'ortak', deger: girdi.ortakKodu, ad: girdi.ortakKodu });
  return cipler;
}

export function baglamKur(cipler: KapsamCipi[], kapali: ReadonlySet<KapsamTuru>): AsistanBaglami {
  const acik = (tur: KapsamTuru) =>
    kapali.has(tur) ? undefined : cipler.find((c) => c.tur === tur)?.deger;
  const baglam: AsistanBaglami = { ekranKimligi: acik('sayfa') ?? GENEL_EKRAN };
  const ay = acik('ay');
  const ortakKodu = acik('ortak');
  if (ay) baglam.ay = ay;
  if (ortakKodu) baglam.ortakKodu = ortakKodu;
  return baglam;
}
