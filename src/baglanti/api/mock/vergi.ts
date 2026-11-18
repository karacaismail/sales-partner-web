import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Proje, Sema } from './tipler';
import { ortaklar, vergiProfilleri } from './veri';
import { vergiProfiliAyrintisi } from './yonetim';
import { API, personelBaglami, yanit } from './yardimci';

function ortakSayisi(proje: Proje, kod: string): number {
  return ortaklar.filter((o) => o.proje === proje && o.vergi_profili_kodu === kod).length;
}

/** Vergi profillerini yasal biçim, KDV oranı ve ortak sayısıyla döner. Yalnız yönetim ekibi görür. */
export const vergiIsleyicileri: HttpHandler[] = [
  http.get(`${API}/vergi/profiller`, () => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const profiller = vergiProfilleri.map((p) =>
      vergiProfiliAyrintisi(p, ortakSayisi(b.proje, p.kod)),
    );
    return yanit({ profiller } satisfies Sema<'VergiProfiliListesi'>);
  }),
];
