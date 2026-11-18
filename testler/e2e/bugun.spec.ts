import { expect, test, type Page } from '@playwright/test';
import { GENISLIKLER } from '../genislikler';
import { kucukHedefleriBul, kucukMetinleriBul, yatayTasma } from '../yardimci';

/**
 * Kabul cümlesi: Ortak "Bugün" ekranında bu ay ne kadar kazandığını ve ne zaman ödeneceğini görür.
 * Ekran yukarıdan aşağıya dört bölüm gösterir: koyu cevap, seviye, yapılacaklar, son hareketler.
 * Kadrolu uzman maaşını ve kotasını görür. Mevcut müşteri hiçbir tutar görmez.
 * Yönetim ekibi ortaklara ödenecek tutarı ve bekleyen kararları görür.
 * Önce 320 piksel, sonra bütün genişlikler sınanır.
 */

/** Ortak geliştirme sunucusu ilk derlemede yavaş açılabilir. Bu yüzden süre geniş tutulur. */
test.describe.configure({ timeout: 120_000 });

type Rol = { ad: string; rol: string; ortak?: string };

const ROLLER = {
  ortak: { ad: 'nakit ortak', rol: 'ortak' },
  agLideri: { ad: 'ağ lideri', rol: 'ag-lideri' },
  kadrolu01: { ad: 'kadrolu uzman kota tamam', rol: 'ortak', ortak: 'istoc-kadrolu-01' },
  kadrolu03: { ad: 'kadrolu uzman kota eksik', rol: 'ortak', ortak: 'istoc-kadrolu-03' },
  musteri: { ad: 'mevcut müşteri', rol: 'ortak', ortak: 'istoc-musteri-03' },
  sahip: { ad: 'sahip', rol: 'sahip' },
} satisfies Record<string, Rol>;

async function ac(page: Page, rol: Rol, genislik: { width: number; height: number }) {
  await page.addInitScript(
    ({ r, o }) => {
      localStorage.setItem('sp-ornek-rol', r);
      if (o) localStorage.setItem('sp-ornek-ortak', o);
      else localStorage.removeItem('sp-ornek-ortak');
    },
    { r: rol.rol, o: rol.ortak ?? null },
  );
  await page.setViewportSize(genislik);
  await page.goto('/', { timeout: 90_000 });
  await expect(page.locator('h1')).toHaveText('Bugün', { timeout: 60_000 });
  await expect(page.locator('main [data-bolum="cevap"]')).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByText('Bu ay ne kadar kazandım? Ne zaman ödenecek?', { exact: true }),
  ).toBeVisible();
}

async function bolumSirasi(page: Page): Promise<string[]> {
  return page
    .locator('main [data-bolum]')
    .evaluateAll((ogeler) => ogeler.map((o) => o.getAttribute('data-bolum') ?? ''));
}

async function ortakDenetimleri(page: Page) {
  expect(await yatayTasma(page), 'sayfada yatay taşma olmamalı').toBeNull();
  expect(await kucukMetinleriBul(page), '14 pikselden küçük metin olmamalı').toEqual([]);
  expect(await kucukHedefleriBul(page), 'dokunma alanı en az 44 piksel olmalı').toEqual([]);
  await expect(page.locator('main [data-katalog="cevap-bolumu"]')).toHaveCount(1);
}

const DAR = GENISLIKLER[0];

test.describe('Bugün 320 piksel', () => {
  test('nakit ortak dört bölümü sırayla görür', async ({ page }) => {
    await ac(page, ROLLER.ortak, DAR);
    await expect(page.getByText('Bu ay 55.171,75 ₺ kazandınız.', { exact: true })).toBeVisible();
    await expect(
      page.getByText('Ödemeniz 31 Aralık 2026 Perşembe günü yapılacak.', { exact: true }),
    ).toBeVisible();
    await expect(page.getByText('Oranınız %30 oldu.', { exact: true })).toBeVisible();
    await expect(page.getByText('En üst seviyedesiniz.', { exact: true })).toBeVisible();
    expect(await bolumSirasi(page)).toEqual(['cevap', 'ikinci', 'yapilacaklar', 'hareketler']);
    const hareketler = page.getByRole('list', { name: 'Son hareketler' }).getByRole('link');
    await expect(hareketler).toHaveCount(3);
    await expect(hareketler.first()).toHaveAttribute('href', '/hakedis/2026-11/satir/15');
    await expect(hareketler.first()).toContainText('Geri alma');
    await expect(page.getByRole('link', { name: 'Hepsini görün' })).toHaveAttribute(
      'href',
      '/hakedis',
    );
    await ortakDenetimleri(page);
  });
});

