/**
 * Kabul cümlesi: Kullanıcının sistemi karanlık temadaysa bütün ekran karanlık açılır.
 * Yazılar okunur, hiçbir yüzey açık renkte kalmaz. Belge önizlemeleri bilerek kâğıt rengindedir.
 *
 * Sınananlar:
 * - Tek başına çalışan uygulama sistemin tercihini izler ve tercih değişince hemen değişir.
 * - Beş ekran iki temada, 320 pikselde ve masaüstünde açılır: karar ekranı, aday listesi,
 *   aday formu, içinde seçim listesi açık çekmece ve raporlar.
 * - axe iki temada da ciddi ihlal bulmaz. Kontrast buna dahildir.
 * - Karanlık temada hiçbir yüzey açık renkte kalmaz. Açık temada sayfa açıktır.
 *
 * `TEMA_GORUNTU_KLASORU` verilirse test her ekranın görüntüsünü o klasöre yazar.
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { durulmayiBekle } from './hareketOlcer';
import { BELGE_ONIZLEMELERI, KARANLIK_YUZEY_SINIRI, yuzeyleriOrnekle } from './temaYardimci';
import {
  ac,
  axeDenetle,
  GENISLIKLER,
  ILK_GENISLIK,
  type Genislik,
  type OrnekRol,
} from './yonetimYardimci';

const MASAUSTU = GENISLIKLER.find((g) => g.ad === 'masaustu') as Genislik;
const GORUNTU_KLASORU = process.env.TEMA_GORUNTU_KLASORU;

type Tema = 'aydinlik' | 'karanlik';

interface Ekran {
  ad: string;
  yol: string;
  rol: OrnekRol;
  /** Ekran hazır olunca görünen öğeyi bekler ve gerekiyorsa katmanı açar. */
  hazirla: (page: Page) => Promise<void>;
}

const EKRANLAR: readonly Ekran[] = [
  {
    ad: 'kararlar',
    yol: '/yonetim/kararlar',
    rol: 'sahip',
    hazirla: async (page) => {
      await expect(page.getByText(/karar sizi bekliyor/).first()).toBeVisible({ timeout: 15_000 });
    },
  },
  {
    ad: 'aday-listesi',
    yol: '/crm/adaylar',
    rol: 'ortak',
    hazirla: async (page) => {
      await expect(page.getByText('6 açık adayınız var.')).toBeVisible({ timeout: 15_000 });
    },
  },
  {
    ad: 'aday-formu',
    yol: '/crm/adaylar/yeni',
    rol: 'ortak',
    hazirla: async (page) => {
      await expect(page.getByRole('combobox', { name: /Aday nereden geldi/ })).toBeVisible({
        timeout: 15_000,
      });
    },
  },
  {
    ad: 'cekmece-ve-secim',
    yol: '/crm/ayarlar/kullanicilar',
    rol: 'sahip',
    hazirla: async (page) => {
      await page.getByRole('button', { name: 'Kullanıcı davet edin' }).click();
      const cekmece = page.getByRole('dialog', { name: 'Kullanıcı davet edin' });
      await expect(cekmece.getByRole('textbox', { name: /Adı ve soyadı/ })).toBeVisible();
      await cekmece.getByRole('combobox', { name: /Rolü/ }).click();
      await expect(page.locator('.ant-select-item-option').first()).toBeVisible();
    },
  },
  {
    ad: 'raporlar',
    yol: '/crm/raporlar',
    rol: 'sahip',
    hazirla: async (page) => {
      await expect(page.locator('main [data-katalog="grafik"]').first()).toBeVisible({
        timeout: 15_000,
      });
    },
  },
];

async function ekraniAc(page: Page, ekran: Ekran, tema: Tema, genislik: Genislik): Promise<void> {
  await page.emulateMedia({ colorScheme: tema === 'karanlik' ? 'dark' : 'light' });
  await ac(page, ekran.yol, { rol: ekran.rol, genislik });
  await ekran.hazirla(page);
  await durulmayiBekle(page);
}

async function goruntuAl(page: Page, ekran: Ekran, tema: Tema, genislik: Genislik, motor: string) {
  if (!GORUNTU_KLASORU || motor !== 'chromium') return;
  mkdirSync(GORUNTU_KLASORU, { recursive: true });
  await page.screenshot({
    path: path.join(GORUNTU_KLASORU, `${ekran.ad}-${tema}-${genislik.ad}.jpg`),
    type: 'jpeg',
    quality: 72,
  });
}

