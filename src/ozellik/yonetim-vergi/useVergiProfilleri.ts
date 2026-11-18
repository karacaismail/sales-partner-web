import { useTranslation } from 'react-i18next';
import { ApiHatasi } from '@/baglanti/api';
import { yuzde } from '@/uygulama/bicim';
import { useVergiProfilleriSorgusu, type BelgeTuru, type VergiProfili } from './model';

/** Ekranda gösterilen bir vergi profili. Bütün değerler okunur metindir. */
export interface VergiSatiri {
  kod: string;
  ad: string;
  yasalBicim: string;
  belge: string;
  kdv: string;
  stopaj: string;
  ortakSayisi: string;
  aciklama: string;
}

export type VergiEkraniDurumu = 'yukleniyor' | 'hata' | 'yetkiYok' | 'hazir';

export interface VergiProfilleriGorunumu {
  durum: VergiEkraniDurumu;
  satirlar: VergiSatiri[];
  profilSayisiCumlesi: string;
  tekrarDene: () => void;
}

type Ceviri = ReturnType<typeof useTranslation>['t'];

function belgeAdi(t: Ceviri, tur: BelgeTuru): string {
  switch (tur) {
    case 'fatura':
      return t('yonetim-vergi:belge.fatura');
    case 'serbest_meslek_makbuzu':
      return t('yonetim-vergi:belge.serbestMeslekMakbuzu');
    case 'gider_pusulasi':
      return t('yonetim-vergi:belge.giderPusulasi');
    case 'bordro':
      return t('yonetim-vergi:belge.bordro');
    case 'yok':
      return t('yonetim-vergi:belge.yok');
  }
}

/** 0 "vergi yok", boş değer "henüz karar yok" demektir. */
function kdvMetni(t: Ceviri, oran: number | null): string {
  if (oran === null) return t('yonetim-vergi:oran.muhasebeBelirleyecek');
  if (oran === 0) return t('yonetim-vergi:oran.kdvYok');
  return yuzde(oran);
}

function stopajMetni(t: Ceviri, oran: number | null): string {
  if (oran === null) return t('yonetim-vergi:oran.muhasebeBelirleyecek');
  if (oran === 0) return t('yonetim-vergi:oran.stopajYok');
  return yuzde(oran);
}

function satirKur(t: Ceviri, p: VergiProfili): VergiSatiri {
  return {
    kod: p.kod,
    ad: p.ad,
    yasalBicim: p.hukuki_bicim,
    belge: belgeAdi(t, p.belge_turu),
    kdv: kdvMetni(t, p.kdv_orani),
    stopaj: stopajMetni(t, p.stopaj_orani),
    ortakSayisi: t('yonetim-vergi:liste.ortakSayisi', { count: p.ortak_sayisi }),
    aciklama: p.aciklama,
  };
}

/** Vergi profilleri ekranının görünüm modeli. Hesap yapmaz, yalnız metin seçer. */
export function useVergiProfilleri(): VergiProfilleriGorunumu {
  const { t } = useTranslation();
  const sorgu = useVergiProfilleriSorgusu();
  const tekrarDene = () => {
    void sorgu.refetch();
  };

  if (sorgu.isPending) {
    return { durum: 'yukleniyor', satirlar: [], profilSayisiCumlesi: '', tekrarDene };
  }
  if (sorgu.isError) {
    const yetkiYok = sorgu.error instanceof ApiHatasi && sorgu.error.durum === 403;
    return {
      durum: yetkiYok ? 'yetkiYok' : 'hata',
      satirlar: [],
      profilSayisiCumlesi: '',
      tekrarDene,
    };
  }
  const satirlar = sorgu.data.map((p) => satirKur(t, p));
  return {
    durum: 'hazir',
    satirlar,
    profilSayisiCumlesi: t('yonetim-vergi:liste.profilSayisi', { count: satirlar.length }),
    tekrarDene,
  };
}
