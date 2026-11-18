import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function YonetimKarlilikSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`yonetim-karlilik:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`yonetim-karlilik:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('yonetim-karlilik:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
