import { useTranslation } from 'react-i18next';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';

/** Geçici sayfa. Ekranın görevlisi bu dosyayı gerçek ekranla değiştirir. */
export function SatirSayfasi() {
  const { t } = useTranslation();
  return (
    <SayfaBasligi
      baslik={t('hakedis:rotalar.hakedis-satir.baslik')}
      aciklama={t('hakedis:rotalar.hakedis-satir.soru')}
    />
  );
}
