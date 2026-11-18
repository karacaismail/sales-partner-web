import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Sema } from '@/baglanti/api';
import { useOturum, yonetimRoluMu } from '@/baglanti/oturum';
import { sayi } from '@/uygulama/bicim';
import { useAgSorgusu } from './sorgular';

/** Bir sayfada açılan en üst satır sayısı. Yönetim ekibi çok kök görür. */
export const SAYFA_BOYU = 10;

/** Tutarın yeri `{{tutar}}` ile gösterilen cümle. Tutar sunucudan gelir. */
export interface TutarliCumle {
  kalip: string;
  deger: number;
}

export interface AgSatiri {
  kod: string;
  ad: string;
  turAdi: string;
  /** "Siz", "1. seviye" gibi kısa seviye sözü. */
  seviyeMetni: string;
  kendisi: boolean;
  /** Ayrıntı adresindeki ortak kodu. Bakan kişinin kendi satırında boştur. */
  baglanti: string | null;
  tutarlar: TutarliCumle[];
  musteriMetni: string | null;
  /** Politika bir bilgiyi gizlerse satır başına tek cümle. */
  gizliMetni: string | null;
  altlar: AgSatiri[];
}

export interface AgEkrani {
  yukleniyor: boolean;
  hata: boolean;
  tekrarDene: () => void;
  bos: boolean;
  cevap: string | null;
  cevapAciklamasi: string | null;
  politikaAciklamasi: string | null;
  listeBasligi: string;
  satirlar: AgSatiri[];
  dahaFazlaVar: boolean;
  dahaFazlaGoster: () => void;
  /** Yalnız bütün kökler görünmüyorsa dolu olur. */
  gosterilenMetni: string | null;
  /** Son açılan parçanın ilk satırı. Odak buraya taşınır. */
  yeniIlkSira: number | null;
}

type Dugum = Sema<'AgDugumu'>;

function kisiSayisi(dugum: Dugum): number {
  return dugum.alt_ortaklar.reduce((toplam, alt) => toplam + 1 + kisiSayisi(alt), 0);
}

export function useAgEkrani(): AgEkrani {
  const { t } = useTranslation();
  const sorgu = useAgSorgusu();
  const { oturum, yukleniyor: oturumYukleniyor } = useOturum();
  const [acik, setAcik] = useState(SAYFA_BOYU);
  const personel = oturum ? yonetimRoluMu(oturum.aktifRol) : false;
  const kendiKodu = oturum?.ortakKodu ?? null;

  const hazir = useMemo(() => {
    const veri = sorgu.data;
    if (!veri) return null;

    function satir(dugum: Dugum): AgSatiri {
      const kendisi = !personel && dugum.ortak_kodu === kendiKodu;
      const tutarlar: TutarliCumle[] = [];
      const yer = { tutar: '{{tutar}}' };
      if (dugum.bu_ay_hakedis !== null) {
        tutarlar.push({
          kalip: kendisi ? t('ag:liste.buAySiz', yer) : t('ag:liste.buAy', yer),
          deger: dugum.bu_ay_hakedis,
        });
      }
      if (dugum.toplam_hakedis !== null) {
        tutarlar.push({
          kalip: kendisi ? t('ag:liste.toplamSiz', yer) : t('ag:liste.toplam', yer),
          deger: dugum.toplam_hakedis,
        });
      }
      let musteriMetni: string | null = null;
      if (dugum.musteri_sayisi !== null) {
        const adet = { sayi: sayi(dugum.musteri_sayisi) };
        if (dugum.musteri_sayisi === 0) {
          musteriMetni = kendisi ? t('ag:liste.musteriYokSiz') : t('ag:liste.musteriYok');
        } else {
          musteriMetni = kendisi ? t('ag:liste.musteriSiz', adet) : t('ag:liste.musteri', adet);
        }
      }
      const hakedisGizli = dugum.bu_ay_hakedis === null || dugum.toplam_hakedis === null;
      const musteriGizli = dugum.musteri_sayisi === null;
      let gizliMetni: string | null = null;
      if (hakedisGizli && musteriGizli) gizliMetni = t('ag:liste.gizliIkisi');
      else if (hakedisGizli) gizliMetni = t('ag:liste.gizliHakedis');
      else if (musteriGizli) gizliMetni = t('ag:liste.gizliMusteri');

      // Yönetim ekibinde en üst ortaklar 1. seviyedir. Ortakta 0 seviyesi bakan kişidir.
      const gorunenSeviye = personel ? dugum.seviye + 1 : dugum.seviye;
      return {
        kod: dugum.ortak_kodu,
        ad: dugum.ad,
        turAdi: dugum.tur_adi,
        seviyeMetni: kendisi ? t('ag:liste.siz') : t('ag:liste.seviye', { seviye: gorunenSeviye }),
        kendisi,
        baglanti: kendisi ? null : dugum.ortak_kodu,
        tutarlar,
        musteriMetni,
        gizliMetni,
        altlar: dugum.alt_ortaklar.map(satir),
      };
    }

    // Alt ağı olan kökler önce gelir. Sıra kendi içinde korunur.
    const kokler = [...veri.dugumler].sort(
      (a, b) => Number(b.alt_ortaklar.length > 0) - Number(a.alt_ortaklar.length > 0),
    );
    const altSayisi = veri.dugumler.reduce((toplam, d) => toplam + kisiSayisi(d), 0);
    let cevap: string;
    let cevapAciklamasi: string | null = null;
    if (personel) {
      const ortakSayisi = veri.dugumler.length + altSayisi;
      cevap =
        ortakSayisi === 0 ? t('ag:cevap.agdaYok') : t('ag:cevap.agda', { sayi: sayi(ortakSayisi) });
      if (ortakSayisi > 0) cevapAciklamasi = t('ag:cevap.personelSeviyeAciklamasi');
    } else {
      cevap =
        altSayisi === 0
          ? t('ag:cevap.altinizdaYok')
          : t('ag:cevap.altinizda', { sayi: sayi(altSayisi) });
      if (altSayisi > 0) cevapAciklamasi = t('ag:cevap.seviyeAciklamasi');
    }
    return { kokler, satir, cevap, cevapAciklamasi, politika: veri.politika.aciklama };
  }, [sorgu.data, personel, kendiKodu, t]);

  const kokler = hazir?.kokler ?? [];
  const gorunenSayisi = Math.min(kokler.length, acik);
  const satirlar = useMemo(
    () => (hazir ? hazir.kokler.slice(0, acik).map(hazir.satir) : []),
    [hazir, acik],
  );
  const dahaFazlaVar = kokler.length > acik;

  return {
    yukleniyor: sorgu.isPending || oturumYukleniyor,
    hata: sorgu.isError,
    tekrarDene: () => void sorgu.refetch(),
    bos: hazir !== null && kokler.length === 0,
    cevap: hazir?.cevap ?? null,
    cevapAciklamasi: hazir?.cevapAciklamasi ?? null,
    politikaAciklamasi: hazir?.politika ?? null,
    listeBasligi: personel ? t('ag:liste.personelBaslik') : t('ag:liste.baslik'),
    satirlar,
    dahaFazlaVar,
    dahaFazlaGoster: () => setAcik((n) => n + SAYFA_BOYU),
    gosterilenMetni: dahaFazlaVar
      ? t('ag:liste.gosterilen', { toplam: sayi(kokler.length), gorunen: sayi(gorunenSayisi) })
      : null,
    yeniIlkSira: acik > SAYFA_BOYU ? acik - SAYFA_BOYU : null,
  };
}
