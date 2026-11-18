import { Link } from '@tanstack/react-router';
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import type {
  AgBolumu,
  BaglantiBolumu,
  KapanisBolumu,
  KapanisDurumu,
  KararBolumu,
  OdemeGunleriBolumu,
} from '../useBugun';
import stiller from './BilgiKarti.module.css';

/**
 * Bugün ekranının küçük bilgi kartları. Telefonda ve masaüstünde aynıdır.
 * Yerleşimi çağıran görünüm belirler. Kartın içinde ikinci bir kutu yoktur.
 */

function BilgiKarti({
  baslik,
  bolum,
  children,
}: {
  baslik: string;
  bolum: string;
  children: ReactNode;
}) {
  const baslikKimligi = useId();
  return (
    <section className={stiller.kart} data-bolum={bolum} aria-labelledby={baslikKimligi}>
      <h2 id={baslikKimligi} className={stiller.baslik}>
        {baslik}
      </h2>
      {children}
    </section>
  );
}

function KapanisEtiketi({ durum, ai }: { durum: KapanisDurumu; ai?: AiBaglami }) {
  const { t } = useTranslation();
  switch (durum) {
    case 'acik':
      return <DurumEtiketi durum="acik" ai={ai} />;
    case 'on_kapanis':
      return <DurumEtiketi durum="bekliyor" metin={t('bugun:kapanis.etiketOnKapanis')} ai={ai} />;
    case 'onayli':
    case 'odeme_talebi_acildi':
      return <DurumEtiketi durum="kapandi" ai={ai} />;
  }
}

/** Ay kapanışının durumu. Ay, durum etiketi, düz cümle ve bağlantı. */
export function KapanisKarti({ bolum, ai }: { bolum: KapanisBolumu; ai?: AiBaglami }) {
  return (
    <BilgiKarti baslik={bolum.baslik} bolum="kapanis">
      <dl className={stiller.bilgiler}>
        <div className={stiller.bilgi}>
          <dt>{bolum.ayEtiketi}</dt>
          <dd>{bolum.ayAdi}</dd>
        </div>
        <div className={stiller.bilgi}>
          <dt>{bolum.durumEtiketi}</dt>
          <dd>
            <KapanisEtiketi durum={bolum.durum} ai={ai} />
          </dd>
        </div>
      </dl>
      <p className={stiller.metin}>{bolum.cumle}</p>
      {bolum.baglanti ? (
        <Link to={bolum.baglanti.adres} className={stiller.baglanti}>
          {bolum.baglanti.metin}
        </Link>
      ) : null}
    </BilgiKarti>
  );
}

/** Sizi bekleyen ilk kararlar. Liste yüklenemezse düz bir cümle görünür. */
export function KararKarti({ bolum }: { bolum: KararBolumu }) {
  const listeKimligi = useId();
  return (
    <BilgiKarti baslik={bolum.baslik} bolum="kararlar">
      {bolum.hata ? <p className={stiller.metin}>{bolum.hata}</p> : null}
      {bolum.kararlar.length > 0 ? (
        <>
          <p id={listeKimligi} className={stiller.metin}>
            {bolum.giris}
          </p>
          <ul className={stiller.liste} aria-labelledby={listeKimligi}>
            {bolum.kararlar.map((karar) => (
              <li key={karar.no} {...aiOznitelikleri('bugun-karari', karar.ai)}>
                <Link to={karar.hedef.yol} search={karar.hedef.arama} className={stiller.baglanti}>
                  {karar.baslik}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </BilgiKarti>
  );
}

/** Ortaklara ödeme yapılacak günler. Her gün düz bir cümledir. */
export function OdemeGunleriKarti({ bolum }: { bolum: OdemeGunleriBolumu }) {
  return (
    <BilgiKarti baslik={bolum.baslik} bolum="odeme-gunleri">
      {bolum.cumleler.map((cumle) => (
        <p key={cumle} className={stiller.metin}>
          {cumle}
        </p>
      ))}
    </BilgiKarti>
  );
}

/** Ağ ekranına giden kısa blok. */
export function AgKarti({ bolum }: { bolum: AgBolumu }) {
  return (
    <BilgiKarti baslik={bolum.baslik} bolum="ag">
      <p className={stiller.metin}>{bolum.cumle}</p>
      <Link to={bolum.baglanti.adres} className={stiller.baglanti}>
        {bolum.baglanti.metin}
      </Link>
    </BilgiKarti>
  );
}

/** Rolün açabileceği diğer ekranlar. */
export function BaglantiKarti({ bolum }: { bolum: BaglantiBolumu }) {
  return (
    <BilgiKarti baslik={bolum.baslik} bolum="baglantilar">
      <ul className={stiller.liste}>
        {bolum.ogeler.map((oge) => (
          <li key={oge.adres}>
            <Link to={oge.adres} className={stiller.baglanti}>
              {oge.metin}
            </Link>
          </li>
        ))}
      </ul>
    </BilgiKarti>
  );
}
