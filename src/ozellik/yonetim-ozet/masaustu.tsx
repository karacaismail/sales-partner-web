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
import { OdemeHalkasiMasaustu } from './masaustu/OdemeHalkasiMasaustu';
import { useYonetimOzeti } from './useYonetimOzeti';
import stiller from './masaustu/OzetMasaustu.module.css';

/** TutarCumlesi kalıbı için yer tutucu. i18next bu değeri olduğu gibi bırakır. */
const TUTAR_YERI = { tutar: '{{tutar}}' };

/**
 * Sahibin özet ekranının masaüstü girişi. Yalnız masaüstü kabuğunda yüklenir.
 * Solda koyu cevap bölümü ve tek ana düğme durur.
 * Sağda ortak ödemesinin türlere dağılımı halka grafikle durur.
 * Altta rakam kartları dört sütunda, kapanış ve kararlar iki sütunda gelir.
 */
export default function YonetimOzetMasaustuSayfasi({ adresKimligi }: { adresKimligi: string }) {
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
      {baslik}
      <div className={stiller.ust}>
        <div className={stiller.cevap}>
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
        <OdemeHalkasiMasaustu ozet={ozet} />
      </div>
      <Ayrintilar
        ozet={ozet}
        bekleyenKararlar={model.bekleyenKararlar}
        kararlarHatali={model.kararlarHatali}
      />
    </div>
  );
}
