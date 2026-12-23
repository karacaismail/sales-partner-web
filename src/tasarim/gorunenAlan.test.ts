import { afterEach, describe, expect, it } from 'vitest';
import { gorunenAlaniIzle, klavyePayi, KLAVYE_PAYI_DEGISKENI } from './gorunenAlan';

describe('klavyePayi', () => {
  it('klavye yokken sıfırdır', () => {
    expect(klavyePayi({ pencereYuksekligi: 480, yukseklik: 480, ustKayma: 0, olcek: 1 })).toBe(0);
  });

  it('klavye açılınca kapladığı yüksekliği verir', () => {
    expect(klavyePayi({ pencereYuksekligi: 480, yukseklik: 260, ustKayma: 0, olcek: 1 })).toBe(220);
  });

  it('görünen alan aşağı kaymışsa kaymayı düşer', () => {
    expect(klavyePayi({ pencereYuksekligi: 480, yukseklik: 260, ustKayma: 40, olcek: 1 })).toBe(
      180,
    );
  });

  it('küçük farkı klavye saymaz', () => {
    expect(klavyePayi({ pencereYuksekligi: 480, yukseklik: 430, ustKayma: 0, olcek: 1 })).toBe(0);
  });

  it('parmakla büyütmeyi klavye saymaz', () => {
    expect(klavyePayi({ pencereYuksekligi: 480, yukseklik: 240, ustKayma: 0, olcek: 2 })).toBe(0);
  });
});

describe('gorunenAlaniIzle', () => {
  const asil = Object.getOwnPropertyDescriptor(window, 'visualViewport');

  afterEach(() => {
    if (asil) Object.defineProperty(window, 'visualViewport', asil);
    else Reflect.deleteProperty(window, 'visualViewport');
  });

  function sahteAlan(yukseklik: number) {
    const alan = Object.assign(new EventTarget(), {
      height: yukseklik,
      offsetTop: 0,
      scale: 1,
    });
    Object.defineProperty(window, 'visualViewport', { value: alan, configurable: true });
    return alan;
  }

  it('değeri öğeye yazar, klavye açılınca günceller ve durunca siler', () => {
    const alan = sahteAlan(window.innerHeight);
    const oge = document.createElement('div');
    const durdur = gorunenAlaniIzle([oge]);
    expect(oge.style.getPropertyValue(KLAVYE_PAYI_DEGISKENI)).toBe('0px');

    alan.height = window.innerHeight - 300;
    alan.dispatchEvent(new Event('resize'));
    expect(oge.style.getPropertyValue(KLAVYE_PAYI_DEGISKENI)).toBe('300px');

    durdur();
    expect(oge.style.getPropertyValue(KLAVYE_PAYI_DEGISKENI)).toBe('');
    alan.height = window.innerHeight;
    alan.dispatchEvent(new Event('resize'));
    expect(oge.style.getPropertyValue(KLAVYE_PAYI_DEGISKENI)).toBe('');
  });

  it('tarayıcı görünen alanı bildirmiyorsa hiçbir şey yazmaz', () => {
    Object.defineProperty(window, 'visualViewport', { value: null, configurable: true });
    const oge = document.createElement('div');
    const durdur = gorunenAlaniIzle([oge]);
    expect(oge.style.getPropertyValue(KLAVYE_PAYI_DEGISKENI)).toBe('');
    durdur();
  });
});
