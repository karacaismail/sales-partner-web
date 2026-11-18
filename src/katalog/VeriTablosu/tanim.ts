import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'veri-tablosu',
  ad: 'VeriTablosu',
  amac: 'Tablo verisini masaüstünde sütunlarla gösterir.',
  ozellikler: {
    model: 'VeriGorunumu ile aynı veri modeli.',
    baslik: 'Kaydırma bölgesinin adı.',
    yuzey: '"kart" ya da "yok". Tablo bir kartın içindeyse "yok" seçilir. Kutu içinde kutu olmaz.',
    ai: 'AI bağlamı: kayıt, konu, üretim, veri zamanı ve izin verilen eylemler.',
    satirAi: 'Her satırın AI bağlamını veren işlev. Her satır kendi kaydıdır.',
  },
  telefon: 'Telefonda kullanılmaz. Telefonda SatirListesi kullanılır.',
  masaustu:
    'Tablo kendi bölgesi içinde yana kayar. Sütunlar içerik türüne göre en az genişliği korur.',
  erisilebilirlik: [
    'Kaydırma bölgesi role="region", ad ve tabindex="0" taşır. Klavyeyle kaydırılabilir.',
    'Başlıklar ve kodlar kelime ortasından bölünmez.',
  ],
  ai: {
    anlam: 'Masaüstünde kayıtları gösteren tablo. Her satır ayrı bir kayıttır.',
    eylemler: ['acikla', 'sor', 'ozetle'],
    uretilebilir: false,
    veriSemasi: {},
    akis: true,
  },
};
