import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function BugunSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`bugun:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`bugun:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('bugun:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
