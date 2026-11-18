import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AnaDugme } from '@/katalog/AnaDugme';
import { CevapBolumu } from '@/katalog/CevapBolumu';
import { HataDurumu } from '@/katalog/HataDurumu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { sayi } from '@/uygulama/bicim';
import { Ayrintilar } from './parcalar/Ayrintilar';
import { OdemeHalkasi } from './telefon/OdemeHalkasi';
import { useYonetimOzeti } from './useYonetimOzeti';
import stiller from './YonetimOzeti.module.css';

/** TutarCumlesi kalıbı için yer tutucu. i18next bu değeri olduğu gibi bırakır. */
const TUTAR_YERI = { tutar: '{{tutar}}' };

/**
 * Sahibin özet ekranının telefon girişi. Yalnız telefon kabuğunda yüklenir.
 * İlk blokta yalnız üç cümle ve tek ana düğme vardır.
 * Sonra ortak ödemesinin türlere dağılımı halka grafikle gelir.
 * Ayrıntılar bir bölüm boşluğundan sonra rakam kartlarıyla gelir.
 */
export default function YonetimOzetTelefonSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const model = useYonetimOzeti();
  const { yetkiYok, ozet } = model;

  useEffect(() => {
    if (yetkiYok) void navigate({ to: '/yetki-yok', replace: true });
  }, [yetkiYok, navigate]);

  const baslik = (
    <SayfaBasligi
      baslik={t(`yonetim-ozet:rotalar.${adresKimligi}.baslik`)}
      aciklama={t(`yonetim-ozet:rotalar.${adresKimligi}.soru`)}
    />
  );

  if (model.hata) {
    return (
      <>
        {baslik}
        <HataDurumu tekrarDene={model.tekrarDene} />
      </>
    );
  }

  if (!ozet) {
    return (
      <>
        {baslik}
        <YukleniyorDurumu />
      </>
    );
  }

  return (
    <div className={stiller.kok}>
      <div className={stiller.ilkEkran}>
        {baslik}
        <CevapBolumu baslik={t('yonetim-ozet:cevap.baslik', { ay: ozet.ayAdi })}>
          <p>
            <TutarCumlesi
              deger={ozet.ortaklaraOdenecek}
              kalip={t('yonetim-ozet:cevap.ortaklaraOdenecek', TUTAR_YERI)}
            />
          </p>
          <p>
            <TutarCumlesi
              deger={ozet.sirketeKalan}
              kalip={t('yonetim-ozet:cevap.sirketeKalan', TUTAR_YERI)}
            />
          </p>
          <p>
            {ozet.bekleyenKararSayisi > 0
              ? t('yonetim-ozet:cevap.bekleyenKarar', { sayi: sayi(ozet.bekleyenKararSayisi) })
              : t('yonetim-ozet:cevap.kararYok')}
          </p>
        </CevapBolumu>
        <div className={stiller.eylem}>
          <AnaDugme onClick={() => void navigate({ to: '/yonetim/kararlar' })}>
            {t('yonetim-ozet:cevap.kararlariGorun')}
          </AnaDugme>
        </div>
      </div>
      <OdemeHalkasi ozet={ozet} />
      <Ayrintilar
        ozet={ozet}
        bekleyenKararlar={model.bekleyenKararlar}
        kararlarHatali={model.kararlarHatali}
      />
    </div>
  );
}
