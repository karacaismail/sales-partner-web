/**
 * Kabul cümlesi: Kullanıcı bir öğeye tıklar. Ekran hemen yeni içeriği gösterir ve hiçbir şey bozulmaz.
 *
 * Sınananlar (`docs/tasarim/HAREKET.md` kuralları):
 * - Ayrıntı bölgesinde hiçbir karede birden çok başlık ya da birden çok ana düğme görünmez.
 * - Hareket eden bir üst öğe hiçbir karede yazıyı kırpmaz. Yalnız opacity ve transform hareket eder.
 * - Eylem satırı ve bölge yerinden oynamaz.
 * - Adres, seçim ve odak tıklamadan sonraki ilk karede yenidir. Hareketi beklemez.
 * - İlk çizimde hareket yoktur. Az hareket tercihinde hiçbir hareket oynamaz.
 * - Açılan bölüm ve pencere de aynı kurallara uyar.
 *
 * Kareler sayfada `requestAnimationFrame` ile ölçülür. Ölçer `hareketOlcer.ts` dosyasındadır.
 */
import { expect, test, type Page } from '@playwright/test';
import {
  durulmayiBekle,
  olcumuBaslat,
  olcumuBitir,
  ozetle,
  tiklamaNoktasi,
  tikSonrasiIlkKareler,
  type Kare,
  type OlcerAyari,
} from './hareketOlcer';
import { ac, GENISLIKLER, ILK_GENISLIK, type Genislik, type OrnekRol } from './yonetimYardimci';

const MASAUSTU = GENISLIKLER.find((g) => g.ad === 'masaustu') as Genislik;

/**
 * İçerik değişirken hareket edebilen özellikler. Başka bir özellik hareket ederse test durur.
 * Boya özellikleri (renk, zemin, gölge) yalnız geri bildirimdir ve yer değiştirmez.
 */
const IZINLI_OZELLIKLER = [
  'opacity',
  'transform',
  'translate',
  'color',
  'backgroundColor',
  'borderColor',
  'borderTopColor',
  'borderRightColor',
  'borderBottomColor',
  'borderLeftColor',
  'boxShadow',
  'fill',
  'stroke',
  'visibility',
  'display',
];
/** Kutu ölçümünde yuvarlama payı, piksel. */
const PAY = 1;

interface BolunmusEkran {
  ad: string;
  yol: string;
  rol: OrnekRol;
  /** Liste öğelerinin seçicisi. */
  oge: string;
  /** Adresteki seçim anahtarı. */
  anahtar: string;
  olcer: OlcerAyari;
}

const KARARLAR: BolunmusEkran = {
  ad: 'kararlar',
  yol: '/yonetim/kararlar',
  rol: 'sahip',
  oge: 'main nav li > button:first-child',
  anahtar: 'karar',
  olcer: {
    bolge: 'main nav + *',
    baslik: 'h2',
    anaDugme: '[data-katalog="ana-dugme"]',
    eylem: '[data-katalog="ana-dugme"], a[aria-describedby]',
    secili: 'main nav [aria-current]',
  },
};

const FIRSATLAR: BolunmusEkran = {
  ad: 'CRM fırsatlar',
  yol: '/crm/firsatlar?gorunum=bolunmus',
  rol: 'ortak',
  oge: 'main nav a[data-kod]',
  anahtar: 'secili',
  olcer: {
    bolge: 'main nav + section',
    // Kaydın adı. Bölüm başlıkları da h2'dir, onlar sayılmaz.
    baslik: 'h2[class*="kayitAdi"]',
    anaDugme: '[data-katalog="ana-dugme"]',
    eylem: '[data-katalog="ana-dugme"]',
    secili: 'main nav [aria-current]',
  },
};

/** Ekranı açar, listeyi ekranın ortasına getirir ve ilk çizimin durulmasını bekler. */
async function bolunmusuAc(page: Page, ekran: BolunmusEkran): Promise<void> {
  await ac(page, ekran.yol, { rol: ekran.rol, genislik: MASAUSTU });
  await expect(page.locator(ekran.oge).nth(2)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(ekran.olcer.bolge).locator(ekran.olcer.baslik)).toHaveCount(1, {
    timeout: 15_000,
  });
  // Yapışan üst çubuk öğeleri örtmesin diye ikinci öğe ekranın ortasına getirilir.
  await page
    .locator(ekran.oge)
    .nth(1)
    .evaluate((oge) => oge.scrollIntoView({ block: 'center' }));
  await durulmayiBekle(page);
}

