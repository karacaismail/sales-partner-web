import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/**
 * "Bugün" ekranının giriş noktası. Adres tablosu bu dosyayı yükler.
 * Ekranın ağır parçaları ayrı iner. Başlık ve soru bu sırada hemen görünür.
 */
const BugunSayfasi = lazy(() =>
  import('./BugunSayfasi').then((m) => ({ default: m.BugunSayfasi })),
);

function Bekleme() {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t('bugun:rotalar.bugun.baslik')}
        aciklama={t('bugun:rotalar.bugun.soru')}
      />
    </>
  );
}

export default function BugunGirisi({ adresKimligi }: { adresKimligi: string }) {
  return (
    <Suspense fallback={<Bekleme />}>
      <BugunSayfasi adresKimligi={adresKimligi} />
    </Suspense>
  );
}
