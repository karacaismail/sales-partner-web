/**
 * Kabul cümlesi: Klavyeyle gezen kullanıcı odağın nerede olduğunu her zaman görür.
 *
 * Ekran ölçümünün WebKit bulguları:
 * - Ekrandan uzun bir bölge odak alınca çizgi bölgenin altında, ekranın dışında kalıyordu.
 * - Seçili sekmenin altındaki odak çizgisi açık temada 2,03:1, karanlık temada 1,22:1 kontrast veriyordu.
 *
 * Sınananlar (Chromium ve WebKit, iki tema):
 * - Seçili sekmenin odak çizgisi sekmenin dolgusunda en az 3:1 kontrast verir.
 * - Ekrandan uzun sekme paneli odak alınca çizgi panelin üst kenarındadır ve ekranın içindedir.
 * - Çizgi öğeyi çevrelemez: tek kenarda düz bir çizgidir.
 */
import { expect, test, type Page } from '@playwright/test';
import { durulmayiBekle } from './hareketOlcer';
import { kontrast } from './temaYardimci';
import { ac, GENISLIKLER, type Genislik } from './yonetimYardimci';

const MASAUSTU = GENISLIKLER.find((g) => g.ad === 'masaustu') as Genislik;

interface OdakOlcumu {
  /** Odak çizgisinin rengi. */
  cizgi: string;
  /** Çizgi öğenin üstünde mi (uzun bölge) yoksa altında mı? */
  ustte: boolean;
  /** Çizginin kalınlığı, piksel. */
  kalinlik: number;
  sol: number;
  genislik: number;
  /** Yatay kayma ve bulanıklık sıfır mı? Sıfırsa çizgi düzdür ve öğeyi çevrelemez. */
  duz: boolean;
  ust: number;
  alt: number;
  ekran: number;
}

/** Odaktaki öğenin çizgisini ölçer. `box-shadow` değeri "renk x y bulanıklık yayılma" biçimindedir. */
async function odagiOlc(page: Page): Promise<OdakOlcumu | null> {
  return page.evaluate(() => {
    const oge = document.activeElement;
    if (!oge || oge === document.body) return null;
    const golge = getComputedStyle(oge).boxShadow;
    const eslesme =
      /^(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px(\s+inset)?$/.exec(
        golge,
      );
    if (!eslesme) return null;
    const kutu = oge.getBoundingClientRect();
    return {
      cizgi: eslesme[1],
      ustte: Number(eslesme[3]) < 0,
      kalinlik: Math.abs(Number(eslesme[3])),
      sol: kutu.left,
      genislik: kutu.width,
      // Yatay kayma, bulanıklık ve yayılma sıfırdır. İç gölge de değildir: içerik onu örter.
      duz:
        Number(eslesme[2]) === 0 &&
        Number(eslesme[4]) === 0 &&
        Number(eslesme[5]) === 0 &&
        !eslesme[6],
      ust: kutu.top,
      alt: kutu.bottom,
      ekran: window.innerHeight,
    };
  });
}

/**
 * Ekranın bir şeridinde verilen renge boyanmış piksellerin payını ölçer (0 ile 1 arası).
 * Hesaplanan stil çizginin gerçekten göründüğünü söylemez: içerik ya da başka bir öğe onu örtebilir.
 * Bu yüzden ekran görüntüsünün pikselleri sayılır.
 */
async function serittekiRenkPayi(
  page: Page,
  serit: { x: number; y: number; width: number; height: number },
  renk: string,
): Promise<number> {
  const goruntu = await page.screenshot({ clip: serit, animations: 'disabled', caret: 'hide' });
  return page.evaluate(
    async ({ veri, hedef }) => {
      const resim = new Image();
      resim.src = `data:image/png;base64,${veri}`;
      await resim.decode();
      const tuval = document.createElement('canvas');
      tuval.width = resim.naturalWidth;
      tuval.height = resim.naturalHeight;
      const cizim = tuval.getContext('2d');
      if (!cizim) return 0;
      cizim.drawImage(resim, 0, 0);
      const [r, g, b] = (/rgba?\(([^)]+)\)/.exec(hedef)?.[1] ?? '').split(/[,\s]+/).map(Number);
      const { data } = cizim.getImageData(0, 0, tuval.width, tuval.height);
      let uyan = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (
          Math.abs(data[i] - r) < 12 &&
          Math.abs(data[i + 1] - g) < 12 &&
          Math.abs(data[i + 2] - b) < 12
        ) {
          uyan += 1;
        }
      }
      return uyan / (data.length / 4);
    },
    { veri: goruntu.toString('base64'), hedef: renk },
  );
}

/** Odak istenen öğeye gelene kadar Tab tuşuna basar. En çok 60 kez basar. */
async function odagaGit(page: Page, secici: string, herOge = false): Promise<boolean> {
  for (let i = 0; i < 80; i += 1) {
    // WebKit bağlantıları Tab ile atlar. Alt+Tab bütün öğelerde durur.
    await page.keyboard.press(herOge ? 'Alt+Tab' : 'Tab');
    const geldi = await page.evaluate((s) => document.activeElement?.matches(s) ?? false, secici);
    if (geldi) return true;
  }
  return false;
}

