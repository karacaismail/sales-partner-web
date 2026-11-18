import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function YonetimVergiSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`yonetim-vergi:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`yonetim-vergi:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('yonetim-vergi:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