/** Liste öğelerine hızlıca tıklar ve kareleri döndürür. Tıklamalar arası 70 milisaniyedir. */
async function hizliTikla(
  page: Page,
  ekran: BolunmusEkran,
  sira: readonly number[],
): Promise<Kare[]> {
  const noktalar = [
    await tiklamaNoktasi(page, ekran.oge, 0),
    await tiklamaNoktasi(page, ekran.oge, 1),
    await tiklamaNoktasi(page, ekran.oge, 2),
  ];
  await olcumuBaslat(page, ekran.olcer);
  await page.waitForTimeout(80);
  for (const no of sira) {
    await page.mouse.click(noktalar[no].x, noktalar[no].y);
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(900);
  return olcumuBitir(page);
}

/** Her kare için ortak kurallar. */
function kareleriDenetle(kareler: readonly Kare[]): void {
  const ozet = ozetle(kareler);
  expect(ozet.tikSonrasiKare, 'tıklamadan sonra kare ölçülmeli').toBeGreaterThan(20);
  expect(ozet.enCokBaslik, 'aynı anda en çok bir başlık görünür').toBeLessThanOrEqual(1);
  expect(ozet.enCokAnaDugme, 'aynı anda en çok bir ana düğme görünür').toBeLessThanOrEqual(1);
  expect(ozet.kirpilanKare, `yazı kırpılmaz. Örnek: ${ozet.kirpilanOrnek}`).toBe(0);
  expect(
    ozet.ozellikler.filter((ad) => !IZINLI_OZELLIKLER.includes(ad)),
    'yalnız opacity ve transform hareket eder',
  ).toEqual([]);
  expect(ozet.eylemSapmasi, 'eylem satırı yerinden oynamaz').toBeLessThanOrEqual(PAY);
  expect(ozet.bolgeKaymasi, 'bölge ve sayfa kaymaz').toBeLessThanOrEqual(PAY);
}

for (const ekran of [KARARLAR, FIRSATLAR]) {
  test.describe(`Hareket, masaüstü: ${ekran.ad}`, () => {
    test('ilk çizimde bölgede hareket yoktur', async ({ page }) => {
      await ac(page, ekran.yol, { rol: ekran.rol, genislik: MASAUSTU });
      await expect(page.locator(ekran.olcer.bolge).locator(ekran.olcer.baslik)).toHaveCount(1, {
        timeout: 15_000,
      });
      const hareketli = await page.evaluate((bolge) => {
        const kok = document.querySelector(bolge);
        return document
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
          .filter((a) => {
            const hedef = (a.effect as KeyframeEffect | null)?.target;
            return Boolean(hedef && kok?.contains(hedef) && !hedef.closest('[aria-busy="true"]'));
          })
          .map((a) => (a as CSSAnimation).animationName ?? 'geçiş');
      }, ekran.olcer.bolge);
      expect(hareketli).toEqual([]);
      await expect(page.locator(`${ekran.olcer.bolge} [data-gecis="belir"]`)).toHaveCount(0);
    });

    test('hızlı tıklamada tek içerik görünür, yazı kırpılmaz ve kutu oynamaz', async ({ page }) => {
      await bolunmusuAc(page, ekran);
      const kareler = await hizliTikla(page, ekran, [2, 0, 1, 2]);
      kareleriDenetle(kareler);

      // Son tıklama kazanır. Sırada bekleyen hareket kalmaz.
      const ozet = ozetle(kareler);
      expect(ozet.durulmaSuresi, 'hareket kısa sürer').toBeLessThanOrEqual(400);
      const son = kareler.at(-1) as Kare;
      const sonOge = await page.locator(ekran.oge).nth(2).innerText();
      expect(son.secili.replace(/\s+/g, '')).toContain(sonOge.replace(/\s+/g, '').slice(0, 20));
      expect(son.animasyon).toBe(0);
    });

    test('adres ve seçim tıklamadan sonraki ilk karede yenidir', async ({ page }) => {
      await bolunmusuAc(page, ekran);
      const kareler = await hizliTikla(page, ekran, [2, 0, 1]);
      const ilkler = tikSonrasiIlkKareler(kareler);
      expect(ilkler).toHaveLength(3);
      const adresler = new Set<string>();
      for (const [sira, kare] of ilkler.entries()) {
        const beklenen = [2, 0, 1][sira];
        const oge = await page.locator(ekran.oge).nth(beklenen).innerText();
        expect(kare.adres, 'adres ilk karede yenidir').toContain(`${ekran.anahtar}=`);
        expect(kare.secili.replace(/\s+/g, ''), 'seçim ilk karede yenidir').toContain(
          oge.replace(/\s+/g, '').slice(0, 20),
        );
        adresler.add(kare.adres);
      }
      expect(adresler.size, 'her tıklama kendi adresini yazar').toBe(3);
    });

    test('klavyeyle seçimde odak seçilen öğede kalır ve içerik hemen değişir', async ({ page }) => {
      await bolunmusuAc(page, ekran);
      const hedef = page.locator(ekran.oge).nth(2);
      const ad = (await hedef.innerText()).replace(/\s+/g, '').slice(0, 20);
      await olcumuBaslat(page, ekran.olcer);
      await hedef.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(600);
      const kareler = await olcumuBitir(page);
      const ilk = tikSonrasiIlkKareler(kareler)[0];
      expect(ilk, 'Enter bir seçim yapar').toBeTruthy();
      expect(ilk.odak.replace(/\s+/g, ''), 'odak seçilen öğededir').toContain(ad);
      expect(ilk.secili.replace(/\s+/g, '')).toContain(ad);
      expect(ilk.adres).toContain(`${ekran.anahtar}=`);
      const sonOdak = (kareler.at(-1) as Kare).odak.replace(/\s+/g, '');
      expect(sonOdak, 'odak hareket bitince de aynı öğededir').toContain(ad);
      kareleriDenetle(kareler);
    });

    test('az hareket tercihinde hiçbir hareket oynamaz ve içerik yine hemen değişir', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await bolunmusuAc(page, ekran);
      const kareler = await hizliTikla(page, ekran, [2, 0, 1, 2]);
      kareleriDenetle(kareler);
      const ozet = ozetle(kareler);
      expect(ozet.enCokAnimasyon, 'az hareket tercihinde animasyon yoktur').toBe(0);
      expect(tikSonrasiIlkKareler(kareler)).toHaveLength(4);
    });
  });
}

