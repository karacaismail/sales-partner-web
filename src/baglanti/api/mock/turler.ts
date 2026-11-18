import { http, HttpResponse, type HttpHandler } from 'msw';
import type { OrtakTuruKaydi, Proje, Sema } from './tipler';
import { kuralSetleri, projeOrtaklari, turler } from './veri';
import { API, HATALAR, personelBaglami, yanit } from './yardimci';

/** Türün projedeki kural sürümleri. Yeni sürüm öncedir. */
export function turunKurallari(proje: Proje, tur: string): Sema<'KuralSetiOzeti'>[] {
  return kuralSetleri
    .filter((k) => k.proje === proje && k.tur === tur)
    .sort((x, y) => y.surum - x.surum)
    .map((k) => ({
      tur: k.tur,
      surum: k.surum,
      durum: k.durum,
      yururluk_tarihi: k.yururluk_tarihi,
      aciklama: k.aciklama,
    }));
}

function turTamamla(proje: Proje, tur: OrtakTuruKaydi): Sema<'OrtakTuru'> {
  const gecerli = turunKurallari(proje, tur.kod).find((k) => k.durum === 'yururlukte');
  return {
    ...tur,
    gecerli_kural_seti: gecerli ?? tur.gecerli_kural_seti,
    ortak_sayisi: projeOrtaklari(proje).filter((o) => o.tur === tur.kod).length,
  };
}

export const turlerIsleyicileri: HttpHandler[] = [
  http.get(`${API}/turler`, () => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    return yanit({
      turler: turler.map((t) => turTamamla(b.proje, t)),
    } satisfies Sema<'OrtakTuruListesi'>);
  }),

  http.get(`${API}/turler/:tur`, ({ params }) => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const tur = turler.find((t) => t.kod === String(params.tur));
    if (!tur) return HATALAR.kayitYok();
    return yanit({
      tur: turTamamla(b.proje, tur),
      kural_setleri: turunKurallari(b.proje, tur.kod),
    } satisfies Sema<'OrtakTuruAyrintisi'>);
  }),
];
