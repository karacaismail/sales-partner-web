import { Drawer } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SemaForm, type FormVerisi } from '@/katalog/semaForm';
import { UyariKutusu } from '@/katalog/UyariKutusu';
import type { BlokGorunumu } from '../../useKuralSurumu';
import { degiskenleriOku, KosulKurucu } from '../kosulKurucu';
import { alansizSema, jsonLogicAlani } from './bloklar';
import stiller from './BlokDuzenleyici.module.css';

export interface AyarCekmecesiOzellikleri {
  blok: BlokGorunumu | null;
  onKapat: () => void;
  /** Kaydı yapar. Hata varsa sunucunun cümlesini döner. */
  onKaydet: (ayarlar: FormVerisi) => Promise<string | null>;
  kaydediliyor: boolean;
}

function nesneMi(deger: unknown): deger is Record<string, unknown> {
  return typeof deger === 'object' && deger !== null && !Array.isArray(deger);
}

function CekmeceIcerigi({
  blok,
  onKapat,
  onKaydet,
  kaydediliyor,
}: Omit<AyarCekmecesiOzellikleri, 'blok'> & { blok: BlokGorunumu }) {
  const { t } = useTranslation();
  const [hata, setHata] = useState<string | null>(null);
  const kosulAlani = jsonLogicAlani(blok.ayarSemasi);
  const [kosul, setKosul] = useState<unknown>(kosulAlani ? blok.ayarlar[kosulAlani] : undefined);

  const formSemasi = kosulAlani ? alansizSema(blok.ayarSemasi, kosulAlani) : blok.ayarSemasi;
  const kosulSemasi = kosulAlani ? blok.ayarSemasi.properties?.[kosulAlani] : undefined;
  const sonucSemasi = formSemasi.properties?.sonuc;
  const sonuc = nesneMi(blok.ayarlar.sonuc) ? blok.ayarlar.sonuc : undefined;

  async function gonder(veri: FormVerisi) {
    setHata(null);
    const ayarlar = kosulAlani ? { ...veri, [kosulAlani]: kosul } : veri;
    const sonucMesaji = await onKaydet(ayarlar);
    if (sonucMesaji) {
      setHata(sonucMesaji);
    } else {
      onKapat();
    }
  }

  return (
    <div className={stiller.cekmece}>
      <p className={stiller.ikincilParagraf}>{t('yonetim-turler:blok.simdikiHali')}</p>
      <p className={stiller.paragraf}>{blok.aciklama}</p>
      {kosulAlani ? (
        <section
          className={stiller.cekmece}
          aria-label={kosulSemasi?.title ?? t('yonetim-turler:blok.kosulBaslik')}
        >
          <h3 className={stiller.altBaslik}>
            {kosulSemasi?.title ?? t('yonetim-turler:blok.kosulBaslik')}
          </h3>
          <KosulKurucu
            degiskenler={degiskenleriOku(kosulSemasi)}
            deger={kosul}
            onDegis={setKosul}
            devreDisi={kaydediliyor}
            sonuc={sonuc ?? {}}
            sonucSemasi={sonucSemasi}
          />
        </section>
      ) : null}
      {hata ? <UyariKutusu>{hata}</UyariKutusu> : null}
      <SemaForm
        sema={formSemasi}
        baslangic={blok.ayarlar}
        onGonder={(veri) => void gonder(veri)}
        gonderEtiketi={t('yonetim-turler:blok.ayarlariKaydedin')}
        devreDisi={kaydediliyor}
        formKimligi={`blok-ayarlari-${blok.yer}`}
      />
    </div>
  );
}

/** Bloğun ayarlarını sunucunun şemasından çizilen formla değiştirir. */
export function AyarCekmecesi({ blok, onKapat, onKaydet, kaydediliyor }: AyarCekmecesiOzellikleri) {
  const { t } = useTranslation();
  return (
    <Drawer
      open={blok !== null}
      onClose={onKapat}
      title={blok ? t('yonetim-turler:blok.cekmeceBasligi', { ad: blok.ad }) : undefined}
      placement="right"
      rootClassName={stiller.katmanKoku}
      size="min(100vw, 40rem)"
      destroyOnHidden
    >
      {blok ? (
        <CekmeceIcerigi
          key={blok.anahtar}
          blok={blok}
          onKapat={onKapat}
          onKaydet={onKaydet}
          kaydediliyor={kaydediliyor}
        />
      ) : null}
    </Drawer>
  );
}
