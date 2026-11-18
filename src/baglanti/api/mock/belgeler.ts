import { http, HttpResponse, type HttpHandler } from 'msw';
import { ayMetni, tutarMetni } from './bicim';
import { gorunenTalepler } from './odemeler';
import type { Sema } from './tipler';
import { ortakHaritasi, vergiProfilleri } from './veri';
import { API, baglamAl, yanit } from './yardimci';

const BELGE_ADLARI: Record<Sema<'BelgeTuru'>, string> = {
  fatura: 'fatura',
  serbest_meslek_makbuzu: 'serbest meslek makbuzu',
  gider_pusulasi: 'gider pusulası',
  bordro: 'bordro',
  yok: 'belge',
};

export const belgelerIsleyicileri: HttpHandler[] = [
  http.get(`${API}/belgeler`, () => {
    const b = baglamAl();
    if (b instanceof HttpResponse) return b;
    const belgeler: Sema<'Belge'>[] = [];
    for (const talep of gorunenTalepler(b)) {
      if (talep.belge_durumu === 'gerekmiyor') continue;
      const profilKodu = ortakHaritasi.get(talep.ortak_kodu)?.vergi_profili_kodu;
      const tur = vergiProfilleri.find((v) => v.kod === profilKodu)?.belge_turu ?? 'fatura';
      if (tur === 'yok' || tur === 'bordro') continue;
      const kesilmeli = talep.belge_durumu === 'bekleniyor';
      belgeler.push({
        no: `BL-${talep.no.slice(3)}`,
        odeme_talebi_no: talep.no,
        tur,
        ay: talep.ay,
        tutar: talep.tutar,
        durum: kesilmeli ? 'kesilmeli' : talep.durum === 'odendi' ? 'onaylandi' : 'yuklendi',
        son_tarih: talep.odeme_tarihi,
        aciklama: kesilmeli
          ? `${ayMetni(talep.ay)} için ${tutarMetni(talep.tutar)} tutarında ${BELGE_ADLARI[tur]} kesin.`
          : 'Belgeniz bize ulaştı.',
      });
    }
    return yanit({ belgeler } satisfies Sema<'BelgeListesi'>);
  }),
];
