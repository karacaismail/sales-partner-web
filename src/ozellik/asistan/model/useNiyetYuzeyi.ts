import { useQuery } from '@tanstack/react-query';
import { useRouterState } from '@tanstack/react-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiHatasi, ORNEK_VERI_ETKIN, sorguAnahtari } from '@/baglanti/api';
import {
  oneriKipi,
  useAsistanPortu,
  type AsistanKipi,
  type KipliOneri,
  type KipliSoru,
} from '@/baglanti/asistan';
import { useOturum, yonetimRoluMu } from '@/baglanti/oturum';
import { gecerliAyMi } from '@/uygulama/bicim';
import { useAdresBasligi } from '@/uygulama/hooks/useAdresBasligi';
import { useAktifAdres } from '@/uygulama/hooks/useAktifAdres';
import { useKapsam } from '@/uygulama/hooks/useKapsam';
import { olayUygula } from './cevapIsle';
import { baglamKur, kapsamCipleri, type KapsamTuru } from './kapsam';
import { konusmaDeposu, useKonusmaDeposu, type Mesaj, type NiyetKipi } from './konusmaDeposu';
import { sayfalariAra, type SayfaSonucu } from './sayfaArama';

export interface KipSecenegi {
  deger: NiyetKipi;
  etiket: string;
}

export interface CipGorunumu {
  tur: KapsamTuru;
  etiket: string;
  acik: boolean;
}

export interface KonusmaOgesi {
  kimlik: string;
  baslik: string;
}

export interface NiyetYuzeyiModeli {
  kip: NiyetKipi;
  kipler: KipSecenegi[];
  kipSec: (kip: NiyetKipi) => void;
  kipAciklamasi: string;
  yerTutucu: string;
  cipler: CipGorunumu[];
  cipDegistir: (tur: KapsamTuru) => void;
  metin: string;
  metinDegistir: (metin: string) => void;
  gonder: (metin?: string) => Promise<void>;
  aramaSonuclari: SayfaSonucu[] | null;
  oneriler: KipliOneri[];
  oneriSec: (oneri: KipliOneri) => Promise<void>;
  konusmalar: KonusmaOgesi[];
  aktifKonusma: string;
  konusmaSec: (kimlik: string) => void;
  yeniKonusma: () => void;
  mesajlar: Mesaj[];
  yukleniyor: boolean;
  ornekVeri: boolean;
}

type Parametreler = Partial<Record<'ay' | 'ortakKodu', string>>;

/**
 * Niyet yüzeyinin ve asistan panelinin görünüm modeli.
 * Konuşmalar ortak depodadır. Bu yüzden çekmece ve sayfa aynı konuşmayı görür.
 */
