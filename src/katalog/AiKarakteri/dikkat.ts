import { useEffect, useState, type RefObject } from 'react';
import { hareket as hareketTokenlari } from '@/tasarim/tokenlar';

/**
 * AI karakterinin dikkat hareketleri.
 * - yakin: yüz büyür, bekler, küçülür.
 * - dalga: sarı halkalar dışa yayılıp kaybolur.
 * - kalp: daire iki kez kalp gibi atar.
 * - titre: daire kısa süre sağa sola titrer.
 */
export type DikkatHareketi = 'yakin' | 'dalga' | 'kalp' | 'titre';

const HAREKETLER: readonly DikkatHareketi[] = ['yakin', 'dalga', 'kalp', 'titre'];

/** İki dikkat hareketi arasındaki bekleme, milisaniye. Her seferinde bu aralıkta rastgele seçilir. */
const ARA = { en_az: 1000, en_cok: 4000 } as const;
/** Yakın durma süresi, milisaniye. Her seferinde bu aralıkta rastgele seçilir. */
const YAKIN = { en_az: 500, en_cok: 1000 } as const;
/**
 * Hareketlerin süresi, milisaniye. CSS'teki animasyon süreleri de aynı tokendan türer.
 * Dalga iki halkadır. İkinci halka bir adım geç başlar. Bu yüzden süresi bir adım uzundur.
 */
const ADIM = hareketTokenlari.sure.uzunAcilis;
const SURE: Record<Exclude<DikkatHareketi, 'yakin'>, number> = {
  dalga: ADIM * 4,
  kalp: ADIM * 3,
  titre: ADIM * 1.5,
};

function rastgele(aralik: { en_az: number; en_cok: number }): number {
  return aralik.en_az + Math.random() * (aralik.en_cok - aralik.en_az);
}

function azHareketMi(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

interface Uye {
  oge: () => Element | null;
  oynat: (hareket: DikkatHareketi, sure: number) => void;
}

/*
 * Ekrandaki bütün karakterler tek bir zamanlayıcıyı paylaşır.
 * Her seferinde görünen karakterlerden yalnız biri hareket eder.
 * Böylece bir listede çok sayıda AI düğmesi olsa da ekran sakin kalır.
 * Tek karakter varsa davranış eskisiyle aynıdır: 1 ile 4 saniyede bir hareket.
 */
const uyeler = new Set<Uye>();
let zamanlayici: ReturnType<typeof setTimeout> | null = null;

function gorunurMu(oge: Element): boolean {
  if (!oge.isConnected) return false;
  const kutu = oge.getBoundingClientRect();
  if (kutu.width === 0 || kutu.height === 0) return false;
  return (
    kutu.bottom > 0 &&
    kutu.right > 0 &&
    kutu.top < window.innerHeight &&
    kutu.left < window.innerWidth
  );
}

function planla(bekleme: number): void {
  if (zamanlayici) clearTimeout(zamanlayici);
  zamanlayici = setTimeout(sec, bekleme);
}

function sec(): void {
  zamanlayici = null;
  if (uyeler.size === 0) return;
  const adaylar = [...uyeler].filter((uye) => {
    const oge = uye.oge();
    return oge ? gorunurMu(oge) : false;
  });
  const uye = adaylar[Math.floor(Math.random() * adaylar.length)];
  let sure = 0;
  if (uye) {
    const hareket = HAREKETLER[Math.floor(Math.random() * HAREKETLER.length)] ?? 'yakin';
    sure = hareket === 'yakin' ? rastgele(YAKIN) : SURE[hareket];
    uye.oynat(hareket, sure);
  }
  planla(sure + rastgele(ARA));
}

function uyeOl(uye: Uye): () => void {
  uyeler.add(uye);
  if (!zamanlayici) planla(rastgele(ARA));
  return () => {
    uyeler.delete(uye);
    if (uyeler.size === 0 && zamanlayici) {
      clearTimeout(zamanlayici);
      zamanlayici = null;
    }
  };
}

/**
 * Karakterin dikkat hareketini döner. Hareket yoksa `null` döner.
 * Az hareket tercihinde ya da `etkin` yanlışsa hiç hareket oynatılmaz.
 */
export function useDikkatHareketi(
  ref: RefObject<Element | null>,
  etkin: boolean,
): DikkatHareketi | null {
  const [hareket, hareketAyarla] = useState<DikkatHareketi | null>(null);
  useEffect(() => {
    if (!etkin || azHareketMi()) return undefined;
    let bitis: ReturnType<typeof setTimeout> | undefined;
    const ayril = uyeOl({
      oge: () => ref.current,
      oynat: (yeni, sure) => {
        hareketAyarla(yeni);
        clearTimeout(bitis);
        bitis = setTimeout(() => hareketAyarla(null), sure);
      },
    });
    return () => {
      ayril();
      clearTimeout(bitis);
    };
  }, [etkin, ref]);
  return hareket;
}
