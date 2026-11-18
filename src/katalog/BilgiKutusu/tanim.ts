import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'bilgi-kutusu',
  ad: 'BilgiKutusu',
  amac: 'Yardımcı bir bilgiyi gösterir.',
  ozellikler: {
    baslik: 'Kısa bilgi başlığı.',
    children: 'Bilgi metni.',
    eylem: 'İsteğe bağlı eylem. Örneğin ikincil düğme. Metnin altında durur.',
  },
  telefon: 'Kutu tam genişlikte durur. İkon solda, metin sağda yazar.',
  masaustu: 'Telefonla aynı görünür. Kutu antd Alert bileşeniyle çizilir.',
  erisilebilirlik: [
    'Kutuda "Bilgi" sözü ve bilgi ikonu vardır. Uyarı kutusundan ayrı görünür.',
    'Rolü note olur.',
    'Renkli kenar çizgisi yoktur. Ayrım zemin tonu, ikon ve sözle yapılır.',
  ],
};
