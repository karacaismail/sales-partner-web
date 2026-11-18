import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'ikincil-dugme',
  ad: 'IkincilDugme',
  amac: 'Ana eylem dışındaki eylemleri başlatır.',
  ozellikler: {
    '...ButtonProps': 'Ant Design Button özellikleri. Tür her zaman default olur.',
  },
  telefon: 'Ana düğmenin yanında ya da altında durur.',
  masaustu: 'İçerik genişliğinde durur.',
  erisilebilirlik: [
    'Yazı fiille biter. Örneğin "Bağlantıyı kopyalayın".',
    'Yükseklik ve dokunma alanı en az 44 CSS piksel, kaba dokunmada 48 CSS pikseldir.',
  ],
};
