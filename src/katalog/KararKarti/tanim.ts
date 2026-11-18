import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'karar-karti',
  ad: 'KararKarti',
  amac: 'Karar kuyruğundaki tek bir kararı ve son gününü gösterir.',
  ozellikler: {
    baslik: 'Kararın adı.',
    aciklama: 'Kararı anlatan yalın cümle.',
    tutarCumlesi: 'Tutarı anlatan cümle.',
    sonTarih: 'YYYY-AA-GG biçiminde son gün.',
    eylem: 'Tek ana eylem yuvası.',
    durum: 'bekliyor, gecikti ya da tamamlandi.',
    seviye: 'Başlık seviyesi, 2 ya da 3.',
  },
  telefon: 'Kart tam genişliktedir. Eylem en altta durur.',
  masaustu: 'Kart kuyruk sütununun genişliğini alır.',
  erisilebilirlik: [
    'Kart article öğesidir ve başlık taşır.',
    'Durum yalnız renkle değil, yazıyla da verilir.',
    'Renkli kenar çizgisi kullanılmaz.',
  ],
};
