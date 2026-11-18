import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function AsistanSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`asistan:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`asistan:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('asistan:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
