import { http, HttpResponse, type HttpHandler } from 'msw';
import type { MusteriKaydi, Sema } from './tipler';
import { hakedisKayitlari, musteriHaritasi, musteriler, musteriOdemeleri, projesi } from './veri';
import { API, baglamAl, hata, HATALAR, yanit, type Baglam } from './yardimci';

/** Ortak kendi kapattığı ya da tanıştırdığı müşteriyi görür. Personel projenin bütün müşterilerini görür. */
function gorebilir(b: Baglam, m: MusteriKaydi): boolean {
  if (b.personel) return m.proje === b.proje;
  return m.kapatan_kodu === b.ortakKodu || m.tanistiran_kodu === b.ortakKodu;
}

function hakedisToplamlari(b: Baglam): Map<string, number> {
  const toplam = new Map<string, number>();
  for (const s of hakedisKayitlari) {
    const uygun = b.personel ? projesi(s.ortak_kodu) === b.proje : s.ortak_kodu === b.ortakKodu;
    if (uygun) toplam.set(s.musteri_kodu, (toplam.get(s.musteri_kodu) ?? 0) + s.hakedis);
  }
  return toplam;
}

const DURUMLAR = new Set(['aktif', 'ayrildi', 'iade']);

export const musterilerIsleyicileri: HttpHandler[] = [
  http.get(`${API}/musteriler`, ({ request }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const durum = new URL(request.url).searchParams.get('durum');
    if (durum !== null && !DURUMLAR.has(durum)) {
      return hata(400, 'durum-gecersiz', 'Durum aktif, ayrildi ya da iade olmalı.');
    }
    const toplamlar = hakedisToplamlari(b);
    const liste = musteriler
      .filter((m) => gorebilir(b, m) && (durum === null || m.durum === durum))
      .map((m) => ({
        ...m,
        toplam_hakedis: Math.round((toplamlar.get(m.kod) ?? 0) * 100) / 100,
      }));
    return yanit({ musteriler: liste } satisfies Sema<'MusteriListesi'>);
  }),

  http.get(`${API}/musteriler/:kod/odemeler`, ({ params }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const musteri = musteriHaritasi.get(String(params.kod));
    if (!musteri || !gorebilir(b, musteri)) return HATALAR.kayitYok();
    const odemeler = musteriOdemeleri
      .filter((o) => o.musteri_kodu === musteri.kod)
      .map((o) => ({ ...o, ay: o.tarih.slice(0, 7) }))
      .sort((x, y) => x.tarih.localeCompare(y.tarih));
    return yanit({ odemeler } satisfies Sema<'MusteriOdemeListesi'>);
  }),
];
