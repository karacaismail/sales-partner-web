import { Link } from '@tanstack/react-router';
import { Timeline } from 'antd';
import type { TFunction } from 'i18next';
import { useCallback, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AiEylemleri, type AiEylemleriOzellikleri } from '@/katalog/AiEylemleri';
import { AnaDugme } from '@/katalog/AnaDugme';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { DurumEtiketi } from '@/katalog/DurumEtiketi';
import { NumaraliAdimlar } from '@/katalog/NumaraliAdimlar';
import { UyariKutusu } from '@/katalog/UyariKutusu';
import { ay as ayMetni, sayi, tarihGunu, tutar } from '@/uygulama/bicim';
import type { AyKapanisi } from '../model';
import { FarkGorunumu } from '../parcalar/FarkGorunumu';
import { OnayPenceresi } from '../parcalar/OnayPenceresi';
import {
  adimSozu,
  basariSozu,
  dugmeSozu,
  gecmisSozu,
  izinSozu,
  type KapanisAsamasi,
} from '../parcalar/sozler';
import type { useAyKapanisi } from '../useAyKapanisi';
import stiller from './masaustu.module.css';

type KapanisGorunumu = ReturnType<typeof useAyKapanisi>;

function KapanisDurumu({ durum, t }: { durum: KapanisAsamasi; t: TFunction }) {
  switch (durum) {
    case 'acik':
      return <DurumEtiketi durum="acik" />;
    case 'on_kapanis':
      return <DurumEtiketi durum="bekliyor" metin={t('yonetim-ay-kapanisi:ozet.durumOnKapanis')} />;
    case 'onayli':
      return <DurumEtiketi durum="onayli" />;
    case 'odeme_talebi_acildi':
      return (
        <DurumEtiketi durum="kapandi" metin={t('yonetim-ay-kapanisi:ozet.durumOdemeTalebi')} />
      );
  }
}

/**
 * Masaüstünde kapanışın sol sütunu. Sıra şöyledir: özet, engel, sıradaki adım, adımlar
 * ve yapılanlar. Farklar takvimin altında tam genişlikte durur.
 */
