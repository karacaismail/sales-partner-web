/**
 * Süren işler istemcisi.
 *
 * Uç: `GET /asistan/isler`. Sözleşme `api/paths/asistan.yaml#/isler` içindedir.
 * Uç henüz kök `api/openapi.yaml` belgesine bağlı değildir. Bu yüzden üretilmiş tiplerde yoktur.
 * Bağlantı birleştirme paketinden istendi. Bağlanınca bu dosya tipli istemciye geçer.
 * O güne kadar tip burada elle yazılır ve gelen kayıt koruyucuyla denetlenir.
 */
import { API_KOKU, ApiHatasi } from '../api/istemci';

export type CalismaIsiTuru = 'ay_kapanisi' | 'senaryo' | 'aktarim';
export type CalismaIsiDurumu = 'sirada' | 'calisiyor' | 'tamamlandi' | 'hata';

/** `CalismaIsi` şemasının aynısı. */
export interface CalismaIsi {
  kod: string;
  tur: CalismaIsiTuru;
  baslik: string;
  durum: CalismaIsiDurumu;
  durum_cumlesi: string;
  baslangic: string | null;
  bitis: string | null;
  adres: string;
}

const TURLER: readonly string[] = ['ay_kapanisi', 'senaryo', 'aktarim'];
const DURUMLAR: readonly string[] = ['sirada', 'calisiyor', 'tamamlandi', 'hata'];

function metinYaDaBos(deger: unknown): boolean {
  return deger === null || typeof deger === 'string';
}

export function calismaIsiMi(deger: unknown): deger is CalismaIsi {
  if (typeof deger !== 'object' || deger === null) return false;
  const k = deger as Record<string, unknown>;
  return (
    typeof k.kod === 'string' &&
    typeof k.tur === 'string' &&
    TURLER.includes(k.tur) &&
    typeof k.baslik === 'string' &&
    typeof k.durum === 'string' &&
    DURUMLAR.includes(k.durum) &&
    typeof k.durum_cumlesi === 'string' &&
    metinYaDaBos(k.baslangic) &&
    metinYaDaBos(k.bitis) &&
    typeof k.adres === 'string'
  );
}

function varsayilanKok(): string {
  const koken = typeof window !== 'undefined' ? window.location.origin : '';
  return `${koken}${API_KOKU}`;
}

/** Süren işleri getirir. 2xx dışındaki yanıt `ApiHatasi` olur. */
export async function calismaIsleriniGetir(kok: string = varsayilanKok()): Promise<CalismaIsi[]> {
  const yanit = await globalThis.fetch(`${kok}/asistan/isler`, { credentials: 'include' });
  const govde: unknown = await yanit.json().catch(() => null);
  if (!yanit.ok) {
    const hata = (govde ?? {}) as { kod?: unknown; mesaj?: unknown };
    throw new ApiHatasi(
      typeof hata.kod === 'string' ? hata.kod : 'istek-hatasi',
      typeof hata.mesaj === 'string' ? hata.mesaj : 'İstek tamamlanamadı. Lütfen yeniden deneyin.',
      yanit.status,
    );
  }
  const isler = (govde as { isler?: unknown } | null)?.isler;
  return Array.isArray(isler) ? isler.filter(calismaIsiMi) : [];
}
