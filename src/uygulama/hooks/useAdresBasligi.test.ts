import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAdresBasligi } from './useAdresBasligi';

describe('useAdresBasligi', () => {
  it('adresin başlığını ve sorusunu döner', () => {
    const { result } = renderHook(() => useAdresBasligi('hakedis-ay'));
    expect(result.current.baslik).toBe('Aylık hakediş');
    expect(result.current.soru).toBe('Bu ayki hakedişim nereden geldi?');
  });

  it('bulunamadı kimliği için hata metnini döner', () => {
    const { result } = renderHook(() => useAdresBasligi('hata-404'));
    expect(result.current.baslik).toBe('Sayfa bulunamadı');
  });

  it('bilinmeyen kimlikte uygulama adını döner', () => {
    const { result } = renderHook(() => useAdresBasligi('boyle-bir-kimlik-yok'));
    expect(result.current.baslik).toBe('Satış Ortaklığı');
    expect(result.current.soru).toBe('');
  });
});
