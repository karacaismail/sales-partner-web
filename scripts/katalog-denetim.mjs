/**
 * Katalog denetimi. AI genetiği ve ana parça kalıtımı kuralını korur.
 *
 * Betik şunları denetler:
 * 1. src/katalog altındaki her parça klasöründe tanim.ts dosyası vardır.
 * 2. Her tanımda geçerli bir `ai` bölümü vardır: anlam, eylemler, uretilebilir, veriSemasi, akis.
 * 3. Parçanın ana dosyası kökünde `aiOznitelikleri(...)` kullanır.
 *    Kendi öğesini çizmeyen parça, `ai={ai}` ile bağlamı başka bir katalog parçasına aktarabilir.
 *    Katalog dosyalarında elle yazılmış `data-katalog=` özniteliği kalmaz. Kaynak tektir.
 * 4. src/ozellik altındaki dosyalar, katalogda ana parçası olan Ant Design X parçalarını
 *    doğrudan almaz. Bu parçalar Actions, Prompts, Suggestion ve Sources'tur.
 * 5. AI ana parçaları katalogda vardır: AI karakteri, AI düğmesi, eylem çubuğu ve rapor paneli.
 * 6. Tanımdaki varsayılan AI eylemleri yalnız üçlü çubuğun eylemleridir: acikla, sor ve rapor.
 *    "ozetle" ve "taslak" eski kayıtlarla uyum için tipte kalır. Varsayılan olarak yazılmaz.
 * 7. src/ozellik altındaki dosyalar AI karakterini kendisi çizmez. Sarı daireli robot yüzü
 *    yalnız katalogdaki AiKarakteri parçasındadır. Özellik bu parçayı kullanır.
 * Bir hata bulunursa betik 1 koduyla çıkar.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Katalogda ana parçası olan Ant Design X parçaları ve yerine kullanılacak katalog parçası. */
export const ANA_PARCALI_X = {
  Actions: 'AiEylemCubugu ya da AiEylemleri',
  Prompts: 'OneriListesi',
  Suggestion: 'AkilliSuzgec ya da KayitArama',
  Sources: 'KaynakListesi',
};

/** Parça klasörü olmayan katalog klasörleri. */
const PARCA_DISI = new Set(['ai']);

const AI_EYLEMLERI = new Set(['acikla', 'sor', 'taslak', 'ozetle', 'rapor']);

/** AI düğmesinin üçlü çubuğu. Tanımdaki varsayılan eylemler yalnız bunlar olabilir. */
export const UCLU_EYLEMLER = new Set(['acikla', 'sor', 'rapor']);

/**
 * AI ana parçaları. Her alandaki AI davranışı bu parçalardan kalıtılır.
 * Ana parça değişince AI her yerde değişir. Bu parçalar silinemez.
 */
export const AI_ANA_PARCALARI = ['AiKarakteri', 'AiDugmesi', 'AiEylemCubugu', 'RaporPaneli'];

/**
 * Özellik dosyasında AI karakterinin kendi kopyasını gösteren izler.
 * Robot yüzü ve dikkat hareketleri yalnız katalogdaki AiKarakteri parçasındadır.
 */