export function KapanisSutunu({
  vm,
  kapanis,
  eylemler,
}: {
  vm: KapanisGorunumu;
  kapanis: AyKapanisi;
  /** Özetin "Açıklayın" ve "Asistana sorun" eylemleri. Ayı kapatmak bu eylemlerde yoktur. */
  eylemler?: AiEylemleriOzellikleri;
}) {
  const { t } = useTranslation();
  const ozetKimligi = useId();
  const eylemKimligi = useId();
  const adimKimligi = useId();
  const gecmisKimligi = useId();
  const dugmeKabiRef = useRef<HTMLDivElement>(null);
  const durumRef = useRef<HTMLParagraphElement>(null);
  const ayAdi = ayMetni(kapanis.ay);
  const { eylem } = vm;

  /** Adım bittiyse odak sonuç cümlesine, yoksa açan düğmeye döner. */
  const adimBitti = vm.diyalogIslemi !== null && kapanis.sonraki_islem !== vm.diyalogIslemi;
  const pencereKapandi = useCallback(() => {
    const dugme = dugmeKabiRef.current?.querySelector('button');
    if (adimBitti || !dugme) durumRef.current?.focus();
    else dugme.focus();
  }, [adimBitti]);

  return (
    <>
      <section className={stiller.yuzey} aria-labelledby={ozetKimligi}>
        <h2 id={ozetKimligi} className={stiller.baslik}>
          {t('yonetim-ay-kapanisi:ozet.baslik', { ay: ayAdi })}
        </h2>
        <p className={stiller.cumle}>
          {t('yonetim-ay-kapanisi:ozet.hakedis', {
            sayi: sayi(kapanis.ortak_sayisi),
            tutar: tutar(kapanis.toplam_hakedis),
          })}
        </p>
        {kapanis.duzeltme_toplami !== 0 ? (
          <p className={stiller.cumle}>
            {t('yonetim-ay-kapanisi:ozet.duzeltme', { tutar: tutar(kapanis.duzeltme_toplami) })}
          </p>
        ) : null}
        <p className={stiller.durumSatiri}>
          <span>{t('yonetim-ay-kapanisi:ozet.durumGiris')}</span>
          <KapanisDurumu durum={kapanis.durum} t={t} />
        </p>
        {eylemler ? <AiEylemleri {...eylemler} /> : null}
      </section>

      {kapanis.engeller.length > 0 ? (
        <UyariKutusu baslik={t('yonetim-ay-kapanisi:engel.baslik')}>
          <ul className={stiller.liste}>
            {kapanis.engeller.map((engel) => (
              <li key={engel}>{engel}</li>
            ))}
          </ul>
        </UyariKutusu>
      ) : null}

      <section className={stiller.yuzey} aria-labelledby={eylemKimligi}>
        <h2 id={eylemKimligi} className={stiller.altBaslik}>
          {t('yonetim-ay-kapanisi:eylem.baslik')}
        </h2>
        <p role="status" className={stiller.cumle} ref={durumRef} tabIndex={-1}>
          {vm.sonIslem ? basariSozu(t, vm.sonIslem) : null}
        </p>
        {vm.islemHatasi ? (
          <UyariKutusu yuzey="yok">
            {vm.islemHatasi.mesaj ?? t('yonetim-ay-kapanisi:eylem.genelHata')}
          </UyariKutusu>
        ) : null}
        {eylem?.yapabilir ? (
          <div ref={dugmeKabiRef}>
            <AnaDugme className={stiller.eylem} onClick={vm.diyaloguAc} disabled={vm.bekliyor}>
              {dugmeSozu(t, eylem.islem)}
            </AnaDugme>
          </div>
        ) : null}
        {vm.diyalogIslemi ? (
          <OnayPenceresi
            islem={vm.diyalogIslemi}
            ayAdi={ayAdi}
            acik={vm.diyalogAcik}
            bekliyor={vm.bekliyor}
            onayla={vm.onayla}
            vazgec={vm.diyaloguKapat}
            kapandi={pencereKapandi}
          />
        ) : null}
        {eylem && !eylem.yapabilir ? (
          <BilgiKutusu yuzey="yok">{izinSozu(t, eylem.islem)}</BilgiKutusu>
        ) : null}
        {!eylem && kapanis.engeller.length > 0 ? (
          <BilgiKutusu yuzey="yok">{t('yonetim-ay-kapanisi:eylem.beklemede')}</BilgiKutusu>
        ) : null}
        {vm.odemeBaglantisi ? (
          <>
            <p className={stiller.cumle}>{t('yonetim-ay-kapanisi:eylem.bitti')}</p>
            <Link className={stiller.baglanti} to="/yonetim/odemeler" search={{ ay: kapanis.ay }}>
              {t('yonetim-ay-kapanisi:eylem.odemelereGit')}
            </Link>
          </>
        ) : null}
      </section>

      <section className={stiller.yuzey} aria-labelledby={adimKimligi}>
        <h2 id={adimKimligi} className={stiller.altBaslik}>
          {t('yonetim-ay-kapanisi:adimlar.baslik')}
        </h2>
        <NumaraliAdimlar
          adimlar={vm.adimlar.map((a) => ({ metin: adimSozu(t, a.asama), durum: a.durum }))}
        />
      </section>

      <section className={stiller.yuzey} aria-labelledby={gecmisKimligi}>
        <h2 id={gecmisKimligi} className={stiller.altBaslik}>
          {t('yonetim-ay-kapanisi:gecmis.baslik')}
        </h2>
        <Timeline
          className={stiller.gecmis}
          items={kapanis.gecmis.map((adim) => ({
            key: `${adim.durum}-${adim.tarih}`,
            content: gecmisSozu(t, adim.durum, tarihGunu(adim.tarih), adim.kisi),
          }))}
        />
      </section>
    </>
  );
}

/** Ön kapanışta sunucunun bulduğu farklar. Masaüstünde tablo olarak tam genişlikte durur. */
export function FarkBolumu({ vm, kapanis }: { vm: KapanisGorunumu; kapanis: AyKapanisi }) {
  const { t } = useTranslation();
  const farkKimligi = useId();
  const ayAdi = ayMetni(kapanis.ay);
  return (
    <section className={stiller.yuzey} aria-labelledby={farkKimligi}>
      <h2 id={farkKimligi} className={stiller.altBaslik}>
        {t('yonetim-ay-kapanisi:farklar.baslik')}
      </h2>
      {vm.farkGorunumu === 'oncesi' ? (
        <BilgiKutusu yuzey="yok">{t('yonetim-ay-kapanisi:farklar.oncesi')}</BilgiKutusu>
      ) : null}
      {vm.farkGorunumu === 'yok' ? (
        <p className={stiller.cumle}>{t('yonetim-ay-kapanisi:farklar.yok')}</p>
      ) : null}
      {vm.farkGorunumu === 'liste' ? (
        <FarkGorunumu farklar={kapanis.farklar} ayAdi={ayAdi} yuzey="yok" />
      ) : null}
    </section>
  );
}
