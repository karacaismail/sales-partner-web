import { expect, test, type Page } from '@playwright/test';
import { BASLIK_BEKLEME, yatayTasma } from '../yardimci';
import { rolSec, type OrnekRol } from './yonetimYardimci';

/**
 * Telefon kabuğu ve katmanlar, 320 × 480 piksel.
 *
 * Ölçülen kabul sayıları:
 * - Başlık ekranda bir kez görünür. Sayfada tek `h1` vardır.
 * - Örnek veri şeridi yokken ilk içerik bloğu en geç 200. pikselde başlar.
 * - Kalıcı çubuklar ekranın en çok yüzde 30'unu alır.
 * - Açılan seçim listesi ekranın içinde kalır ve kendi kutusunu örtmez.
 * - Çekmecenin kapatma düğmesi en az 44 × 44 pikseldir.
 * - Form çekmecesinin ana düğmesi kaydırmadan görünür.
 * - Sığmayan sekmeler alt satıra geçer ya da kendi kabında kayar.
 */
test.describe.configure({ timeout: 120_000 });

interface Boyut {
  width: number;
  height: number;
}

/** İlk kabul ekranı: iPhone 4, 320 × 480 CSS piksel. */
const TELEFON: Boyut = { width: 320, height: 480 };
const MASAUSTU: Boyut = { width: 1440, height: 900 };

/** Boyutu ayarlar, rolü seçer ve adresi açar. Sayfada tek `h1` olana kadar bekler. */
async function ac(
  page: Page,
  yol: string,
  { rol, genislik }: { rol: OrnekRol; genislik: Boyut },
): Promise<void> {
  await page.setViewportSize(genislik);
  await rolSec(page, rol);
  await page.goto(yol);
  await expect(page.locator('h1')).toHaveCount(1, { timeout: BASLIK_BEKLEME });
}

interface Ekran {
  yol: string;
  rol: OrnekRol;
}

const EKRANLAR: readonly Ekran[] = [
  { yol: '/', rol: 'ortak' },
  { yol: '/dashboard', rol: 'ortak' },
  { yol: '/hakedis/2026-11', rol: 'ortak' },
  { yol: '/musteriler', rol: 'ortak' },
  { yol: '/crm/adaylar', rol: 'ortak' },
  { yol: '/crm/adaylar/ADY-0001', rol: 'ortak' },
  { yol: '/yonetim/ortaklar', rol: 'sahip' },
  { yol: '/yonetim/karlilik', rol: 'sahip' },
];

/** Örnek veri şeridi yalnız sahte API açıkken vardır. Gerçek backend ile ekran böyle görünür. */
async function seridiGizle(page: Page): Promise<void> {
  await page.addStyleTag({
    content: 'aside:has([data-yuva="ornek-veri-seridi"]) { display: none !important; }',
  });
  await page.evaluate(() => window.scrollTo(0, 0));
}

/** Sayfa içeriği yerine oturana kadar bekler: iskelet gider ve yazı tipi yüklenir. */
async function durul(page: Page): Promise<void> {
  await page
    .waitForFunction(
      () =>
        !Array.from(document.querySelectorAll('[data-katalog="yukleniyor-durumu"]')).some(
          (o) => o.getBoundingClientRect().height > 0,
        ),
      null,
      { timeout: 10_000 },
    )
    .catch(() => undefined);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForTimeout(300);
}

interface IlkEkranOlcusu {
  h1Sayisi: number;
  gorunenBaslikSayisi: number;
  ilkIcerikY: number | null;
  ilkIcerik: string;
}

