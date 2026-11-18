import { describe, expect, it } from 'vitest';
import {
  aiTaniminiDenetle,
  anaParcaliXAlimlari,
  elleKatalogOzniteligi,
  kokuDenetle,
} from './katalog-denetim.mjs';

const gecerli = {
  anlam: 'Bir tutarı cümle içinde gösterir.',
  eylemler: ['acikla', 'sor'],
  uretilebilir: true,
  veriSemasi: { type: 'object', properties: {} },
  akis: false,
};

describe('aiTaniminiDenetle', () => {
  it('geçerli tanımı kabul eder', () => {
    expect(aiTaniminiDenetle(gecerli)).toEqual([]);
  });

  it('eksik ai bölümünü yakalar', () => {
    expect(aiTaniminiDenetle(undefined).length).toBe(1);
  });

  it('bilinmeyen eylemi ve şemasız üretilebilir parçayı yakalar', () => {
    const hatalar = aiTaniminiDenetle({ ...gecerli, eylemler: ['sil'], veriSemasi: {} });
    expect(hatalar.length).toBe(2);
  });

  it('üretilemeyen parçada dolu şemayı yakalar', () => {
    expect(aiTaniminiDenetle({ ...gecerli, uretilebilir: false }).length).toBe(1);
  });
});

describe('kok denetimi', () => {
  it('aiOznitelikleri kullanan ya da bağlamı aktaran kökü kabul eder', () => {
    expect(kokuDenetle("<div {...aiOznitelikleri('x', ai)} />")).toEqual([]);
    expect(kokuDenetle('<VeriTablosu ai={ai} />')).toEqual([]);
  });

  it('elle yazılmış data-katalog özniteliğini yakalar', () => {
    expect(kokuDenetle('<div data-katalog="x" />').length).toBe(1);
    expect(elleKatalogOzniteligi('<div data-katalog="x" />')).toBe(true);
    expect(elleKatalogOzniteligi('// data-katalog="x"\n<div />')).toBe(false);
  });
});

describe('anaParcaliXAlimlari', () => {
  it('ana parçası olan X parçalarını bulur, tür alımlarını atlar', () => {
    const metin = [
      "import { Bubble, Actions as A, type Sources } from '@ant-design/x';",
      "import type { Prompts } from '@ant-design/x';",
      "import { Suggestion } from '@ant-design/x';",
    ].join('\n');
    expect(anaParcaliXAlimlari(metin)).toEqual(['Actions', 'Suggestion']);
  });
});
