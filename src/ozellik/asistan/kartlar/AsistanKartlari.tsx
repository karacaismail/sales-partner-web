import { XCard } from '@ant-design/x-card';
import { useMemo, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { BilgiKutusu } from '@/katalog/BilgiKutusu';
import type { KartGorunumu } from '../model/cevapIsle';
import { AsistanKararKarti } from './AsistanKararKarti';
import { HakedisAciklamaKarti } from './HakedisAciklamaKarti';
import { BILESEN_ADLARI, kartiDogrula, kartKomutlari, type DogrulanmisKart } from './katalog';
import { KaynakKarti } from './KaynakKarti';
import { SenaryoKarsilastirmaKarti } from './SenaryoKarsilastirmaKarti';
import stiller from './kartlar.module.css';

/**
 * X Cards bileşen haritası. Yalnız onaylı dört kart buradadır.
 * Haritada olmayan bir bileşen adı X Cards tarafından çizilmez.
 */
const BILESENLER: Record<
  (typeof BILESEN_ADLARI)[keyof typeof BILESEN_ADLARI],
  ComponentType<{ kart: never }>
> = {
  HakedisAciklamaKarti,
  SenaryoKarsilastirmaKarti,
  KararKarti: AsistanKararKarti,
  KaynakKarti,
};

/** Asistan cevabındaki kartları doğrular ve X Cards ile çizer. */
export function AsistanKartlari({ kartlar, onek }: { kartlar: KartGorunumu[]; onek: string }) {
  const { t } = useTranslation();
  const { gecerli, atilan } = useMemo(() => {
    const dogru: DogrulanmisKart[] = [];
    let atilanSayisi = 0;
    for (const kart of kartlar) {
      const sonuc = kartiDogrula(kart.katalogKimligi, kart.veri);
      if (sonuc) dogru.push(sonuc);
      else atilanSayisi += 1;
    }
    return { gecerli: dogru, atilan: atilanSayisi };
  }, [kartlar]);
  const komutlar = useMemo(() => kartKomutlari(gecerli, onek), [gecerli, onek]);
  if (gecerli.length === 0 && atilan === 0) return null;
  return (
    <div className={stiller.kartlar}>
      <XCard.Box components={BILESENLER} commands={komutlar}>
        {gecerli.map((_, i) => (
          <XCard.Card key={`${onek}-${i}`} id={`${onek}-${i}`} />
        ))}
      </XCard.Box>
      {atilan > 0 ? <BilgiKutusu>{t('asistan:kart.gosterilemedi')}</BilgiKutusu> : null}
    </div>
  );
}