/** Başlığın kaç kez göründüğünü ve sayfa başlığından sonraki ilk bloğun yerini ölçer. */
async function ilkEkraniOlc(page: Page): Promise<IlkEkranOlcusu> {
  return page.evaluate(() => {
    const gorunur = (oge: Element): boolean => {
      for (let o: Element | null = oge; o; o = o.parentElement) {
        const s = getComputedStyle(o);
        if (s.display === 'none' || s.visibility === 'hidden') return false;
        if (s.clipPath === 'inset(50%)' || s.clip === 'rect(0px, 0px, 0px, 0px)') return false;
      }
      const k = oge.getBoundingClientRect();
      return k.width > 1 && k.height > 1;
    };
    const ana = document.querySelector('main');
    const h1ler = Array.from(document.querySelectorAll('h1'));
    const baslik = (h1ler[0]?.textContent ?? '').trim();
    // Başlık metnini taşıyan görünür yaprak öğeler: kabuğun başlığı ve sayfanın h1 öğesi.
    const adaylar = Array.from(document.querySelectorAll('body header p, h1')).filter(
      (o) => (o.textContent ?? '').trim() === baslik && gorunur(o),
    );
    const sayfaBasligi = ana?.querySelector('[data-katalog="sayfa-basligi"]') ?? null;
    let ilk: Element | null = null;
    if (ana && sayfaBasligi) {
      for (let o: Element | null = sayfaBasligi; o && o !== ana && !ilk; o = o.parentElement) {
        for (let k = o.nextElementSibling; k; k = k.nextElementSibling) {
          if (gorunur(k) && k.getBoundingClientRect().height > 1) {
            ilk = k;
            break;
          }
        }
      }
    }
    return {
      h1Sayisi: h1ler.length,
      gorunenBaslikSayisi: adaylar.length,
      ilkIcerikY: ilk ? Math.round(ilk.getBoundingClientRect().top + window.scrollY) : null,
      ilkIcerik: ilk ? (ilk.textContent ?? '').trim().slice(0, 40) : '',
    };
  });
}

/** Kaydırılmış sayfada yerinde kalan tam genişlikli çubukların toplam yüksekliği. */
async function kaliciCubuklar(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const kare = () =>
      new Promise<void>((coz) => requestAnimationFrame(() => requestAnimationFrame(() => coz())));
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const adaylar = Array.from(document.body.querySelectorAll('*')).filter((o) => {
      const konum = getComputedStyle(o).position;
      const kutu = o.getBoundingClientRect();
      return (konum === 'fixed' || konum === 'sticky') && kutu.width >= vw * 0.5 && kutu.height > 0;
    });
    const enCok = Math.max(0, document.documentElement.scrollHeight - vh);
    window.scrollTo(0, Math.min(enCok, 120));
    await kare();
    const once = adaylar.map((o) => o.getBoundingClientRect().top);
    window.scrollTo(0, Math.min(enCok, 260));
    await kare();
    let toplam = 0;
    adaylar.forEach((o, sira) => {
      const kutu = o.getBoundingClientRect();
      const yerinde =
        getComputedStyle(o).position === 'fixed' || Math.abs(kutu.top - once[sira]) < 0.6;
      if (!yerinde || kutu.bottom <= 0 || kutu.top >= vh) return;
      toplam += Math.min(vh, kutu.bottom) - Math.max(0, kutu.top);
    });
    window.scrollTo(0, 0);
    await kare();
    return Math.round(toplam * 10) / 10;
  });
}

