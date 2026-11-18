import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'bos-durum',
  ad: 'BosDurum',
  amac: 'Gösterilecek kayıt olmadığını söyler.',
  ozellikler: {
    baslik: 'Ne olmadığını söyleyen tam cümle.',
    aciklama: 'Ne zaman dolacağını ya da ne yapılacağını söyler.',
    eylem: 'Tek eylem yuvası. Örneğin bir ikincil düğme.',
    ai: 'AI bağlamı: kayıt, konu, üretim, veri zamanı ve izin verilen eylemler.',
  },
  telefon: 'Açık gri zeminde ikon, başlık, açıklama ve eylem alt alta ortalanır.',
  masaustu: 'Telefonla aynı görünür.',
  erisilebilirlik: ['Başlık h2 olarak okunur.', 'İkon süstür ve ekran okuyucudan gizlenir.'],
  ai: {
    anlam: 'Listede gösterilecek kayıt olmadığını söyleyen alan.',
    eylemler: [],
    uretilebilir: false,
    veriSemasi: {},
    akis: false,
  },
};
