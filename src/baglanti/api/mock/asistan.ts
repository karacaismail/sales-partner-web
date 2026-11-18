import { http, HttpResponse, type HttpHandler } from 'msw';
import { ayMetni, tutarMetni } from './bicim';
import { ortakOzeti, yonetimOzeti } from './ozet';
import type { Sema } from './tipler';
import { kararlar } from './veri';
import { API, baglamAl, BU_AY, hata, yanit, type Baglam } from './yardimci';

/**
 * Örnek asistan. Yapay zekâ kullanmaz.
 * Hazır sorulara sabit kurallarla cevap verir. Cevapta `uretim: 'kural'` yazar.
 * Böylece ekran örnek cevabı canlı yapay zekâ gibi göstermez.
 */
const ORTAK_ONERILERI: Sema<'AsistanOnerisi'>[] = [
  { kod: 'bu-ay-kazanc', soru: 'Bu ay ne kadar kazandım?' },
  { kod: 'odeme-tarihi', soru: 'Ödemem ne zaman yapılacak?' },
  { kod: 'sonraki-seviye', soru: 'Sonraki seviyeye ne kadar kaldı?' },
];

const YONETIM_ONERILERI: Sema<'AsistanOnerisi'>[] = [
  { kod: 'bu-ay-odeme', soru: 'Bu ay ortaklara ne ödeyeceğim?' },
  { kod: 'bekleyen-kararlar', soru: 'Hangi kararlar beni bekliyor?' },
];

function oneriler(b: Baglam): Sema<'AsistanOnerisi'>[] {
  return b.personel || !b.ortakKodu ? YONETIM_ONERILERI : ORTAK_ONERILERI;
}

function kucuk(metin: string): string {
  return metin.toLocaleLowerCase('tr-TR');
}

function cevapla(b: Baglam, soru: string): Omit<Sema<'AsistanCevabi'>, 'soru' | 'uretim'> {
  const s = kucuk(soru);
  const ayKaynagi: Sema<'AsistanKaynagi'> = {
    tur: 'ay',
    baslik: ayMetni(BU_AY),
    adres: `/hakedis/${BU_AY}`,
  };
  const adim = (arac: string, aciklama: string): Sema<'AracAdimi'> => ({
    sira: 1,
    arac,
    aciklama,
    durum: 'tamamlandi',
  });
  if (b.personel || !b.ortakKodu) {
    if (s.includes('karar')) {
      const bekleyen = kararlar.filter((k) => k.proje === b.proje && k.durum === 'bekliyor');
      return {
        cevap: `${bekleyen.length} karar sizi bekliyor. İlki: ${bekleyen[0]?.baslik ?? 'yok'}.`,
        kaynaklar: bekleyen.map((k) => ({ tur: 'belge', baslik: k.baslik, adres: k.adres })),
        adimlar: [adim('kararlari_oku', 'Bekleyen kararlar okundu.')],
      };
    }
    const ozet = yonetimOzeti(b);
    return {
      cevap: `${ayMetni(BU_AY)} ayında ortaklara ${tutarMetni(ozet.ortaklara_odenecek)} ödeyeceksiniz.`,
      kaynaklar: [ayKaynagi],
      adimlar: [adim('ozet_oku', 'Yönetim özeti okundu.')],
    };
  }
  const ozet = ortakOzeti(b.ortakKodu);
  if (s.includes('seviye')) {
    return {
      cevap:
        ozet.sonraki_seviye_kalan === null
          ? 'En üst seviyedesiniz.'
          : `Sonraki seviyeye ${tutarMetni(ozet.sonraki_seviye_kalan)} tahsilat kaldı.`,
      kaynaklar: [ayKaynagi],
      adimlar: [adim('ozet_oku', 'Bu ayın özeti okundu.')],
    };
  }
  if (s.includes('ödeme') || s.includes('ne zaman')) {
    return {
      cevap: `${ayMetni(BU_AY)} hakedişiniz ${ayMetni(ozet.odeme_tarihi.slice(0, 7))} ayının son günü ödenecek.`,
      kaynaklar: [ayKaynagi],
      adimlar: [adim('ozet_oku', 'Bu ayın özeti okundu.')],
    };
  }
  if (s.includes('kazan')) {
    return {
      cevap: `Bu ay ${tutarMetni(ozet.bu_ay_hakedis)} kazandınız.`,
      kaynaklar: [ayKaynagi],
      adimlar: [adim('ozet_oku', 'Bu ayın özeti okundu.')],
    };
  }
  return {
    cevap: 'Örnek veride bu sorunun hazır cevabı yok. Lütfen hazır sorulardan birini seçin.',
    kaynaklar: [],
    adimlar: [],
  };
}

export const asistanIsleyicileri: HttpHandler[] = [
  http.get(`${API}/asistan/oneriler`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    return yanit({ oneriler: oneriler(b) } satisfies Sema<'AsistanOneriListesi'>);
  }),

  http.post(`${API}/asistan/sor`, async ({ request }) => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const govde = (await request.json().catch(() => null)) as Partial<Sema<'AsistanSorusu'>> | null;
    const soru = govde?.soru?.trim();
    if (!soru) return hata(400, 'soru-bos', 'Lütfen bir soru yazın.');
    return yanit({ soru, uretim: 'kural', ...cevapla(b, soru) } satisfies Sema<'AsistanCevabi'>);
  }),
];
