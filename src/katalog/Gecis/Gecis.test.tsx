import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Gecis } from './Gecis';

/**
 * Kabul cümlesi: İçeriğin kimliği değişince eski içerik hemen gider, yeni içerik hemen gelir.
 * Ekranda hiçbir zaman iki içerik birden durmaz. Hareket yalnız yeni içeriğin kısa girişidir.
 */
function Kart({ ad }: { ad: string }) {
  return (
    <article>
      <h2>{ad}</h2>
      <button type="button">Onaylayın</button>
    </article>
  );
}

function kap(): HTMLElement {
  return document.querySelector('[data-katalog="gecis"]') as HTMLElement;
}

const asilBoyutIzleyici = window.ResizeObserver;

/** Tarayıcının boyut bildirimini elle verir. jsdom yerleşim hesaplamaz. */
function boyutIzleyicisiKur(): { bildir: () => void } {
  let geriCagri: (() => void) | undefined;
  window.ResizeObserver = class {
    constructor(geri: () => void) {
      geriCagri = geri;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  return { bildir: () => geriCagri?.() };
}

afterEach(() => {
  vi.useRealTimers();
  window.ResizeObserver = asilBoyutIzleyici;
});

describe('Gecis', () => {
  it('ilk çizimde hareket işareti koymaz', () => {
    render(
      <Gecis anahtar="a">
        <Kart ad="A kararı" />
      </Gecis>,
    );
    expect(kap().children).toHaveLength(1);
    expect(kap().querySelector('[data-gecis]')).toBeNull();
  });

  it('kimlik değişince eski içerik hemen gider ve yalnız yeni içerik kalır', () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <Gecis anahtar="a">
        <Kart ad="A kararı" />
      </Gecis>,
    );
    rerender(
      <Gecis anahtar="b">
        <Kart ad="B kararı" />
      </Gecis>,
    );
    // Zaman ilerlemeden bakılır. Anlam hemen güncellenir, hareketi beklemez.
    expect(screen.getAllByRole('heading')).toHaveLength(1);
    expect(screen.getByRole('heading')).toHaveTextContent('B kararı');
    expect(screen.getAllByRole('button', { name: 'Onaylayın' })).toHaveLength(1);
    expect(screen.queryByText('A kararı')).toBeNull();
    expect(kap().children).toHaveLength(1);
    expect(kap().querySelector('[inert], [aria-hidden="true"]')).toBeNull();
    expect(kap().firstElementChild).toHaveAttribute('data-gecis', 'belir');
    // Parça zamanlayıcı kurmaz. Sırada bekleyen iş yoktur.
    expect(vi.getTimerCount()).toBe(0);
  });

  it('hızlı art arda değişimde son kimlik hemen kazanır ve sıra oluşmaz', () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <Gecis anahtar="a">
        <Kart ad="A kararı" />
      </Gecis>,
    );
    for (const ad of ['b', 'c', 'a', 'd']) {
      rerender(
        <Gecis anahtar={ad}>
          <Kart ad={`${ad.toUpperCase()} kararı`} />
        </Gecis>,
      );
      expect(kap().children).toHaveLength(1);
      expect(screen.getAllByRole('heading')).toHaveLength(1);
    }
    expect(screen.getByRole('heading')).toHaveTextContent('D kararı');
    expect(vi.getTimerCount()).toBe(0);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('heading')).toHaveTextContent('D kararı');
    expect(kap().children).toHaveLength(1);
  });

  it('kimlik aynı kalırsa içerik yeniden kurulmaz ve odak yerinde kalır', () => {
    const { rerender } = render(
      <Gecis anahtar="a">
        <Kart ad="A kararı" />
      </Gecis>,
    );
    const dugme = screen.getByRole('button', { name: 'Onaylayın' });
    dugme.focus();
    rerender(
      <Gecis anahtar="a">
        <Kart ad="A kararı (güncel)" />
      </Gecis>,
    );
    expect(screen.getByRole('button', { name: 'Onaylayın' })).toBe(dugme);
    expect(document.activeElement).toBe(dugme);
    expect(kap().querySelector('[data-gecis]')).toBeNull();
  });

  it('sabit kabın sınıfını taşır. Yüzey bu kapta durur ve içerik değişince kıpırdamaz', () => {
    const { rerender } = render(
      <Gecis anahtar="a" className="yuzey">
        <Kart ad="A kararı" />
      </Gecis>,
    );
    const ilkKap = kap();
    expect(ilkKap).toHaveClass('yuzey');
    rerender(
      <Gecis anahtar="b" className="yuzey">
        <Kart ad="B kararı" />
      </Gecis>,
    );
    expect(kap()).toBe(ilkKap);
  });

  it('yeni içerik yükleniyorsa kap eski yüksekliğini tutar ve içerik gelince bırakır', async () => {
    const boyut = boyutIzleyicisiKur();
    const { rerender } = render(
      <Gecis anahtar="a">
        <Kart ad="A kararı" />
      </Gecis>,
    );
    const oge = kap();
    Object.defineProperty(oge, 'offsetHeight', { configurable: true, value: 480 });
    act(() => boyut.bildir());

    rerender(
      <Gecis anahtar="b">
        <div role="status" aria-busy="true">
          Yükleniyor
        </div>
      </Gecis>,
    );
    // Sayfa kısalıp uzamasın diye yer tutulur. Böylece kaydırma yeri ve tıklanan öğe oynamaz.
    expect(oge.style.minBlockSize).toBe('480px');
    expect(screen.getByRole('status')).toHaveTextContent('Yükleniyor');

    rerender(
      <Gecis anahtar="b">
        <Kart ad="B kararı" />
      </Gecis>,
    );
    await waitFor(() => expect(oge.style.minBlockSize).toBe(''));
  });

  it('yeni içerik hazırsa kap yer tutmaz', () => {
    const boyut = boyutIzleyicisiKur();
    const { rerender } = render(
      <Gecis anahtar="a">
        <Kart ad="A kararı" />
      </Gecis>,
    );
    const oge = kap();
    Object.defineProperty(oge, 'offsetHeight', { configurable: true, value: 480 });
    act(() => boyut.bildir());
    rerender(
      <Gecis anahtar="b">
        <Kart ad="B kararı" />
      </Gecis>,
    );
    expect(oge.style.minBlockSize).toBe('');
  });
});
