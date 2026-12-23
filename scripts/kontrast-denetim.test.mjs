import { describe, expect, it } from 'vitest';
import * as tokenlar from '../src/tasarim/tokenlar.ts';
import { denetle, kontrastOrani, hexRgb } from './kontrast-denetim.mjs';

/** Gerçek tokenları bozan kötü örnek: gri gövde metni ve açık zeminde sarı metin. */
function kotuOrnek() {
  return {
    ...tokenlar,
    markaliRenkler(marka) {
      const gercek = tokenlar.markaliRenkler(marka);
      return {
        ...gercek,
        acik: { ...gercek.acik, metin: '#777777', vurguMetin: gercek.acik.vurguDolgu },
      };
    },
  };
}

/**
 * Karanlık temayı bozan kötü örnek. Açık tema sağlamdır, yalnız karanlık renkler kötüdür:
 * soluk ikincil metin, zeminde kaybolan kenar ve koyu bölümde okunmayan durum metni.
 */
function kotuKaranlikOrnek() {
  return {
    ...tokenlar,
    markaliRenkler(marka) {
      const gercek = tokenlar.markaliRenkler(marka);
      return {
        ...gercek,
        karanlik: { ...gercek.karanlik, metinIkincil: '#6B675F', kenar: '#2A2823' },
      };
    },
    durumRenkleri: {
      ...tokenlar.durumRenkleri,
      karanlikKoyu: {
        ...tokenlar.durumRenkleri.karanlikKoyu,
        hata: { zemin: '#3D1010', metin: '#8A4A4A', ikon: '#5A2020' },
      },
    },
  };
}

