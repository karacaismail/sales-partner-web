import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { kuralBloklari, kuralSetleri, projesiz } from './veri';
import { API, hata, HATALAR, personelBaglami, yanit } from './yardimci';

export const kurallarIsleyicileri: HttpHandler[] = [
  http.get(`${API}/turler/:tur/kurallar/:surum`, ({ params }) => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const surum = Number(params.surum);
    if (!Number.isInteger(surum) || surum < 1) {
      return hata(400, 'surum-gecersiz', 'Sürüm numarası 1 ya da daha büyük bir tam sayı olmalı.');
    }
    const kural = kuralSetleri.find(
      (k) => k.proje === b.proje && k.tur === String(params.tur) && k.surum === surum,
    );
    if (!kural) return HATALAR.kayitYok();
    return yanit(projesiz(kural) satisfies Sema<'KuralSeti'>);
  }),

  http.get(`${API}/kural-bloklari`, () => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    return yanit({ bloklar: kuralBloklari } satisfies Sema<'KuralBloguKatalogu'>);
  }),
];
