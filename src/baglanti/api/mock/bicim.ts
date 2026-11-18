/**
 * Örnek API'nin cümle ve tarih yardımcıları.
 *
 * Gerçek sunucu cümleleri kendisi üretir. Örnek API de aynı işi burada yapar.
 * Ekranlar bu dosyayı kullanmaz. Ekranlar `@/uygulama/bicim` kullanır.
 */
const AY_ADLARI = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const tutarBicimi = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function tutarMetni(sayi: number): string {
  return `${tutarBicimi.format(sayi)} ₺`;
}

export function ayMetni(ay: string): string {
  const [yil, no] = ay.split('-').map(Number);
  return `${AY_ADLARI[(no ?? 1) - 1]} ${yil}`;
}

export function ayEkle(ay: string, n: number): string {
  const [yil = 0, no = 1] = ay.split('-').map(Number);
  const t = yil * 12 + (no - 1) + n;
  return `${String(Math.floor(t / 12)).padStart(4, '0')}-${String((t % 12) + 1).padStart(2, '0')}`;
}

export function ayinSonGunu(ay: string): string {
  const [yil = 0, no = 1] = ay.split('-').map(Number);
  const gun = new Date(Date.UTC(yil, no, 0)).getUTCDate();
  return `${ay}-${String(gun).padStart(2, '0')}`;
}

/** Bir ayın hakedişi sonraki ayın son günü ödenir. */
export function odemeTarihi(ay: string): string {
  return ayinSonGunu(ayEkle(ay, 1));
}

export const AY_DESENI = /^[0-9]{4}-(0[1-9]|1[0-2])$/;
