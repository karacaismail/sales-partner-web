import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Sema } from './tipler';
import { aylikOzetler, karlilik, projesiz } from './veri';
import { API, BU_AY, personelBaglami, yanit } from './yardimci';

function kurus(sayi: number): number {
  return Math.round(sayi * 100) / 100;
}

export const karlilikIsleyicileri: HttpHandler[] = [
  http.get(`${API}/karlilik`, () => {
    const b = personelBaglami();
    if (b instanceof HttpResponse) return b;
    const satirlar = karlilik.filter((k) => k.proje === b.proje).map(projesiz);
    const ilkAy = aylikOzetler.projeler.find((p) => p.proje === b.proje)?.ay ?? BU_AY;
    const toplam: Sema<'KarlilikSatiri'> = {
      tur: 'toplam',
      tur_adi: 'Toplam',
      musteri_sayisi: satirlar.reduce((t, s) => t + s.musteri_sayisi, 0),
      ciro: kurus(satirlar.reduce((t, s) => t + s.ciro, 0)),
      ortak_maliyeti: kurus(satirlar.reduce((t, s) => t + s.ortak_maliyeti, 0)),
      sirkete_kalan: kurus(satirlar.reduce((t, s) => t + s.sirkete_kalan, 0)),
    };
    return yanit({
      donem_baslangic: ilkAy,
      donem_bitis: BU_AY,
      satirlar,
      toplam,
    } satisfies Sema<'Karlilik'>);
  }),
];
