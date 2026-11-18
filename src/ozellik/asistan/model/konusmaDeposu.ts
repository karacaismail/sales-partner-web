import { useSyncExternalStore } from 'react';
import type { AsistanKipi } from '@/baglanti/asistan';
import { bosCevap, type CevapGorunumu } from './cevapIsle';

/**
 * Konuşma deposu.
 *
 * Konuşmalar bellekte durur. Kullanıcı sayfa değiştirince kaybolmaz.
 * Sayfa yenilenince silinir. Kimlikler sırayla verilir. Rastgele değer kullanılmaz.
 * Konuşmalar bir oturuma aittir. Kullanıcı, proje ya da rol değişince silinir.
 * Böylece ortak cihazda sonraki kişi önceki kişinin cevaplarını görmez.
 */
export type NiyetKipi = 'ara' | AsistanKipi;

export interface Mesaj {
  kimlik: string;
  rol: 'kullanici' | 'asistan';
  metin: string;
  kip: AsistanKipi;
  durum: 'bekliyor' | 'tamam' | 'hata';
  cevap?: CevapGorunumu;
  /** Sunucunun yalın hata cümlesi. Yoksa genel hata metni gösterilir. */
  hataMetni?: string;
}

export interface Konusma {
  kimlik: string;
  no: number;
  mesajlar: Mesaj[];
}

export interface DepoDurumu {
  konusmalar: Konusma[];
  aktifKimlik: string;
  kip: NiyetKipi;
  /** Konuşmaların ait olduğu oturum. Örnek: `murat@ornek.test|istoc|sahip`. */
  oturum: string | null;
}

let sayac = 0;
function kimlikVer(onek: string): string {
  sayac += 1;
  return `${onek}-${sayac}`;
}

function yeniKonusmaKur(no: number): Konusma {
  return { kimlik: kimlikVer('konusma'), no, mesajlar: [] };
}

function ilkDurum(oturum: string | null = null): DepoDurumu {
  const ilk = yeniKonusmaKur(1);
  return { konusmalar: [ilk], aktifKimlik: ilk.kimlik, kip: 'sor', oturum };
}

let durum: DepoDurumu = ilkDurum();
const dinleyiciler = new Set<() => void>();

function degistir(yeni: DepoDurumu): void {
  durum = yeni;
  for (const d of dinleyiciler) d();
}

function aktifeUygula(islev: (k: Konusma) => Konusma): void {
  degistir({
    ...durum,
    konusmalar: durum.konusmalar.map((k) => (k.kimlik === durum.aktifKimlik ? islev(k) : k)),
  });
}

function mesajaUygula(kimlik: string, islev: (m: Mesaj) => Mesaj): void {
  degistir({
    ...durum,
    konusmalar: durum.konusmalar.map((k) =>
      k.mesajlar.some((m) => m.kimlik === kimlik)
        ? { ...k, mesajlar: k.mesajlar.map((m) => (m.kimlik === kimlik ? islev(m) : m)) }
        : k,
    ),
  });
}

export const konusmaDeposu = {
  durum: (): DepoDurumu => durum,

  abone(dinleyici: () => void): () => void {
    dinleyiciler.add(dinleyici);
    return () => {
      dinleyiciler.delete(dinleyici);
    };
  },

  /**
   * Oturumu bildirir. Oturum değişirse bütün konuşmalar silinir.
   * Silinen mesaja geç gelen cevap yazılmaz. Çünkü mesaj kimliği artık yoktur.
   */
  oturumAyarla(oturum: string | null): void {
    if (durum.oturum === oturum) return;
    degistir(ilkDurum(oturum));
  },

  kipSec(kip: NiyetKipi): void {
    degistir({ ...durum, kip });
  },

  /** Yeni konuşma açar. Etkin konuşma boşsa yenisini açmaz. */
  yeniKonusma(): void {
    const aktif = durum.konusmalar.find((k) => k.kimlik === durum.aktifKimlik);
    if (aktif && aktif.mesajlar.length === 0) return;
    const yeni = yeniKonusmaKur(durum.konusmalar.length + 1);
    degistir({ ...durum, konusmalar: [...durum.konusmalar, yeni], aktifKimlik: yeni.kimlik });
  },

  konusmaSec(kimlik: string): void {
    if (durum.konusmalar.some((k) => k.kimlik === kimlik)) {
      degistir({ ...durum, aktifKimlik: kimlik });
    }
  },

  /** Soruyu ve bekleyen cevabı ekler. Cevap mesajının kimliğini döner. */
  soruEkle(metin: string, kip: AsistanKipi): string {
    const soru: Mesaj = {
      kimlik: kimlikVer('mesaj'),
      rol: 'kullanici',
      metin,
      kip,
      durum: 'tamam',
    };
    const cevap: Mesaj = {
      kimlik: kimlikVer('mesaj'),
      rol: 'asistan',
      metin: '',
      kip,
      durum: 'bekliyor',
      cevap: bosCevap(),
    };
    aktifeUygula((k) => ({ ...k, mesajlar: [...k.mesajlar, soru, cevap] }));
    return cevap.kimlik;
  },

  cevapGuncelle(kimlik: string, islev: (c: CevapGorunumu) => CevapGorunumu): void {
    mesajaUygula(kimlik, (m) => ({ ...m, cevap: islev(m.cevap ?? bosCevap()) }));
  },

  mesajDurumu(kimlik: string, yeniDurum: Mesaj['durum'], hataMetni?: string): void {
    mesajaUygula(kimlik, (m) => ({ ...m, durum: yeniDurum, ...(hataMetni ? { hataMetni } : {}) }));
  },

  /** Yalnız testler için. */
  sifirla(): void {
    sayac = 0;
    degistir(ilkDurum());
  },
};

export function useKonusmaDeposu(): DepoDurumu {
  return useSyncExternalStore(konusmaDeposu.abone, konusmaDeposu.durum, konusmaDeposu.durum);
}
