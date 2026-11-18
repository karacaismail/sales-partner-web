import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'numarali-adimlar',
  ad: 'NumaraliAdimlar',
  amac: 'Sıralı işleri numaralı adımlar olarak gösterir.',
  ozellikler: {
    adimlar: 'Adım listesi. Her adımda bir iş ve isteğe bağlı durum vardır.',
    baslik: 'Listenin adı. Örneğin "Yapılacaklar".',
  },
  telefon: 'Adımlar alt alta durur. Numara soldaki dairede yazar. İş metni sağda durur.',
  masaustu: 'Telefonla aynı görünür. Metin satırı okunur genişlikte kalır.',
  erisilebilirlik: [
    'Liste ol öğesidir. Numara görünür metindir.',
    'Yapılan adımda ikon ve "Yapıldı" sözü vardır. Durum yalnız renkle gösterilmez.',
    'Başlık verilirse liste bu başlıkla adlandırılır.',
  ],
};
