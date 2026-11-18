import { describe, expect, it } from 'vitest';
import { asistanTasimasiSec, sunucuyaGiderMi, veriKaynagiSec } from './veriKaynagi';

/**
 * Kabul cümlesi: Veri kaynağı varsayılan olarak örnek veridir. `karma` kipinde yalnız
 * 2. aşama uçları sunucuya gider. Asistan olayları sunucudan yoklamayla alınır.
 */
describe('veri kaynağı', () => {
  it('ayar yoksa örnek veri seçilir', () => {
    expect(veriKaynagiSec(undefined)).toBe('ornek');
    expect(veriKaynagiSec('bilinmeyen')).toBe('ornek');
  });

  it('eski kapali ayarı sunucu anlamına gelir', () => {
    expect(veriKaynagiSec(undefined, 'kapali')).toBe('sunucu');
    expect(veriKaynagiSec('karma', 'kapali')).toBe('karma');
  });

  it('karma kipinde yalnız 2. aşama uçları sunucuya gider', () => {
    expect(sunucuyaGiderMi('/api/v1/taslaklar', 'karma')).toBe(true);
    expect(sunucuyaGiderMi('/api/v1/taslaklar/t-1/reddet', 'karma')).toBe(true);
    expect(sunucuyaGiderMi('/api/v1/asistan/calismalar/c-1/olaylar', 'karma')).toBe(true);
    expect(sunucuyaGiderMi('/api/v1/yonetim/kararlar', 'karma')).toBe(true);
    expect(sunucuyaGiderMi('/api/v1/yetkiler', 'karma')).toBe(true);
    expect(sunucuyaGiderMi('/api/v1/oturum', 'karma')).toBe(true);
    expect(sunucuyaGiderMi('/api/method/login', 'karma')).toBe(true);
    expect(sunucuyaGiderMi('/api/v1/hakedis', 'karma')).toBe(false);
    expect(sunucuyaGiderMi('/api/v1/asistan/sor', 'karma')).toBe(false);
    expect(sunucuyaGiderMi('/api/v1/taslaklarim', 'karma')).toBe(false);
  });

  it('örnek kipte hiçbir uç, sunucu kipinde her uç sunucuya gider', () => {
    expect(sunucuyaGiderMi('/api/v1/taslaklar', 'ornek')).toBe(false);
    expect(sunucuyaGiderMi('/api/v1/hakedis', 'sunucu')).toBe(true);
  });

  it('asistan örnek kipte akış, diğer kiplerde yoklama kullanır', () => {
    expect(asistanTasimasiSec('ornek')).toBe('akis');
    expect(asistanTasimasiSec('karma')).toBe('yoklama');
    expect(asistanTasimasiSec('sunucu')).toBe('yoklama');
    expect(asistanTasimasiSec('karma', 'akis')).toBe('akis');
  });
});
