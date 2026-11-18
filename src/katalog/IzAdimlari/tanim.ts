import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'iz-adimlari',
  ad: 'IzAdimlari',
  amac: 'Bir tutarın nasıl hesaplandığını numaralı adımlarla anlatır.',
  ozellikler: {
    adimlar: 'Sunucunun hesap izinden gelen cümleler.',
    baslik: 'Başlık. Varsayılan: "Bu tutar neden bu kadar?"',
    seviye: 'Başlık seviyesi, 2 ya da 3.',
    yuzey: '"kart" ya da "yok". Parça bir kartın içindeyse "yok" seçilir. Kutu içinde kutu olmaz.',
  },
  telefon:
    'Adımlar zaman çizgisi gibi alt alta durur. Numara soldaki büyük dairede yazar. Tutarlar kalın yazılır. Son adım vurgulu bir sonuç kartında durur.',
  masaustu: 'Aynı numaralı liste kullanılır.',
  erisilebilirlik: [
    'Adımlar ol öğesidir. Ekran okuyucu sırayı okur.',
    'Cümleler sunucudan geldiği gibi yazılır. Parça hesap yapmaz.',
  ],
};
