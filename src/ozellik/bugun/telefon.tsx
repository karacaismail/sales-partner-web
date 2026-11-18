import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { BosDurum } from '@/katalog/BosDurum';
import { CevapBolumu } from '@/katalog/CevapBolumu';
import { HataDurumu } from '@/katalog/HataDurumu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { useAdresBasligi } from '@/uygulama/hooks/useAdresBasligi';
import { Cumleler } from './parcalar/Cumleler';
import { HareketListesi } from './parcalar/HareketListesi';
import { RakamListesi } from './parcalar/RakamListesi';
import { YapilacakListesi } from './parcalar/YapilacakListesi';
import { SeviyeBolumu } from './telefon/SeviyeBolumu';
import { SonOlaylar } from './parcalar/SonOlaylar';
import { useBugun, type BugunGorunumu, type OrtakGorunumu, type YonetimGorunumu } from './useBugun';
import stiller from './telefon/telefon.module.css';

/** Ortağın bölümleri masaüstüyle aynı sıradadır. Son olaylar en sonda durur. */
function OrtakIcerigi({ gorunum }: { gorunum: OrtakGorunumu }) {
  return (
    <>
      <div data-bolum="cevap">
        <CevapBolumu baslik={gorunum.cevapBasligi}>
          <Cumleler cumleler={gorunum.cevap} />
        </CevapBolumu>
      </div>
      <RakamListesi bolum={gorunum.rakamlar} />
      {gorunum.ikinci ? <SeviyeBolumu bolum={gorunum.ikinci} /> : null}
      <YapilacakListesi bolum={gorunum.yapilacaklar} />
      <HareketListesi bolum={gorunum.hareketler} />
      <SonOlaylar />
    </>
  );
}

function YonetimIcerigi({ gorunum }: { gorunum: YonetimGorunumu }) {
  return (
    <>
      <div data-bolum="cevap">
        <CevapBolumu baslik={gorunum.cevapBasligi}>
          <Cumleler cumleler={gorunum.cevap} />
          <p>
            <Link to={gorunum.baglanti.adres} className={stiller.koyuBaglanti}>
              {gorunum.baglanti.metin}
            </Link>
          </p>
        </CevapBolumu>
      </div>
      <SonOlaylar />
    </>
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
 * "Bugün" ekranının telefon görünümü. Yalnız telefon kabuğunda yüklenir.
 * Bölümler masaüstüyle aynıdır. Sonda son olaylar zaman çizelgesi vardır.
 */
export default function BugunTelefon({ adresKimligi }: { adresKimligi: string }) {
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
