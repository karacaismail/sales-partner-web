import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  calismaIsleriniGetir,
  type CalismaIsi,
  type CalismaIsiDurumu,
  type CalismaIsiTuru,
} from '@/baglanti/asistan';
import { useOturum, yonetimRoluMu } from '@/baglanti/oturum';
import { tarihGunu } from '@/uygulama/bicim';

export interface CalismaOgesi {
  kod: string;
  tur: CalismaIsiTuru;
  turEtiketi: string;
  baslik: string;
  durum: CalismaIsiDurumu;
  durumEtiketi: string;
  durumCumlesi: string;
  /** "Başladı: 1 Kasım 2026 Pazar" gibi tarih cümleleri. */
  tarihler: string[];
  adres: string;
}

export interface CalismaSeridiModeli {
  gorunur: boolean;
  yukleniyor: boolean;
  hata: boolean;
  ogeler: CalismaOgesi[];
}

/** Bir iş çalışırken şerit bu aralıkla yenilenir. Yalnız açık oturumda çalışır. */
const CALISIRKEN_YENILEME = 15_000;

export const CALISMA_ISLERI_ANAHTARI = ['asistan', 'isler'] as const;

/** Süren işler şeridinin görünüm modeli. Durumları sunucu verir. Ekran ilerleme uydurmaz. */
export function useCalismaSeridi(): CalismaSeridiModeli {
  const { t } = useTranslation();
  const { oturum } = useOturum();
  const personel = oturum ? yonetimRoluMu(oturum.aktifRol) : false;
  const sorgu = useQuery({
    queryKey: [...CALISMA_ISLERI_ANAHTARI, oturum?.aktifRol ?? null],
    queryFn: () => calismaIsleriniGetir(),
    enabled: personel,
    refetchInterval: (q) =>
      q.state.data?.some((i) => i.durum === 'calisiyor') ? CALISIRKEN_YENILEME : false,
  });

  const turler: Record<CalismaIsiTuru, string> = {
    ay_kapanisi: t('asistan:seridi.tur.ay_kapanisi'),
    senaryo: t('asistan:seridi.tur.senaryo'),
    aktarim: t('asistan:seridi.tur.aktarim'),
  };
  const durumlar: Record<CalismaIsiDurumu, string> = {
    sirada: t('asistan:seridi.durum.sirada'),
    calisiyor: t('asistan:seridi.durum.calisiyor'),
    tamamlandi: t('asistan:seridi.durum.tamamlandi'),
    hata: t('asistan:seridi.durum.hata'),
  };

  const ogeler = (personel ? (sorgu.data ?? []) : []).map((is: CalismaIsi): CalismaOgesi => ({
    kod: is.kod,
    tur: is.tur,
    turEtiketi: turler[is.tur],
    baslik: is.baslik,
    durum: is.durum,
    durumEtiketi: durumlar[is.durum],
    durumCumlesi: is.durum_cumlesi,
    tarihler: [
      ...(is.baslangic ? [t('asistan:seridi.baslangic', { tarih: tarihGunu(is.baslangic) })] : []),
      ...(is.bitis ? [t('asistan:seridi.bitis', { tarih: tarihGunu(is.bitis) })] : []),
    ],
    adres: is.adres,
  }));

  return {
    gorunur: personel && (ogeler.length > 0 || sorgu.isError),
    yukleniyor: personel && sorgu.isPending,
    hata: sorgu.isError,
    ogeler,
  };
}
