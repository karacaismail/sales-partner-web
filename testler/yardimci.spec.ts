import { expect, test } from '@playwright/test';
import { kucukHedefleriBul } from './yardimci';

/**
 * Ortak yardımcının kendi testi.
 * Görünür boyu küçük ama `::after` ile büyütülmüş hedef geçer.
 * Tıklanamayan sözde öğe hedefi büyütmez.
 */
const SAYFA = `
<style>
  body { margin: 40px; }
  button { position: relative; width: 48px; height: 24px; padding: 0; border: 0; }
  .genis::after {
    content: ''; position: absolute; top: 50%; left: 50%;
    width: 48px; height: 48px; transform: translate(-50%, -50%);
  }
  .tiklanamaz::after {
    content: ''; position: absolute; top: 50%; left: 50%;
    width: 48px; height: 48px; transform: translate(-50%, -50%); pointer-events: none;
  }
  .yetersiz::after {
    content: ''; position: absolute; top: 50%; left: 50%;
    width: 48px; height: 30px; transform: translate(-50%, -50%);
  }
</style>
<button role="switch" aria-checked="false" aria-label="geniş" class="genis"></button>
<button role="switch" aria-checked="false" aria-label="tıklanamaz" class="tiklanamaz"></button>
<button role="switch" aria-checked="false" aria-label="yetersiz" class="yetersiz"></button>
<button aria-label="düz"></button>
`;

test('sözde öğeyle büyütülen dokunma alanını sayar', async ({ page }) => {
  await page.setContent(SAYFA);
  const adlar = (await kucukHedefleriBul(page)).map((h) => h.ad);
  expect(adlar).not.toContain('geniş');
  expect(adlar).toEqual(['tıklanamaz', 'yetersiz', 'düz']);
});
