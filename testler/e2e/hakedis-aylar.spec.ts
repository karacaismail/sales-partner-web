import { expect, test, type Locator, type Page } from '@playwright/test';
import { GENISLIKLER } from '../genislikler';
import { kucukHedefleriBul, kucukMetinleriBul, yatayTasma } from '../yardimci';

/**
 * Kabul cümlesi:
 * Ortak "/hakedis" adresinde seçili yılın aylarını görür. Önce 320 piksel kabul edilir.
 * Her ayda ay adı, ayrı görünen durum etiketi, kazanç cümlesi ve ödeme günü cümlesi vardır.
 * Yıl adresteki `?yil=` değerinden ya da "Yıl" seçim kutusundan gelir.
 * Telefonda satır listesi, 1024 piksel ve üstünde tablo görünür. Sayfa yana taşmaz.
 * Mevcut müşteri ortakta ekranda hiç "₺" yoktur.
 */

/** Ortak geliştirme sunucusu birkaç görevliyle paylaşılır. İlk açılış yavaş olabilir. */
const ACILIS_SURESI = 30_000;
test.describe.configure({ timeout: 90_000 });

async function rolKur(page: Page, rol: string, ortak?: string) {
  await page.addInitScript(
    ([r, o]) => {
      localStorage.setItem('sp-ornek-rol', r ?? 'ortak');
      if (o) localStorage.setItem('sp-ornek-ortak', o);
      else localStorage.removeItem('sp-ornek-ortak');
    },
    [rol, ortak ?? ''] as const,
  );
}

/** Sayfayı açar ve ay listesinin gelmesini bekler. */
async function ac(page: Page, yol: string, beklenenGiris: string) {
  await page.goto(yol);
  await expect(page.locator('h1')).toHaveText('Aylar', { timeout: ACILIS_SURESI });
  await expect(page.getByText(beklenenGiris)).toBeVisible({ timeout: ACILIS_SURESI });
}

async function denetle(page: Page) {
  expect(await yatayTasma(page), 'sayfada yatay taşma olmamalı').toBeNull();
  expect(await kucukMetinleriBul(page), '14 pikselden küçük metin olmamalı').toEqual([]);
  expect(await kucukHedefleriBul(page), '44 pikselden küçük hedef olmamalı').toEqual([]);
}

function ana(page: Page) {
  return page.getByRole('main');
}

/** Ay adı ödeme cümlesinde de geçebilir. Bu yüzden satır, ayın `time` öğesiyle bulunur. */
function ayOgesi(kap: Locator, ay: string) {
  return kap.getByRole('listitem').filter({ has: kap.page().locator(`time[datetime="${ay}"]`) });
}

