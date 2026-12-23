import { useCallback, useState } from 'react';
import { dokunma } from '@/tasarim/tokenlar';

/**
 * Açılan seçim listesinin yeri ve boyu.
 *
 * Küçük ekranda liste kendi kutusunu örtmemeli ve ekrandan taşmamalı. antd listenin boyunu sabit
 * tutar (256 piksel) ve yer yoksa listeyi kutunun üstüne bindirir. 320 × 480 pikselde yapışık
 * çubukların arasında bu kadar yer yoktur.
 *
 * Burada liste açılmadan önce boş yer ölçülür:
 * 1. Önce yapışık çubukların arasındaki bant denenir. Liste çubukları örtmez.
 * 2. Bantta dört seçeneklik yer yoksa ekranın tamamı kullanılır. Liste o zaman bir çubuğun üstüne
 *    açılabilir ama ekrandan taşmaz ve kutuyu yine örtmez. Kullanıcı böylece daha çok seçenek görür.
 * 3. Liste, yerin çok olduğu yöne açılır ve boyu o yere sığar. Fazla seçenek listenin içinde kayar.
 * 4. Liste kayıyorsa son görünen seçenek yarım çizilir. Böylece listenin devam ettiği görünür.
 */
export type AcilirYonu = 'bottomLeft' | 'topLeft';

export interface AcilirYerlesimi {
  placement: AcilirYonu;
  /** Seçeneklerin kaydığı alanın yüksekliği, CSS piksel. antd `listHeight` değeridir. */
  listHeight: number;
}

/** antd listesinin varsayılan en büyük yüksekliği. Geniş ekranda değişmez. */
export const EN_BUYUK_LISTE = 256;
/** Kutunun kenarı ile liste arasındaki boşluk ve listenin kendi dolgusu, CSS piksel. */
const KUTU_ARALIGI = 4;
const LISTE_DOLGUSU = 8;
/** Liste ile ekranın ya da çubuğun kenarı arasında kalan pay. */
const KENAR_PAYI = 4;
/** Bantta en az bu kadar seçenek sığmalı. Sığmazsa ekranın tamamı kullanılır. */
const EN_AZ_SECENEK = 4;

export interface YerlesimGirdisi {
  /** Seçim kutusunun ekrandaki üst ve alt kenarı. */
  kutu: { ust: number; alt: number };
  /** Yapışık çubukların arasındaki boş bant. */
  bant: { ust: number; alt: number };
  /** Ekranın görünen yüksekliği. Klavye açıksa klavyenin üstünde kalan alan. */
  ekranYuksekligi: number;
  secenekSayisi: number;
  /** Bir seçeneğin yüksekliği. Dokunma alanı kadardır. */
  secenekBoyu: number;
}

function sigdir(yer: number, girdi: YerlesimGirdisi): number {
  const { secenekSayisi, secenekBoyu } = girdi;
  const tamami = secenekSayisi * secenekBoyu;
  const enCok = Math.min(EN_BUYUK_LISTE, tamami);
  const kullanilir = yer - KUTU_ARALIGI - LISTE_DOLGUSU - KENAR_PAYI;
  if (kullanilir >= enCok) return enCok;
  // Liste kayacak. Son görünen seçenek yarım kalsın diye boy "tam sayı + yarım" seçeneğe yuvarlanır.
  const sigan = Math.floor(kullanilir / secenekBoyu - 0.5) + 0.5;
  return Math.max(secenekBoyu, Math.min(enCok, sigan * secenekBoyu));
}

