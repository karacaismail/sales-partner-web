import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'karar-karti',
  ad: 'KararKarti',
  amac: 'Karar kuyruğundaki tek bir kararı ve son gününü gösterir.',
  ozellikler: {
    baslik: 'Kararın adı.',
    aciklama: 'Kararı anlatan yalın cümle.',
    neden: 'Kararın neden beklediğini anlatan cümle.',
    baslikKimligi: 'Başlığın kimliği. Düğmeler aria-describedby ile kullanır.',
    tutarCumlesi: 'Tutarı anlatan cümle.',
    sonTarih: 'YYYY-AA-GG biçiminde son gün.',
    eylem: 'Tek ana eylem yuvası.',
    durum: 'bekliyor, gecikti ya da tamamlandi.',
    seviye: 'Başlık seviyesi, 2 ya da 3.',
  },
  telefon: 'Kart tam genişliktedir. Eylem en altta durur.',
  masaustu: 'Kart kuyruk sütununun genişliğini alır.',
  erisilebilirlik: [
    'Kart article öğesidir. Adını başlığından alır.',
    'Karttaki düğmeler aria-describedby ile kartın başlığını gösterir.',
    'Durum yalnız renkle değil, yazıyla da verilir.',
    'Renkli kenar çizgisi kullanılmaz.',
  ],
};
