import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { BosDurum } from '@/katalog/BosDurum';
import { CevapBolumu } from '@/katalog/CevapBolumu';
import { HataDurumu } from '@/katalog/HataDurumu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { useAdresBasligi } from '@/uygulama/hooks/useAdresBasligi';
import { SeviyeBolumu } from './masaustu/SeviyeBolumu';
import { Cumleler } from './parcalar/Cumleler';
import { HareketListesi } from './parcalar/HareketListesi';
import { RakamListesi } from './parcalar/RakamListesi';
import { SonOlaylar } from './parcalar/SonOlaylar';
import { YapilacakListesi } from './parcalar/YapilacakListesi';
import { useBugun, type BugunGorunumu, type OrtakGorunumu, type YonetimGorunumu } from './useBugun';
import stiller from './masaustu/masaustu.module.css';

/** Son olaylar sağ sütunda durur. Pano solda kalır. */
function YanSutun() {
  const { t } = useTranslation();
  return (
    <aside className={stiller.yanSutun} aria-label={t('bugun:masaustu.yanSutun')}>
      <SonOlaylar />
    </aside>
  );
}

function OrtakIcerigi({ gorunum }: { gorunum: OrtakGorunumu }) {
  return (
    <div className={stiller.duzen}>
      <div className={stiller.anaSutun}>
        <div data-bolum="cevap">
          <CevapBolumu baslik={gorunum.cevapBasligi}>
            <Cumleler cumleler={gorunum.cevap} />
          </CevapBolumu>
        </div>
        <RakamListesi bolum={gorunum.rakamlar} />
        <div className={stiller.ikili}>
          {gorunum.ikinci ? <SeviyeBolumu bolum={gorunum.ikinci} /> : null}
          <YapilacakListesi bolum={gorunum.yapilacaklar} />
        </div>
        <HareketListesi bolum={gorunum.hareketler} />
      </div>
      <YanSutun />
    </div>
  );
}

function YonetimIcerigi({ gorunum }: { gorunum: YonetimGorunumu }) {
  return (
    <div className={stiller.duzen}>
      <div className={stiller.anaSutun} data-bolum="cevap">
        <CevapBolumu baslik={gorunum.cevapBasligi}>
          <Cumleler cumleler={gorunum.cevap} />
          <p>
            <Link to={gorunum.baglanti.adres} className={stiller.koyuBaglanti}>
              {gorunum.baglanti.metin}
            </Link>
          </p>
        </CevapBolumu>
      </div>
      <YanSutun />
    </div>
  );
}

function Icerik({ gorunum }: { gorunum: BugunGorunumu }) {
  switch (gorunum.tur) {
    case 'ortak':
      return <OrtakIcerigi gorunum={gorunum} />;
    case 'yonetim':
      return <YonetimIcerigi gorunum={gorunum} />;
    case 'bordroYok':
      return <BosDurum baslik={gorunum.baslik} aciklama={gorunum.aciklama} />;
  }
}

/**
 * "Bugün" ekranının masaüstü görünümü. Yalnız masaüstü kabuğunda yüklenir.
 * Solda pano ızgarası, sağda son olaylar zaman çizelgesi durur.
 */
export default function BugunMasaustu({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  const durum = useBugun();
  const { baslik, soru } = useAdresBasligi(adresKimligi);
  return (
    <div className={stiller.kok}>
      <SayfaBasligi baslik={baslik} aciklama={soru} />
      {durum.durum === 'yukleniyor' ? <YukleniyorDurumu metin={t('bugun:yukleniyor')} /> : null}
      {durum.durum === 'hata' ? <HataDurumu tekrarDene={durum.tekrarDene} /> : null}
      {durum.durum === 'hazir' ? <Icerik gorunum={durum.gorunum} /> : null}
    </div>
  );
}
