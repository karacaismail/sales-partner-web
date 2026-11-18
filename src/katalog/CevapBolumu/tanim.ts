import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'cevap-bolumu',
  ad: 'CevapBolumu',
  amac: 'Ekranın ana cevabını koyu bölümde gösterir.',
  ozellikler: {
    children: 'Ana cevap. İlk paragraf büyük yazıyla çizilir.',
    baslik: 'Bölümün adı. Verilirse bölüm bu adla okunur.',
  },
  telefon: 'Bölüm tam genişlikte durur. Cevap cümlesi büyük yazıyla alt satıra geçer.',
  masaustu: 'Bölüm çalışma alanının en üstünde durur. Bir ekranda en çok bir tane olur.',
  erisilebilirlik: [
    'Bölüm section öğesidir. Başlık verilirse aria-labelledby ile adlandırılır.',
    'Koyu bölüm kendi token setini kullanır. Gövde metni 7:1 kontrastı korur.',
    'Köşe yarıçapı vardır. Renkli kenar çizgisi yoktur.',
  ],
};