test.describe('Telefon kabuğu, 320 × 480 piksel', () => {
  for (const ekran of EKRANLAR) {
    test(`${ekran.yol} (${ekran.rol}): başlık bir kez görünür ve içerik ilk ekrandadır`, async ({
      page,
    }) => {
      await ac(page, ekran.yol, { rol: ekran.rol, genislik: TELEFON });
      await durul(page);
      await seridiGizle(page);
      // Sayfanın içeriği sunucudan gelir. İlk blok çizilene kadar beklenir.
      await expect
        .poll(async () => (await ilkEkraniOlc(page)).ilkIcerikY, { timeout: 15_000 })
        .not.toBeNull();
      const olcu = await ilkEkraniOlc(page);
      expect(olcu.h1Sayisi, 'sayfada tek h1 olmalı').toBe(1);
      expect(olcu.gorunenBaslikSayisi, 'başlık ekranda bir kez görünmeli').toBe(1);
      expect(olcu.ilkIcerikY, 'ilk içerik bloğu ölçülebilmeli').not.toBeNull();
      expect(olcu.ilkIcerikY ?? 999, `ilk içerik: ${olcu.ilkIcerik}`).toBeLessThanOrEqual(200);
      // İlk içerikten alt sekmelere kadar olan alan ekranın en az yüzde 45'idir.
      const cubuklar = await kaliciCubuklar(page);
      expect(cubuklar, 'kalıcı çubuklar ekranın en çok yüzde 30’unu almalı').toBeLessThanOrEqual(
        TELEFON.height * 0.3,
      );
      expect(await yatayTasma(page), 'sayfada yatay taşma olmamalı').toBeNull();
    });
  }

  test('asistan girişi başlık satırındadır, 44 pikseldir ve tek dokunuşla açılır', async ({
    page,
  }) => {
    await ac(page, '/hakedis/2026-11', { rol: 'ortak', genislik: TELEFON });
    await durul(page);
    const giris = page
      .locator('body header [data-yuva="niyet-yuzeyi"]')
      .getByRole('button', { name: 'Asistan', exact: true });
    await expect(giris).toBeVisible();
    const kutu = await giris.boundingBox();
    expect(kutu?.height ?? 0, 'asistan girişinin yüksekliği').toBeGreaterThanOrEqual(44);
    expect(kutu?.width ?? 0, 'asistan girişinin genişliği').toBeGreaterThanOrEqual(44);
    // Başlık tek satırdır: ekran adı ve asistan girişi yan yanadır.
    const baslik = await page.locator('body > div header, #root header').first().boundingBox();
    expect(baslik?.height ?? 999, 'başlık satırının yüksekliği').toBeLessThanOrEqual(80);
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(giris, 'kaydırınca da görünür kalmalı').toBeInViewport();
    await giris.click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('örnek veri şeridi tek satırlık yer tutar ve örnek veriyi söyler', async ({ page }) => {
    await ac(page, '/', { rol: 'ortak', genislik: TELEFON });
    await durul(page);
    const serit = page.getByRole('complementary', { name: 'Bilgi' });
    await expect(serit).toContainText('örnek veri');
    const kutu = await serit.boundingBox();
    expect(kutu?.height ?? 999, 'şerit yüksekliği').toBeLessThanOrEqual(64);
    const boyut = await serit
      .locator('p')
      .evaluate((p) => parseFloat(getComputedStyle(p).fontSize));
    expect(boyut).toBeGreaterThanOrEqual(14);
    // Şerit varken de ilk içerik ilk ekrandadır.
    const olcu = await ilkEkraniOlc(page);
    expect(olcu.ilkIcerikY ?? 999).toBeLessThanOrEqual(200 + (kutu?.height ?? 0));
  });
});

test.describe('Telefon kabuğu, yatay telefon', () => {
  for (const boyut of [
    { ad: '480 × 320', width: 480, height: 320 },
    { ad: '844 × 390', width: 844, height: 390 },
  ]) {
    test(`${boyut.ad}: kalıcı çubuklar kısa ekranı yemez`, async ({ page }) => {
      await ac(page, '/hakedis/2026-11', { rol: 'ortak', genislik: boyut });
      await durul(page);
      const cubuklar = await kaliciCubuklar(page);
      expect(cubuklar, 'kalıcı çubukların toplamı').toBeLessThanOrEqual(boyut.height * 0.3);
      await expect(
        page.locator('body header [data-yuva="niyet-yuzeyi"]').getByRole('button'),
      ).toBeInViewport();
      expect(await yatayTasma(page)).toBeNull();
    });
  }
});

/** Açık katmandaki bir düğmenin kutusunu ve gerçekten dokunulabilen alanını ölçer. */
async function vurusAlani(page: Page, secici: string): Promise<{ g: number; y: number }> {
  return page.evaluate((s) => {
    const oge = Array.from(document.querySelectorAll(s)).find(
      (o) => o.getBoundingClientRect().width > 0,
    );
    if (!oge) return { g: 0, y: 0 };
    const kutu = oge.getBoundingClientRect();
    const cx = kutu.left + kutu.width / 2;
    const cy = kutu.top + kutu.height / 2;
    const ait = (x: number, y: number) => {
      const u = document.elementFromPoint(x, y);
      return !!u && (u === oge || oge.contains(u));
    };
    if (!ait(cx, cy)) return { g: 0, y: 0 };
    let sol = 0;
    let sag = 0;
    let ust = 0;
    let alt = 0;
    while (sol < 40 && ait(cx - sol - 1, cy)) sol++;
    while (sag < 40 && ait(cx + sag + 1, cy)) sag++;
    while (ust < 40 && ait(cx, cy - ust - 1)) ust++;
    while (alt < 40 && ait(cx, cy + alt + 1)) alt++;
    return { g: sol + sag + 1, y: ust + alt + 1 };
  }, secici);
}

async function katmanDursun(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity,
      ),
  );
}

