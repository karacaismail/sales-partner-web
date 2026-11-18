import { beforeEach, describe, expect, it } from 'vitest';
import { konusmaDeposu } from './konusmaDeposu';

/** Kabul cümlesi: Konuşmalar sayfa değişince kaybolmaz. Yeni konuşma açılabilir ve seçilebilir. */
describe('konusmaDeposu', () => {
  beforeEach(() => konusmaDeposu.sifirla());

  it('boş bir konuşmayla başlar ve kip "sor" olur', () => {
    const d = konusmaDeposu.durum();
    expect(d.konusmalar).toHaveLength(1);
    expect(d.kip).toBe('sor');
    expect(d.aktifKimlik).toBe(d.konusmalar[0]?.kimlik);
  });

  it('soru ekleyince kullanıcı ve bekleyen asistan mesajı oluşur', () => {
    const kimlik = konusmaDeposu.soruEkle('Bu ay ne kadar kazandım?', 'sor');
    const mesajlar = konusmaDeposu.durum().konusmalar[0]?.mesajlar ?? [];
    expect(mesajlar.map((m) => [m.rol, m.durum])).toEqual([
      ['kullanici', 'tamam'],
      ['asistan', 'bekliyor'],
    ]);
    expect(mesajlar[1]?.kimlik).toBe(kimlik);
  });

  it('cevabı günceller ve mesajı bitirir', () => {
    const kimlik = konusmaDeposu.soruEkle('Soru', 'sor');
    konusmaDeposu.cevapGuncelle(kimlik, (c) => ({ ...c, metin: 'Cevap' }));
    konusmaDeposu.mesajDurumu(kimlik, 'tamam');
    const m = konusmaDeposu.durum().konusmalar[0]?.mesajlar[1];
    expect(m?.cevap?.metin).toBe('Cevap');
    expect(m?.durum).toBe('tamam');
  });

  it('yeni konuşma açar ve eskisine dönebilir', () => {
    konusmaDeposu.soruEkle('İlk', 'sor');
    const ilk = konusmaDeposu.durum().aktifKimlik;
    konusmaDeposu.yeniKonusma();
    expect(konusmaDeposu.durum().konusmalar).toHaveLength(2);
    expect(konusmaDeposu.durum().aktifKimlik).not.toBe(ilk);
    konusmaDeposu.konusmaSec(ilk);
    expect(konusmaDeposu.durum().aktifKimlik).toBe(ilk);
  });

  it('boş konuşma varken yeni konuşma açmaz', () => {
    konusmaDeposu.yeniKonusma();
    expect(konusmaDeposu.durum().konusmalar).toHaveLength(1);
  });

  it('kipi değiştirir', () => {
    konusmaDeposu.kipSec('ara');
    expect(konusmaDeposu.durum().kip).toBe('ara');
  });

  it('oturum değişince konuşmaları siler ve geç gelen cevabı yazmaz', () => {
    konusmaDeposu.oturumAyarla('murat|istoc|sahip');
    const kimlik = konusmaDeposu.soruEkle('Bu ay ne ödeyeceğim?', 'sor');
    konusmaDeposu.oturumAyarla('ayse|istoc|ortak');
    konusmaDeposu.cevapGuncelle(kimlik, (c) => ({ ...c, metin: 'Gizli tutar' }));
    const d = konusmaDeposu.durum();
    expect(d.oturum).toBe('ayse|istoc|ortak');
    expect(d.konusmalar).toHaveLength(1);
    expect(d.konusmalar[0]?.mesajlar).toEqual([]);
    expect(JSON.stringify(d)).not.toContain('Gizli tutar');
  });

  it('aynı oturumda konuşmaları korur', () => {
    konusmaDeposu.oturumAyarla('murat|istoc|sahip');
    konusmaDeposu.soruEkle('Soru', 'sor');
    konusmaDeposu.oturumAyarla('murat|istoc|sahip');
    expect(konusmaDeposu.durum().konusmalar[0]?.mesajlar).toHaveLength(2);
  });
});
