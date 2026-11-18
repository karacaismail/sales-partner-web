import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function YardimSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`yardim:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`yardim:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('yardim:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