test.describe('Aylar ekranı 320 piksel', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('ortak yılın aylarını satır listesinde görür', async ({ page }) => {
    await rolKur(page, 'ortak');
    await ac(page, '/hakedis', '2026 yılında 11 ay var.');
    await expect(page.getByText('Hangi ay ne kadar kazandım?')).toBeVisible();
    await expect(page.getByText('Hakediş, ortak olarak kazandığınız paradır.')).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Yıl' })).toBeVisible();

    const liste = page.getByRole('list', { name: '2026 yılının ayları' });
    await expect(liste).toBeVisible();
    await expect(page.getByRole('table')).toHaveCount(0);

    const kasim = ayOgesi(liste, '2026-11');
    await expect(kasim.locator('[data-ay-durumu="acik"]')).toContainText('Açık');
    await expect(kasim).toContainText(/Bu ay .+ ₺ kazandınız\./);
    await expect(kasim).toContainText('Ödeme 31 Aralık 2026 Perşembe günü yapılacak.');
    await expect(kasim).toContainText('Bu ay sürüyor.');
    const ekim = ayOgesi(liste, '2026-10');
    await expect(ekim.locator('[data-ay-durumu="onayli"]')).toContainText('Onaylı');
    const eylul = ayOgesi(liste, '2026-09');
    await expect(eylul.locator('[data-ay-durumu="odendi"]')).toContainText('Ödendi');
    await expect(eylul).toContainText('Ödeme 31 Ekim 2026 Cumartesi günü yapıldı.');
    await denetle(page);
  });

  test('ay bağlantısı ayın sayfasını açar', async ({ page }) => {
    await rolKur(page, 'ortak');
    await ac(page, '/hakedis', '2026 yılında 11 ay var.');
    await ayOgesi(page.getByRole('list', { name: '2026 yılının ayları' }), '2026-11')
      .getByRole('link')
      .click();
    await expect(page).toHaveURL(/\/hakedis\/2026-11$/, { timeout: ACILIS_SURESI });
  });

  test('adresteki yıl gösterilir', async ({ page }) => {
    await rolKur(page, 'ortak');
    await ac(page, '/hakedis?yil=2025', '2025 yılında 10 ay var.');
    await expect(page.getByRole('list', { name: '2025 yılının ayları' })).toBeVisible();
  });

  test('geçersiz yılda en yeni yıl gösterilir', async ({ page }) => {
    await rolKur(page, 'ortak');
    await ac(page, '/hakedis?yil=abc', '2026 yılında 11 ay var.');
  });

  test('yıl klavyeyle seçilir ve geri tuşu önceki yıla döner', async ({ page }) => {
    await rolKur(page, 'ortak');
    await ac(page, '/hakedis', '2026 yılında 11 ay var.');
    const secim = page.getByRole('combobox', { name: 'Yıl' });
    await secim.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('.ant-select-dropdown')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\?yil=2025$/);
    await expect(page.getByText('2025 yılında 10 ay var.')).toBeVisible();
    await page.goBack();
    await expect(page.getByText('2026 yılında 11 ay var.')).toBeVisible();
  });

  test('yıl fareyle seçilir', async ({ page }) => {
    await rolKur(page, 'ortak');
    await ac(page, '/hakedis', '2026 yılında 11 ay var.');
    await page.getByRole('combobox', { name: 'Yıl' }).click();
    await page.locator('.ant-select-item-option').filter({ hasText: '2025' }).click();
    await expect(page).toHaveURL(/\?yil=2025$/);
    await expect(page.getByText('2025 yılında 10 ay var.')).toBeVisible();
  });

  test('kadrolu uzman prim cümlesini görür', async ({ page }) => {
    await rolKur(page, 'ortak', 'istoc-kadrolu-01');
    await ac(page, '/hakedis', '2026 yılında 11 ay var.');
    await expect(ana(page)).toContainText('Bu ay 20.973,64 ₺ prim kazandınız.');
    await expect(ana(page)).toContainText('Ödeme 30 Kasım 2026 Pazartesi günü yapılacak.');
    await denetle(page);
  });

  test('mevcut müşteri ücretsiz ay cümlesini görür ve hiç ₺ görmez', async ({ page }) => {
    await rolKur(page, 'ortak', 'istoc-musteri-03');
    await ac(page, '/hakedis', '2026 yılında 1 ay var.');
    await expect(ana(page)).toContainText('Bu ay 6 ay ücretsiz kullanım kazandınız.');
    await expect(ana(page)).not.toContainText('₺');
    await denetle(page);
  });

  test('Sahip ortaklara yazılan hakedişi görür', async ({ page }) => {
    await rolKur(page, 'sahip');
    await ac(page, '/hakedis', '2026 yılında 11 ay var.');
    await expect(ana(page)).toContainText(/Bu ay ortaklara .+ ₺ hakediş yazıldı\./);
    await denetle(page);
  });
});

for (const genislik of GENISLIKLER) {
  test.describe(`Aylar ekranı ${genislik.ad}`, () => {
    test.use({ viewport: { width: genislik.width, height: genislik.height } });

    test('doğru görünüm, taşma yok, metin ve hedef boyutu doğru', async ({ page }) => {
      await rolKur(page, 'ortak');
      await ac(page, '/hakedis', '2026 yılında 11 ay var.');
      if (genislik.width >= 1024) {
        const tablo = page.getByRole('table');
        await expect(tablo).toBeVisible();
        await expect(page.getByRole('list', { name: '2026 yılının ayları' })).toHaveCount(0);
        await expect(tablo.getByRole('columnheader', { name: 'Ödeme günü' })).toBeVisible();
        const satir = tablo
          .getByRole('row')
          .filter({ has: page.locator('time[datetime="2026-11"]') });
        await expect(satir.locator('[data-ay-durumu="acik"]')).toBeVisible();
        await denetle(page);
        await satir.getByRole('link', { name: 'Kasım 2026' }).click();
        await expect(page).toHaveURL(/\/hakedis\/2026-11$/, { timeout: ACILIS_SURESI });
      } else {
        await expect(page.getByRole('list', { name: '2026 yılının ayları' })).toBeVisible();
        await expect(page.getByRole('table')).toHaveCount(0);
        await denetle(page);
      }
    });

    test('Sahip görünümünde taşma yok', async ({ page }) => {
      await rolKur(page, 'sahip');
      await ac(page, '/hakedis', '2026 yılında 11 ay var.');
      await denetle(page);
    });
  });
}
