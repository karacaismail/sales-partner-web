import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'durum-etiketi',
  ad: 'DurumEtiketi',
  amac: 'Bir kaydın durumunu kısa bir sözle gösterir.',
  ozellikler: {
    durum: 'bekliyor, odendi, iptal, taslak, onayli, on-kapanis, acik, kapandi ya da uyari.',
    metin: 'Varsayılan söz yerine kullanılır.',
  },
  telefon: 'Hap biçiminde satırın içinde durur. Uzun söz alt satıra geçer.',
  masaustu: 'Tablo hücresinde durur.',
  erisilebilirlik: [
    'Durum ikon ve sözle gösterilir. Yalnız renge dayanmaz.',
    'Yazı en az 14 CSS pikseldir. Zemin ve yazı en az 7:1 kontrastlıdır.',
    'İkon ekran okuyucudan gizlenir. Söz okunur.',
  ],
};
