import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'uyari-kutusu',
  ad: 'UyariKutusu',
  amac: 'Dikkat isteyen bir durumu gösterir.',
  ozellikler: {
    baslik: 'Kısa uyarı başlığı.',
    children: 'Ne olduğunu ve ne yapılacağını söyleyen metin.',
  },
  telefon: 'Kutu tam genişlikte durur. İkon solda, metin sağda yazar.',
  masaustu: 'Telefonla aynı görünür.',
  erisilebilirlik: [
    'Kutuda "Uyarı" sözü ve uyarı ikonu vardır. Bilgi kutusundan ayrı görünür.',
    'Rolü status olur. Acil olmayan uyarı ekranı kesmez. Bu yüzden alert kullanılmaz.',
    'Renkli kenar çizgisi yoktur. Ayrım zemin tonu, ikon ve sözle yapılır.',
  ],
};