describe('kontrastOrani', () => {
  it('siyah ve beyaz için 21 verir', () => {
    expect(kontrastOrani('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it('aynı renk için 1 verir', () => {
    expect(kontrastOrani('#FFC20E', '#FFC20E')).toBeCloseTo(1, 5);
  });

  it('kısa onaltılık yazımı okur', () => {
    expect(hexRgb('#fff')).toEqual([255, 255, 255]);
  });

  it('geçersiz rengi reddeder', () => {
    expect(() => hexRgb('kirmizi')).toThrow();
  });
});

describe('denetle', () => {
  it('kötü örnekte başarısız olur', () => {
    const sonuc = denetle(kotuOrnek());
    expect(sonuc.gecti).toBe(false);
    const kalanlar = sonuc.satirlar.filter((satir) => !satir.gecti);
    expect(kalanlar.some((satir) => satir.on === 'metin' && satir.set === 'acik')).toBe(true);
    expect(kalanlar.some((satir) => satir.on === 'vurguMetin' && satir.set === 'acik')).toBe(true);
  });

  it('kötü karanlık örnekte başarısız olur ve açık temayı suçlamaz', () => {
    const sonuc = denetle(kotuKaranlikOrnek());
    expect(sonuc.gecti).toBe(false);
    const kalanlar = sonuc.satirlar.filter((satir) => !satir.gecti);
    expect(kalanlar.some((s) => s.on === 'metinIkincil' && s.set === 'karanlik')).toBe(true);
    expect(kalanlar.some((s) => s.on === 'kenar' && s.set === 'karanlik')).toBe(true);
    expect(kalanlar.some((s) => s.on === 'durum.hata.metin' && s.set === 'karanlikKoyu')).toBe(
      true,
    );
    expect(kalanlar.some((s) => s.on === 'durum.hata.ikon' && s.set === 'karanlikKoyu')).toBe(true);
    expect(kalanlar.every((s) => s.set === 'karanlik' || s.set === 'karanlikKoyu')).toBe(true);
  });

  it('iki markayı ve iki temanın dört bölgesini denetler', () => {
    const sonuc = denetle(tokenlar);
    const anahtarlar = new Set(
      sonuc.satirlar.filter((s) => s.marka !== '-').map((satir) => `${satir.marka}/${satir.set}`),
    );
    const beklenen = new Set();
    for (const marka of ['istoc', 'segika']) {
      for (const set of ['acik', 'koyu', 'karanlik', 'karanlikKoyu'])
        beklenen.add(`${marka}/${set}`);
    }
    expect(anahtarlar).toEqual(beklenen);
    // Her çift iki temada da denetlenir: açık sayfanın her çifti karanlık sayfada da vardır.
    const ciftler = (set) =>
      sonuc.satirlar
        .filter((s) => s.marka === 'istoc' && s.set === set && s.esik !== null)
        .map((s) => `${s.on}>${s.arka}`);
    for (const cift of ciftler('acik')) expect(ciftler('karanlik')).toContain(cift);
    for (const cift of ciftler('koyu')) expect(ciftler('karanlikKoyu')).toContain(cift);
  });

  it('ana yüzeydeki işareti, ipucunu ve anahtar topuzunu her bölgede denetler', () => {
    const sonuc = denetle(tokenlar);
    for (const set of ['acik', 'koyu', 'karanlik', 'karanlikKoyu']) {
      const satirlar = sonuc.satirlar.filter((s) => s.marka === 'istoc' && s.set === set);
      const cift = (on, arka) => satirlar.find((s) => s.on === on && s.arka === arka);
      expect(cift('birincilUstuIsaret', 'birincil')?.esik, set).toBe(3);
      expect(cift('birincilUstuIsaret', 'birincilUzerinde')?.esik, set).toBe(3);
      expect(cift('ipucuMetin', 'ipucuZemin')?.esik, set).toBe(7);
      // Anahtarın topuzu ana düğme üstü metin rengindedir. Kapalı yol kenar rengindedir.
      expect(cift('birincilUstuMetin', 'kenar')?.esik, set).toBe(3);
    }
  });

  it('karanlık sayfada ana yüzeyde sarı işareti ve soluk ipucunu yakalar', () => {
    // İnceleme bulgusu: kâğıt rengi ana yüzeyde marka sarısı 1,4:1 kalır. İpucu yazısı 1,8:1 kalır.
    const kotu = {
      ...tokenlar,
      markaliRenkler(marka) {
        const gercek = tokenlar.markaliRenkler(marka);
        return {
          ...gercek,
          karanlik: {
            ...gercek.karanlik,
            birincilUstuIsaret: gercek.karanlik.vurguDolgu,
            ipucuZemin: '#424242',
            ipucuMetin: '#14171C',
          },
        };
      },
    };
    const kalanlar = denetle(kotu).satirlar.filter((s) => !s.gecti);
    expect(kalanlar.some((s) => s.on === 'birincilUstuIsaret' && s.set === 'karanlik')).toBe(true);
    expect(kalanlar.some((s) => s.on === 'ipucuMetin' && s.set === 'karanlik')).toBe(true);
    expect(kalanlar.every((s) => s.set === 'karanlik')).toBe(true);
  });

  it('grafiğin eksen yazısını ve ızgara çizgisini her bölgede denetler', () => {
    // Grafik eksen ve gösterge yazısını ikincil metin rengiyle, ızgarayı ayırıcı rengiyle çizer.
    const sonuc = denetle(tokenlar);
    for (const set of ['acik', 'koyu', 'karanlik', 'karanlikKoyu']) {
      const satirlar = sonuc.satirlar.filter((s) => s.marka === 'istoc' && s.set === set);
      const cift = (on, arka) => satirlar.find((s) => s.on === on && s.arka === arka);
      for (const arka of ['zemin', 'yuzey']) {
        expect(cift('metinIkincil', arka)?.esik, set).toBeGreaterThanOrEqual(4.5);
        // Izgara çizgisi siliktir ama görünür: yüzeyden ayırt edilir.
        expect(cift('ayirici', arka)?.esik, set).toBe(1.2);
        expect(cift('ayirici', arka)?.gecti, set).toBe(true);
      }
    }
    const kotu = {
      ...tokenlar,
      markaliRenkler(marka) {
        const gercek = tokenlar.markaliRenkler(marka);
        return { ...gercek, karanlik: { ...gercek.karanlik, ayirici: gercek.karanlik.yuzey } };
      },
    };
    const kalanlar = denetle(kotu).satirlar.filter((s) => !s.gecti);
    expect(
      kalanlar.some((s) => s.on === 'ayirici' && s.arka === 'yuzey' && s.set === 'karanlik'),
    ).toBe(true);
  });

  it('belge kâğıdındaki mürekkebi de denetler', () => {
    const sonuc = denetle(tokenlar);
    expect(sonuc.satirlar.some((s) => s.on === 'belge.murekkep' && s.gecti)).toBe(true);
  });

  it('gerçek tokenlarda geçer', () => {
    const sonuc = denetle(tokenlar);
    const kalanlar = sonuc.satirlar.filter((satir) => !satir.gecti);
    expect(kalanlar).toEqual([]);
    expect(sonuc.gecti).toBe(true);
  });
});
