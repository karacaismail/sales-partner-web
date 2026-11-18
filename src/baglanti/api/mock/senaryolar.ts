import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { senaryolar } from './veri';
import { API, hata, HATALAR, personelBaglami, yanit } from './yardimci';

export const senaryolarIsleyicileri: HttpHandler[] = [
  http.get(`${API}/senaryolar`, () => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    return yanit({
      senaryolar: senaryolar
        .filter((s) => s.proje === b.proje)
        .map((s) => ({
          no: s.no,
          baslik: s.baslik,
          durum: s.durum,
          tur: s.tur,
          ozet_cumlesi: s.ozet_cumlesi,
        })),
    } satisfies Sema<'SenaryoListesi'>);
  }),

  http.get(`${API}/senaryolar/:no`, ({ params }) => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const senaryo = senaryolar.find((s) => s.no === String(params.no) && s.proje === b.proje);
    if (!senaryo) return HATALAR.kayitYok();
    return yanit(senaryo satisfies Sema<'Senaryo'>);
  }),

  // Örnek veride hesap motoru yoktur. Yeni senaryo çalıştırılamaz.
  http.post(`${API}/senaryolar`, () => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    return hata(501, 'ornek-veride-yok', 'Örnek veride yeni senaryo çalıştırılamaz.');
  }),
];
