import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'veri-gorunumu',
  ad: 'VeriGorunumu',
  amac: 'Aynı veriyi telefonda satır listesiyle, masaüstünde tabloyla gösterir.',
  ozellikler: {
    model: 'Sütunlar, satırlar, satır anahtarı ve isteğe bağlı satır bağlantısı.',
    baslik: 'Listenin ya da tablonun erişilebilir adı.',
    yuzey:
      '"kart" ya da "yok". Görünüm bir kartın içindeyse "yok" seçilir. Kutu içinde kutu olmaz.',
  },
  telefon: '1024 px altında SatirListesi gösterir. Tablo göstermez.',
  masaustu: '1024 px ve üstünde VeriTablosu gösterir.',
  erisilebilirlik: [
    'İki görünüm aynı veriyi ve aynı adı kullanır.',
    'Görünüm ekran genişliği değişince kendiliğinden değişir.',
  ],
};
