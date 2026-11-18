import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { aylikOzetler, ortakAyi, ortakAylari, ortakHaritasi, projeOrtaklari } from './veri';
import { API, BU_AY, HATALAR, personelBaglami, yanit } from './yardimci';

const toplamHakedis = new Map<string, number>(
  aylikOzetler.ortak_toplamlari.map((o) => [
    o.ortak_kodu,
    Math.round((o.nakit_hakedis + (o.prim ?? 0)) * 100) / 100,
  ]),
);

export const ortaklarIsleyicileri: HttpHandler[] = [
  http.get(`${API}/ortaklar`, ({ request }) => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const sorgu = new URL(request.url).searchParams;
    const tur = sorgu.get('tur');
    const durum = sorgu.get('durum');
    const liste = projeOrtaklari(b.proje)
      .filter((o) => (tur === null || o.tur === tur) && (durum === null || o.durum === durum))
      .map((o) => ({
        ...o,
        toplam_hakedis: toplamHakedis.get(o.kod) ?? 0,
        bu_ay_hakedis: ortakAyi(o.kod, BU_AY)?.toplam_hakedis ?? 0,
      }));
    return yanit({ ortaklar: liste } satisfies Sema<'OrtakListesi'>);
  }),

  http.get(`${API}/ortaklar/:kod`, ({ params }) => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const ortak = ortakHaritasi.get(String(params.kod));
    if (!ortak || ortak.proje !== b.proje) return HATALAR.kayitYok();
    return yanit({
      ortak,
      toplam_hakedis: toplamHakedis.get(ortak.kod) ?? 0,
      aylar: (ortakAylari.get(ortak.kod) ?? [])
        .map((a) => ({ ay: a.ay, hakedis: a.toplam_hakedis }))
        .sort((x, y) => y.ay.localeCompare(x.ay)),
    } satisfies Sema<'OrtakAyrintisi'>);
  }),
];
