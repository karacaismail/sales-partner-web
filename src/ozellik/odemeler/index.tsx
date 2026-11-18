import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function OdemelerSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`odemeler:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`odemeler:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('odemeler:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
