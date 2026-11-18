import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { AgTelefon } from './telefon/AgTelefon';
import { useAgEkrani } from './useAgEkrani';
import stiller from './telefon/sayfa.module.css';

// Ortak ayrıntısının telefon görünümü sonraki adımda gelir. O zamana kadar ortak görünüm açılır.
const OrtakAyrintisi = lazy(() => import('./index'));

function AgListesiSayfasi() {
  return <AgTelefon ekran={useAgEkrani()} />;
}

/** Telefonda `/ag` ve `/ag/$ortakKodu` adreslerini çizer. Başlık her durumda görünür. */
export default function AgTelefonSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  if (adresKimligi === 'ag-ortak') {
    return (
      <Suspense fallback={<YukleniyorDurumu metin={t('ag:ortak.yukleniyor')} />}>
        <OrtakAyrintisi adresKimligi={adresKimligi} />
      </Suspense>
    );
  }
  return (
    <div className={stiller.sayfa}>
      <SayfaBasligi
        baslik={t(`ag:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`ag:rotalar.${adresKimligi}.soru`)}
      />
      <AgListesiSayfasi />
    </div>
  );
}
