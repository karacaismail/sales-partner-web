import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'satir-listesi',
  ad: 'SatirListesi',
  amac: 'Tablo verisini telefonda satır satır gösterir.',
  ozellikler: {
    model: 'VeriGorunumu ile aynı veri modeli.',
    baslik: 'Listenin erişilebilir adı.',
    yuzey: '"kart" ya da "yok". Liste bir kartın içindeyse "yok" seçilir. Kutu içinde kutu olmaz.',
    ai: 'AI bağlamı: kayıt, konu, üretim, veri zamanı ve izin verilen eylemler.',
    satirAi: 'Her satırın AI bağlamını veren işlev. Her satır kendi kaydıdır.',
  },
  telefon: 'Her satırda birincil değer öne çıkar. Diğer değerler etiketle alt alta yazılır.',
  masaustu: 'Masaüstünde VeriTablosu kullanılır.',
  erisilebilirlik: [
    'Liste ul öğesidir. Etiket ve değer dl ile verilir.',
    'Bağlantı verilirse bütün satır en az 44 px yüksekliğinde bir bağlantıdır.',
  ],
  ai: {
    anlam: 'Telefonda kayıtları satır satır gösteren liste. Her satır ayrı bir kayıttır.',
    eylemler: ['acikla', 'sor', 'ozetle'],
    uretilebilir: false,
    veriSemasi: {},
    akis: true,
  },
};
