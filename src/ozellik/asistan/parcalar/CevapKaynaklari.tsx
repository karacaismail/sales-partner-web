import { Sources } from '@ant-design/x';
import { useTranslation } from 'react-i18next';
import { icYolMu } from '../kartlar/katalog';
import { IcBaglanti } from './IcBaglanti';
import stiller from './parcalar.module.css';

/**
 * Cevabın altındaki kaynak listesi. Ant Design X `Sources` ile çizilir.
 *
 * Liste hep açıktır. Başlık kapatma düğmesi değildir. Çünkü X başlığı klavyeyle açılmaz.
 * Bağlantılar uygulama içi yoldur. Sayfa yenilenmez. Başka siteye giden kaynak atılır.
 */
export function CevapKaynaklari({
  kaynaklar,
}: {
  kaynaklar: Array<{ baslik: string; adres: string }>;
}) {
  const { t } = useTranslation();
  const gecerli = kaynaklar.filter((k) => icYolMu(k.adres));
  if (gecerli.length === 0) return null;
  return (
    <Sources
      title={t('asistan:kaynak.baslik', { sayi: gecerli.length })}
      expanded
      rootClassName={stiller.kaynaklar}
      classNames={{ title: stiller.kaynakBasligi }}
    >
      <p className={stiller.aciklama}>{t('asistan:kaynak.aciklama')}</p>
      <ul className={stiller.kaynakListesi}>
        {gecerli.map((k) => (
          <li key={k.adres}>
            <IcBaglanti adres={k.adres} className={stiller.kaynakBaglantisi}>
              {k.baslik}
            </IcBaglanti>
          </li>
        ))}
      </ul>
    </Sources>
  );
}
