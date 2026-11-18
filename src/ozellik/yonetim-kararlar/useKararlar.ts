import { useCallback, useMemo, useState } from 'react';
import { ApiHatasi } from '@/baglanti/api';
import { tutar } from '@/uygulama/bicim';
import { useKararListesi, useKararSec, type Karar, type KararSecimi } from './model';

/**
 * Kartın altında ne görünür?
 * - `sec`: Onaylayın ve Reddedin düğmeleri.
 * - `kapanis`: Karar ay kapanışı ekranında verilir.
 * - `sahipVerir`: Bu kullanıcı seçim yapamaz. Kararı Sahip verir.
 * - `onaylandi`, `reddedildi`: Karar verildi.
 */
export type KararEylemi = 'sec' | 'kapanis' | 'sahipVerir' | 'onaylandi' | 'reddedildi';

export interface KararBaglantisi {
  to: string;
  search: Record<string, string>;
}

export interface KararKartVerisi {
  no: string;
  tur: Karar['tur'];
  baslik: string;
  aciklama: string;
  neden: string;
  tutarCumlesi?: string;
  sonTarih?: string;
  kartDurumu: 'bekliyor' | 'tamamlandi';
  eylem: KararEylemi;
  baglanti: KararBaglantisi;
}

export type KararlarDurumu = 'yukleniyor' | 'hata' | 'yetkiYok' | 'hazir';

/** "/yonetim/odemeler?ay=2026-10" → { to: "/yonetim/odemeler", search: { ay: "2026-10" } }. */
export function baglantiAyir(adres: string): KararBaglantisi {
  const [yol = '/', sorgu = ''] = adres.split('?', 2);
  return { to: yol, search: Object.fromEntries(new URLSearchParams(sorgu)) };
}

function eylemBul(k: Karar): KararEylemi {
  if (k.durum === 'onaylandi') return 'onaylandi';
  if (k.durum === 'reddedildi') return 'reddedildi';
  if (k.tur === 'ay_kapanisi') return 'kapanis';
  if (k.secenekler.includes('onayla') && k.secenekler.includes('reddet')) return 'sec';
  return 'sahipVerir';
}

function kartVerisi(k: Karar): KararKartVerisi {
  return {
    no: k.no,
    tur: k.tur,
    baslik: k.baslik,
    aciklama: k.aciklama,
    neden: k.neden,
    // Tutarı sunucu hesaplar. Burada yalnız biçimlenip cümleye yerleştirilir.
    tutarCumlesi: k.etki ? k.etki.cumle.replace('{{tutar}}', tutar(k.etki.tutar)) : undefined,
    sonTarih: k.son_tarih ?? undefined,
    kartDurumu: k.durum === 'bekliyor' ? 'bekliyor' : 'tamamlandi',
    eylem: eylemBul(k),
    baglanti: baglantiAyir(k.adres),
  };
}

/** Kararlar ekranının görünüm modeli. */
export function useKararlar() {
  const sorgu = useKararListesi();
  const secim = useKararSec();
  const [sonSecim, setSonSecim] = useState<KararSecimi | null>(null);
  const [secimHatasi, setSecimHatasi] = useState<string | null>(null);

  const durum: KararlarDurumu = sorgu.isPending
    ? 'yukleniyor'
    : sorgu.error
      ? sorgu.error instanceof ApiHatasi && sorgu.error.durum === 403
        ? 'yetkiYok'
        : 'hata'
      : 'hazir';

  const kartlar = useMemo(() => (sorgu.data?.kararlar ?? []).map(kartVerisi), [sorgu.data]);

  const { mutateAsync } = secim;
  const sec = useCallback(
    async (no: string, secilen: KararSecimi): Promise<boolean> => {
      setSonSecim(null);
      setSecimHatasi(null);
      try {
        await mutateAsync({ no, secim: secilen });
        setSonSecim(secilen);
        return true;
      } catch (hata) {
        setSecimHatasi(hata instanceof ApiHatasi ? hata.mesaj : '');
        return false;
      }
    },
    [mutateAsync],
  );

  const { refetch } = sorgu;
  const tekrarDene = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    durum,
    kartlar,
    bekleyenSayisi: sorgu.data?.bekleyen_sayisi ?? 0,
    sec,
    secimSuruyor: secim.isPending,
    /** Son seçimin sunucu mesajı. Mesaj yoksa boş metindir. Hata yoksa `null` olur. */
    secimHatasi,
    sonSecim,
    tekrarDene,
  };
}
