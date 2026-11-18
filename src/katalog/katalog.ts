/**
 * Bileşen kataloğu kaydı.
 *
 * Her katalog parçası kendi klasöründe bir `tanim.ts` dosyası taşır.
 * Bu dosya parçanın sabit kimliğini, amacını ve kurallarını anlatır.
 * Kayıt bu dosyaları kendiliğinden toplar. Yeni parça bu dosyayı düzenlemez.
 *
 * Yapay zekâ yüzeyleri yalnız bu kayıttaki kimlikleri çizebilir.
 */

export interface KatalogTanimi {
  /** Sabit kimlik, örneğin `tutar-cumlesi`. Değişmez. */
  kimlik: string;
  /** Bileşenin adı, örneğin `TutarCumlesi`. */
  ad: string;
  /** Yalın amaç cümlesi. */
  amac: string;
  /** Aldığı verinin kısa açıklaması (prop adı → açıklama). */
  ozellikler: Record<string, string>;
  /** Telefonda nasıl görünür? */
  telefon: string;
  /** Masaüstünde nasıl görünür? */
  masaustu: string;
  /** Erişilebilirlik notları. */
  erisilebilirlik: string[];
}

const tanimlar = import.meta.glob<KatalogTanimi>('./**/tanim.ts', {
  eager: true,
  import: 'tanim',
});

export const KATALOG: readonly KatalogTanimi[] = Object.values(tanimlar).sort((a, b) =>
  a.kimlik.localeCompare(b.kimlik),
);

export function katalogParcasi(kimlik: string): KatalogTanimi | undefined {
  return KATALOG.find((parca) => parca.kimlik === kimlik);
}
