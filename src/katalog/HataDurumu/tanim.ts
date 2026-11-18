import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'hata-durumu',
  ad: 'HataDurumu',
  amac: 'Veri açılmadığında ne olduğunu ve ne yapılacağını söyler.',
  ozellikler: {
    baslik: 'Hata başlığı. Verilmezse varsayılan metin kullanılır.',
    aciklama: 'Hata açıklaması. Verilmezse varsayılan metin kullanılır.',
    tekrarDene: 'Verilirse "Tekrar deneyin" düğmesi çizilir.',
  },
  telefon: 'Açık kırmızı zeminde ikon, başlık, açıklama ve düğme alt alta ortalanır.',
  masaustu: 'Telefonla aynı görünür.',
  erisilebilirlik: [
    'Rolü alert olur. Hata hemen okunur.',
    'Başlık h2 olarak okunur. İkon süstür ve ekran okuyucudan gizlenir.',
    'Düğme ikincil düğmedir. Ekranın ana düğmesiyle yarışmaz.',
  ],
};
