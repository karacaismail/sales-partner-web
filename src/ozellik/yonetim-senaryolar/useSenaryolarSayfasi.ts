import { hataMesaji, hataTuru } from './hata';
import { useSenaryolar, useTurAdlari, type SenaryoOzeti } from './sorgular';

export interface SenaryoListeSatiri {
  no: string;
  baslik: string;
  /** Türün adı. Ad gelmezse türün kodu yazılır. */
  turAdi: string;
  durum: SenaryoOzeti['durum'];
  ozetCumlesi: string;
}

export type SenaryolarGorunumu =
  | { durum: 'yukleniyor' }
  | { durum: 'yasak'; mesaj: string | undefined }
  | { durum: 'hata'; tekrarDene: () => void }
  | { durum: 'bos' }
  | { durum: 'hazir'; sayi: number; satirlar: SenaryoListeSatiri[] };

/** Senaryo listesi ekranının ViewModel kancası. */
export function useSenaryolarSayfasi(): SenaryolarGorunumu {
  const sorgu = useSenaryolar();
  const turAdlari = useTurAdlari();

  if (sorgu.isPending) return { durum: 'yukleniyor' };
  if (sorgu.isError) {
    const tur = hataTuru(sorgu.error);
    if (tur === 'yasak') return { durum: 'yasak', mesaj: hataMesaji(sorgu.error) };
    return { durum: 'hata', tekrarDene: () => void sorgu.refetch() };
  }

  const senaryolar = sorgu.data.senaryolar;
  if (senaryolar.length === 0) return { durum: 'bos' };

  const adlar = turAdlari.data ?? {};
  return {
    durum: 'hazir',
    sayi: senaryolar.length,
    satirlar: senaryolar.map((s) => ({
      no: s.no,
      baslik: s.baslik,
      turAdi: adlar[s.tur] ?? s.tur,
      durum: s.durum,
      ozetCumlesi: s.ozet_cumlesi,
    })),
  };
}