for (const genislik of GENISLIKLER) {
  test.describe(`Bugün ${genislik.ad}`, () => {
    test('nakit ortak', async ({ page }) => {
      await ac(page, ROLLER.ortak, genislik);
      await expect(page.getByText('Bu ay 55.171,75 ₺ kazandınız.', { exact: true })).toBeVisible();
      expect(await bolumSirasi(page)).toEqual(['cevap', 'ikinci', 'yapilacaklar', 'hareketler']);
      await ortakDenetimleri(page);
    });

    test('ağ lideri', async ({ page }) => {
      await ac(page, ROLLER.agLideri, genislik);
      await expect(
        page.getByText('Sonraki seviyeye 9.656,55 ₺ kaldı.', { exact: true }),
      ).toBeVisible();
      await expect(page.getByText('O zaman oranınız %30 olur.', { exact: true })).toBeVisible();
      await ortakDenetimleri(page);
    });

    test('kadrolu uzman kotayı doldurdu', async ({ page }) => {
      await ac(page, ROLLER.kadrolu01, genislik);
      await expect(
        page.getByText('Bu ay 50.000 ₺ maaş alacaksınız.', { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText('Bu ay 20.973,64 ₺ prim kazandınız.', { exact: true }),
      ).toBeVisible();
      await expect(page.getByText('Priminiz bordroya eklenir.', { exact: true })).toBeVisible();
      expect(await bolumSirasi(page)).toEqual(['cevap', 'ikinci', 'yapilacaklar', 'hareketler']);
      await expect(
        page.getByRole('list', { name: 'Son aylarınız' }).getByRole('link').first(),
      ).toHaveAttribute('href', '/hakedis/2026-11');
      await ortakDenetimleri(page);
    });

    test('kadrolu uzman kotayı dolduramadı', async ({ page }) => {
      await ac(page, ROLLER.kadrolu03, genislik);
      await expect(
        page.getByText('Kotanın dolmasına 14.656,55 ₺ kaldı.', { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByText('Kotayı doldurursanız prim kazanırsınız.', { exact: true }),
      ).toBeVisible();
      await ortakDenetimleri(page);
    });

    test('mevcut müşteri hiçbir tutar görmez', async ({ page }) => {
      await ac(page, ROLLER.musteri, genislik);
      await expect(
        page.getByText('Bugüne kadar 12 ay ücretsiz kullanım kazandınız.', { exact: true }),
      ).toBeVisible();
      expect(await bolumSirasi(page)).toEqual(['cevap', 'ikinci', 'yapilacaklar', 'hareketler']);
      expect(await page.locator('main').innerText()).not.toContain('₺');
      await ortakDenetimleri(page);
    });

    test('sahip yönetim özetini görür', async ({ page }) => {
      await ac(page, ROLLER.sahip, genislik);
      await expect(page.getByText(/^Bu ay ortaklara .+ ₺ ödeyeceksiniz\.$/)).toBeVisible();
      await expect(page.getByText(/^Şirkete .+ ₺ katkı payı kaldı\.$/)).toBeVisible();
      await expect(page.getByRole('link', { name: 'Yönetim özetini görün' })).toHaveAttribute(
        'href',
        '/yonetim',
      );
      await expect(page.locator('main [data-bolum="hareketler"]')).toHaveCount(0);
      await ortakDenetimleri(page);
    });
  });
}
