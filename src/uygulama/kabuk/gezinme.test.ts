import { describe, expect, it } from 'vitest';
import i18n from '@/uygulama/i18n';
import { ADRESLER } from '@/uygulama/adresler';
import { gezinmeModeli, personelMi } from './gezinme';

const t = i18n.getFixedT('tr');

describe('gezinme modeli', () => {
  it('telefonda sırayla dört sekme vardır', () => {
    const model = gezinmeModeli('ortak', t, '2026-11');
    expect(model.telefonSekmeleri.map((s) => s.etiket)).toEqual([
      'Bugün',
      'Hakediş',
      'Ağım',
      'Daha fazla',
    ]);
    expect(model.telefonSekmeleri.map((s) => s.yol)).toEqual(['/', '/hakedis', '/ag', null]);
  });

  it('bütün yollar adres tablosundan gelir', () => {
    const model = gezinmeModeli('sahip', t, '2026-11');
    const yollar = ADRESLER.map((a) => a.yol);
    const ogeler = [...model.masaustuAna, ...model.yonetim, ...model.genel, ...model.dahaFazla];
    for (const oge of ogeler) {
      const adres = ADRESLER.find((a) => a.kimlik === oge.kimlik);
      expect(adres, oge.kimlik).toBeDefined();
      expect(yollar).toContain(adres?.yol);
    }
  });

  it('ay kapanışı bağlantısı seçili ayı kullanır', () => {
    const model = gezinmeModeli('sahip', t, '2026-10');
    const kapanis = model.yonetim.find((o) => o.kimlik === 'yonetim-ay-kapanisi');
    expect(kapanis?.yol).toBe('/yonetim/ay-kapanisi/2026-10');
  });

  it.each(['sahip', 'muhasebe', 'operasyon'] as const)('%s yönetim grubunu görür', (rol) => {
    const model = gezinmeModeli(rol, t, '2026-11');
    expect(personelMi(rol)).toBe(true);
    expect(model.yonetim.length).toBeGreaterThan(0);
    expect(model.dahaFazla.some((o) => o.kimlik === 'yonetim-ozet')).toBe(true);
  });

  it.each(['ortak', 'ag-lideri'] as const)('%s yönetim grubunu görmez', (rol) => {
    const model = gezinmeModeli(rol, t, '2026-11');
    expect(personelMi(rol)).toBe(false);
    expect(model.yonetim).toEqual([]);
    expect(model.dahaFazla.some((o) => o.kimlik.startsWith('yonetim'))).toBe(false);
  });

  it('daha fazla listesinde yardım, profil ve asistan vardır', () => {
    const model = gezinmeModeli('ortak', t, '2026-11');
    const kimlikler = model.dahaFazla.map((o) => o.kimlik);
    expect(kimlikler).toEqual(expect.arrayContaining(['yardim', 'profil', 'asistan']));
    expect(kimlikler).not.toContain('bugun');
  });
});
