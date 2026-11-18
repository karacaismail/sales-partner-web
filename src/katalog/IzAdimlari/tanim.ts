import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'iz-adimlari',
  ad: 'IzAdimlari',
  amac: 'Bir tutarın nasıl hesaplandığını numaralı adımlarla anlatır.',
  ozellikler: {
    adimlar: 'Sunucunun hesap izinden gelen cümleler.',
    baslik: 'Başlık. Varsayılan: "Bu tutar neden bu kadar?"',
    seviye: 'Başlık seviyesi, 2 ya da 3.',
  },
  telefon:
    'Adımlar zaman çizgisi gibi alt alta durur. Numara soldaki dairede yazar. Tutarlar kalın yazılır.',
  masaustu: 'Aynı numaralı liste kullanılır.',
  erisilebilirlik: [
    'Adımlar ol öğesidir. Ekran okuyucu sırayı okur.',
    'Cümleler sunucudan geldiği gibi yazılır. Parça hesap yapmaz.',
  ],
};
