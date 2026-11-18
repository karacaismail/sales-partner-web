import { expect, test, type Page } from '@playwright/test';
import { GENISLIKLER, type Genislik } from '../genislikler';
import { kucukHedefleriBul, kucukMetinleriBul, yatayTasma } from '../yardimci';

/**
 * Kabul cümlesi:
 * Ortak bir satırın adresini açınca "Bu tutar neden bu kadar?" sorusunun cevabını görür.
 * Koyu cevap bölümünde önce tutar cümlesi vardır. Sonra müşteri ve tarih cümlesi gelir.
 * Hesap adımları numaralıdır. Her adım sunucunun cümlesidir ve sunucunun sırasıyla gelir.
 * Kural sürümü ve tutarı başlatan ödeme cümleyle yazılır.
 * Geri alma satırında "Uyarı" kutusu eski satıra bağlantı verir.
 * Eski satırda "Bu satır daha sonra geri alındı." bilgisi geri alma satırına bağlantı verir.
 * Olmayan satırda "bulunamadı" durumu ve aya dönüş bağlantısı görünür.
 * Kabul önce 320 pikselde, sonra bütün genişliklerde sınanır.
 */

const BASLIK = 'Tek tutar';
const SORU = 'Bu tutar neden bu kadar?';

async function ortakOl(page: Page, kod?: string) {
  await page.addInitScript((ortak) => {
    localStorage.setItem('sp-ornek-rol', 'ortak');
    if (ortak) localStorage.setItem('sp-ornek-ortak', ortak);
  }, kod ?? null);
}

interface IzVerisi {
  adimlar: string[];
  kuralSurumu: number;
  eskiNo: number | null;
}

/** Sayfanın kullandığı örnek API'den beklenen cümleleri okur. */
async function izVerisi(page: Page, ay: string, no: number, ortak?: string): Promise<IzVerisi> {
  return page.evaluate(
    async ({ ay, no, ortak }) => {
      const sorgu = new URLSearchParams({ ay });
      if (ortak) sorgu.set('ortak', ortak);
      const ayYaniti = (await (await fetch(`/api/v1/hakedis?${sorgu.toString()}`)).json()) as {
        satirlar: Array<{ id: string; no: number; ilgili_satir: { no: number } | null }>;
      };
      const satir = ayYaniti.satirlar.find((s) => s.no === no);
      if (!satir) throw new Error('satır yok');
      const aciklama = (await (
        await fetch(`/api/v1/hakedis/${encodeURIComponent(satir.id)}/aciklama`)
      ).json()) as {
        satir: { kural_surumu: number };
        iz: Array<{ sira: number; aciklama: string }>;
      };
      return {
        adimlar: [...aciklama.iz].sort((a, b) => a.sira - b.sira).map((a) => a.aciklama),
        kuralSurumu: aciklama.satir.kural_surumu,
        eskiNo: satir.ilgili_satir?.no ?? null,
      };
    },
    { ay, no, ortak },
  );
}

async function basligiDenetle(page: Page) {
  // Paylaşılan geliştirme sunucusu ilk açılışta yavaş olabilir.
  await expect(page.locator('h1')).toHaveText(BASLIK, { timeout: 60_000 });
  await expect(page.getByText(SORU, { exact: true }).first()).toBeVisible();
}

async function olculeriDenetle(page: Page) {
  expect(await yatayTasma(page), 'sayfada yatay taşma olmamalı').toBeNull();
  expect(await kucukMetinleriBul(page), '14 pikselden küçük metin olmamalı').toEqual([]);
  expect(await kucukHedefleriBul(page), 'dokunma alanı 44 pikselden küçük olmamalı').toEqual([]);
}

