import { SatirListesi } from '@/katalog/SatirListesi';
import { VeriTablosu } from '@/katalog/VeriTablosu';
import type { AiBaglami } from '@/katalog/ai';
import type { SatirAi, VeriModeli } from './model';
import { useGenisEkran } from './useGenisEkran';

export interface VeriGorunumuOzellikleri<T> {
  model: VeriModeli<T>;
  baslik: string;
  /**
   * "kart": tablo ya da liste kendi beyaz yüzeyinde durur. Varsayılan budur.
   * "yok": tablo ya da liste çerçevesiz durur. Görünüm zaten bir kartın içindeyse bunu seçin.
   * Kutu içinde kutu olmaz.
   */
  yuzey?: 'kart' | 'yok';
  /**
   * Görünümün AI bağlamı. Görünüm kendi öğesini çizmez.
   * Bağlamı gösterdiği tabloya ya da listeye aktarır. Böylece öznitelik tek kökte durur.
   */
  ai?: AiBaglami;
  /** Her satırın AI bağlamı. Böylece her satır kendi kaydıdır. */
  satirAi?: SatirAi<T>;
}

/** 1024 px altında satır listesi, üstünde tablo gösterir. */
export function VeriGorunumu<T extends object>({
  model,
  baslik,
  yuzey = 'kart',
  ai,
  satirAi,
}: VeriGorunumuOzellikleri<T>) {
  const genis = useGenisEkran();
  return genis ? (
    <VeriTablosu model={model} baslik={baslik} yuzey={yuzey} ai={ai} satirAi={satirAi} />
  ) : (
    <SatirListesi model={model} baslik={baslik} yuzey={yuzey} ai={ai} satirAi={satirAi} />
  );
}