test.describe('Hareket, masaüstü: katman ve açılan bölüm', () => {
  test('onay penceresi yalnız opacity ve transform ile açılır ve durum hemen güncellenir', async ({
    page,
  }) => {
    await bolunmusuAc(page, KARARLAR);
    // Onay düğmesi olan karar seçilir.
    await page.locator(KARARLAR.oge).nth(1).click();
    const onayla = page.locator('main [data-katalog="ana-dugme"]');
    await expect(onayla).toBeVisible();
    await durulmayiBekle(page);
    // Yalnız pencerenin kendi katmanı ölçülür. AI karakterinin süs hareketi pencereye ait değildir.
    await olcumuBaslat(page, {
      ...KARARLAR.olcer,
      bolge: '.ant-modal-root',
      baslik: '[role="dialog"]',
    });
    await onayla.click();
    // Pencere hareket bitmeden erişilebilirlik ağacındadır.
    await expect(page.getByRole('dialog')).toBeAttached({ timeout: 1000 });
    await page.waitForTimeout(700);
    const kareler = await olcumuBitir(page);
    const ozet = ozetle(kareler);
    expect(ozet.kirpilanKare, 'pencere açılırken yazı kırpılmaz').toBe(0);
    expect(ozet.ozellikler.filter((ad) => !IZINLI_OZELLIKLER.includes(ad))).toEqual([]);
    expect(ozet.durulmaSuresi, 'pencere kısa sürede yerine oturur').toBeLessThanOrEqual(400);
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('ağaçta alt liste açılınca yer hemen açılır ve yazı kırpılmaz', async ({ page }) => {
    await ac(page, '/ag', { rol: 'ag-lideri', genislik: MASAUSTU });
    const tutamak = page.locator('main button[aria-expanded="false"][aria-controls]').first();
    await expect(tutamak).toBeVisible({ timeout: 15_000 });
    await durulmayiBekle(page);
    const kimlik = await tutamak.getAttribute('aria-controls');
    expect(kimlik).toBeTruthy();
    const liste = page.locator(`[id="${kimlik}"]`);
    await tutamak.scrollIntoViewIfNeeded();
    // Düğme açılınca seçiciye uymaz. Bu yüzden öğenin kendisi tutulur.
    const dugme = await tutamak.elementHandle();
    const once = await dugme?.boundingBox();

    const boylar = await page.evaluate(
      async ([dugmeSecici, listeKimligi]) => {
        const dugme = document.querySelector<HTMLElement>(dugmeSecici);
        const kap = document.getElementById(listeKimligi)?.parentElement;
        if (!dugme || !kap) return null;
        dugme.click();
        const olcumler: { boy: number; ozellikler: string[] }[] = [];
        for (let i = 0; i < 30; i += 1) {
          await new Promise((bitti) => requestAnimationFrame(bitti));
          const ozellikler = new Set<string>();
          for (const a of kap.getAnimations({ subtree: true })) {
            for (const kare of (a.effect as KeyframeEffect).getKeyframes()) {
              for (const ad of Object.keys(kare)) {
                if (!['offset', 'easing', 'composite', 'computedOffset'].includes(ad)) {
                  ozellikler.add(ad);
                }
              }
            }
          }
          olcumler.push({ boy: kap.getBoundingClientRect().height, ozellikler: [...ozellikler] });
        }
        return { olcumler, acik: dugme.getAttribute('aria-expanded') };
      },
      ['main button[aria-expanded="false"][aria-controls]', kimlik as string] as const,
    );
    expect(boylar).not.toBeNull();
    const olcumler = boylar?.olcumler ?? [];
    // Durum hemen güncellenir.
    expect(boylar?.acik).toBe('true');
    // Yer ilk karede açılır ve sonra değişmez. Yükseklik hareket etmez.
    const sonBoy = olcumler.at(-1)?.boy ?? 0;
    expect(sonBoy).toBeGreaterThan(0);
    for (const olcum of olcumler) expect(Math.abs(olcum.boy - sonBoy)).toBeLessThanOrEqual(PAY);
    const hareketEden = new Set(olcumler.flatMap((o) => o.ozellikler));
    expect([...hareketEden].filter((ad) => !['opacity', 'display'].includes(ad))).toEqual([]);
    await expect(liste).toBeVisible();
    // Tıklanan düğme yerinden oynamaz.
    const sonra = await dugme?.boundingBox();
    expect(Math.abs((sonra?.y ?? 0) - (once?.y ?? 0))).toBeLessThanOrEqual(PAY);
  });
});

/** antd açılır panelinin başlığına basar ve 40 kare boyunca içeriği ölçer. */
async function paneliOlc(page: Page): Promise<{
  genisleme: string | null;
  kareler: { boy: number; tasma: string; saydamlik: number; gizli: boolean; t: number }[];
}> {
  return page.evaluate(async () => {
    const baslik = document.querySelector<HTMLElement>('main .ant-collapse-header');
    const oge = baslik?.closest('.ant-collapse-item');
    if (!baslik || !oge) throw new Error('Açılır panel bulunamadı.');
    const bas = performance.now();
    baslik.click();
    const kareler = [];
    for (let i = 0; i < 40; i += 1) {
      await new Promise((bitti) => requestAnimationFrame(bitti));
      // antd 6 içerik kutusuna "panel", antd 5 "content" der.
      const icerik = oge.querySelector<HTMLElement>('.ant-collapse-panel, .ant-collapse-content');
      const stil = icerik ? getComputedStyle(icerik) : null;
      kareler.push({
        boy: icerik?.getBoundingClientRect().height ?? 0,
        tasma: stil?.overflowY ?? '',
        saydamlik: stil ? parseFloat(stil.opacity) : 0,
        gizli: !icerik || stil?.display === 'none',
        t: Math.round(performance.now() - bas),
      });
    }
    const dugme = oge.querySelector('[aria-expanded]');
    return { genisleme: dugme?.getAttribute('aria-expanded') ?? null, kareler };
  });
}

test.describe('Hareket, 320 piksel', () => {
  test('antd açılır paneli: yer hemen açılır, yazı kırpılmaz ve panel kapanınca yer hemen kapanır', async ({
    page,
  }) => {
    await ac(page, '/odemeler', { rol: 'ortak', genislik: ILK_GENISLIK });
    await expect(page.locator('main .ant-collapse-header').first()).toBeVisible({
      timeout: 15_000,
    });
    await durulmayiBekle(page);

    const acilis = await paneliOlc(page);
    expect(acilis.genisleme, 'durum hemen güncellenir').toBe('true');
    const gorunen = acilis.kareler.filter((k) => !k.gizli && k.boy > 0);
    const sonBoy = acilis.kareler.at(-1)?.boy ?? 0;
    expect(sonBoy).toBeGreaterThan(0);
    // Yükseklik hareket etmez: içerik göründüğü ilk karede son boyundadır ve hiç kırpılmaz.
    for (const kare of gorunen) {
      expect(Math.abs(kare.boy - sonBoy), `kare ${kare.t} ms`).toBeLessThanOrEqual(PAY);
      expect(kare.tasma, 'içerik kırpılmaz').toBe('visible');
    }
    expect(acilis.kareler.at(-1)?.saydamlik).toBe(1);

    const kapanis = await paneliOlc(page);
    expect(kapanis.genisleme).toBe('false');
    // İçerik önce silikleşir, yer sonra tek karede kapanır. Yarım boyda kare yoktur.
    for (const kare of kapanis.kareler.filter((k) => !k.gizli)) {
      const tam = Math.abs(kare.boy - sonBoy) <= PAY;
      const kapali = kare.boy <= PAY;
      expect(tam || kapali, `kare ${kare.t} ms boy ${kare.boy}`).toBe(true);
      if (kapali) expect(kare.saydamlik).toBeLessThanOrEqual(0.05);
    }
    const gizlenme = kapanis.kareler.find((k) => k.gizli || k.boy <= PAY);
    expect(gizlenme, 'panel kapanır').toBeTruthy();
    expect(gizlenme?.t ?? 999, 'yer kısa sürede kapanır').toBeLessThanOrEqual(350);
  });

  /*
   * Telefon kabuğu ekran adını kendi üst satırında yazar. Sayfanın `h1` başlığı aynı adı ikinci kez
   * çizmez (docs/tasarim/KABUK-320.md). Bu yüzden görünen `h1` sayısı 0 ya da 1 olur, 2 olmaz.
   * Yerinde kalması beklenen satır sayfa başlığının bloğudur: soru cümlesi ve kapsam satırı.
   */
  const TELEFON_OLCER: OlcerAyari = {
    bolge: 'main',
    baslik: 'h1',
    anaDugme: '[data-katalog="ana-dugme"]',
    eylem: '[data-katalog="sayfa-basligi"]',
    secili: '[aria-selected="true"], [aria-checked="true"]',
  };

  test('seçim listesi ölçeksiz açılır: seçenek her karede kendi boyundadır', async ({ page }) => {
    await ac(page, '/crm/adaylar', { rol: 'ortak', genislik: ILK_GENISLIK });
    const kutu = page.getByRole('combobox', {
      name: 'Hangi durumdaki adayları görmek istiyorsunuz?',
    });
    await expect(kutu).toBeVisible({ timeout: 15_000 });
    await durulmayiBekle(page);
    await kutu.click();
    // Liste açılırken her karede ölçülür. Ekrandaki boy ile yerleşim boyu aynı olmalıdır.
    const kareler = await page.evaluate(async () => {
      const olcumler: { ekran: number; yerlesim: number; donusum: string; ad: string[] }[] = [];
      for (let i = 0; i < 40; i += 1) {
        await new Promise((bitti) => requestAnimationFrame(bitti));
        const liste = document.querySelector<HTMLElement>('.ant-select-dropdown');
        const secenek = liste?.querySelector<HTMLElement>('.ant-select-item-option');
        if (!liste || !secenek) continue;
        olcumler.push({
          ekran: secenek.getBoundingClientRect().height,
          yerlesim: secenek.offsetHeight,
          donusum: getComputedStyle(liste).transform,
          ad: liste.getAnimations().map((a) => (a as CSSAnimation).animationName ?? ''),
        });
      }
      return olcumler;
    });
    expect(kareler.length, 'liste açılırken kare ölçülmeli').toBeGreaterThan(10);
    for (const kare of kareler) {
      expect(kare.ekran, 'seçenek açılırken de en az 44 pikseldir').toBeGreaterThanOrEqual(44);
      expect(Math.abs(kare.ekran - kare.yerlesim), 'ölçek yoktur').toBeLessThanOrEqual(0.5);
      // Dönüşüm yalnız kaymadır: matrisin ölçek değerleri 1'dir.
      const matris = /^matrix\(([^)]+)\)$/.exec(kare.donusum);
      if (matris) {
        const [a, , , d] = matris[1].split(',').map(Number);
        expect(a).toBe(1);
        expect(d).toBe(1);
      }
    }
    const adlar = new Set(kareler.flatMap((k) => k.ad));
    expect([...adlar].filter((ad) => ad.startsWith('ant'))).toEqual([]);
    expect(adlar.has('spKatmanGir'), 'liste ortak katman kalıbıyla açılır').toBe(true);
  });

  test('kararlar: sekmeler hızlı değişince yazı kırpılmaz ve başlık oynamaz', async ({ page }) => {
    await ac(page, KARARLAR.yol, { rol: 'sahip', genislik: ILK_GENISLIK });
    const sekmeler = page.locator('main .ant-segmented-item');
    await expect(sekmeler.first()).toBeVisible({ timeout: 15_000 });
    await durulmayiBekle(page);
    const sayi = await sekmeler.count();
    expect(sayi).toBeGreaterThanOrEqual(2);
    await olcumuBaslat(page, TELEFON_OLCER);
    await page.waitForTimeout(80);
    for (const sira of [1, 0, 1, 0]) {
      await sekmeler.nth(sira % sayi).click({ force: true });
      await page.waitForTimeout(70);
    }
    await page.waitForTimeout(900);
    const kareler = await olcumuBitir(page);
    const ozet = ozetle(kareler);
    expect(ozet.enCokBaslik, 'aynı anda en çok bir sayfa başlığı görünür').toBeLessThanOrEqual(1);
    expect(ozet.kirpilanKare, `yazı kırpılmaz. Örnek: ${ozet.kirpilanOrnek}`).toBe(0);
    expect(ozet.eylemSapmasi, 'sayfa başlığı yerinden oynamaz').toBeLessThanOrEqual(PAY);
    expect(ozet.durulmaSuresi).toBeLessThanOrEqual(400);
  });

  test('CRM: kayıt sayfası açılırken iki başlık üst üste görünmez ve yazı kırpılmaz', async ({
    page,
  }) => {
    await ac(page, '/crm/firsatlar?gorunum=bolunmus', { rol: 'ortak', genislik: ILK_GENISLIK });
    const ilk = page.locator('main ul[aria-label] > li a').first();
    await expect(ilk).toBeVisible({ timeout: 15_000 });
    await durulmayiBekle(page);
    await olcumuBaslat(page, TELEFON_OLCER);
    await ilk.click();
    await expect(page).toHaveURL(/\/crm\/firsatlar\/[A-Z]+-\d+/);
    await page.waitForTimeout(900);
    const kareler = await olcumuBitir(page);
    const ozet = ozetle(kareler);
    expect(ozet.enCokBaslik, 'aynı anda en çok bir sayfa başlığı görünür').toBeLessThanOrEqual(1);
    expect(ozet.kirpilanKare, `yazı kırpılmaz. Örnek: ${ozet.kirpilanOrnek}`).toBe(0);
    expect(ozet.ozellikler.filter((ad) => !IZINLI_OZELLIKLER.includes(ad))).toEqual([]);
  });

  test('az hareket tercihinde 320 pikselde de hareket yoktur', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ac(page, KARARLAR.yol, { rol: 'sahip', genislik: ILK_GENISLIK });
    const sekmeler = page.locator('main .ant-segmented-item');
    await expect(sekmeler.first()).toBeVisible({ timeout: 15_000 });
    await olcumuBaslat(page, TELEFON_OLCER);
    await sekmeler.nth(1).click({ force: true });
    await page.waitForTimeout(500);
    const ozet = ozetle(await olcumuBitir(page));
    expect(ozet.enCokAnimasyon).toBe(0);
    expect(ozet.kirpilanKare).toBe(0);
  });
});
