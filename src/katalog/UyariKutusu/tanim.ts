import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'uyari-kutusu',
  ad: 'UyariKutusu',
  amac: 'Dikkat isteyen bir durumu gösterir.',
  ozellikler: {
    baslik: 'Kısa uyarı başlığı.',
    children: 'Ne olduğunu ve ne yapılacağını söyleyen metin.',
    eylem: 'İsteğe bağlı eylem. Örneğin ikincil düğme. Metnin altında durur.',
    yuzey: '"kart" ya da "yok". Kutu bir kartın içindeyse "yok" seçilir. Kutu içinde kutu olmaz.',
  },
  telefon: 'Kutu tam genişlikte durur. İkon solda, metin sağda yazar.',
  masaustu: 'Telefonla aynı görünür. Kutu antd Alert bileşeniyle çizilir.',
  erisilebilirlik: [
    'Kutuda "Uyarı" sözü ve uyarı ikonu vardır. Bilgi kutusundan ayrı görünür.',
    'Rolü status olur. Acil olmayan uyarı ekranı kesmez. Bu yüzden alert kullanılmaz.',
    'Renkli kenar çizgisi yoktur. Ayrım zemin tonu, ikon ve sözle yapılır.',
  ],
};
