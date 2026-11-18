import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { baglantilar } from './veri';
import { API, baglamAl, gorebilir, yanit } from './yardimci';

export const baglantilarIsleyicileri: HttpHandler[] = [
  http.get(`${API}/baglantilar`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    return yanit({
      baglantilar: baglantilar.filter((x) => gorebilir(b, x.ortak_kodu)),
    } satisfies Sema<'BaglantiListesi'>);
  }),
];
