import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { vergiProfilleri } from './veri';
import { API, personelBaglami, yanit } from './yardimci';

export const vergiIsleyicileri: HttpHandler[] = [
  http.get(`${API}/vergi/profiller`, () => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    return yanit({ profiller: vergiProfilleri } satisfies Sema<'VergiProfiliListesi'>);
  }),
];
