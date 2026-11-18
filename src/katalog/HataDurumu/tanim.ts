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
  telefon: 'İkon, başlık, açıklama ve düğme alt alta durur.',
  masaustu: 'Telefonla aynı görünür.',
  erisilebilirlik: [
    'Rolü alert olur. Hata hemen okunur.',
    'Düğme ikincil düğmedir. Ekranın ana düğmesiyle yarışmaz.',
  ],
};
