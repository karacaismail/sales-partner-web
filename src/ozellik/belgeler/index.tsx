import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function BelgelerSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`belgeler:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`belgeler:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('belgeler:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
