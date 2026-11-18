import { Link } from '@tanstack/react-router';
import type { TFunction } from 'i18next';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import type { BekleyenKararOgesi, KapanisDurumu, OzetGorunumu } from '../useYonetimOzeti';
import stiller from './Ayrintilar.module.css';

export interface AyrintilarOzellikleri {
  ozet: OzetGorunumu;
  bekleyenKararlar: BekleyenKararOgesi[];
  kararlarHatali: boolean;
}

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

/** Katlamanın altındaki ayrıntılar. Düz cümleler ve uygulama içi bağlantılar. */
export function Ayrintilar({ ozet, bekleyenKararlar, kararlarHatali }: AyrintilarOzellikleri) {
  const { t } = useTranslation();
  const baslikKimligi = useId();
  const kararBaslikKimligi = useId();

  return (
    <section className={stiller.kok} aria-labelledby={baslikKimligi}>
      <h2 id={baslikKimligi} className={stiller.baslik}>
        {t('yonetim-ozet:ayrinti.baslik')}
      </h2>
      <p className={stiller.metin}>{t('yonetim-ozet:ayrinti.katkiPayi')}</p>
      <p className={stiller.metin}>
        <TutarCumlesi
          deger={ozet.tahsilat}
          kalip={t('yonetim-ozet:ayrinti.tahsilat', { ay: ozet.ayAdi, tutar: '{{tutar}}' })}
        />
      </p>

      <div className={stiller.grup}>
        <h3 className={stiller.altBaslik}>{t('yonetim-ozet:ayrinti.kapanisBasligi')}</h3>
        <div>
          <KapanisEtiketi durum={ozet.kapanisDurumu} />
        </div>
        <p className={stiller.metin}>{kapanisCumlesi(t, ozet.kapanisDurumu, ozet.ayAdi)}</p>
        <Link to={ozet.kapanisAdresi} className={stiller.baglanti}>
          {t('yonetim-ozet:ayrinti.kapanisiGorun')}
        </Link>
      </div>

      {kararlarHatali ? (
        <p className={stiller.metin}>{t('yonetim-ozet:ayrinti.kararlarYuklenemedi')}</p>
      ) : null}
      {bekleyenKararlar.length > 0 ? (
        <div className={stiller.grup}>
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
        </div>
      ) : null}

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
