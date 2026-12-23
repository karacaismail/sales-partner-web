import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { odakModunuBaslat, useKlavyeModu } from './odakModu';

const kok = () => document.documentElement;
const tus = (key: string, shiftKey = false) =>
  document.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true }));
const isaret = (tur: 'pointerdown' | 'touchstart') =>
  document.dispatchEvent(new Event(tur, { bubbles: true }));

let temizle: (() => void) | null = null;

afterEach(() => {
  temizle?.();
  temizle = null;
  kok().removeAttribute('data-klavye');
});

describe('odakModunuBaslat', () => {
  it('kapalı başlar', () => {
    kok().setAttribute('data-klavye', 'acik');
    temizle = odakModunuBaslat(document);
    expect(kok()).not.toHaveAttribute('data-klavye');
  });

  it('Tab modu açar', () => {
    temizle = odakModunuBaslat(document);
    tus('Tab');
    expect(kok()).toHaveAttribute('data-klavye', 'acik');
  });

  it('Shift+Tab modu açar', () => {
    temizle = odakModunuBaslat(document);
    tus('Tab', true);
    expect(kok()).toHaveAttribute('data-klavye', 'acik');
  });

  it.each(['ArrowDown', 'ArrowUp', 'Escape', 'a', 'Enter', ' '])('%s modu açmaz', (key) => {
    temizle = odakModunuBaslat(document);
    tus(key);
    expect(kok()).not.toHaveAttribute('data-klavye');
  });

  it('ok ve Escape açık modu kapatmaz', () => {
    temizle = odakModunuBaslat(document);
    tus('Tab');
    tus('ArrowDown');
    tus('Escape');
    expect(kok()).toHaveAttribute('data-klavye', 'acik');
  });

  it.each(['pointerdown', 'touchstart'] as const)('%s modu kapatır', (tur) => {
    temizle = odakModunuBaslat(document);
    tus('Tab');
    isaret(tur);
    expect(kok()).not.toHaveAttribute('data-klavye');
  });

  it('iki kez çağrılınca dinleyici çoğalmaz ve son temizlik kaldırır', () => {
    const birinci = odakModunuBaslat(document);
    const ikinci = odakModunuBaslat(document);
    birinci();
    tus('Tab');
    expect(kok()).toHaveAttribute('data-klavye', 'acik');
    ikinci();
    expect(kok()).not.toHaveAttribute('data-klavye');
    tus('Tab');
    expect(kok()).not.toHaveAttribute('data-klavye');
  });

  it('temizlik dinleyicileri kaldırır', () => {
    const kapat = odakModunuBaslat(document);
    kapat();
    tus('Tab');
    expect(kok()).not.toHaveAttribute('data-klavye');
  });

  it('odağı kaldırmaz', () => {
    const girdi = document.createElement('input');
    document.body.append(girdi);
    temizle = odakModunuBaslat(document);
    girdi.focus();
    tus('Tab');
    isaret('pointerdown');
    expect(document.activeElement).toBe(girdi);
    girdi.remove();
  });
});

describe('odaklanan öğeyi ekrana getirme', () => {
  // Tarayıcı kısmen görünen öğeyi her zaman kaydırmaz (WebKit, metin girdisi).
  // Çizgi öğenin altındadır. Öğe ekranın altına taşarsa çizgi görünmez.
  it('klavye modunda odaklanan öğeyi en yakın kenara getirir', () => {
    const birak = odakModunuBaslat(document);
    const dugme = document.createElement('button');
    document.body.append(dugme);
    const getir = vi.fn();
    dugme.scrollIntoView = getir;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    dugme.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(getir).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
    dugme.remove();
    birak();
  });

  it('fare ya da dokunma ile odaklanan öğeyi kaydırmaz', () => {
    const birak = odakModunuBaslat(document);
    const dugme = document.createElement('button');
    document.body.append(dugme);
    const getir = vi.fn();
    dugme.scrollIntoView = getir;
    dugme.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(getir).not.toHaveBeenCalled();
    dugme.remove();
    birak();
    // Bağlantı bırakılınca dinleyici kalkar.
    document.documentElement.setAttribute('data-klavye', 'acik');
    dugme.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(getir).not.toHaveBeenCalled();
    document.documentElement.removeAttribute('data-klavye');
  });
});

describe('panelin içinde çalışan modül', () => {
  it('panelin kendi öğesini kaydırmaz, modülün öğesini kaydırır', () => {
    // Modül panelin belgesinde çalışır. Panelin öğeleri bizim değildir.
    const birak = odakModunuBaslat(document);
    const modul = document.createElement('div');
    modul.className = 'sp-crm-modulu';
    const icerideki = document.createElement('button');
    modul.append(icerideki);
    const paneldeki = document.createElement('button');
    document.body.append(modul, paneldeki);
    const iceriGetir = vi.fn();
    const panelGetir = vi.fn();
    icerideki.scrollIntoView = iceriGetir;
    paneldeki.scrollIntoView = panelGetir;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    paneldeki.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    icerideki.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(panelGetir).not.toHaveBeenCalled();
    expect(iceriGetir).toHaveBeenCalledTimes(1);
    modul.remove();
    paneldeki.remove();
    birak();
  });
});

describe('useKlavyeModu', () => {
  it('mod değişince yeni değeri verir', () => {
    temizle = odakModunuBaslat(document);
    const { result } = renderHook(() => useKlavyeModu());
    expect(result.current).toBe(false);
    act(() => tus('Tab'));
    expect(result.current).toBe(true);
    act(() => isaret('pointerdown'));
    expect(result.current).toBe(false);
  });
});
