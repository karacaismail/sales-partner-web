/**
 * HTTP asistan uyarlayıcısı.
 *
 * Sunucunun `/asistan/sor` ucunu çağırır. Yapılı cevabı port olaylarına çevirir.
 * Örnek veri açıkken cevabı MSW üzerindeki örnek asistan verir.
 * Gerçek sunucu gelince bu uyarlayıcı değişmez. MCP uyarlayıcısı için
 * `docs/kararlar/0008-asistan-mcp-uyarlayicisi.md` belgesine bakın.
 *
 * Uyarlayıcı sahte ilerleme üretmez. Yalnız sunucunun bildirdiği adımlar olay olur.
 */
import type { ApiIstemcisi } from '../../api/istemci';
import { api } from '../../api/istemci';
import type { components } from '../../api/tipler';
import type { AracAdimiOlayi, AyrintiliBittiOlayi, KipliOneri } from '../olaylar';
import { soruKipi } from '../olaylar';
import type {
  AsistanSoruSecenekleri,
  AsistanBaglami,
  AsistanOlayi,
  AsistanPortu,
  AsistanSorusu,
} from '../port';

type Cevap = components['schemas']['AsistanCevabi'];

function adimOlayi(adim: Cevap['adimlar'][number]): AracAdimiOlayi {
  return {
    tur: 'adim',
    arac: adim.arac,
    durum: adim.durum === 'hata' ? 'hata' : 'bitti',
    ozet: adim.aciklama,
    sira: adim.sira,
    girdi: adim.girdi ?? {},
    sonuc: adim.sonuc,
  };
}

/** Sunucu cevabını sıralı olaylara çevirir: adımlar, metin, kartlar, kaynaklar, bitti. */
export function cevabiOlaylaraCevir(cevap: Cevap): AsistanOlayi[] {
  const bitti: AyrintiliBittiOlayi = { tur: 'bitti', uretim: cevap.uretim, zaman: cevap.zaman };
  return [
    ...cevap.adimlar.map(adimOlayi),
    { tur: 'metin', parca: cevap.cevap },
    ...cevap.kartlar.map((kart): AsistanOlayi => ({
      tur: 'kart',
      katalogKimligi: kart.katalog_kimligi,
      veri: { baslik: kart.baslik, kaynak: kart.kaynak, zaman: kart.zaman, alanlar: kart.veri },
    })),
    ...cevap.kaynaklar.map((k): AsistanOlayi => ({
      tur: 'kaynak',
      baslik: k.baslik,
      adres: k.adres,
    })),
    bitti,
  ];
}

export function istekGovdesi(soru: AsistanSorusu): components['schemas']['AsistanSorusu'] {
  const kapsam: components['schemas']['AsistanKapsami'] = {};
  if (soru.baglam.ay) kapsam.ay = soru.baglam.ay;
  if (soru.baglam.ortakKodu) kapsam.ortak_kodu = soru.baglam.ortakKodu;
  return { soru: soru.metin, adres: soru.baglam.ekranKimligi, kip: soruKipi(soru), kapsam };
}

export function httpAsistanOlustur(istemci: ApiIstemcisi = api): AsistanPortu {
  return {
    async oneriler(baglam: AsistanBaglami): Promise<KipliOneri[]> {
      const { data } = await istemci.GET('/asistan/oneriler', {
        params: { query: { adres: baglam.ekranKimligi } },
      });
      return (data?.oneriler ?? []).map((o) => ({
        kimlik: o.kod,
        metin: o.soru,
        ...(o.kip ? { kip: o.kip } : {}),
      }));
    },

    async *sor(
      soru: AsistanSorusu,
      secenekler?: AsistanSoruSecenekleri,
    ): AsyncIterable<AsistanOlayi> {
      const { data } = await istemci.POST('/asistan/sor', {
        body: istekGovdesi(soru),
        ...(secenekler?.sinyal ? { signal: secenekler.sinyal } : {}),
      });
      if (!data) {
        throw new Error('Asistan boş cevap döndü.');
      }
      yield* cevabiOlaylaraCevir(data);
    },
  };
}
