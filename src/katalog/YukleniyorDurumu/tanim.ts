import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'yukleniyor-durumu',
  ad: 'YukleniyorDurumu',
  amac: 'Veri gelirken bekleme durumunu gösterir.',
  ozellikler: {
    metin: 'Görünür metin. Verilmezse "Yükleniyor" yazar.',
  },
  telefon: 'Dönen ikon ve yazı yan yana durur.',
  masaustu: 'Telefonla aynı görünür.',
  erisilebilirlik: [
    'Rolü status olur ve aria-busy taşır.',
    'Dönen ikonun yanında her zaman yazı vardır.',
    'Hareket azaltma tercihinde ikon durur.',
  ],
};
