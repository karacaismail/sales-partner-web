import { http, HttpResponse, type HttpHandler } from 'msw';
import { odemeTarihi } from './bicim';
import type { Sema } from './tipler';
import {
  aylikOzetler,
  hakedisHaritasi,
  hakedisSatiri,
  kadrolu,
  oduller,
  ortakAyi,
  ortakAylari,
  ortakSatirlari,
  projeAySatirlari,
  projesi,
} from './veri';
import {
  API,
  ayDurumu,
  aySorgusu,
  baglamAl,
  gorebilir,
  HATALAR,
  yanit,
  type Baglam,
} from './yardimci';

function personelAyi(b: Baglam, ay: string): Sema<'Ay'> {
  const kayit = aylikOzetler.projeler.find((p) => p.proje === b.proje && p.ay === ay);
  return {
    ay,
    toplam_hakedis: kayit?.ortaklara_odenecek ?? 0,
    satir_sayisi: projeAySatirlari.get(`${b.proje}|${ay}`)?.length ?? 0,
    odeme_tarihi: odemeTarihi(ay),
    durum: ayDurumu(ay),
  };
}

function ortakAyiOzeti(ortakKodu: string, ay: string): Sema<'Ay'> {
  const kayit = ortakAyi(ortakKodu, ay);
  return {
    ay,
    toplam_hakedis: kayit?.toplam_hakedis ?? 0,
    satir_sayisi: kayit?.satir_sayisi ?? 0,
    odeme_tarihi: odemeTarihi(ay),
    durum: ayDurumu(ay),
  };
}

export const hakedisIsleyicileri: HttpHandler[] = [
  http.get(`${API}/hakedis/aylar`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const aylar =
      b.personel || !b.ortakKodu
        ? aylikOzetler.projeler.filter((p) => p.proje === b.proje).map((p) => personelAyi(b, p.ay))
        : (ortakAylari.get(b.ortakKodu) ?? []).map((a) => ortakAyiOzeti(a.ortak_kodu, a.ay));
    aylar.sort((x, y) => y.ay.localeCompare(x.ay));
    return yanit({ aylar } satisfies Sema<'AyListesi'>);
  }),

  http.get(`${API}/hakedis/prim`, ({ request }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const ay = new URL(request.url).searchParams.get('ay');
    const satirlar = kadrolu.filter(
      (k) => gorebilir(b, k.ortak_kodu) && (ay === null || k.ay === ay),
    );
    return yanit({ satirlar } satisfies Sema<'KadroluListesi'>);
  }),

  http.get(`${API}/hakedis/oduller`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    return yanit({
      oduller: oduller.filter((x) => gorebilir(b, x.ortak_kodu)),
    } satisfies Sema<'OdulListesi'>);
  }),

  http.get(`${API}/hakedis/:id/aciklama`, ({ params }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const kayit = hakedisHaritasi.get(String(params.id));
    // Başkasının satırı için 404 döner. Böylece kaydın varlığı da sızmaz.
    if (!kayit || !gorebilir(b, kayit.ortak_kodu)) return HATALAR.kayitYok();
    const satir = hakedisSatiri(kayit);
    return yanit({
      satir,
      ozet_cumlesi: satir.iz.at(-1)?.aciklama ?? '',
      iz: satir.iz,
    } satisfies Sema<'HakedisAciklamasi'>);
  }),

  http.get(`${API}/hakedis`, ({ request }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const adres = new URL(request.url);
    const ay = aySorgusu(adres);
    if (!ay) return HATALAR.ayGecersiz();
    let kayitlar;
    let ayOzeti: Sema<'Ay'>;
    if (b.personel || !b.ortakKodu) {
      const ortak = adres.searchParams.get('ortak');
      kayitlar = (projeAySatirlari.get(`${b.proje}|${ay}`) ?? []).filter(
        (s) => !ortak || s.ortak_kodu === ortak,
      );
      ayOzeti = ortak && projesi(ortak) === b.proje ? ortakAyiOzeti(ortak, ay) : personelAyi(b, ay);
    } else {
      // Ortağın süzgeci yok sayılır. Ortak yalnız kendi satırlarını alır.
      kayitlar = (ortakSatirlari.get(b.ortakKodu) ?? []).filter((s) => s.ay === ay);
      ayOzeti = ortakAyiOzeti(b.ortakKodu, ay);
    }
    return yanit({
      ay: ayOzeti,
      satirlar: kayitlar.map(hakedisSatiri),
    } satisfies Sema<'HakedisAyi'>);
  }),
];
