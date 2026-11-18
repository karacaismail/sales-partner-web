import { expect, test, type Page } from '@playwright/test';
import { GENISLIKLER } from '../genislikler';
import { kucukHedefleriBul, kucukMetinleriBul, yatayTasma } from '../yardimci';

/**
 * Kabul cümlesi:
 * Ortak bir ayı açınca ayın adını, kazancını, durumunu ve ödeme gününü cümleyle görür.
 * Normal satırlar müşteri ve döneme göre gruplanır. Düzeltme ve geri alma satırları
 * ayrı bir bölümde durur. Her satırdan "Bu tutar neden bu kadar?" ekranına gidilir.
 * Bordrolu ortak maaş ve primini, ücretsiz kullanım ortağı ödüllerini görür.
 * Ücretsiz kullanım ekranında hiç ₺ yazmaz. Ekran 320 pikselden başlayarak her
 * genişlikte taşmadan, 14 pikselden küçük metin olmadan ve 44 piksel hedeflerle açılır.
 */

const BASLIK = 'Aylık hakediş';
const SORU = 'Bu ayki hakedişim nereden geldi?';
const NEDEN = 'Bu tutar neden bu kadar?';

async function rolSec(page: Page, rol: string, ortak?: string) {
  await page.addInitScript(
    ([r, o]) => {
      localStorage.setItem('sp-ornek-rol', r);
      if (o) localStorage.setItem('sp-ornek-ortak', o);
      else localStorage.removeItem('sp-ornek-ortak');
    },
    [rol, ortak ?? ''] as const,
  );
}

async function ortakDenetimleri(page: Page) {
  expect(await yatayTasma(page), 'sayfada yatay taşma olmamalı').toBeNull();
  expect(await kucukMetinleriBul(page), '14 pikselden küçük metin olmamalı').toEqual([]);
  expect(await kucukHedefleriBul(page), '44 pikselden küçük hedef olmamalı').toEqual([]);
}

