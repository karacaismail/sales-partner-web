import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'ay-metni',
  ad: 'AyMetni',
  amac: 'Ayı ay adı ve yılla yazar.',
  ozellikler: {
    deger: 'YYYY-AA biçiminde ay.',
  },
  telefon: 'Satır içinde düz metindir.',
  masaustu: 'Satır içinde düz metindir.',
  erisilebilirlik: ['time öğesi makine için dateTime değerini taşır.'],
};
