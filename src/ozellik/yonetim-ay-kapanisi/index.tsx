import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function YonetimAyKapanisiSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`yonetim-ay-kapanisi:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`yonetim-ay-kapanisi:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('yonetim-ay-kapanisi:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
