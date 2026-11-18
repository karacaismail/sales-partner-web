import { Link, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { AgMasaustu, SecimYok } from './masaustu/AgMasaustu';
import { AgOrtagiPaneli } from './masaustu/AgOrtagiPaneli';
import { useAgEkrani } from './useAgEkrani';
import { useAgOrtagiEkrani } from './useAgOrtagiEkrani';
import stiller from './masaustu/sayfa.module.css';

function SeciliOrtak({ kod }: { kod: string }) {
  return <AgOrtagiPaneli ekran={useAgOrtagiEkrani(kod)} />;
}

/**
 * Masaüstünde `/ag` ve `/ag/$ortakKodu` adreslerini çizer.
 * İki adres aynı bölünmüş görünümü kullanır. Solda ağaç, sağda seçili kişi durur.
 */
export default function AgMasaustuSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  const parametreler: { ortakKodu?: string } = useParams({ strict: false });
  const ayrinti = adresKimligi === 'ag-ortak';
  const seciliKod = ayrinti ? (parametreler.ortakKodu ?? null) : null;
  const ekran = useAgEkrani();

  return (
    <div className={stiller.sayfa}>
      <SayfaBasligi
        baslik={t(`ag:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`ag:rotalar.${adresKimligi}.soru`)}
        ust={
          ayrinti ? (
            <Link to="/ag" className={stiller.geri}>
              {t('ag:ortak.geri')}
            </Link>
          ) : undefined
        }
      />
      <AgMasaustu
        ekran={ekran}
        seciliKod={seciliKod}
        panel={seciliKod ? <SeciliOrtak kod={seciliKod} /> : <SecimYok />}
      />
    </div>
  );
}
