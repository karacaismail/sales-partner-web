import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'sayfa-basligi',
  ad: 'SayfaBasligi',
  amac: 'Ekranın adını ve cevapladığı soruyu gösterir.',
  ozellikler: {
    baslik: 'Ekranın adı. Ekranda tek h1 olur.',
    aciklama: 'Ekranın cevapladığı soru. Düz paragraf olarak yazılır.',
    ust: 'Başlığın üstündeki yuva. Örneğin geri bağlantısı.',
    ai: 'AI bağlamı: kayıt, konu, üretim, veri zamanı ve izin verilen eylemler.',
  },
  telefon: 'Başlık tam genişlikte durur. Uzun başlık kelime sınırından alt satıra geçer.',
  masaustu: 'Başlık çalışma alanının üstünde durur. Yazı boyutu küçülmez.',
  erisilebilirlik: [
    'Her ekranda yalnız bir h1 vardır.',
    'Açıklama düz paragraf olarak okunur.',
    'Yazı boyutu tokenlardan gelir ve ekrana sığdırmak için küçültülmez.',
  ],
  ai: {
    anlam: 'Ekranın adını ve cevapladığı soruyu gösteren başlık.',
    eylemler: [],
    uretilebilir: false,
    veriSemasi: {},
    akis: false,
  },
};
