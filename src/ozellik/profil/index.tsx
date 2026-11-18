import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Yer tutucu sayfa. İlgili iş paketi bu dosyayı gerçek ekranla değiştirir. */
export default function ProfilSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  return (
    <>
      <SayfaBasligi
        baslik={t(`profil:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`profil:rotalar.${adresKimligi}.soru`)}
      />
      <BilgiKutusu>{t('profil:yerTutucu.metin')}</BilgiKutusu>
    </>
  );
}