export function useNiyetYuzeyi(): NiyetYuzeyiModeli {
  const { t } = useTranslation();
  const depo = useKonusmaDeposu();
  const port = useAsistanPortu();
  const { oturum } = useOturum();
  const { kimlik } = useAktifAdres();
  const { baslik: ekranAdi } = useAdresBasligi(kimlik);
  const { ay: secilenAy } = useKapsam();
  const parametreler = useRouterState({
    select: (d) => (d.matches.at(-1)?.params ?? {}) as Parametreler,
    structuralSharing: true,
  });
  const [kapali, kapaliAyarla] = useState<ReadonlySet<KapsamTuru>>(new Set());
  const [metin, metinDegistir] = useState('');
  const [aramaSorgusu, aramaSorgusuAyarla] = useState<string | null>(null);

  const personel = oturum ? yonetimRoluMu(oturum.aktifRol) : false;
  const oturumAnahtari = oturum
    ? `${oturum.kullanici.eposta}|${oturum.proje}|${oturum.aktifRol}`
    : null;
  useEffect(() => konusmaDeposu.oturumAyarla(oturumAnahtari), [oturumAnahtari]);
  // Depo yeni oturuma geçmeden önceki çizimde eski konuşma gösterilmez.
  const depoBuOturumun = depo.oturum === oturumAnahtari;
  const ay = parametreler.ay && gecerliAyMi(parametreler.ay) ? parametreler.ay : secilenAy;
  const ortakKodu = personel ? (parametreler.ortakKodu ?? null) : (oturum?.ortakKodu ?? null);
  const ekranKimligi = kimlik ?? 'genel';

  const ciplerHam = useMemo(
    () => kapsamCipleri({ ekranKimligi, ekranAdi, ay, ortakKodu }),
    [ekranKimligi, ekranAdi, ay, ortakKodu],
  );
  const cipler = ciplerHam.map((c): CipGorunumu => {
    const etiketler: Record<KapsamTuru, string> = {
      sayfa: t('asistan:niyet.kapsam.sayfa', { ad: c.ad }),
      ay: t('asistan:niyet.kapsam.ay', { ad: c.ad }),
      ortak: t('asistan:niyet.kapsam.ortak', { ad: c.ad }),
    };
    return { tur: c.tur, etiket: etiketler[c.tur], acik: !kapali.has(c.tur) };
  });

  const onerilerSorgusu = useQuery({
    queryKey: [...sorguAnahtari.asistanOnerileri(ekranKimligi), ay, oturumAnahtari],
    queryFn: () => port.oneriler({ ekranKimligi, ay }),
    enabled: oturum !== null,
    staleTime: 5 * 60 * 1000,
  });
  const oneriler = useMemo(
    () => (onerilerSorgusu.data ?? []).map((o) => ({ ...o, kip: oneriKipi(o) })),
    [onerilerSorgusu.data],
  );

  const aktif = depo.konusmalar.find((k) => k.kimlik === depo.aktifKimlik);
  const mesajlar = depoBuOturumun ? (aktif?.mesajlar ?? []) : [];

  const sor = useCallback(
    async (soruMetni: string, kip: AsistanKipi) => {
      const mesajKimligi = konusmaDeposu.soruEkle(soruMetni, kip);
      const soru: KipliSoru = { metin: soruMetni, kip, baglam: baglamKur(ciplerHam, kapali) };
      try {
        for await (const olay of port.sor(soru)) {
          konusmaDeposu.cevapGuncelle(mesajKimligi, (c) => olayUygula(c, olay));
        }
        konusmaDeposu.mesajDurumu(mesajKimligi, 'tamam');
      } catch (hata) {
        konusmaDeposu.mesajDurumu(
          mesajKimligi,
          'hata',
          hata instanceof ApiHatasi ? hata.mesaj : undefined,
        );
      }
    },
    [port, ciplerHam, kapali],
  );

  const gonder = useCallback(
    async (girdi?: string) => {
      const soruMetni = (girdi ?? metin).trim();
      if (!soruMetni) return;
      const kip = konusmaDeposu.durum().kip;
      if (kip === 'ara') {
        aramaSorgusuAyarla(soruMetni);
        return;
      }
      metinDegistir('');
      await sor(soruMetni, kip);
    },
    [metin, sor],
  );

  const oneriSec = useCallback(
    async (oneri: KipliOneri) => {
      const kip = oneri.kip ?? 'sor';
      konusmaDeposu.kipSec(kip);
      await sor(oneri.metin, kip);
    },
    [sor],
  );

  const aramaSonuclari = useMemo(
    () =>
      depo.kip === 'ara' && aramaSorgusu !== null
        ? sayfalariAra(aramaSorgusu, { personel, ay, cevir: (a) => t(a) })
        : null,
    [depo.kip, aramaSorgusu, personel, ay, t],
  );

  const kipler: KipSecenegi[] = [
    { deger: 'ara', etiket: t('asistan:niyet.kip.ara') },
    { deger: 'sor', etiket: t('asistan:niyet.kip.sor') },
    { deger: 'taslak', etiket: t('asistan:niyet.kip.taslak') },
    { deger: 'islem', etiket: t('asistan:niyet.kip.islem') },
  ];
  const aciklamalar: Record<NiyetKipi, string> = {
    ara: t('asistan:niyet.kipAciklamasi.ara'),
    sor: t('asistan:niyet.kipAciklamasi.sor'),
    taslak: t('asistan:niyet.kipAciklamasi.taslak'),
    islem: t('asistan:niyet.kipAciklamasi.islem'),
  };
  const yerTutucular: Record<NiyetKipi, string> = {
    ara: t('asistan:niyet.yerTutucu.ara'),
    sor: t('asistan:niyet.yerTutucu.sor'),
    taslak: t('asistan:niyet.yerTutucu.taslak'),
    islem: t('asistan:niyet.yerTutucu.islem'),
  };

  return {
    kip: depo.kip,
    kipler,
    kipSec: (kip) => {
      konusmaDeposu.kipSec(kip);
      aramaSorgusuAyarla(null);
    },
    kipAciklamasi: aciklamalar[depo.kip],
    yerTutucu: yerTutucular[depo.kip],
    cipler,
    cipDegistir: (tur) =>
      kapaliAyarla((eski) => {
        const yeni = new Set(eski);
        if (yeni.has(tur)) yeni.delete(tur);
        else yeni.add(tur);
        return yeni;
      }),
    metin,
    metinDegistir,
    gonder,
    aramaSonuclari,
    oneriler,
    oneriSec,
    konusmalar: (depoBuOturumun ? depo.konusmalar : []).map((k) => ({
      kimlik: k.kimlik,
      baslik:
        k.mesajlar.find((m) => m.rol === 'kullanici')?.metin ??
        t('asistan:panel.konusmaAdi', { no: k.no }),
    })),
    aktifKonusma: depo.aktifKimlik,
    konusmaSec: konusmaDeposu.konusmaSec,
    yeniKonusma: konusmaDeposu.yeniKonusma,
    mesajlar,
    yukleniyor: mesajlar.some((m) => m.durum === 'bekliyor'),
    ornekVeri: ORNEK_VERI_ETKIN,
  };
}
