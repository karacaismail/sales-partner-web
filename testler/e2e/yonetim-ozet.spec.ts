/*
 * Kabul cümlesi:
 * Murat Bey /yonetim ekranını açınca ilk bakışta yalnız üç cümle ve tek bir "Kararları görün"
 * düğmesi görür: bu ay ortaklara ne ödeyeceği, şirkete ne katkı payı kaldığı ve kaç kararın onu
 * beklediği. Ayrıntılar aşağı kaydırınca gelir.
 */
import { expect, test, type Page } from '@playwright/test';
import { BASLIK_BEKLEME } from '../yardimci';
import {
  GENISLIKLER,
  ILK_GENISLIK,
  ORTAK_ROLLERI,
  YONETIM_ROLLERI,
  anaDugmeSayisi,
  rolSec,
  type Genislik,
  type OrnekRol,
  axeDenetle,
  yerlesimiDenetle,
} from './yonetimYardimci';

const YOL = '/yonetim';
/**
 * `ac` yardımcısıyla aynı işi yapar. Tek fark, ilk çizimi daha uzun bekler.
 * Geliştirme sunucusu yük altındayken ilk çizim 5 saniyeden uzun sürebilir.
 */
async function ac(
  page: Page,
  yol: string,
  { rol = 'sahip', genislik = ILK_GENISLIK }: { rol?: OrnekRol; genislik?: Genislik } = {},
) {
  await page.setViewportSize({ width: genislik.width, height: genislik.height });
  await rolSec(page, rol);
  await page.goto(yol);
  await expect(page.locator('h1')).toHaveCount(1, { timeout: BASLIK_BEKLEME });
}

/** Düğmenin ortasındaki nokta düğmenin kendisine mi düşüyor? Alt sekme üstünü örtmemeli. */
async function ortulmemisMi(dugme: ReturnType<Page['getByRole']>) {
  return dugme.evaluate((d) => {
    const kutu = d.getBoundingClientRect();
    const nokta = document.elementFromPoint(kutu.left + kutu.width / 2, kutu.top + kutu.height / 2);
    return nokta !== null && d.contains(nokta);
  });
}

function cevapBolumu(page: Page) {
  return page.locator('main [data-katalog="cevap-bolumu"]');
}

function ayrintilarBasligi(page: Page) {
  return page.getByRole('heading', { level: 2, name: 'Ayrıntılar' });
}

/** Öğenin üst kenarı görünen alanın altında mı? */
async function katlamaAltindaMi(page: Page, secici: ReturnType<typeof ayrintilarBasligi>) {
  const kutu = await secici.boundingBox();
  const yukseklik = page.viewportSize()?.height ?? 0;
  return kutu !== null && kutu.y >= yukseklik;
}

async function ilkEkraniDenetle(page: Page) {
  const bolum = cevapBolumu(page);
  await expect(bolum).toHaveCount(1, { timeout: 30_000 });
  await expect(bolum.getByText(/^Bu ay ortaklara .+ ödeyeceksiniz\.$/)).toBeVisible();
  await expect(bolum.getByText(/^Şirkete .+ katkı payı kaldı\.$/)).toBeVisible();
  await expect(
    bolum.getByText(/^(\d+ karar sizi bekliyor\.|Sizi bekleyen karar yok\.)$/),
  ).toBeVisible();
  expect(await anaDugmeSayisi(page)).toBe(1);
  await expect(page.locator('main table, main canvas')).toHaveCount(0);
  const dugme = page.getByRole('button', { name: 'Kararları görün' });
  const yukseklik = page.viewportSize()?.height ?? 0;
  // Düğme her genişlikte ilk ekranda tam görünür ve alt sekmeler onu örtmez.
  expect(yukseklik).toBeGreaterThan(0);
  await expect(dugme).toBeInViewport({ ratio: 1 });
  expect(await ortulmemisMi(dugme), 'alt sekmeler düğmeyi örtmemeli').toBe(true);
  await expect(ayrintilarBasligi(page)).toBeAttached();
  const dugmeKutusu = await dugme.boundingBox();
  const ayrintiKutusu = await ayrintilarBasligi(page).boundingBox();
  expect(dugmeKutusu, 'düğme çizilmeli').not.toBeNull();
  expect(ayrintiKutusu, 'ayrıntılar başlığı çizilmeli').not.toBeNull();
  if (dugmeKutusu && ayrintiKutusu) {
    expect(ayrintiKutusu.y - (dugmeKutusu.y + dugmeKutusu.height)).toBeGreaterThan(0);
  }
  expect(
    await katlamaAltindaMi(page, ayrintilarBasligi(page)),
    'ayrıntılar katlamanın altında',
  ).toBe(true);
}

