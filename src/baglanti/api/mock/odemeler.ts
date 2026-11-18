import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { odemeTalepleri, ortakHaritasi, vergiProfilleri } from './veri';
import { API, baglamAl, gorebilir, yanit, type Baglam } from './yardimci';

type Dokum = NonNullable<Sema<'OdemeTalebi'>['dokum']>;
type BelgeDosyasi = NonNullable<Sema<'Belge'>['dosya']>;

/**
 * Örnek KDV oranı. Gerçek oranı sunucu vergi profilinden okur.
 * Gider pusulasında KDV yoktur.
 */
const KDV_ORANI = 0.2;

/**
 * Yüklenen belgeler bellekte tutulur. Anahtar ödeme talebinin numarasıdır.
 * Sayfa yenilenince silinir. Testler `yuklenenBelgeleriSifirla()` çağırır.
 */
export const yuklenenBelgeler = new Map<string, BelgeDosyasi>();

export function yuklenenBelgeleriSifirla(): void {
  yuklenenBelgeler.clear();
}

function kurus(sayi: number): number {
  return Math.round(sayi * 100) / 100;
}

/** Ortağın vergi profili. Profil yoksa şirket faturası sayılır. */
export function vergiProfiliBul(ortakKodu: string): Sema<'VergiProfili'> | undefined {
  const kod = ortakHaritasi.get(ortakKodu)?.vergi_profili_kodu;
  return vergiProfilleri.find((v) => v.kod === kod);
}

/**
 * Vergi dökümünü sunucu gibi hesaplar. Ön yüz bu hesabı yapmaz.
 * Şirket faturasında stopaj kesilmez. Diğer belgelerde oranı muhasebe belirler.
 * Oran belli değilse stopaj ve yatacak tutar boş döner.
 */
export function vergiDokumu(talep: Sema<'OdemeTalebi'>): Dokum | null {
  if (talep.odeme_bicimi !== 'nakit') return null;
  const profil = vergiProfiliBul(talep.ortak_kodu);
  const belge = profil?.belge_turu ?? 'fatura';
  const kdvOrani = belge === 'gider_pusulasi' ? null : KDV_ORANI;
  const kdv = kdvOrani === null ? null : kurus(talep.tutar * kdvOrani);
  const stopajOrani = belge === 'fatura' ? 0 : (profil?.stopaj_orani ?? null);
  const stopaj = stopajOrani === null ? null : kurus(talep.tutar * stopajOrani);
  const odenecek = stopaj === null ? null : kurus(talep.tutar + (kdv ?? 0) - stopaj);
  return {
    kdv_haric: talep.tutar,
    kdv_orani: kdvOrani,
    kdv,
    stopaj_orani: stopajOrani,
    stopaj,
    odenecek,
  };
}

/** Yüklenen belge talebin belge durumunu "geldi" yapar. */
function guncelTalep(talep: Sema<'OdemeTalebi'>): Sema<'OdemeTalebi'> {
  const yuklendi = yuklenenBelgeler.has(talep.no) && talep.belge_durumu === 'bekleniyor';
  return { ...talep, belge_durumu: yuklendi ? 'geldi' : talep.belge_durumu };
}

/** Görülebilen ödeme talepleri. Yeni ay öncedir. */
export function gorunenTalepler(b: Baglam): Sema<'OdemeTalebi'>[] {
  return odemeTalepleri
    .filter((t) => gorebilir(b, t.ortak_kodu))
    .map(guncelTalep)
    .sort((x, y) => (x.ay === y.ay ? x.no.localeCompare(y.no) : y.ay.localeCompare(x.ay)));
}

export const odemelerIsleyicileri: HttpHandler[] = [
  http.get(`${API}/odemeler`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const odemeTalepleri = gorunenTalepler(b).map((t) => ({ ...t, dokum: vergiDokumu(t) }));
    return yanit({ odeme_talepleri: odemeTalepleri } satisfies Sema<'OdemeTalebiListesi'>);
  }),
];