/** Boş yere göre listenin yönünü ve boyunu hesaplar. Yan etkisi yoktur. */
export function acilirYerlesimiHesapla(girdi: YerlesimGirdisi): AcilirYerlesimi {
  const { kutu, bant, ekranYuksekligi, secenekSayisi, secenekBoyu } = girdi;
  const istenen = Math.min(EN_BUYUK_LISTE, secenekSayisi * secenekBoyu);
  const enAz =
    Math.min(EN_AZ_SECENEK, secenekSayisi) * secenekBoyu +
    KUTU_ARALIGI +
    LISTE_DOLGUSU +
    KENAR_PAYI;
  let ust = kutu.ust - bant.ust;
  let alt = bant.alt - kutu.alt;
  if (Math.max(ust, alt) < enAz) {
    ust = kutu.ust;
    alt = ekranYuksekligi - kutu.alt;
  }
  const gereken = istenen + KUTU_ARALIGI + LISTE_DOLGUSU + KENAR_PAYI;
  // Aşağıda yer varsa liste aşağı açılır. Yoksa yerin çok olduğu yöne açılır.
  const asagi = alt >= gereken || alt >= ust;
  return {
    placement: asagi ? 'bottomLeft' : 'topLeft',
    listHeight: sigdir(asagi ? alt : ust, girdi),
  };
}

/**
 * Kabuğun yapışık çubukları `data-kabuk-cubugu="ust"` ya da `"alt"` taşır.
 * Bant bu çubukların arasında kalan yerdir. Çubuk yoksa bant ekranın tamamıdır.
 * Kutu bir çekmecenin ya da pencerenin içindeyse çubuklar perdenin arkasındadır ve sayılmaz.
 */
function bantiOlc(kutu: Element, ekranYuksekligi: number): { ust: number; alt: number } {
  let ust = 0;
  let alt = ekranYuksekligi;
  if (kutu.closest('.ant-drawer, .ant-modal')) return { ust, alt };
  for (const cubuk of Array.from(document.querySelectorAll('[data-kabuk-cubugu]'))) {
    const konum = getComputedStyle(cubuk).position;
    if (konum !== 'sticky' && konum !== 'fixed') continue;
    const k = cubuk.getBoundingClientRect();
    if (k.height === 0) continue;
    if (cubuk.getAttribute('data-kabuk-cubugu') === 'alt') {
      alt = Math.min(alt, k.top);
    } else if (k.top <= 1) {
      // Yapışık çubuk yalnız ekranın üstüne yapışmışken yer tutar.
      ust = Math.max(ust, k.bottom);
    }
  }
  return { ust, alt };
}

/** Görünen alanın yüksekliği. Ekran klavyesi açıksa klavyenin üstünde kalan alan. */
function gorunenYukseklik(): number {
  return window.visualViewport?.height ?? window.innerHeight;
}

const VARSAYILAN: AcilirYerlesimi = { placement: 'bottomLeft', listHeight: EN_BUYUK_LISTE };

/**
 * Seçim kutusunun açılır listesini boş yere sığdırır.
 * `olc` liste açılmadan hemen önce çağrılır. Dönen değerler antd Select'e verilir.
 */
export function useAcilirYerlesimi(): {
  yerlesim: AcilirYerlesimi;
  olc: (kutuKimligi: string | undefined, secenekSayisi: number) => void;
} {
  const [yerlesim, yerlesimAyarla] = useState<AcilirYerlesimi>(VARSAYILAN);
  const olc = useCallback((kutuKimligi: string | undefined, secenekSayisi: number) => {
    if (typeof document === 'undefined' || !kutuKimligi) return;
    const giris = document.getElementById(kutuKimligi);
    const kutu = giris?.closest('.ant-select') ?? giris;
    if (!kutu) return;
    const k = kutu.getBoundingClientRect();
    // Ölçülemeyen kutu (örneğin test ortamı) varsayılan yerleşimde kalır.
    if (k.height === 0) return;
    const ekranYuksekligi = gorunenYukseklik();
    const yeni = acilirYerlesimiHesapla({
      kutu: { ust: k.top, alt: k.bottom },
      bant: bantiOlc(kutu, ekranYuksekligi),
      ekranYuksekligi,
      secenekSayisi: Math.max(1, secenekSayisi),
      secenekBoyu: dokunma.alanInce,
    });
    yerlesimAyarla((onceki) =>
      onceki.placement === yeni.placement && onceki.listHeight === yeni.listHeight ? onceki : yeni,
    );
  }, []);
  return { yerlesim, olc };
}
