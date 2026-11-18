import { Link } from '@tanstack/react-router';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { BosDurum } from '@/katalog/BosDurum';
import { CevapBolumu } from '@/katalog/CevapBolumu';
import { HataDurumu } from '@/katalog/HataDurumu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { Cumleler } from './parcalar/Cumleler';
import { HareketListesi } from './parcalar/HareketListesi';
import { RakamListesi } from './parcalar/RakamListesi';
import { YapilacakListesi } from './parcalar/YapilacakListesi';
import {
  useBugun,
  type BugunGorunumu,
  type IkinciBolum,
  type OrtakGorunumu,
  type YonetimGorunumu,
} from './useBugun';
import stiller from './BugunSayfasi.module.css';
import { useAdresBasligi } from '@/uygulama/hooks/useAdresBasligi';

function IkinciBolumu({ bolum }: { bolum: IkinciBolum }) {
  const baslikKimligi = useId();
  return (
    <section className={stiller.bolum} data-bolum="ikinci" aria-labelledby={baslikKimligi}>
      <h2 id={baslikKimligi} className={stiller.bolumBasligi}>
        {bolum.baslik}
      </h2>
      <div className={stiller.cumleler}>
        <Cumleler cumleler={bolum.cumleler} className={stiller.cumle} />
      </div>
      {bolum.aciklama.length > 0 ? (
        <div className={stiller.aciklama}>
          {bolum.aciklama.map((m) => (
            <p key={m} className={stiller.cumle}>
              {m}
            </p>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function OrtakIcerigi({ gorunum }: { gorunum: OrtakGorunumu }) {
  return (
    <>
      <div data-bolum="cevap">
        <CevapBolumu baslik={gorunum.cevapBasligi}>
          <Cumleler cumleler={gorunum.cevap} />
        </CevapBolumu>
      </div>
      <RakamListesi bolum={gorunum.rakamlar} />
      <div className={stiller.ikili}>
        {gorunum.ikinci ? <IkinciBolumu bolum={gorunum.ikinci} /> : null}
        <YapilacakListesi bolum={gorunum.yapilacaklar} />
      </div>
      <HareketListesi bolum={gorunum.hareketler} />
    </>
  );
}

function YonetimIcerigi({ gorunum }: { gorunum: YonetimGorunumu }) {
  return (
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

/** "Bugün" ekranı. Yalnız çizer. Veriyi ve cümleleri useBugun verir. */
export function BugunSayfasi({ adresKimligi }: { adresKimligi: string }) {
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
