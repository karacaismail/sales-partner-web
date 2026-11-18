import { AySayfasi } from './ay/AySayfasi';
import { AylarSayfasi } from './aylar/AylarSayfasi';
import { SatirSayfasi } from './satir/SatirSayfasi';

/**
 * Hakediş özelliğinin giriş noktası.
 * Üç adres aynı özelliği açar. Hangi ekranın çizileceğini adres kimliği seçer.
 */
export default function HakedisSayfasi({ adresKimligi }: { adresKimligi: string }) {
  if (adresKimligi === 'hakedis-ay') return <AySayfasi />;
  if (adresKimligi === 'hakedis-satir') return <SatirSayfasi />;
  return <AylarSayfasi />;
}
