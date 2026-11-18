import { useTranslation } from 'react-i18next';
import { ApiHatasi } from '@/baglanti/api';
import { useOturum, yonetimRoluMu } from '@/baglanti/oturum';
import { ay, sayi } from '@/uygulama/bicim';
import { useAgOrtagiSorgusu } from './sorgular';
import type { TutarliCumle } from './useAgEkrani';

export interface AyCumlesi extends TutarliCumle {
  ay: string;
}

export interface AgOrtagiEkrani {
  yukleniyor: boolean;
  /** Yetki ve bulunamadı dışındaki hata. */
  hata: boolean;
  yetkiYok: boolean;
  bulunamadi: boolean;
  tekrarDene: () => void;
  ad: string | null;
  turMetni: string | null;
  /** Yönetim ekibinde seviye cümlesi yoktur. */
  seviyeMetni: string | null;
  /** İlki toplam, ikincisi bu ay. */
  tutarlar: TutarliCumle[];
  tutarGizliMetni: string | null;
  aylar: AyCumlesi[];
  /** Ay listesi boşsa ya da gizliyse tek cümle. */
  aylarMetni: string | null;
  musterilerBasligi: string;
  /** Müşteri sayısı cümlesi ya da gizli bilgi cümlesi. */
  musteriMetni: string | null;
  musteriler: string[];
}

export function useAgOrtagiEkrani(ortakKodu: string): AgOrtagiEkrani {
  const { t } = useTranslation();
  const sorgu = useAgOrtagiSorgusu(ortakKodu);
  const { oturum, yukleniyor: oturumYukleniyor } = useOturum();
  const personel = oturum ? yonetimRoluMu(oturum.aktifRol) : false;

  const durum = sorgu.error instanceof ApiHatasi ? sorgu.error.durum : null;
  const yetkiYok = durum === 403;
  const bulunamadi = durum === 404;
  const veri = sorgu.data;
  const dugum = veri?.dugum;
  const kendisi = Boolean(dugum && !personel && dugum.ortak_kodu === oturum?.ortakKodu);
  const yer = { tutar: '{{tutar}}' };

  const tutarlar: TutarliCumle[] = [];
  if (dugum && dugum.toplam_hakedis !== null) {
    tutarlar.push({
      kalip: kendisi ? t('ag:liste.toplamSiz', yer) : t('ag:liste.toplam', yer),
      deger: dugum.toplam_hakedis,
    });
  }
  if (dugum && dugum.bu_ay_hakedis !== null) {
    tutarlar.push({
      kalip: kendisi ? t('ag:liste.buAySiz', yer) : t('ag:liste.buAy', yer),
      deger: dugum.bu_ay_hakedis,
    });
  }
  const hakedisGizli = Boolean(
    dugum && (dugum.toplam_hakedis === null || dugum.bu_ay_hakedis === null),
  );

  const aylar: AyCumlesi[] = (veri?.aylar ?? []).map((a) => ({
    ay: a.ay,
    kalip: kendisi
      ? t('ag:ortak.aySiz', { ay: ay(a.ay), ...yer })
      : t('ag:ortak.ay', { ay: ay(a.ay), ...yer }),
    deger: a.hakedis,
  }));
  let aylarMetni: string | null = null;
  if (dugum && aylar.length === 0) {
    aylarMetni = hakedisGizli ? t('ag:ortak.gizli') : t('ag:ortak.aylarYok');
  }

  let seviyeMetni: string | null = null;
  if (dugum && !personel) {
    seviyeMetni = kendisi ? t('ag:ortak.kendisi') : t('ag:ortak.seviye', { seviye: dugum.seviye });
  }

  let musteriMetni: string | null = null;
  if (dugum) {
    if (dugum.musteri_sayisi === null || veri?.musteriler === null) {
      musteriMetni = t('ag:ortak.gizli');
    } else if (dugum.musteri_sayisi === 0) {
      musteriMetni = kendisi ? t('ag:liste.musteriYokSiz') : t('ag:liste.musteriYok');
    } else {
      const adet = { sayi: sayi(dugum.musteri_sayisi) };
      musteriMetni = kendisi ? t('ag:liste.musteriSiz', adet) : t('ag:liste.musteri', adet);
    }
  }

  return {
    yukleniyor: sorgu.isPending || oturumYukleniyor,
    hata: sorgu.isError && !yetkiYok && !bulunamadi,
    yetkiYok,
    bulunamadi,
    tekrarDene: () => void sorgu.refetch(),
    ad: dugum?.ad ?? null,
    turMetni: dugum ? t('ag:ortak.tur', { tur: dugum.tur_adi }) : null,
    seviyeMetni,
    tutarlar,
    tutarGizliMetni: hakedisGizli ? t('ag:ortak.gizliHakedis') : null,
    aylar,
    aylarMetni,
    musterilerBasligi: kendisi ? t('ag:ortak.musterilerBaslikSiz') : t('ag:ortak.musterilerBaslik'),
    musteriMetni,
    musteriler: veri?.musteriler ?? [],
  };
}
