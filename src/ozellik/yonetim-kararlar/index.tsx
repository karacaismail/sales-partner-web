import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function YonetimKararlarSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`yonetim-kararlar:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`yonetim-kararlar:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('yonetim-kararlar:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
