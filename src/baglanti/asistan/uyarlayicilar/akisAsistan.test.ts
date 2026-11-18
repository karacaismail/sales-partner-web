// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { istemciOlustur } from '../../api/istemci';
import type { SiraliAsistanOlayi } from '../port';
import { akisCalismasiOlustur } from './akisAsistan';

/**
 * Kabul cümlesi: Sunucu akış göndermezse uyarlayıcı olayları yoklamayla alır.
 * Her yoklama son sıradan sonrasını ister. Aynı sıra iki kez verilmez.
 * Yoklama `bitti` olayında ya da sunucu bitti deyince durur.
 */
const api = istemciOlustur('http://localhost/api/v1');

type Yanit = { olaylar: unknown[]; bitti: boolean };

function sahteSunucu(yanitlar: Yanit[]) {
  const istekler: { sonra: string | null; accept: string | null }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (istek: Request) => {
      const adres = new URL(istek.url);
      istekler.push({
        sonra: adres.searchParams.get('sonra'),
        accept: istek.headers.get('Accept'),
      });
      const govde = yanitlar.shift() ?? { olaylar: [], bitti: true };
      return Response.json(govde);
    }),
  );
  return istekler;
}

async function topla(akis: AsyncIterable<SiraliAsistanOlayi>) {
  const gelen: SiraliAsistanOlayi[] = [];
  for await (const olay of akis) gelen.push(olay);
  return gelen;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('akış uyarlayıcısında yoklama', () => {
  it('olayları sırayla verir ve bitti olayında durur', async () => {
    const istekler = sahteSunucu([
      {
        olaylar: [
          { sira: 1, tur: 'calisma_basladi', calisma_kodu: 'c-1' },
          { sira: 2, tur: 'metin', parca: 'Merhaba' },
        ],
        bitti: false,
      },
      {
        olaylar: [
          { sira: 2, tur: 'metin', parca: 'Merhaba' },
          { sira: 3, tur: 'bitti', bitti: { sonuc: 'tamam' } },
        ],
        bitti: true,
      },
    ]);
    const calisma = akisCalismasiOlustur(api, { tasima: 'yoklama' });
    const gelen = await topla(calisma.devamEt('c-1', 0));
    expect(gelen.map((o) => o.sira)).toEqual([1, 2, 3]);
    expect(istekler.map((i) => i.sonra)).toEqual(['0', '2']);
    expect(istekler.every((i) => i.accept === 'application/json')).toBe(true);
  });

  it('sayfa yenilenince son sıradan sonrasını ister', async () => {
    const istekler = sahteSunucu([
      { olaylar: [{ sira: 5, tur: 'bitti', bitti: { sonuc: 'durduruldu' } }], bitti: true },
    ]);
    const calisma = akisCalismasiOlustur(api, { tasima: 'yoklama' });
    const gelen = await topla(calisma.devamEt('c-1', 4));
    expect(gelen.map((o) => o.sira)).toEqual([5]);
    expect(istekler[0]?.sonra).toBe('4');
  });

  it('sunucu bitti deyince olay olmasa da durur', async () => {
    sahteSunucu([{ olaylar: [], bitti: true }]);
    const calisma = akisCalismasiOlustur(api, { tasima: 'yoklama' });
    expect(await topla(calisma.devamEt('c-1', 0))).toEqual([]);
  });

  it('akış istenip liste gelirse yoklamaya geçer', async () => {
    const istekler = sahteSunucu([
      { olaylar: [], bitti: false },
      { olaylar: [{ sira: 1, tur: 'bitti', bitti: { sonuc: 'tamam' } }], bitti: true },
    ]);
    const calisma = akisCalismasiOlustur(api, { tasima: 'akis' });
    const gelen = await topla(calisma.devamEt('c-1', 0));
    expect(gelen.map((o) => o.sira)).toEqual([1]);
    expect(istekler.map((i) => i.accept)).toEqual(['text/event-stream', 'application/json']);
  });
});
