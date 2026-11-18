import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'tutar-cumlesi',
  ad: 'TutarCumlesi',
  amac: 'Tutarı her zaman bir cümlenin içinde gösterir.',
  ozellikler: {
    deger: 'Sunucudan gelen tutar. Burada hesap yapılmaz.',
    kalip: 'Tam cümle. Tutarın yeri {{tutar}} ile gösterilir.',
    vurgu: 'Tutar kalın yazılsın mı? Varsayılan: evet.',
  },
  telefon: 'Cümle kelime sınırından alt satıra geçer. Tutar bölünmez.',
  masaustu: 'Cümle akış içinde durur. Tutar kalın yazılır.',
  erisilebilirlik: [
    'Tutar tek başına yazılmaz. Ekran okuyucu tam cümleyi okur.',
    'Tutar Türkçe biçimle yazılır. Örneğin 12.450 ₺.',
  ],
};
