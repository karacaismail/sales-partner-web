import { http, HttpResponse, type HttpHandler } from 'msw';
import type { Proje, Sema } from './tipler';
import { baglantilar, kuralSetleri, ortakHaritasi } from './veri';
import { API, baglamAl, gorebilir, yanit } from './yardimci';

export type TakipSuresi = Sema<'Baglanti'>['takip_suresi'];

/** Kural yoksa kullanılan süre. Simülasyonun takip süresi 6 aydır. */
const VARSAYILAN_SURE: TakipSuresi = { deger: 6, birim: 'ay' };

function tamSayi(deger: unknown): number | null {
  return typeof deger === 'number' && Number.isInteger(deger) && deger > 0 ? deger : null;
}

/**
 * Türün yürürlükteki kural setinden takip süresini okur.
 * Sunucu da süreyi takip süresi bloğundan alır. Ekran süreyi hesaplamaz.
 */
export function takipSuresi(proje: Proje, tur: string): TakipSuresi {
  const set = kuralSetleri.find(
    (k) => k.proje === proje && k.tur === tur && k.durum === 'yururlukte',
  );
  const blok = set?.bloklar.find((b) => b.tur === 'takip-suresi');
  const gun = tamSayi(blok?.ayarlar.gecerlilik_gun);
  if (gun !== null) return { deger: gun, birim: 'gun' };
  const ay = tamSayi(blok?.ayarlar.gecerlilik_ay);
  if (ay !== null) return { deger: ay, birim: 'ay' };
  return VARSAYILAN_SURE;
}

/** Ortağın türüne göre takip süresi. */
export function ortaginTakipSuresi(ortakKodu: string): TakipSuresi {
  const ortak = ortakHaritasi.get(ortakKodu);
  return ortak ? takipSuresi(ortak.proje, ortak.tur) : VARSAYILAN_SURE;
}

/** "2026-05-14" tarihine süre ekler. Ay sonu taşarsa ayın son günü seçilir. */
export function sureEkle(tarih: string, sure: TakipSuresi): string {
  const [yil = 0, ay = 1, gun = 1] = tarih.split('-').map(Number);
  let sonuc: Date;
  if (sure.birim === 'gun') {
    sonuc = new Date(Date.UTC(yil, ay - 1, gun + sure.deger));
  } else {
    const hedefAy = ay - 1 + sure.deger;
    const sonGun = new Date(Date.UTC(yil, hedefAy + 1, 0)).getUTCDate();
    sonuc = new Date(Date.UTC(yil, hedefAy, Math.min(gun, sonGun)));
  }
  return sonuc.toISOString().slice(0, 10);
}

export const baglantilarIsleyicileri: HttpHandler[] = [
  http.get(`${API}/baglantilar`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    return yanit({
      baglantilar: baglantilar
        .filter((x) => gorebilir(b, x.ortak_kodu))
        .map((x) => ({ ...x, takip_suresi: ortaginTakipSuresi(x.ortak_kodu) })),
    } satisfies Sema<'BaglantiListesi'>);
  }),
];
