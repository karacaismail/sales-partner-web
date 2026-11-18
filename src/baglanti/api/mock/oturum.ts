import { http, HttpResponse, type HttpHandler } from 'msw';
import { oturumuAc, oturumuKapat, ornekOturum } from './oturumDurumu';
import type { Sema } from './tipler';
import { API, baglamAl, bosYanit, hata, yanit } from './yardimci';

export const oturumIsleyicileri: HttpHandler[] = [
  http.get(`${API}/oturum`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    return yanit(b.oturum);
  }),

  http.post(`${API}/oturum`, async ({ request }) => {
    const govde = (await request.json().catch(() => null)) as Partial<
      Sema<'OturumAcIstegi'>
    > | null;
    if (!govde?.eposta || !govde.parola) {
      return hata(401, 'giris-hatali', 'E-posta ya da parola eksik. Lütfen ikisini de yazın.');
    }
    oturumuAc(govde.eposta);
    return yanit(ornekOturum());
  }),

  http.delete(`${API}/oturum`, () => {
    oturumuKapat();
    return bosYanit();
  }),
];