const KARAKTER_KOPYASI = [/\bfunction\s+\w*Karakter\w*\s*\(/, /\buseDikkatHareketi\s*\(/];

/** Tanımdaki `ai` bölümünü denetler. Dönüş: hata metinleri listesi. */
export function aiTaniminiDenetle(ai) {
  if (!ai || typeof ai !== 'object') return ['Tanımda "ai" bölümü yok.'];
  const hatalar = [];
  if (typeof ai.anlam !== 'string' || ai.anlam.trim() === '') {
    hatalar.push('"ai.anlam" boş olmayan bir cümle olmalı.');
  }
  if (!Array.isArray(ai.eylemler) || ai.eylemler.some((e) => !AI_EYLEMLERI.has(e))) {
    hatalar.push('"ai.eylemler" yalnız acikla, sor, rapor, taslak ve ozetle içerebilir.');
  } else if (ai.eylemler.some((e) => !UCLU_EYLEMLER.has(e))) {
    hatalar.push(
      '"ai.eylemler" varsayılanı yalnız üçlü çubuğun eylemleri olabilir: acikla, sor ve rapor.',
    );
  }
  if (typeof ai.uretilebilir !== 'boolean')
    hatalar.push('"ai.uretilebilir" true ya da false olmalı.');
  if (typeof ai.akis !== 'boolean') hatalar.push('"ai.akis" true ya da false olmalı.');
  if (!ai.veriSemasi || typeof ai.veriSemasi !== 'object' || Array.isArray(ai.veriSemasi)) {
    hatalar.push('"ai.veriSemasi" bir nesne olmalı.');
  } else if (ai.uretilebilir && ai.veriSemasi.type !== 'object') {
    hatalar.push('Üretilebilir parçanın "ai.veriSemasi" nesne şeması olmalı (type: "object").');
  } else if (!ai.uretilebilir && Object.keys(ai.veriSemasi).length > 0) {
    hatalar.push('Üretilemeyen parçanın "ai.veriSemasi" boş nesne olmalı.');
  }
  return hatalar;
}

/** Yorumları siler. Böylece yorumdaki örnekler denetimi yanıltmaz. */
function yorumlariSil(metin) {
  return metin.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');
}

/** Parçanın ana dosyasını denetler. Dönüş: hata metinleri listesi. */
export function kokuDenetle(metin) {
  const kod = yorumlariSil(metin);
  if (kod.includes('aiOznitelikleri(')) return [];
  if (/\bai=\{ai\}/.test(kod)) return [];
  return ['Parçanın kökü aiOznitelikleri(...) kullanmıyor.'];
}

/** Bir katalog dosyasında elle yazılmış data-katalog özniteliğini bulur. */
export function elleKatalogOzniteligi(metin) {
  return /\bdata-katalog=/.test(yorumlariSil(metin));
}

/** Özellik dosyası AI karakterinin kendi kopyasını çiziyorsa doğru döner. */
export function karakterKopyasiMi(metin) {
  const kod = yorumlariSil(metin);
  return KARAKTER_KOPYASI.some((desen) => desen.test(kod));
}

/** Bir özellik dosyasının aldığı, katalogda ana parçası olan X parçalarını döner. */
export function anaParcaliXAlimlari(metin) {
  const bulunan = [];
  const kalip = /import\s+(type\s+)?\{([^}]*)\}\s*from\s*['"]@ant-design\/x['"]/g;
  for (const eslesme of yorumlariSil(metin).matchAll(kalip)) {
    if (eslesme[1]) continue;
    for (const parca of eslesme[2].split(',')) {
      const temiz = parca.trim();
      if (temiz.startsWith('type ')) continue;
      const ad = temiz.split(/\s+as\s+/)[0].trim();
      if (Object.hasOwn(ANA_PARCALI_X, ad)) bulunan.push(ad);
    }
  }
  return bulunan;
}

async function varMi(yol) {
  try {
    await stat(yol);
    return true;
  } catch {
    return false;
  }
}

async function dosyalar(klasor, uzantilar) {
  const girdiler = await readdir(klasor, { recursive: true, withFileTypes: true });
  return girdiler
    .filter((g) => g.isFile() && uzantilar.some((u) => g.name.endsWith(u)))
    .map((g) => path.join(g.parentPath, g.name))
    .filter((yol) => !/\.(test|ornek)\.(ts|tsx)$/.test(yol))
    .sort();
}

async function calistir() {
  const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const katalog = path.join(kok, 'src/katalog');
  const hatalar = [];
  const ekle = (yol, neden) => hatalar.push(`${path.relative(kok, yol)}: ${neden}`);

  const klasorler = (await readdir(katalog, { withFileTypes: true }))
    .filter((g) => g.isDirectory() && !PARCA_DISI.has(g.name))
    .map((g) => g.name)
    .sort();

  for (const ad of AI_ANA_PARCALARI) {
    if (!klasorler.includes(ad)) {
      ekle(path.join(katalog, ad), 'AI ana parçası yok. Bu parça katalogda kalmalı.');
    }
  }

  for (const klasor of klasorler) {
    const tanimYolu = path.join(katalog, klasor, 'tanim.ts');
    if (!(await varMi(tanimYolu))) {
      ekle(path.join(katalog, klasor), 'tanim.ts yok.');
      continue;
    }
    const { tanim } = await import(pathToFileURL(tanimYolu).href);
    for (const hata of aiTaniminiDenetle(tanim?.ai)) ekle(tanimYolu, hata);
    const anaYol = path.join(katalog, klasor, `${tanim?.ad ?? klasor}.tsx`);
    if (!(await varMi(anaYol))) {
      ekle(anaYol, 'Parçanın ana dosyası bulunamadı. Dosya adı tanımdaki "ad" ile aynı olmalı.');
      continue;
    }
    for (const hata of kokuDenetle(await readFile(anaYol, 'utf8'))) ekle(anaYol, hata);
  }

  for (const yol of await dosyalar(katalog, ['.tsx'])) {
    if (elleKatalogOzniteligi(await readFile(yol, 'utf8'))) {
      ekle(yol, 'Elle yazılmış data-katalog var. Yerine aiOznitelikleri(...) kullanın.');
    }
  }

  for (const yol of await dosyalar(path.join(kok, 'src/ozellik'), ['.ts', '.tsx'])) {
    const metin = await readFile(yol, 'utf8');
    if (karakterKopyasiMi(metin)) {
      ekle(
        yol,
        'AI karakteri özellikte çizilmiş. Yerine katalogdaki AiKarakteri parçasını kullanın.',
      );
    }
    for (const ad of anaParcaliXAlimlari(metin)) {
      ekle(
        yol,
        `@ant-design/x "${ad}" doğrudan alınmış. Yerine katalogdaki ${ANA_PARCALI_X[ad]} parçasını kullanın.`,
      );
    }
  }

  for (const hata of hatalar) console.error(hata);
  if (hatalar.length > 0) {
    console.error(`Katalog denetimi: ${hatalar.length} hata bulundu.`);
    process.exit(1);
  }
  console.log(`Katalog denetimi: ${klasorler.length} parça tarandı. Hata yok.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await calistir();
}
