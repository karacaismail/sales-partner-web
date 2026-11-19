import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'cevap-bolumu',
  ad: 'CevapBolumu',
  amac: 'Ekranın ana cevabını koyu bölümde gösterir.',
  ozellikler: {
    children: 'Ana cevap. İlk paragraf büyük yazıyla çizilir.',
    baslik: 'Bölümün adı. Verilirse bölüm bu adla okunur.',
    ai: 'AI bağlamı: kayıt, konu, üretim, veri zamanı ve izin verilen eylemler.',
  },
  telefon: 'Bölüm tam genişlikte durur. Cevap cümlesi büyük yazıyla alt satıra geçer.',
  masaustu: 'Bölüm çalışma alanının en üstünde durur. Bir ekranda en çok bir tane olur.',
  erisilebilirlik: [
    'Bölüm section öğesidir. Başlık verilirse aria-labelledby ile adlandırılır.',
    'Koyu bölüm kendi token setini kullanır. Gövde metni 7:1 kontrastı korur.',
    'Köşe yarıçapı vardır. Renkli kenar çizgisi yoktur.',
  ],
  ai: {
    anlam: 'Ekranın ana cevabını büyük yazıyla gösteren bölüm.',
    eylemler: ['acikla', 'sor', 'rapor'],
    uretilebilir: true,
    veriSemasi: {
      type: 'object',
      additionalProperties: false,
      properties: {
        baslik: {
          type: 'string',
          description: 'Bölümün başlığı.',
        },
        metin: {
          type: 'string',
          description: 'Sunucudan gelen ana cevap cümlesi.',
        },
      },
      required: ['metin'],
    },
    akis: true,
  },
};