test.describe('Katmanlar, 320 × 480 piksel', () => {
  test('açılan seçim listesi ekranın içinde kalır ve kendi kutusunu örtmez', async ({ page }) => {
    await ac(page, '/crm/adaylar', { rol: 'ortak', genislik: TELEFON });
    await durul(page);
    const kutu = page.locator('main [role=combobox]:visible').first();
    await kutu.scrollIntoViewIfNeeded();
    await kutu.click();
    const liste = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
    await expect(liste).toBeVisible();
    await katmanDursun(page);
    const l = await liste.boundingBox();
    const tetik = await kutu.evaluate((o) => {
      const r = (o.closest('.ant-select') ?? o).getBoundingClientRect();
      return { x: r.left, y: r.top, width: r.width, height: r.height };
    });
    expect(l, 'liste ölçülebilmeli').not.toBeNull();
    if (!l) return;
    expect(l.y, 'liste ekranın üstünden taşmamalı').toBeGreaterThanOrEqual(0);
    expect(l.y + l.height, 'liste ekranın altından taşmamalı').toBeLessThanOrEqual(480);
    expect(l.x).toBeGreaterThanOrEqual(0);
    expect(l.x + l.width).toBeLessThanOrEqual(320);
    const ustUste = l.y < tetik.y + tetik.height - 0.5 && l.y + l.height > tetik.y + 0.5;
    expect(ustUste, 'liste kendi seçim kutusunu örtmemeli').toBe(false);
    // Liste kullanıcıya en az üç buçuk seçenek gösterir ya da seçeneklerin hepsini gösterir.
    const secenekSayisi = await page
      .locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')
      .count();
    expect(l.height, 'listenin yüksekliği').toBeGreaterThanOrEqual(
      Math.min(secenekSayisi * 44, 3.5 * 44),
    );
    // Klavye çalışır: aşağı ok ve Enter başka bir seçeneği seçer, liste kapanır, odak kutuda kalır.
    const once = await kutu.evaluate(
      (o) => o.closest('.ant-select')?.querySelector('.ant-select-content')?.textContent ?? '',
    );
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(liste).toBeHidden();
    const sonra = await kutu.evaluate(
      (o) => o.closest('.ant-select')?.querySelector('.ant-select-content')?.textContent ?? '',
    );
    expect(sonra).not.toBe(once);
    await expect(kutu).toBeFocused();
  });

  test('yapay zekâ çubuğunun kapatma düğmesi en az 44 × 44 pikseldir', async ({ page }) => {
    await ac(page, '/hakedis/2026-11', { rol: 'ortak', genislik: TELEFON });
    await durul(page);
    const dugme = page.locator('main [data-katalog="ai-dugmesi"]:visible').first();
    await dugme.scrollIntoViewIfNeeded();
    await dugme.click();
    await expect(page.locator('.ant-drawer-content-wrapper:visible')).toBeVisible();
    await katmanDursun(page);
    const alan = await vurusAlani(page, '.ant-drawer-open .ant-drawer-close');
    expect(alan.g, 'kapatma düğmesinin dokunma genişliği').toBeGreaterThanOrEqual(44);
    expect(alan.y, 'kapatma düğmesinin dokunma yüksekliği').toBeGreaterThanOrEqual(44);
  });

  for (const eylem of ['acikla', 'rapor', 'sor'] as const) {
    test(`"${eylem}" panelinin kapatma düğmesi en az 44 × 44 pikseldir`, async ({ page }) => {
      await ac(page, '/hakedis/2026-11', { rol: 'ortak', genislik: TELEFON });
      await durul(page);
      const dugme = page.locator('main [data-katalog="ai-dugmesi"]:visible').first();
      await dugme.scrollIntoViewIfNeeded();
      await dugme.click();
      await page.locator(`[data-bicim] [data-eylem="${eylem}"]:visible`).first().click();
      const panel = page.locator('.ant-drawer-open .ant-drawer-content-wrapper').last();
      await expect(panel).toBeVisible();
      await page.waitForTimeout(600);
      await katmanDursun(page);
      const alan = await vurusAlani(page, '.ant-drawer-open .ant-drawer-close');
      expect(alan.g, 'kapatma düğmesinin dokunma genişliği').toBeGreaterThanOrEqual(44);
      expect(alan.y, 'kapatma düğmesinin dokunma yüksekliği').toBeGreaterThanOrEqual(44);
    });
  }

  test('karar çekmecesinin kapatma düğmesi en az 44 × 44 pikseldir', async ({ page }) => {
    await ac(page, '/yonetim/kararlar', { rol: 'sahip', genislik: TELEFON });
    await durul(page);
    await page.getByRole('button', { name: 'Karar verin' }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await katmanDursun(page);
    const alan = await vurusAlani(page, '.ant-drawer-open .ant-drawer-close');
    expect(alan.g).toBeGreaterThanOrEqual(44);
    expect(alan.y).toBeGreaterThanOrEqual(44);
  });

  for (const form of [
    {
      yol: '/crm/ayarlar/abonelik',
      rol: 'sahip',
      ac: 'Ödeme bildirin',
      gonder: 'Bildirimi gönderin',
    },
    {
      yol: '/crm/kisiler/KSI-0001',
      rol: 'ortak',
      ac: 'Kişiyi düzenleyin',
      gonder: 'Kişiyi kaydedin',
    },
    {
      yol: '/crm/ayarlar/ozel-alanlar',
      rol: 'sahip',
      ac: 'Yeni alan ekleyin',
      gonder: 'Alanı ekleyin',
    },
  ] as const) {
    test(`${form.yol}: form çekmecesinin ana düğmesi kaydırmadan görünür`, async ({ page }) => {
      await ac(page, form.yol, { rol: form.rol, genislik: TELEFON });
      await durul(page);
      const acan = page.getByRole('button', { name: form.ac }).first();
      await acan.scrollIntoViewIfNeeded();
      await acan.click();
      const cekmece = page.getByRole('dialog');
      await expect(cekmece).toBeVisible();
      const gonder = cekmece.getByRole('button', { name: form.gonder });
      await expect(gonder).toBeVisible();
      await katmanDursun(page);
      const kutu = await gonder.boundingBox();
      expect(kutu, 'ana düğme ölçülebilmeli').not.toBeNull();
      if (!kutu) return;
      expect(kutu.y, 'ana düğme ekranın içinde başlamalı').toBeGreaterThanOrEqual(0);
      expect(kutu.y + kutu.height, 'ana düğme kaydırmadan görünmeli').toBeLessThanOrEqual(480);
      // Düğme gerçekten dokunulabilir: üstünde başka katman yoktur.
      const vuruyor = await gonder.evaluate((o) => {
        const r = o.getBoundingClientRect();
        const u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !!u && (u === o || o.contains(u));
      });
      expect(vuruyor, 'ana düğmeye dokunulabilmeli').toBe(true);
      // Gövde kendi içinde kayar. Başlık ve alt alan yerinde kalır.
      const govde = cekmece.locator('.ant-drawer-body');
      const once = await gonder.boundingBox();
      await govde.evaluate((o) => o.scrollTo(0, o.scrollHeight));
      const sonra = await gonder.boundingBox();
      expect(sonra?.y, 'gövde kayınca ana düğme yerinde kalmalı').toBe(once?.y);
      // Kapatma düğmesi 44 pikseldir.
      const alan = await vurusAlani(page, '.ant-drawer-open .ant-drawer-close');
      expect(alan.g).toBeGreaterThanOrEqual(44);
      expect(alan.y).toBeGreaterThanOrEqual(44);
      // Başlık, gövde ve alt alan aynı iç kenarı kullanır: sayfa kenarı, 16 piksel.
      const kenarlar = await cekmece.evaluate((o) => {
        const sol = (s: string) => {
          const e = o.querySelector(s);
          return e ? Math.round(parseFloat(getComputedStyle(e).paddingLeft)) : null;
        };
        return {
          baslik: sol('.ant-drawer-header'),
          govde: sol('.ant-drawer-body'),
          alt: sol('.ant-drawer-footer'),
        };
      });
      expect(kenarlar).toEqual({ baslik: 16, govde: 16, alt: 16 });
      // Form alt alandaki düğmeyle gönderilir: boş zorunlu alan uyarı verir, çekmece açık kalır.
      await gonder.click();
      await expect(cekmece).toBeVisible();
    });
  }

  test('ekran klavyesi açılınca çekmece görünen alana sığar ve ana düğme görünür kalır', async ({
    page,
  }) => {
    // Gerçek klavye yoktur. Görünen alan küçülmüş gibi bildirilir: 480 pikselin 260 pikseli kalır.
    await page.addInitScript(() => {
      const hedef = new EventTarget();
      const alan = Object.assign(hedef, {
        width: 320,
        height: 480,
        offsetTop: 0,
        offsetLeft: 0,
        pageTop: 0,
        pageLeft: 0,
        scale: 1,
      });
      Object.defineProperty(window, 'visualViewport', { value: alan, configurable: true });
      (window as unknown as { klavyeyiAc: (y: number) => void }).klavyeyiAc = (y: number) => {
        alan.height = y;
        hedef.dispatchEvent(new Event('resize'));
      };
    });
    await ac(page, '/crm/kisiler/KSI-0001', { rol: 'ortak', genislik: TELEFON });
    await durul(page);
    await page.getByRole('button', { name: 'Kişiyi düzenleyin' }).first().click();
    const cekmece = page.getByRole('dialog');
    await expect(cekmece).toBeVisible();
    await katmanDursun(page);
    await page.evaluate(() =>
      (window as unknown as { klavyeyiAc: (y: number) => void }).klavyeyiAc(260),
    );
    const gonder = cekmece.getByRole('button', { name: 'Kişiyi kaydedin' });
    await expect
      .poll(async () => {
        const k = await gonder.boundingBox();
        return k ? k.y + k.height : 999;
      })
      .toBeLessThanOrEqual(260);
    const ust = await cekmece.locator('.ant-drawer-header').boundingBox();
    expect(ust?.y ?? -1, 'çekmecenin başlığı görünen alanın içinde kalmalı').toBeGreaterThanOrEqual(
      0,
    );
  });
});

test.describe('Sekme ve süzgeç şeritleri, 320 piksel', () => {
  for (const ekran of [
    { yol: '/yonetim/karlilik', rol: 'sahip' },
    { yol: '/yonetim/ortaklar/istoc-cozum-01', rol: 'sahip' },
  ] as const) {
    test(`${ekran.yol}: sekmelerin hepsi görünür, yazı kesilmez`, async ({ page }) => {
      await ac(page, ekran.yol, { rol: ekran.rol, genislik: TELEFON });
      await durul(page);
      const sekmeler = page.locator('main [role=tab]:visible');
      await expect(sekmeler.first()).toBeVisible();
      await sekmeler.first().scrollIntoViewIfNeeded();
      const kesik = await page.evaluate(() => {
        const sonuc: string[] = [];
        for (const sekme of Array.from(document.querySelectorAll('main [role=tab]'))) {
          const kutu = sekme.getBoundingClientRect();
          if (kutu.width === 0) continue;
          const kap = sekme.closest('.ant-tabs-nav-wrap');
          if (!kap) continue;
          const k = kap.getBoundingClientRect();
          if (kutu.left < k.left - 0.5 || kutu.right > k.right + 0.5) {
            sonuc.push((sekme.textContent ?? '').trim());
          }
          const boyut = parseFloat(getComputedStyle(sekme).fontSize);
          if (boyut < 16) sonuc.push(`${(sekme.textContent ?? '').trim()}: ${boyut}px`);
        }
        return sonuc;
      });
      expect(kesik, 'kesilen ya da küçülen sekme olmamalı').toEqual([]);
      // Son sekme tek dokunuşla seçilir.
      await sekmeler.last().click();
      await expect(sekmeler.last()).toHaveAttribute('aria-selected', 'true');
      expect(await yatayTasma(page)).toBeNull();
    });
  }

  test('ay kapanışı: takvim süzgecinin bütün seçenekleri görünür', async ({ page }) => {
    await ac(page, '/yonetim/ay-kapanisi/2026-11', { rol: 'sahip', genislik: TELEFON });
    await durul(page);
    const grup = page.getByRole('radiogroup', { name: /Takvimde gösterilecek olaylar/ });
    await grup.scrollIntoViewIfNeeded();
    const disarida = await grup.evaluate((o) => {
      const sonuc: string[] = [];
      for (const secenek of Array.from(o.querySelectorAll('.ant-segmented-item'))) {
        const k = secenek.getBoundingClientRect();
        if (k.left < -0.5 || k.right > window.innerWidth + 0.5) {
          sonuc.push((secenek.textContent ?? '').trim());
        }
        const etiket = secenek.querySelector('.ant-segmented-item-label');
        if (etiket && parseFloat(getComputedStyle(etiket).fontSize) < 16) sonuc.push('küçük yazı');
      }
      // Kap yatay kaymaz: bütün seçenekler kabın içindedir.
      const kap = o.parentElement;
      if (kap && kap.scrollWidth > kap.clientWidth + 1) sonuc.push('kap yatay kayıyor');
      return sonuc;
    });
    expect(disarida, 'ekranın dışında kalan seçenek olmamalı').toEqual([]);
    expect(await yatayTasma(page)).toBeNull();
  });
});

test.describe('Masaüstü: sıkışık satırdaki bağlantılar', () => {
  for (const ekran of [
    { yol: '/yonetim/ortaklar', rol: 'sahip' },
    { yol: '/musteriler', rol: 'ortak' },
    { yol: '/yonetim/karlilik', rol: 'sahip' },
    { yol: '/yonetim/turler', rol: 'sahip' },
  ] as const) {
    test(`${ekran.yol}: bağlantıların dokunma alanı en az 44 piksel yüksektir`, async ({
      page,
    }) => {
      await ac(page, ekran.yol, { rol: ekran.rol, genislik: MASAUSTU });
      await durul(page);
      const kucuk = await page.evaluate(() => {
        const sonuc: string[] = [];
        for (const a of Array.from(document.querySelectorAll('main a[href]'))) {
          const kutu = a.getBoundingClientRect();
          if (kutu.width === 0 || kutu.height >= 44) continue;
          const ust = a.parentElement;
          const satirIci =
            getComputedStyle(a).display === 'inline' &&
            (ust?.textContent ?? '').trim().length > (a.textContent ?? '').trim().length;
          if (satirIci) continue;
          let alan = kutu.height;
          for (const sozde of ['::before', '::after']) {
            const s = getComputedStyle(a, sozde);
            if (s.content === 'none' || s.position !== 'absolute' || s.pointerEvents === 'none')
              continue;
            alan = Math.max(alan, parseFloat(s.height) || 0);
          }
          if (alan < 44) sonuc.push(`${(a.textContent ?? '').trim().slice(0, 30)}: ${alan}`);
        }
        return sonuc;
      });
      expect(kucuk, '44 pikselden alçak bağlantı olmamalı').toEqual([]);
    });
  }
});
