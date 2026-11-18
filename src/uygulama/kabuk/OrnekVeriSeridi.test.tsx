import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { VeriKaynagi } from '@/baglanti/api/veriKaynagi';
import { OrnekVeriSeridi } from './OrnekVeriSeridi';

/**
 * Kabul cümlesi: `karma` kipinde şerit hangi bölümün sunucudan geldiğini söyler.
 * Örnek rol seçimi yalnız `ornek` kipinde görünür. `sunucu` kipinde şerit yoktur.
 */
function ciz(kaynak: VeriKaynagi) {
  const istemci = new QueryClient();
  return render(
    <QueryClientProvider client={istemci}>
      <OrnekVeriSeridi rolSecimi kaynak={kaynak} />
    </QueryClientProvider>,
  );
}

describe('OrnekVeriSeridi', () => {
  it('örnek kipte örnek veri metnini ve rol seçimini gösterir', () => {
    ciz('ornek');
    expect(screen.getByText(/Sayılar gerçek değildir/)).toBeInTheDocument();
    expect(screen.getByText('Örnek rol')).toBeInTheDocument();
  });

  it('karma kipte sunucudan gelen bölümleri söyler ve rol seçimini gizler', () => {
    ciz('karma');
    expect(
      screen.getByText(/Asistan, taslaklar ve kararlar sunucudan geliyor/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Diğer sayılar örnek veridir/)).toBeInTheDocument();
    expect(screen.queryByText('Örnek rol')).not.toBeInTheDocument();
  });

  it('sunucu kipinde çizilmez', () => {
    const { container } = ciz('sunucu');
    expect(container).toBeEmptyDOMElement();
  });
});
