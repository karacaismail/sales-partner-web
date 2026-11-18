import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import { UyariKutusu } from '@/katalog/UyariKutusu';
import { KoyuBolum } from '@/tasarim/KoyuBolum';
import { tarihGunu } from '@/uygulama/bicim';
import { AsistanKartlari } from '../kartlar/AsistanKartlari';
import type { Mesaj } from '../model/konusmaDeposu';
import { AracAdimlari } from './AracAdimlari';
import { CevapKaynaklari } from './CevapKaynaklari';
import { KararNoktasi } from './KararNoktasi';
import stiller from './parcalar.module.css';

/**
 * Asistanın bir cevabı. Parçalar geliş sırasıyla alt alta durur:
 * araç adımları, cevap metni, kaynaklar, karar noktası ve kartlar.
 * Yeni parça hep alta eklenir. Böylece akış sırasında üstteki parçalar kaymaz.
 * En son cevap ekranın tek koyu bölümüdür. Önceki cevaplar açık kalır.
 */
export function AsistanMesaji({ mesaj, son }: { mesaj: Mesaj; son: boolean }) {
  const { t } = useTranslation();
  const kok = useRef<HTMLDivElement>(null);
  const tamam = mesaj.durum === 'tamam';
  // Cevap bitince cevabın başı görünür alana gelir. Kaydırma animasyonsuzdur.
  useEffect(() => {
    if (son && tamam) kok.current?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
  }, [son, tamam]);
  const cevap = mesaj.cevap;
  const bos = !cevap || (cevap.metin === '' && cevap.adimlar.length === 0);
  if (mesaj.durum === 'hata' && bos) {
    return <UyariKutusu>{mesaj.hataMetni ?? t('asistan:panel.hata')}</UyariKutusu>;
  }
  if (!cevap) return null;
  const uretim =
    cevap.uretim === 'yapay_zeka'
      ? { ad: t('asistan:etiket.yapayZeka'), aciklama: t('asistan:etiket.yapayZekaAciklama') }
      : { ad: t('asistan:etiket.kural'), aciklama: t('asistan:etiket.kuralAciklama') };
  const govde = (
    <div className={stiller.cevapGovdesi}>
      <p className={stiller.cevapMetni}>{cevap.metin}</p>
      {cevap.uretim ? (
        <p className={stiller.uretim}>
          <span className={stiller.uretimAdi}>{uretim.ad}</span> {uretim.aciklama}
        </p>
      ) : null}
      {cevap.zaman ? (
        <p className={stiller.uretim}>
          {t('asistan:panel.zaman', { tarih: tarihGunu(cevap.zaman) })}
        </p>
      ) : null}
    </div>
  );
  return (
    <div className={stiller.mesaj} ref={kok}>
      {cevap.adimlar.length > 0 ? <AracAdimlari adimlar={cevap.adimlar} /> : null}
      {cevap.metin === '' ? null : son ? (
        <KoyuBolum etiket={t('asistan:panel.cevapBasligi')}>{govde}</KoyuBolum>
      ) : (
        <section aria-label={t('asistan:panel.cevapBasligi')} className={stiller.acikCevap}>
          {govde}
        </section>
      )}
      <CevapKaynaklari kaynaklar={cevap.kaynaklar} />
      <KararNoktasi kararlar={cevap.kararlar} />
      <AsistanKartlari kartlar={cevap.kartlar} onek={mesaj.kimlik} />
      {cevap.hata ? <UyariKutusu>{cevap.hata.mesaj}</UyariKutusu> : null}
      {mesaj.durum === 'hata' && !cevap.hata ? (
        <UyariKutusu>{mesaj.hataMetni ?? t('asistan:panel.hata')}</UyariKutusu>
      ) : null}
      {cevap.sonuc === 'durduruldu' ? (
        <BilgiKutusu>{t('asistan:panel.durdurulduAciklama')}</BilgiKutusu>
      ) : null}
    </div>
  );
}
