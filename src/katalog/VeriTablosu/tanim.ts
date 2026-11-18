import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'veri-tablosu',
  ad: 'VeriTablosu',
  amac: 'Tablo verisini masaüstünde sütunlarla gösterir.',
  ozellikler: {
    model: 'VeriGorunumu ile aynı veri modeli.',
    baslik: 'Kaydırma bölgesinin adı.',
    yuzey: '"kart" ya da "yok". Tablo bir kartın içindeyse "yok" seçilir. Kutu içinde kutu olmaz.',
  },
  telefon: 'Telefonda kullanılmaz. Telefonda SatirListesi kullanılır.',
  masaustu:
    'Tablo kendi bölgesi içinde yana kayar. Sütunlar içerik türüne göre en az genişliği korur.',
  erisilebilirlik: [
    'Kaydırma bölgesi role="region", ad ve tabindex="0" taşır. Klavyeyle kaydırılabilir.',
    'Başlıklar ve kodlar kelime ortasından bölünmez.',
  ],
};
