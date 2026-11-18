import { Tag } from 'antd';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { BosDurum } from '@/katalog/BosDurum';
import { HataDurumu } from '@/katalog/HataDurumu';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { sayi as sayiYaz } from '@/uygulama/bicim';
import { SenaryoDurumu } from '../parcalar/SenaryoDurumu';
import { useSenaryolarSayfasi, type SenaryoListeSatiri } from '../useSenaryolarSayfasi';
import stiller from './telefon.module.css';

/** Denenen senaryolar. Telefonda her senaryo ayrı bir karttır. */
export default function SenaryolarTelefon({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  const g = useSenaryolarSayfasi();

  return (
    <div className={stiller.sayfa}>
      <SayfaBasligi
        baslik={t(`yonetim-senaryolar:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`yonetim-senaryolar:rotalar.${adresKimligi}.soru`)}
      />
      {g.durum === 'yukleniyor' ? <YukleniyorDurumu /> : null}
      {g.durum === 'yasak' ? (
        <HataDurumu baslik={t('yonetim-senaryolar:hata.yasakBaslik')} aciklama={g.mesaj} />
      ) : null}
      {g.durum === 'hata' ? <HataDurumu tekrarDene={g.tekrarDene} /> : null}
      {g.durum === 'bos' ? (
        <BosDurum
          baslik={t('yonetim-senaryolar:liste.bosBaslik')}
          aciklama={t('yonetim-senaryolar:liste.bosAciklama')}
        />
      ) : null}
      {g.durum === 'hazir' ? (
        <section className={stiller.bolum} aria-labelledby="senaryo-kartlari">
          <h2 id="senaryo-kartlari" className={stiller.bolumBasligi}>
            {t('yonetim-senaryolar:liste.tabloBasligi')}
          </h2>
          <p className={stiller.metin}>
            {t('yonetim-senaryolar:liste.sayi', { sayi: sayiYaz(g.sayi) })}
          </p>
          <ul className={stiller.liste}>
            {g.satirlar.map((s) => (
              <SenaryoKarti key={s.no} satir={s} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function SenaryoKarti({ satir }: { satir: SenaryoListeSatiri }) {
  const { t } = useTranslation();
  return (
    <li className={stiller.kart}>
      <Link
        to="/yonetim/senaryolar/$no"
        params={{ no: satir.no }}
        className={stiller.kartBaglantisi}
      >
        <span className={stiller.baglantiBasligi}>{satir.baslik}</span>
      </Link>
      <div className={stiller.etiketler}>
        <Tag className={stiller.etiket} data-yon="notr" variant="filled">
          {t('yonetim-senaryolar:telefon.turEtiketi', { tur: satir.turAdi })}
        </Tag>
        <SenaryoDurumu durum={satir.durum} />
      </div>
      <p className={stiller.metin}>{satir.ozetCumlesi}</p>
    </li>
  );
}
