import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function YonetimOzetSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`yonetim-ozet:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`yonetim-ozet:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('yonetim-ozet:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
