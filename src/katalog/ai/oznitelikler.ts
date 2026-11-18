import type { AiBaglami, AiEylemTuru } from './tipler';

/** DOM öznitelik adları. Kabuktaki AI katmanı bu adları okur. */
export const AI_OZNITELIK = {
  parca: 'data-katalog',
  nesne: 'data-ai-nesne',
  konu: 'data-ai-konu',
  uretim: 'data-ai-uretim',
  zaman: 'data-ai-zaman',
  eylemler: 'data-ai-eylemler',
} as const;

export type AiOznitelikleri = Partial<
  Record<(typeof AI_OZNITELIK)[keyof typeof AI_OZNITELIK], string>
>;

/**
 * Bir katalog parçasının kök öğesine yayılan öznitelikler.
 * Her parça kökünde `{...aiOznitelikleri('parca-kimligi', ai, varsayilanEylemler)}` kullanır.
 * Kayıt (nesne) yoksa yalnız parça kimliği yazılır ve AI eylemi çıkmaz.
 */
export function aiOznitelikleri(
  parca: string,
  ai?: AiBaglami,
  varsayilanEylemler: readonly AiEylemTuru[] = [],
): AiOznitelikleri {
  const oznitelikler: AiOznitelikleri = { [AI_OZNITELIK.parca]: parca };
  if (!ai || ai.kapali) return oznitelikler;
  if (ai.uretim) oznitelikler[AI_OZNITELIK.uretim] = ai.uretim;
  if (ai.veriZamani) oznitelikler[AI_OZNITELIK.zaman] = ai.veriZamani;
  if (ai.nesne) {
    oznitelikler[AI_OZNITELIK.nesne] = `${ai.nesne.tur}:${ai.nesne.kimlik}`;
    if (ai.konu) oznitelikler[AI_OZNITELIK.konu] = ai.konu;
    const eylemler = ai.eylemler ?? varsayilanEylemler;
    if (eylemler.length > 0) oznitelikler[AI_OZNITELIK.eylemler] = eylemler.join(' ');
  }
  return oznitelikler;
}

/** Bir öğeden AI bağlamını okur. Kabuk katmanı ve ekran bağlamı bunu kullanır. */
export function aiBaglaminiOku(
  oge: Element,
): (Required<Pick<AiBaglami, 'nesne'>> & AiBaglami) | null {
  const nesne = oge.getAttribute(AI_OZNITELIK.nesne);
  if (!nesne) return null;
  const ayrac = nesne.indexOf(':');
  if (ayrac < 1) return null;
  const eylemler = (oge.getAttribute(AI_OZNITELIK.eylemler) ?? '')
    .split(' ')
    .filter((e): e is AiEylemTuru => ['acikla', 'sor', 'taslak', 'ozetle'].includes(e));
  const uretim = oge.getAttribute(AI_OZNITELIK.uretim);
  return {
    nesne: { tur: nesne.slice(0, ayrac), kimlik: nesne.slice(ayrac + 1) },
    konu: oge.getAttribute(AI_OZNITELIK.konu) ?? undefined,
    uretim:
      uretim === 'kural' || uretim === 'yapay-zeka' || uretim === 'ornek' ? uretim : undefined,
    veriZamani: oge.getAttribute(AI_OZNITELIK.zaman) ?? undefined,
    eylemler,
  };
}

/** Ekrandaki bütün AI kayıtlarını sırayla döner. Asistanın ekran bağlamı (C2) budur. */
export function ekrandakiAiKayitlari(kok: ParentNode = document): AiBaglami[] {
  const sonuc: AiBaglami[] = [];
  const gorulen = new Set<string>();
  for (const oge of Array.from(kok.querySelectorAll(`[${AI_OZNITELIK.nesne}]`))) {
    const baglam = aiBaglaminiOku(oge);
    if (!baglam?.nesne) continue;
    const anahtar = `${baglam.nesne.tur}:${baglam.nesne.kimlik}`;
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    sonuc.push(baglam);
  }
  return sonuc;
}
