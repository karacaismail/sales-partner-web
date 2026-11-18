import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function MusterilerSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`musteriler:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`musteriler:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('musteriler:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
