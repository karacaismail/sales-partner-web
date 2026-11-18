import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'yukleniyor-durumu',
  ad: 'YukleniyorDurumu',
  amac: 'Veri gelirken bekleme durumunu gösterir.',
  ozellikler: {
    metin: 'Görünür metin. Verilmezse "Yükleniyor" yazar.',
  },
  telefon: 'Yazı üstte durur. Altında içeriğe benzeyen iskelet satırları vardır.',
  masaustu: 'Telefonla aynı görünür.',
  erisilebilirlik: [
    'Rolü status olur ve aria-busy taşır.',
    'İskeletin üstünde her zaman yazı vardır.',
    'İskelet süstür ve ekran okuyucudan gizlenir.',
    'Hareket azaltma tercihinde iskelet parıltısı durur.',
  ],
};