for (const genislik of [ILK_GENISLIK, MASAUSTU]) {
  for (const tema of ['karanlik', 'aydinlik'] as const) {
    test.describe(`Tema ${tema}, ${genislik.ad}`, () => {
      for (const ekran of EKRANLAR) {
        test(`${ekran.ad}: renkler temaya uyar ve yazılar okunur`, async ({ page }, bilgi) => {
          test.setTimeout(90_000);
          await ekraniAc(page, ekran, tema, genislik);

          await expect(page.locator('html')).toHaveAttribute('data-sp-tema', tema);
          const duzen = await page.evaluate(
            () => getComputedStyle(document.documentElement).colorScheme,
          );
          expect(duzen).toBe(tema === 'karanlik' ? 'dark' : 'light');

          const yuzeyler = await yuzeyleriOrnekle(page, 'body', BELGE_ONIZLEMELERI);
          expect(yuzeyler.length, 'ekranda yüzey ölçülmeli').toBeGreaterThan(0);
          if (tema === 'karanlik') {
            const acikKalan = yuzeyler.filter((y) => y.parlaklik > KARANLIK_YUZEY_SINIRI);
            expect(acikKalan, 'karanlık temada açık renkli yüzey kalmaz').toEqual([]);
          } else {
            const sayfa = await page.evaluate(
              () => getComputedStyle(document.body).backgroundColor,
            );
            expect(sayfa).toBe('rgb(244, 242, 236)');
          }
          await goruntuAl(page, ekran, tema, genislik, bilgi.project.name);
          await axeDenetle(page);
        });
      }
    });
  }
}

test.describe('Tema: canlı değişim', () => {
  test('sistem tercihi değişince ekran yeniden yüklenmeden ve hareketsiz değişir', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await ac(page, '/crm/adaylar', { rol: 'ortak', genislik: MASAUSTU });
    await expect(page.getByText('6 açık adayınız var.')).toBeVisible({ timeout: 15_000 });
    await durulmayiBekle(page);
    // Sayfa yenilenirse bu işaret kaybolur.
    await page.evaluate(() => {
      (window as unknown as { temaIsareti?: string }).temaIsareti = 'duruyor';
    });
    await expect(page.locator('html')).toHaveAttribute('data-sp-tema', 'aydinlik');

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveAttribute('data-sp-tema', 'karanlik');
    const karanlik = await page.evaluate(() => ({
      zemin: getComputedStyle(document.body).backgroundColor,
      isaret: (window as unknown as { temaIsareti?: string }).temaIsareti,
      // Tema değişimi çapraz solma yapmaz: zemin ve yazı rengi geçişsiz değişir.
      gecis: document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .flatMap((a) => (a.effect as KeyframeEffect).getKeyframes().flatMap((k) => Object.keys(k)))
        .filter((ad) => ad === 'opacity'),
    }));
    expect(karanlik.zemin).toBe('rgb(18, 17, 16)');
    expect(karanlik.isaret).toBe('duruyor');
    expect(karanlik.gecis).toEqual([]);
    const yuzeyler = await yuzeyleriOrnekle(page, 'body', BELGE_ONIZLEMELERI);
    expect(yuzeyler.filter((y) => y.parlaklik > KARANLIK_YUZEY_SINIRI)).toEqual([]);

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-sp-tema', 'aydinlik');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
      'rgb(244, 242, 236)',
    );
  });

  test('e-posta önizlemesi karanlık temada da kâğıt rengindedir ve çerçevelidir', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await ac(page, '/crm/adaylar/ADY-0001/eposta', { rol: 'ortak', genislik: MASAUSTU });
    const kutu = page.locator('[class*="epostaKutusu"]').first();
    await expect(kutu).toBeVisible({ timeout: 15_000 });
    const stil = await kutu.evaluate((oge) => {
      const s = getComputedStyle(oge);
      return { zemin: s.backgroundColor, duzen: s.colorScheme, golge: s.boxShadow };
    });
    expect(stil.zemin).toBe('rgb(255, 255, 255)');
    expect(stil.duzen).toBe('light');
    // Karanlık sayfada kâğıdı ince açık bir çizgi çerçeveler.
    expect(stil.golge).toContain('rgba(255, 255, 255');
    // Önizleme çerçevesinde betik çalışmaz. axe çerçevenin içine giremez.
    await axeDenetle(page, 'iframe');
  });
});
