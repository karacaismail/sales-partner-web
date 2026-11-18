import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function AgSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`ag:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`ag:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('ag:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
