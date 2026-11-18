import { Link } from '@tanstack/react-router';
import { Card } from 'antd';
import type { TFunction } from 'i18next';
import { useId, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { sayi, tutar } from '@/uygulama/bicim';
import type { BekleyenKararOgesi, KapanisDurumu, OzetGorunumu } from '../useYonetimOzeti';
import { RakamKarti } from './RakamKarti';
import stiller from './Ayrintilar.module.css';

export interface AyrintilarOzellikleri {
  ozet: OzetGorunumu;
  bekleyenKararlar: BekleyenKararOgesi[];
  kararlarHatali: boolean;
}

/** Bilgi kartının görünümü. Rakam kartıyla aynı yüzey, köşe ve gölgedir. */
const BILGI_KARTI: { root: CSSProperties; body: CSSProperties } = {
  root: {
    background: 'var(--sp-renk-yuzey)',
    borderRadius: 'var(--sp-yaricap-buyuk)',
    boxShadow: 'var(--sp-golge-yuzey)',
    minInlineSize: 0,
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--sp-bosluk-b3)',
    padding: 'var(--sp-bosluk-b5)',
  },
};

/** Çeviri anahtarları düz yazılır. Böylece çeviri denetimi her anahtarı görür. */
function kapanisCumlesi(t: TFunction, durum: KapanisDurumu, ay: string): string {
  switch (durum) {
    case 'acik':
      return t('yonetim-ozet:ayrinti.kapanisAcik', { ay });
    case 'on_kapanis':
      return t('yonetim-ozet:ayrinti.kapanisOnKapanis', { ay });
    case 'onayli':
      return t('yonetim-ozet:ayrinti.kapanisOnayli', { ay });
    case 'odeme_talebi_acildi':
      return t('yonetim-ozet:ayrinti.kapanisTalepAcildi', { ay });
  }
}

function KapanisEtiketi({ durum }: { durum: KapanisDurumu }) {
  const { t } = useTranslation();
  switch (durum) {
    case 'acik':
      return <DurumEtiketi durum="acik" />;
    case 'on_kapanis':
      return (
        <DurumEtiketi durum="bekliyor" metin={t('yonetim-ozet:ayrinti.kapanisEtiketiOnKapanis')} />
      );
    case 'onayli':
    case 'odeme_talebi_acildi':
      return <DurumEtiketi durum="kapandi" />;
  }
}

/** Bu ayın dört rakamı. Değerler sunucudan gelir. Ekran hesap yapmaz. */
function Rakamlar({ ozet }: { ozet: OzetGorunumu }) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  return (
    <div className={stiller.grup}>
      <h3 id={baslikKimligi} className={stiller.altBaslik}>
        {t('yonetim-ozet:ayrinti.rakamlarBasligi')}
      </h3>
      <ul className={stiller.rakamlar} role="list" aria-labelledby={baslikKimligi}>
        <li className={stiller.rakam}>
          <RakamKarti
            baslik={t('yonetim-ozet:ayrinti.tahsilatEtiketi')}
            deger={tutar(ozet.tahsilat)}
          >
            <p>{t('yonetim-ozet:ayrinti.tahsilat', { ay: ozet.ayAdi })}</p>
          </RakamKarti>
        </li>
        <li className={stiller.rakam}>
          <RakamKarti
            baslik={t('yonetim-ozet:ayrinti.ortakOdemesiEtiketi')}
            deger={tutar(ozet.ortaklaraOdenecek)}
          >
            <p>{t('yonetim-ozet:ayrinti.ortakOdemesi')}</p>
          </RakamKarti>
        </li>
        <li className={stiller.rakam}>
          <RakamKarti
            baslik={t('yonetim-ozet:ayrinti.katkiPayiEtiketi')}
            deger={tutar(ozet.sirketeKalan)}
          >
            <p>{t('yonetim-ozet:ayrinti.katkiPayiKalan')}</p>
            <p className={stiller.ikincil}>{t('yonetim-ozet:ayrinti.katkiPayi')}</p>
          </RakamKarti>
        </li>
        <li className={stiller.rakam}>
          <RakamKarti
            baslik={t('yonetim-ozet:ayrinti.bekleyenKararEtiketi')}
            deger={sayi(ozet.bekleyenKararSayisi)}
          >
            <p>
              {ozet.bekleyenKararSayisi > 0
                ? t('yonetim-ozet:ayrinti.bekleyenKarar')
                : t('yonetim-ozet:ayrinti.bekleyenKararYok')}
            </p>
          </RakamKarti>
        </li>
      </ul>
    </div>
  );
}

