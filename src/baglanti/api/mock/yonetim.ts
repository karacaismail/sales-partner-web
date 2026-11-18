import { http, HttpResponse, type HttpHandler } from 'msw';
import type { AyKapanisiKaydi, Proje, Sema } from './tipler';
import { ayKapanislari, kararlar, meta, odemeTalepleri, projesi, projesiz } from './veri';
import { AY_DESENI } from './bicim';
import { API, baglamAl, hata, HATALAR, personelBaglami, yanit } from './yardimci';

/** Başlatılan kapanışlar bellekte tutulur. Sayfa yenilenince silinir. */
const degisenKapanislar = new Map<string, AyKapanisiKaydi>();

export function ayKapanisiBul(proje: Proje, ay: string): AyKapanisiKaydi | undefined {
  return (
    degisenKapanislar.get(`${proje}|${ay}`) ??
    ayKapanislari.find((k) => k.proje === proje && k.ay === ay)
  );
}

/** Testler her testten sonra çağırabilir. */
export function ayKapanislariniSifirla(): void {
  degisenKapanislar.clear();
}

export const yonetimIsleyicileri: HttpHandler[] = [
  http.get(`${API}/yonetim/kararlar`, () => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const liste = kararlar
      .filter((k) => k.proje === b.proje)
      .map(projesiz)
      .sort((x, y) =>
        x.durum === y.durum ? x.no.localeCompare(y.no) : x.durum === 'bekliyor' ? -1 : 1,
      );
    return yanit({ kararlar: liste } satisfies Sema<'KararListesi'>);
  }),

  http.get(`${API}/yonetim/ay-kapanisi/:ay`, ({ params }) => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const ay = String(params.ay);
    if (!AY_DESENI.test(ay)) return HATALAR.ayGecersiz();
    const kapanis = ayKapanisiBul(b.proje, ay);
    if (!kapanis) return HATALAR.kayitYok();
    return yanit(projesiz(kapanis) satisfies Sema<'AyKapanisi'>);
  }),

  http.post(`${API}/ay-kapanisi/:ay/baslat`, ({ params }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    if (b.rol !== 'sahip') {
      return hata(403, 'yalniz-sahip', 'Ay kapanışını yalnız Sahip rolü başlatabilir.');
    }
    const ay = String(params.ay);
    if (!AY_DESENI.test(ay)) return HATALAR.ayGecersiz();
    const kapanis = ayKapanisiBul(b.proje, ay);
    if (!kapanis) return HATALAR.kayitYok();
    if (kapanis.durum !== 'acik') {
      return hata(409, 'ay-acik-degil', 'Bu ayın kapanışı daha önce başladı.');
    }
    if (!kapanis.kapatilabilir) {
      return hata(409, 'ay-kapatilamaz', kapanis.engeller[0] ?? 'Bu ay şimdi kapatılamaz.');
    }
    const yeni: AyKapanisiKaydi = {
      ...kapanis,
      durum: 'on_kapanis',
      kapatilabilir: false,
      baslatan: b.oturum.kullanici.ad,
      baslatma_tarihi: meta.bugun,
    };
    degisenKapanislar.set(`${b.proje}|${ay}`, yeni);
    return yanit(projesiz(yeni) satisfies Sema<'AyKapanisi'>);
  }),

  http.get(`${API}/yonetim/odemeler`, ({ request }) => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const ay = new URL(request.url).searchParams.get('ay');
    if (ay !== null && !AY_DESENI.test(ay)) return HATALAR.ayGecersiz();
    const liste = odemeTalepleri
      .filter((t) => projesi(t.ortak_kodu) === b.proje && (ay === null || t.ay === ay))
      .sort((x, y) => (x.ay === y.ay ? x.no.localeCompare(y.no) : y.ay.localeCompare(x.ay)));
    return yanit({ odeme_talepleri: liste } satisfies Sema<'OdemeTalebiListesi'>);
  }),
];
