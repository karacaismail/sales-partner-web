import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'tarih-metni',
  ad: 'TarihMetni',
  amac: 'Tarihi gün, ay adı, yıl ve gün adıyla yazar.',
  ozellikler: {
    deger: 'YYYY-AA-GG biçiminde tarih.',
    gunu: 'Doğruysa sona "günü" eklenir.',
  },
  telefon: 'Satır içinde düz metindir.',
  masaustu: 'Satır içinde düz metindir.',
  erisilebilirlik: ['time öğesi makine için dateTime değerini taşır.'],
};
