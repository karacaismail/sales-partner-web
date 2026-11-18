import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function BaglantilarSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`baglantilar:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`baglantilar:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('baglantilar:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