/** Ay kapanışının durumu. Ay, durum etiketi, düz cümle ve bağlantı. */
function Kapanis({ ozet }: { ozet: OzetGorunumu }) {
  const { t } = useTranslation();
  return (
    <Card variant="borderless" styles={BILGI_KARTI}>
      <h3 className={stiller.altBaslik}>{t('yonetim-ozet:ayrinti.kapanisBasligi')}</h3>
      <dl className={stiller.bilgiler}>
        <div className={stiller.bilgi}>
          <dt>{t('yonetim-ozet:ayrinti.kapanisAyEtiketi')}</dt>
          <dd>{ozet.ayAdi}</dd>
        </div>
        <div className={stiller.bilgi}>
          <dt>{t('yonetim-ozet:ayrinti.kapanisDurumEtiketi')}</dt>
          <dd>
            <KapanisEtiketi durum={ozet.kapanisDurumu} />
          </dd>
        </div>
      </dl>
      <p className={stiller.metin}>{kapanisCumlesi(t, ozet.kapanisDurumu, ozet.ayAdi)}</p>
      <Link to={ozet.kapanisAdresi} className={stiller.baglanti}>
        {t('yonetim-ozet:ayrinti.kapanisiGorun')}
      </Link>
    </Card>
  );
}

/** Sizi bekleyen ilk kararlar. Liste yüklenemezse düz bir cümle görünür. */
function Kararlar({
  bekleyenKararlar,
  kararlarHatali,
}: Pick<AyrintilarOzellikleri, 'bekleyenKararlar' | 'kararlarHatali'>) {
  const { t } = useTranslation();
  const kararBaslikKimligi = useId();
  if (kararlarHatali) {
    return (
      <Card variant="borderless" styles={BILGI_KARTI}>
        <p className={stiller.metin}>{t('yonetim-ozet:ayrinti.kararlarYuklenemedi')}</p>
      </Card>
    );
  }
  if (bekleyenKararlar.length === 0) return null;
  return (
    <Card variant="borderless" styles={BILGI_KARTI}>
      <h3 id={kararBaslikKimligi} className={stiller.altBaslik}>
        {t('yonetim-ozet:ayrinti.kararlarBasligi')}
      </h3>
      <p className={stiller.metin}>{t('yonetim-ozet:ayrinti.kararlarGiris')}</p>
      <ul className={stiller.liste} aria-labelledby={kararBaslikKimligi}>
        {bekleyenKararlar.map((karar) => (
          <li key={karar.no}>
            <Link to={karar.hedef.yol} search={karar.hedef.arama} className={stiller.baglanti}>
              {karar.baslik}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** İlk ekranın altındaki ayrıntılar. Rakam kartları, ay kapanışı, kararlar ve bağlantılar. */
export function Ayrintilar({ ozet, bekleyenKararlar, kararlarHatali }: AyrintilarOzellikleri) {
  const { t } = useTranslation();
  const baslikKimligi = useId();

  return (
    <section className={stiller.kok} aria-labelledby={baslikKimligi}>
      <h2 id={baslikKimligi} className={stiller.baslik}>
        {t('yonetim-ozet:ayrinti.baslik')}
      </h2>

      <Rakamlar ozet={ozet} />

      <div className={stiller.ikili}>
        <Kapanis ozet={ozet} />
        <Kararlar bekleyenKararlar={bekleyenKararlar} kararlarHatali={kararlarHatali} />
      </div>

      <div className={stiller.grup}>
        <h3 className={stiller.altBaslik}>{t('yonetim-ozet:ayrinti.digerBasligi')}</h3>
        <ul className={stiller.liste}>
          <li>
            <Link to="/yonetim/odemeler" className={stiller.baglanti}>
              {t('yonetim-ozet:ayrinti.odemeTalepleriniGorun')}
            </Link>
          </li>
          <li>
            <Link to="/yonetim/vergi" className={stiller.baglanti}>
              {t('yonetim-ozet:ayrinti.vergiProfilleriniGorun')}
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
