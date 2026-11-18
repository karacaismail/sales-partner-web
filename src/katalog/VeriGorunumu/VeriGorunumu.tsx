import { SatirListesi } from '@/katalog/SatirListesi';
import { VeriTablosu } from '@/katalog/VeriTablosu';
import type { VeriModeli } from './model';
import { useGenisEkran } from './useGenisEkran';

export interface VeriGorunumuOzellikleri<T> {
  model: VeriModeli<T>;
  baslik: string;
}

/** 1024 px altında satır listesi, üstünde tablo gösterir. */
export function VeriGorunumu<T extends object>({ model, baslik }: VeriGorunumuOzellikleri<T>) {
  const genis = useGenisEkran();
  return genis ? (
    <VeriTablosu model={model} baslik={baslik} />
  ) : (
    <SatirListesi model={model} baslik={baslik} />
  );
}
