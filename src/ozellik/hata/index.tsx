import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { IkincilDugme } from '@/katalog/IkincilDugme';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { adresBul } from '@/uygulama/adresler';
import stiller from './HataSayfasi.module.css';

/** Yetki yok (403), bulunamadı (404) ve sorun (500) ekranları. */
export default function HataSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  function aciklama(): string {
    switch (adresKimligi) {
      case 'hata-403':
        return t('hata:aciklama.yetkiYok');
      case 'hata-500':
        return t('hata:aciklama.sorun');
      default:
        return t('hata:aciklama.bulunamadi');
    }
  }

  return (
    <div className={stiller.kok}>
      <SayfaBasligi
        baslik={t(`hata:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`hata:rotalar.${adresKimligi}.soru`)}
      />
      <p className={stiller.metin}>{aciklama()}</p>
      <div>
        <IkincilDugme onClick={() => void navigate({ to: adresBul('bugun')?.yol ?? '/' })}>
          {t('hata:anaSayfayaDonun')}
        </IkincilDugme>
      </div>
    </div>
  );
}