function genislikTestleri(genislik: Genislik) {
  test.describe(`${genislik.ad} genişlik`, () => {
    test.beforeEach(async ({ page }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width: genislik.width, height: genislik.height });
    });

    test('ortak 1. satırın hesabını adım adım görür', async ({ page }) => {
      await ortakOl(page);
      await page.goto('/hakedis/2026-11/satir/1');
      await basligiDenetle(page);

      const cevap = page.locator('[data-katalog="cevap-bolumu"]');
      await expect(cevap).toHaveCount(1);
      await expect(cevap.locator('p').first()).toContainText('hakediş kazandınız.');
      await expect(cevap).toContainText('Bu satırın müşterisi');
      await expect(cevap).toContainText('Satırın tarihi');

      const veri = await izVerisi(page, '2026-11', 1);
      expect(veri.kuralSurumu).toBe(1);
      await expect(page.locator('main ol > li')).toHaveText(veri.adimlar);
      await expect(page.getByText('Bu hesapta 1. sürüm kurallar kullanıldı.')).toBeVisible();
      await expect(page.getByText(/^Ödemenin numarası .+\.$/)).toBeVisible();
      await expect(page.getByText(/^Kayıttaki ödeme tutarı .+ ₺\.$/)).toBeVisible();
      await expect(page.locator('[data-katalog="uyari-kutusu"]')).toHaveCount(0);
      await expect(page.locator('main button.ant-btn-primary')).toHaveCount(0);
      await olculeriDenetle(page);
    });

    test('geri alma satırı eski satıra, eski satır geri almaya bağlanır', async ({ page }) => {
      await ortakOl(page);
      await page.goto('/hakedis/2026-11/satir/15');
      await basligiDenetle(page);
      const veri = await izVerisi(page, '2026-11', 15);
      const eskiNo = veri.eskiNo;
      expect(eskiNo).not.toBeNull();

      const cevap = page.locator('[data-katalog="cevap-bolumu"]');
      await expect(cevap.locator('p').first()).toContainText('Bu satırın tutarı −');
      await expect(cevap).toContainText('Bu tutar hakedişinizden düşer.');
      const uyari = page.locator('[data-katalog="uyari-kutusu"]');
      await expect(uyari).toContainText('Uyarı');
      await expect(uyari).toContainText(`Bu satır bu ayın ${String(eskiNo)}. satırını geri alır.`);
      await expect(page.locator('main ol > li')).toHaveText(veri.adimlar);
      await olculeriDenetle(page);

      await uyari.getByRole('link', { name: `${String(eskiNo)}. satırı görün` }).click();
      await expect(page).toHaveURL(new RegExp(`/hakedis/2026-11/satir/${String(eskiNo)}$`));
      await basligiDenetle(page);
      const bilgi = page.locator('[data-katalog="bilgi-kutusu"]');
      await expect(bilgi).toContainText('Bu satır daha sonra geri alındı.');
      await olculeriDenetle(page);

      await bilgi.getByRole('link', { name: 'Geri alma satırını görün' }).click();
      await expect(page).toHaveURL(/\/hakedis\/2026-11\/satir\/15$/);
      await expect(page.locator('[data-katalog="uyari-kutusu"]')).toBeVisible();
    });

    test('olmayan satırda bulunamadı der ve aya döner', async ({ page }) => {
      await ortakOl(page);
      await page.goto('/hakedis/2026-11/satir/999');
      await basligiDenetle(page);
      await expect(page.getByRole('heading', { name: 'Bu satırı bulamadık.' })).toBeVisible();
      await olculeriDenetle(page);
      await page.getByRole('link', { name: 'Kasım 2026 hakedişine dönün' }).click();
      await expect(page).toHaveURL(/\/hakedis\/2026-11$/);
      await expect(page.locator('h1')).toHaveText('Aylık hakediş');
    });

    test('dönüş bağlantısı aya döner', async ({ page }) => {
      await ortakOl(page);
      await page.goto('/hakedis/2026-11/satir/1');
      await basligiDenetle(page);
      await expect(page.locator('[data-katalog="cevap-bolumu"]')).toBeVisible();
      await page.getByRole('link', { name: 'Kasım 2026 hakedişine dönün' }).click();
      await expect(page).toHaveURL(/\/hakedis\/2026-11$/);
    });

    test('Sahip ortaksız ve ortaklı adreste satırı görür', async ({ page }) => {
      await page.goto('/hakedis/2026-11/satir/1');
      await basligiDenetle(page);
      await expect(page.locator('[data-katalog="cevap-bolumu"]')).toContainText(
        'hakediş kazandınız.',
      );
      await olculeriDenetle(page);

      await page.goto('/hakedis/2026-11/satir/15?ortak=istoc-cozum-05');
      await basligiDenetle(page);
      const veri = await izVerisi(page, '2026-11', 15, 'istoc-cozum-05');
      await expect(page.locator('main ol > li')).toHaveText(veri.adimlar);
      const uyari = page.locator('[data-katalog="uyari-kutusu"]');
      await expect(uyari).toBeVisible();
      await expect(uyari.getByRole('link')).toHaveAttribute(
        'href',
        `/hakedis/2026-11/satir/${String(veri.eskiNo)}?ortak=istoc-cozum-05`,
      );
      await expect(page.getByRole('link', { name: 'Kasım 2026 hakedişine dönün' })).toHaveAttribute(
        'href',
        '/hakedis/2026-11?ortak=istoc-cozum-05',
      );
      await olculeriDenetle(page);
    });
  });
}

// Kabul sırası: önce 320 piksel, sonra genişleyen ekranlar.
for (const genislik of GENISLIKLER) genislikTestleri(genislik);