test.describe('yönetim özeti', () => {
  test('320 genişlikte ilk ekranda üç cümle ve tek ana düğme görünür', async ({ page }) => {
    await ac(page, YOL, { rol: 'sahip', genislik: ILK_GENISLIK });
    await ilkEkraniDenetle(page);
    await expect(page.locator('main .sp-koyu')).toHaveCount(1);
    await yerlesimiDenetle(page);
    await axeDenetle(page);
  });

  test('320 genişlikte düğme sayfayı yenilemeden kararlar ekranını açar', async ({ page }) => {
    await ac(page, YOL, { rol: 'sahip', genislik: ILK_GENISLIK });
    await page.evaluate(() => {
      (window as unknown as { yenilenmedi: boolean }).yenilenmedi = true;
    });
    await page.getByRole('button', { name: 'Kararları görün' }).click();
    await expect(page).toHaveURL(/\/yonetim\/kararlar$/);
    expect(
      await page.evaluate(() => (window as unknown as { yenilenmedi?: boolean }).yenilenmedi),
    ).toBe(true);
  });

  test('320 genişlikte aşağı kaydırınca ayrıntılar ve bağlantılar gelir', async ({ page }) => {
    await ac(page, YOL, { rol: 'sahip', genislik: ILK_GENISLIK });
    const baslik = ayrintilarBasligi(page);
    await baslik.scrollIntoViewIfNeeded();
    await expect(baslik).toBeInViewport();
    await expect(page.getByText(/^Katkı payı, /)).toBeVisible();
    await expect(page.getByText(/^Kasım 2026 ayında .+ tahsilat yapıldı\.$/)).toBeVisible();
    await expect(page.getByText(/^Kasım 2026 ayı açık\./)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Kapanışı görün' })).toHaveAttribute(
      'href',
      '/yonetim/ay-kapanisi/2026-11',
    );
    await expect(page.getByRole('link', { name: 'Ödeme taleplerini görün' })).toHaveAttribute(
      'href',
      '/yonetim/odemeler',
    );
    await expect(page.getByRole('link', { name: 'Vergi profillerini görün' })).toHaveAttribute(
      'href',
      '/yonetim/vergi',
    );
    const kararListesi = page.getByRole('list', { name: 'Sizi bekleyen kararlar' });
    const ogeler = kararListesi.getByRole('link');
    expect(await ogeler.count()).toBeGreaterThan(0);
    expect(await ogeler.count()).toBeLessThanOrEqual(3);
    await yerlesimiDenetle(page);
  });

  test('bekleyen karar bağlantısı sayfayı yenilemeden kararın adresini açar', async ({ page }) => {
    await ac(page, YOL, { rol: 'sahip', genislik: ILK_GENISLIK });
    await page.evaluate(() => {
      (window as unknown as { yenilenmedi: boolean }).yenilenmedi = true;
    });
    const ilk = page
      .getByRole('list', { name: 'Sizi bekleyen kararlar' })
      .getByRole('link')
      .first();
    const hedef = await ilk.getAttribute('href');
    expect(hedef).toMatch(/^\/yonetim\//);
    await ilk.click();
    await expect(page).toHaveURL((adres) => `${adres.pathname}${adres.search}` === hedef);
    expect(
      await page.evaluate(() => (window as unknown as { yenilenmedi?: boolean }).yenilenmedi),
    ).toBe(true);
  });

  test('320 genişlikte Tab tuşu ana düğmeye ve bağlantılara ulaşır', async ({
    page,
    browserName,
  }) => {
    // Safari bağlantılara yalnız Alt+Tab ile gider. Bu tarayıcının varsayılan ayarıdır.
    const tus = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
    await ac(page, YOL, { rol: 'sahip', genislik: ILK_GENISLIK });
    const hedefler = [
      page.getByRole('button', { name: 'Kararları görün' }),
      page.getByRole('link', { name: 'Kapanışı görün' }),
      page.getByRole('link', { name: 'Ödeme taleplerini görün' }),
      page.getByRole('link', { name: 'Vergi profillerini görün' }),
    ];
    await expect(page.getByRole('button', { name: 'Kararları görün' })).toBeVisible();
    for (const hedef of hedefler) {
      let ulasti = false;
      for (let i = 0; i < 40 && !ulasti; i += 1) {
        await page.keyboard.press(tus);
        ulasti = await hedef.evaluate((d) => d === document.activeElement);
      }
      expect(ulasti, `${await hedef.textContent()} odağa gelmeli`).toBe(true);
    }
  });

  for (const genislik of GENISLIKLER) {
    test(`${genislik.ad} genişlikte ayrıntılar katlamanın altında kalır`, async ({ page }) => {
      await ac(page, YOL, { rol: 'sahip', genislik });
      await ilkEkraniDenetle(page);
      await yerlesimiDenetle(page);
    });
  }

  test('1440x900 genişlikte erişilebilirlik taraması temizdir', async ({ page }) => {
    const masaustu = GENISLIKLER[GENISLIKLER.length - 1];
    await ac(page, YOL, { rol: 'sahip', genislik: masaustu });
    await ilkEkraniDenetle(page);
    await axeDenetle(page);
  });

  for (const rol of YONETIM_ROLLERI) {
    test(`${rol} rolü özeti görür`, async ({ page }) => {
      await ac(page, YOL, { rol });
      await ilkEkraniDenetle(page);
    });
  }

  for (const rol of ORTAK_ROLLERI) {
    test(`${rol} rolü yetki yok ekranına gider`, async ({ page }) => {
      await ac(page, YOL, { rol });
      await expect(page).toHaveURL(/\/yetki-yok$/, { timeout: 30_000 });
      await expect(cevapBolumu(page)).toHaveCount(0);
    });
  }
});
