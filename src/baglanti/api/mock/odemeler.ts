import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { odemeTalepleri } from './veri';
import { API, baglamAl, gorebilir, yanit, type Baglam } from './yardimci';

/** Görülebilen ödeme talepleri. Yeni ay öncedir. */
export function gorunenTalepler(b: Baglam): Sema<'OdemeTalebi'>[] {
  return odemeTalepleri
    .filter((t) => gorebilir(b, t.ortak_kodu))
    .sort((x, y) => (x.ay === y.ay ? x.no.localeCompare(y.no) : y.ay.localeCompare(x.ay)));
}

export const odemelerIsleyicileri: HttpHandler[] = [
  http.get(`${API}/odemeler`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    return yanit({ odeme_talepleri: gorunenTalepler(b) } satisfies Sema<'OdemeTalebiListesi'>);
  }),
];