async function basligiDenetle(page: Page) {
  const baslik = page.locator('h1');
  // Paylaşılan geliştirme sunucusu ilk açılışta yavaş olabilir.
  await expect(baslik).toHaveCount(1, { timeout: 20_000 });
  await expect(baslik).toHaveText(BASLIK);
  await expect(page.getByText(SORU, { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Bütün aylara dönün' })).toHaveAttribute(
    'href',
    '/hakedis',
  );
}

test.describe('hakedis-ay 320 piksel önce', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('ortak Kasım 2026 ayını gruplanmış satırlarla ve geri alma bölümüyle görür', async ({
    page,
  }) => {
    await rolSec(page, 'ortak');
    await page.goto('/hakedis/2026-11');
    await basligiDenetle(page);
    const main = page.locator('main');
    await expect(main.getByText('Kasım 2026', { exact: true })).toBeVisible();
    await expect(main.getByText(/Kasım 2026 ayında .* kazandınız\./)).toBeVisible();
    await expect(main.getByText('Ödemeniz 31 Aralık 2026 Perşembe günü yapılacak.')).toBeVisible();
    await expect(main.getByText('Bu ayda 15 satır var.')).toBeVisible();
    await expect(main.getByText('Bu ay 4. seviyeye ulaştınız.')).toBeVisible();
    await expect(main.getByText('Oranınız %30 oldu.')).toBeVisible();

    const normal = main.locator('[data-bolum="satirlar"]');
    await expect(normal.locator('li[data-satir]')).toHaveCount(14);
    await expect(normal.getByRole('heading', { name: /Doğan Gıda/ })).toBeVisible();
    await expect(normal.getByRole('heading', { name: /Aksoy Ambalaj/ })).toContainText('İlk 12 ay');

    const duzeltme = main.getByRole('region', { name: 'Düzeltmeler ve geri almalar' });
    await expect(duzeltme).toBeVisible();
    await expect(duzeltme.locator('li[data-satir]')).toHaveCount(1);
    await expect(duzeltme.getByText('Geri alma', { exact: true })).toBeVisible();
    await expect(duzeltme.getByText('Bu satır 14. satırı geri alır.')).toBeVisible();
    await expect(duzeltme.getByText('−1.103,43 ₺')).toBeVisible();

    await ortakDenetimleri(page);
  });

  test('satırdaki bağlantı tek tutar ekranına gider', async ({ page }) => {
    await rolSec(page, 'ortak');
    await page.goto('/hakedis/2026-11');
    const baglanti = page
      .locator('[data-bolum="satirlar"]')
      .getByRole('link', { name: NEDEN })
      .first();
    await baglanti.click();
    await expect(page).toHaveURL(/\/hakedis\/2026-11\/satir\/1$/);
  });
});

for (const genislik of GENISLIKLER) {
  test.describe(`hakedis-ay ${genislik.ad}`, () => {
    test.use({ viewport: { width: genislik.width, height: genislik.height } });

    test('ortak geri alma bölümünü ve 14 normal satırı görür', async ({ page }) => {
      await rolSec(page, 'ortak');
      await page.goto('/hakedis/2026-11');
      await basligiDenetle(page);
      await expect(page.locator('[data-bolum="satirlar"] li[data-satir]')).toHaveCount(14);
      await expect(page.getByRole('region', { name: 'Düzeltmeler ve geri almalar' })).toBeVisible();
      await ortakDenetimleri(page);
    });

    test('ortak Ekim 2026 ayını onaylı görür', async ({ page }) => {
      await rolSec(page, 'ortak');
      await page.goto('/hakedis/2026-10');
      await basligiDenetle(page);
      const main = page.locator('main');
      await expect(main.getByText('Ekim 2026', { exact: true })).toBeVisible();
      await expect(main.locator('[data-ay-durumu="onayli"]')).toContainText('Onaylı');
      await expect(
        main.getByText('Ödemeniz 30 Kasım 2026 Pazartesi günü yapılacak.'),
      ).toBeVisible();
      await expect(page.getByRole('region', { name: 'Düzeltmeler ve geri almalar' })).toHaveCount(
        0,
      );
      await ortakDenetimleri(page);
    });

    test('bordrolu ortak maaş, kota ve primini cümleyle görür', async ({ page }) => {
      await rolSec(page, 'ortak', 'istoc-kadrolu-01');
      await page.goto('/hakedis/2026-11');
      await basligiDenetle(page);
      const main = page.locator('main');
      await expect(main.getByText('Bu ay maaşınız 50.000 ₺.')).toBeVisible();
      await expect(main.getByText('Bu ay kotanızı doldurdunuz.')).toBeVisible();
      await expect(main.getByText('Priminiz bordroya eklenir.')).toBeVisible();
      await expect(main.getByText(/20\.973,64 ₺/).first()).toBeVisible();
      await expect(main.getByRole('link', { name: NEDEN })).toHaveCount(0);
      await ortakDenetimleri(page);
    });

    test('ücretsiz kullanım ortağı Mayıs 2026 ödüllerini ₺ olmadan görür', async ({ page }) => {
      await rolSec(page, 'ortak', 'istoc-musteri-03');
      await page.goto('/hakedis/2026-05');
      await basligiDenetle(page);
      const main = page.locator('main');
      await expect(
        main.getByText('Mayıs 2026 ayında 6 ay ücretsiz kullanım kazandınız.'),
      ).toBeVisible();
      await expect(main.locator('[data-bolum="oduller"] li')).toHaveCount(3);
      await expect(main.getByText('Arslan Oto Yedek', { exact: true })).toBeVisible();
      await expect(main).not.toContainText('₺');
      await ortakDenetimleri(page);
    });

    test('sahip bütün ortakların satırlarını ortak adıyla görür', async ({ page }) => {
      await rolSec(page, 'sahip');
      await page.goto('/hakedis/2026-11');
      await basligiDenetle(page);
      const main = page.locator('main');
      await expect(
        main.getByText(/Kasım 2026 ayında ortaklara .* hakediş yazıldı\./),
      ).toBeVisible();
      const ilk = main.locator('[data-bolum="satirlar"] li[data-satir]').first();
      await expect(ilk.getByRole('link', { name: NEDEN })).toHaveAttribute(
        'href',
        /\/hakedis\/2026-11\/satir\/\d+\?ortak=istoc-/,
      );
      await ortakDenetimleri(page);
    });

    test('sahip tek ortağın ayını görür', async ({ page }) => {
      await rolSec(page, 'sahip');
      await page.goto('/hakedis/2026-11?ortak=istoc-cozum-05');
      await basligiDenetle(page);
      const main = page.locator('main');
      await expect(main.locator('[data-bolum="satirlar"] li[data-satir]')).toHaveCount(14);
      const duzeltme = main.getByRole('region', { name: 'Düzeltmeler ve geri almalar' });
      await expect(duzeltme.getByRole('link', { name: NEDEN })).toHaveAttribute(
        'href',
        '/hakedis/2026-11/satir/15?ortak=istoc-cozum-05',
      );
      await ortakDenetimleri(page);
    });
  });
}

test('sahip satırdaki bağlantıyla ortağın tek tutar ekranına gider', async ({ page }) => {
  await rolSec(page, 'sahip');
  await page.goto('/hakedis/2026-11?ortak=istoc-cozum-05');
  await basligiDenetle(page);
  await page.locator('[data-bolum="satirlar"]').getByRole('link', { name: NEDEN }).first().click();
  await expect(page).toHaveURL(/\/hakedis\/2026-11\/satir\/1\?ortak=istoc-cozum-05$/);
});