test('odak çizgisi ekranın alt kenarının altında kalmaz', async ({ page, browserName }) => {
  // Ekran ölçümünün bulgusu: tarayıcı odaklanan öğeyi ekranın alt kenarına yaslıyordu.
  // Çizgi öğenin altındadır. Öğe alt kenara yaslanınca çizgi ekranın dışında kalıyordu.
  await ac(page, '/musteriler', { rol: 'ortak', genislik: MASAUSTU });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 15_000 });
  await durulmayiBekle(page);
  const disarida: unknown[] = [];
  let cizgili = 0;
  for (let i = 0; i < 40; i += 1) {
    // WebKit bağlantıları Tab ile atlar. Alt+Tab bütün öğelerde durur.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    const olcum = await odagiOlc(page);
    if (!olcum || olcum.ustte) continue;
    cizgili += 1;
    if (olcum.alt + olcum.kalinlik > olcum.ekran) disarida.push({ durak: i, ...olcum });
  }
  expect(cizgili, 'çizgili durak ölçülmeli').toBeGreaterThan(20);
  expect(disarida, 'her odak çizgisi ekranın içindedir').toEqual([]);
});

for (const tema of ['aydinlik', 'karanlik'] as const) {
  test.describe(`Odak çizgisi, ${tema} tema`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: tema === 'karanlik' ? 'dark' : 'light' });
      await ac(page, '/crm/gorevler', { rol: 'ortak', genislik: MASAUSTU });
      await expect(page.getByRole('tab', { selected: true })).toBeVisible({ timeout: 15_000 });
      await durulmayiBekle(page);
    });

    test('seçili sekmenin odak çizgisi sekmenin dolgusunda en az 3:1 kontrast verir', async ({
      page,
    }) => {
      // Sekme listesinde odak seçili sekmeye gelir. Öteki sekmelere ok tuşuyla geçilir.
      expect(await odagaGit(page, '[role="tab"][aria-selected="true"]'), 'odak sekmeye gelir').toBe(
        true,
      );
      await expect(page.locator('html')).toHaveAttribute('data-klavye', 'acik');
      const olcum = await odagiOlc(page);
      expect(olcum, 'seçili sekmede odak çizgisi vardır').not.toBeNull();
      // Seçili sekmenin dolgusunu başparmak boyar.
      const dolgu = await page
        .locator('.ant-tabs-ink-bar')
        .first()
        .evaluate((oge) => getComputedStyle(oge).backgroundColor);
      const oran = kontrast(olcum?.cizgi ?? '', dolgu);
      expect(oran, `çizgi ${olcum?.cizgi}, dolgu ${dolgu}`).toBeGreaterThanOrEqual(3);
      expect(olcum?.duz, 'çizgi düzdür, öğeyi çevrelemez').toBe(true);
      expect(olcum?.kalinlik).toBeGreaterThanOrEqual(2);
    });

    for (const [ad, yol, secici] of [
      ['sekme paneli', '/crm/gorevler', '[role="tabpanel"][tabindex]'],
      ['tablo bölgesi', '/hakedis', '[role="region"][tabindex]'],
    ] as const) {
      test(`ekrandan uzun ${ad} odak alınca çizgi ekranın içinde görünür`, async ({
        page,
        browserName,
      }) => {
        if (yol !== '/crm/gorevler') {
          await ac(page, yol, { rol: 'ortak', genislik: MASAUSTU });
          await durulmayiBekle(page);
        }
        const bolge = page.locator(secici).first();
        await expect(bolge).toBeVisible({ timeout: 15_000 });
        const boy = await bolge.evaluate((oge) => oge.getBoundingClientRect().height);
        expect(boy, 'bölge ekrandan uzundur').toBeGreaterThan(MASAUSTU.height);
        expect(await odagaGit(page, secici, browserName === 'webkit'), 'odak bölgeye gelir').toBe(
          true,
        );
        const olcum = await odagiOlc(page);
        expect(olcum, 'panelde odak çizgisi vardır').not.toBeNull();
        if (!olcum) return;
        // Çizgi panelin üstündedir. Alt kenar ekranın dışında kalsa da çizgi görünür.
        expect(olcum.ustte, 'çizgi bölgenin üstündedir').toBe(true);
        expect(olcum.duz).toBe(true);
        expect(olcum.ust - olcum.kalinlik, 'çizgi ekranın içindedir').toBeGreaterThanOrEqual(0);
        expect(olcum.ust).toBeLessThanOrEqual(olcum.ekran);
        // Çizgi gerçekten boyanır: şeridin piksellerinin çoğu odak rengindedir.
        // Yapışan üst çubuk ya da bölgenin içeriği çizgiyi örterse bu pay düşer.
        const pay = await serittekiRenkPayi(
          page,
          {
            x: Math.max(0, olcum.sol),
            // Bölgenin üst kenarı yarım piksele düşebilir. Şerit bir piksel yukarı ve aşağı taşar.
            y: Math.floor(olcum.ust - olcum.kalinlik) - 1,
            width: Math.min(olcum.genislik, MASAUSTU.width - Math.max(0, olcum.sol)),
            height: olcum.kalinlik + 2,
          },
          olcum.cizgi,
        );
        // En az iki tam satır bütün genişlikte boyanır.
        const boyananSatir = pay * (olcum.kalinlik + 2);
        expect(boyananSatir, 'çizginin boyanan satır sayısı').toBeGreaterThanOrEqual(
          (olcum.kalinlik - 1) * 0.95,
        );
        const zemin = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        expect(
          kontrast(olcum.cizgi, zemin),
          `çizgi ${olcum.cizgi}, zemin ${zemin}`,
        ).toBeGreaterThanOrEqual(3);
      });
    }
  });
}
