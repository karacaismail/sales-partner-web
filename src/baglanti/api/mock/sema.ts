import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { kuralBloklari, turler } from './veri';
import { API, baglamAl, HATALAR, yanit } from './yardimci';

/** Şemalar gizli değildir. Oturumu olan her kullanıcı okur. */
export const semaIsleyicileri: HttpHandler[] = [
  http.get(`${API}/sema/ortak-turu/:tur`, ({ params }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const tur = turler.find((t) => t.kod === String(params.tur));
    if (!tur) return HATALAR.kayitYok();
    return yanit({ tur: tur.kod, sema: tur.alan_semasi } satisfies Sema<'SemaBelgesi'>);
  }),

  http.get(`${API}/sema/kural-blogu/:tur`, ({ params }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const blok = kuralBloklari.find((k) => k.tur === String(params.tur));
    if (!blok) return HATALAR.kayitYok();
    return yanit({ tur: blok.tur, sema: blok.ayar_semasi } satisfies Sema<'SemaBelgesi'>);
  }),
];
