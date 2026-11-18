import { describe, expect, it } from 'vitest';
import { OturumHatasi, OTURUM_HATA_KODLARI } from '../port';
import { keycloakOturumUyarlayicisi } from './keycloak';

describe('keycloakOturumUyarlayicisi', () => {
  const port = keycloakOturumUyarlayicisi();

  it.each([
    ['mevcutOturum', () => port.mevcutOturum()],
    ['girisYap', () => port.girisYap({ eposta: 'a@b.c', parola: 'x' })],
    ['cikisYap', () => port.cikisYap()],
  ])('%s says it is not ready yet', async (_ad, cagir) => {
    const hata = await cagir().catch((e: unknown) => e);
    expect(hata).toBeInstanceOf(OturumHatasi);
    expect((hata as OturumHatasi).kod).toBe(OTURUM_HATA_KODLARI.hazirDegil);
  });

  it('csrfBelirteci says it is not ready yet', () => {
    expect(() => port.csrfBelirteci()).toThrow(OturumHatasi);
  });
});
