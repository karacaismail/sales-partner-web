import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function HakedisSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`hakedis:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`hakedis:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('hakedis:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
