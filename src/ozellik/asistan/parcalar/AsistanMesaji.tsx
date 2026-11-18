import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { UyariKutusu } from '@/katalog/UyariKutusu';
import { KoyuBolum } from '@/tasarim/KoyuBolum';
import { tarihGunu } from '@/uygulama/bicim';
import { AsistanKartlari } from '../kartlar/AsistanKartlari';
import type { Mesaj } from '../model/konusmaDeposu';
import { AracAdimlari } from './AracAdimlari';
import stiller from './parcalar.module.css';

/**
 * Asistanın bir cevabı: cevap metni, araç adımları ve kartlar.
 * En son cevap ekranın tek koyu bölümüdür. Önceki cevaplar açık kalır.
 */
export function AsistanMesaji({ mesaj, son }: { mesaj: Mesaj; son: boolean }) {
  const { t } = useTranslation();
  const kok = useRef<HTMLDivElement>(null);
  const tamam = mesaj.durum === 'tamam';
  // Yeni cevap gelince cevabın başı görünür alana gelir. Kaydırma animasyonsuzdur.
  useEffect(() => {
    if (son && tamam) kok.current?.scrollIntoView?.({ block: 'start', behavior: 'auto' });
  }, [son, tamam]);
  if (mesaj.durum === 'bekliyor') {
    return (
      <p className={stiller.bekliyor} role="status">
        {t('asistan:panel.calisiyor')}
      </p>
    );
  }
  if (mesaj.durum === 'hata' || !mesaj.cevap) {
    return <UyariKutusu>{mesaj.hataMetni ?? t('asistan:panel.hata')}</UyariKutusu>;
  }
  const cevap = mesaj.cevap;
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
      {son ? (
        <KoyuBolum etiket={t('asistan:panel.cevapBasligi')}>{govde}</KoyuBolum>
      ) : (
        <section aria-label={t('asistan:panel.cevapBasligi')} className={stiller.acikCevap}>
          {govde}
        </section>
      )}
      {cevap.adimlar.length > 0 ? <AracAdimlari adimlar={cevap.adimlar} /> : null}
      <AsistanKartlari kartlar={cevap.kartlar} onek={mesaj.kimlik} />
    </div>
  );
}
