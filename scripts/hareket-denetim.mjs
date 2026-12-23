/**
 * Hareket denetimi. Kurallar `docs/tasarim/HAREKET.md` dosyasında yazar.
 *
 * Bu betik src altındaki CSS, TS ve TSX dosyalarını tarar.
 * Geçiş ve animasyon bildirimlerinde yalnız hareket tokenlarına izin verir.
 * Şunlar yasaktır:
 * - "transition: all" ve "transition-property: all",
 * - token eğrileri dışında bir cubic-bezier,
 * - ease, ease-in, ease-out, ease-in-out, linear ve steps anahtar kelimeleri,
 * - var(--sp-sure-*) yerine yazılmış sabit süre (ms ya da s),
 * - boyut ve yer özelliğinin geçişi (height, width, max-height, padding, top ve benzerleri),
 * - ortak hareket dosyası dışında yazılmış `@keyframes` ve adlı `animation`,
 * - `@keyframes` içinde opacity ve transform dışında bir özellik (örneğin clip-path, height),
 * - eski ve yeni içeriği üst üste gösterebilen araçlar (view transition, hareket kütüphaneleri),
 * - bilinmeyen `data-gecis` kalıbı.
 * Betik ayrıca tokenlar.ts içindeki eğriyi, sürelerin aralığını ve açılış kapanış çiftlerini denetler.
 * Bir hata bulunursa betik 1 koduyla çıkar.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const VARSAYILAN_EGRI = 'cubic-bezier(.65, 0, .35, 1)';
export const GUCLU_EGRI = 'cubic-bezier(.76, 0, .24, 1)';

/** Sürelerin izinli aralığı, milisaniye. Durum değişimi kısa kalır. */
export const EN_KISA_SURE = 80;
export const EN_UZUN_SURE = 240;

/** `data-gecis` özniteliğinin bilinen kalıpları. Kalıplar `src/tasarim/hareket.css` içindedir. */
export const KALIPLAR = [
  'belir',
  'gecikmeli-belir',
  'katman-gir',
  'katman-cik',
  'katman-kay',
  'acilir',
];

/** Ortak hareket dosyası. Yerinde değişim, giriş, çıkış ve açılma kalıpları yalnız buradadır. */
export const ORTAK_DOSYA = 'src/tasarim/hareket.css';

/**
 * `@keyframes` yazabilen dosyalar. Ortak dosya dışındakiler yalnız süstür:
 * içerik değiştirmez, katman açmaz. Her kaydın gerekçesi yanında yazar.
 */
export const KARE_DOSYALARI = [
  { yol: ORTAK_DOSYA, neden: 'Ortak hareket kalıpları.' },
  {
    yol: 'src/katalog/AiKarakteri/AiKarakteri.module.css',
    neden: 'AI karakterinin mimikleri süstür. İçerik taşımaz ve yalnız transform ile oynar.',
  },
];

/**
 * Kayıtlı istisnalar. İstisna yalnız yazılı dosyada ve yazılı bildirimde geçerlidir.
 * Yeni istisna bu listeye gerekçesiyle eklenir. Kullanılmayan istisna denetimi durdurur.
 */
export const ISTISNALAR = [
  {
    yol: ORTAK_DOSYA,
    icerir: 'height 1ms var(--sp-egri) var(--sp-sure-orta-kapanis)',
    neden:
      'antd açılır paneli kapanışı yalnız height geçişinin bitiş olayıyla tamamlar. ' +
      'Yükseklik, içerik görünmez olduktan sonra tek karede kapanır. Yazı kırpılmaz.',
  },
  {
    yol: 'src/katalog/SekmeGrubu/sekmeTasarimi.module.css',
    icerir: 'left var(--sp-sure-orta-acilis) var(--sp-egri)',
    neden:
      'Sekme başparmağı süs yüzeyidir, yazı taşımaz. antd başparmağın yerini left ve width ile verir. ' +
      'Sekmenin kendi kutusu ve dokunma alanı sabittir.',
  },
];

/** Geçişine izin verilen özellikler: saydamlık, dönüşüm, boya ve görünürlük. */
const IZINLI_GECIS_OZELLIKLERI = new Set([
  'none',
  'opacity',
  'transform',
  'translate',
  'scale',
  'rotate',
  'color',
  'background-color',
  'border-color',
  'border-block-color',
  'border-inline-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'outline-color',
  'text-decoration-color',
  'fill',
  'stroke',
  'box-shadow',
  'filter',
  'backdrop-filter',
  'visibility',
  'display',
  'overlay',
]);

/** `@keyframes` içinde hareket edebilen özellikler. */
const IZINLI_KARE_OZELLIKLERI = new Set(['opacity', 'transform', 'translate', 'scale', 'rotate']);

/** Eski ve yeni içeriği aynı anda gösterebilen araçlar. */
const YASAK_ARACLAR = [
  { desen: /startViewTransition/, ad: 'startViewTransition' },
  { desen: /view-transition-name|viewTransitionName|::view-transition/, ad: 'view-transition' },
  { desen: /from\s+['"]framer-motion['"]/, ad: 'framer-motion' },
  { desen: /from\s+['"]motion(\/react)?['"]/, ad: 'motion' },
  { desen: /from\s+['"](rc-motion|@rc-component\/motion)['"]/, ad: 'rc-motion' },
  { desen: /from\s+['"]react-transition-group['"]/, ad: 'react-transition-group' },
  { desen: /from\s+['"]@?react-spring[^'"]*['"]/, ad: 'react-spring' },
];

const UZANTILAR = ['.css', '.ts', '.tsx'];

const OZELLIK =
  /(?<![\w-])(transition-property|transition-timing-function|transition-duration|transition-delay|transitionProperty|transitionTimingFunction|transitionDuration|transitionDelay|transition|animation-timing-function|animation-duration|animation-delay|animationTimingFunction|animationDuration|animationDelay|animation)\s*:\s*/g;

const ANAHTAR_KELIME =
  /(?<![\w-])(ease-in-out|ease-in|ease-out|ease|linear|step-start|step-end|steps)(?![\w-])/;
const SABIT_SURE = /(?<![\w.#-])(\d*\.?\d+)(ms|s)(?![\w-])/g;
const EGRI = /cubic-bezier\(([^)]*)\)/g;

/** Bir yolun taranıp taranmayacağını söyler. Yol src ile başlayan göreli yoldur. */
export function denetlenirMi(goreliYol) {
  const yol = goreliYol.split(path.sep).join('/');
  if (!UZANTILAR.some((uzanti) => yol.endsWith(uzanti))) return false;
  if (/\.test\.(ts|tsx)$/.test(yol)) return false;
  if (yol.endsWith('src/baglanti/api/tipler.ts')) return false;
  return true;
}

function egriAnahtari(govde) {
  return govde
    .split(',')
    .map((sayi) => String(parseFloat(sayi)))
    .join(',');
}

function egriGovdesi(egri) {
  const eslesme = /cubic-bezier\(([^)]*)\)/.exec(egri);
  return eslesme ? egriAnahtari(eslesme[1]) : null;
}

/** Yorumları siler ama satır sayısını korur. */
function yorumlariSil(metin) {
  const bloksuz = metin.replace(/\/\*[\s\S]*?\*\//g, (yorum) => yorum.replace(/[^\n]/g, ' '));
  return bloksuz.replace(/^[ \t]*\/\/.*$/gm, (satir) => ' '.repeat(satir.length));
}

/**
 * Bildirimin değerini okur. CSS dosyasında değer birkaç satır sürebilir ve `;` ya da `}` ile biter.
 * TS dosyasında tırnaksız değer satır sonunda biter.
 */
function degeriOku(metin, bas, cssMi) {
  const ilk = metin[bas];
  if (ilk === "'" || ilk === '"' || ilk === '`') {
    const son = metin.indexOf(ilk, bas + 1);
    return metin.slice(bas + 1, son === -1 ? undefined : son);
  }
  const kalan = metin.slice(bas);
  const son = kalan.search(cssMi ? /[;}]/ : /[;}\n]/);
  return son === -1 ? kalan : kalan.slice(0, son);
}

function kebabYap(ad) {
  return ad.replace(/[A-Z]/g, (harf) => `-${harf.toLowerCase()}`);
}

/** Parantezlerin dışındaki virgüllerden böler. */
function virgulleBol(deger) {
  const parcalar = [];
  let derinlik = 0;
  let bas = 0;
  for (let i = 0; i < deger.length; i += 1) {
    if (deger[i] === '(') derinlik += 1;
    else if (deger[i] === ')') derinlik -= 1;
    else if (deger[i] === ',' && derinlik === 0) {
      parcalar.push(deger.slice(bas, i));
      bas = i + 1;
    }
  }
  parcalar.push(deger.slice(bas));
  return parcalar;
}

const GECIS_SOZCUKLERI = new Set(['allow-discrete', 'normal', 'initial', 'inherit', 'unset']);

/** Bir geçiş bildiriminde adı geçen özellikleri verir. `kisa` doğruysa değer kısa yazımdır. */
function gecisOzellikleri(deger, kisa) {
  const sade = deger.replace(/!important/g, ' ');
  const adlar = [];
  for (const parca of virgulleBol(sade)) {
    const sozcukler = parca
      .replace(/[a-z-]+\([^()]*(\([^()]*\)[^()]*)*\)/gi, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    for (const sozcuk of sozcukler) {
      if (!/^-?[a-z][a-z-]*$/i.test(sozcuk)) continue;
      if (kisa && GECIS_SOZCUKLERI.has(sozcuk.toLowerCase())) continue;
      adlar.push(kebabYap(sozcuk).toLowerCase());
    }
  }
  return adlar;
}

/** `@keyframes` bloklarını bulur. Dönüş: { ad, govde, bas } listesi. */
function kareBloklari(temiz) {
  const bloklar = [];
  const desen = /@(?:-\w+-)?keyframes\s+([\w-]+)\s*\{/g;
  for (const eslesme of temiz.matchAll(desen)) {
    let derinlik = 1;
    let i = eslesme.index + eslesme[0].length;
    const govdeBasi = i;
    while (i < temiz.length && derinlik > 0) {
      if (temiz[i] === '{') derinlik += 1;
      else if (temiz[i] === '}') derinlik -= 1;
      i += 1;
    }
    bloklar.push({ ad: eslesme[1], govde: temiz.slice(govdeBasi, i - 1), bas: eslesme.index });
  }
  return bloklar;
}

const ANIMASYON_SOZCUKLERI = new Set([
  'none',
  'infinite',
  'normal',
  'reverse',
  'alternate',
  'alternate-reverse',
  'forwards',
  'backwards',
  'both',
  'running',
  'paused',
  'initial',
  'inherit',
  'unset',
]);

/** Kısa `animation` bildirimindeki kare adını verir. Ad yoksa null döner. */
function animasyonAdi(deger) {
  const sozcukler = deger
    .replace(/!important/g, ' ')
    .replace(/[a-z-]+\([^()]*(\([^()]*\)[^()]*)*\)/gi, ' ')
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);
  for (const sozcuk of sozcukler) {
    if (!/^-?[a-z_][\w-]*$/i.test(sozcuk)) continue;
    if (ANIMASYON_SOZCUKLERI.has(sozcuk.toLowerCase())) continue;
    return sozcuk;
  }
  return null;
}

function yoluDuzelt(yol) {
  return yol.split(path.sep).join('/');
}

/** Bir hata kayıtlı bir istisnaya uyuyor mu? */
function istisnaMi(yol, deger) {
  const sade = deger.replace(/\s+/g, ' ');
  return ISTISNALAR.find((istisna) => istisna.yol === yol && sade.includes(istisna.icerir));
}

/** Bir dosya metnini denetler. Dönüş: { yol, satir, neden, deger } listesi. */
export function metniDenetle(metin, hamYol, izinliEgriler) {
  const yol = yoluDuzelt(hamYol);
  const izinli = new Set(izinliEgriler.map(egriGovdesi).filter(Boolean));
  const temiz = yorumlariSil(metin);
  const hatalar = [];
  const satirBul = (konum) => temiz.slice(0, konum).split('\n').length;
  const kareDosyasi = KARE_DOSYALARI.some((kayit) => kayit.yol === yol);

  // Eski ve yeni içeriği üst üste gösterebilen araçlar.
  for (const { desen, ad } of YASAK_ARACLAR) {
    const eslesme = desen.exec(temiz);
    if (eslesme) {
      hatalar.push({
        yol,
        satir: satirBul(eslesme.index),
        neden: `"${ad}" yasak. Bu araç eski ve yeni içeriği aynı anda gösterebilir. Gecis parçasını kullanın.`,
        deger: eslesme[0],
      });
    }
  }

  // Bilinmeyen geçiş kalıbı.
  for (const eslesme of temiz.matchAll(/data-gecis\s*=\s*(?:\{\s*)?['"]([^'"]*)['"]/g)) {
    if (!KALIPLAR.includes(eslesme[1])) {
      hatalar.push({
        yol,
        satir: satirBul(eslesme.index),
        neden: `Bilinmeyen geçiş kalıbı "${eslesme[1]}". Bilinen kalıplar: ${KALIPLAR.join(', ')}.`,
        deger: eslesme[0],
      });
    }
  }

  // Kareler: yalnız kayıtlı dosyada, yalnız opacity ve transform.
  for (const blok of kareBloklari(temiz)) {
    const satir = satirBul(blok.bas);
    if (!kareDosyasi) {
      hatalar.push({
        yol,
        satir,
        neden: `@keyframes burada yazılmaz. Ortak kalıbı kullanın: ${ORTAK_DOSYA} ve data-gecis.`,
        deger: `@keyframes ${blok.ad}`,
      });
    }
    for (const bildirim of blok.govde.matchAll(/(?<![\w-])(-?[a-z][a-z-]*)\s*:/gi)) {
      const ozellik = bildirim[1].toLowerCase();
      if (IZINLI_KARE_OZELLIKLERI.has(ozellik) || ozellik.startsWith('--')) continue;
      hatalar.push({
        yol,
        satir,
        neden: `@keyframes içinde "${ozellik}" hareket etmez. Yalnız opacity ve transform hareket eder.`,
        deger: `@keyframes ${blok.ad}`,
      });
    }
  }
  for (const eslesme of temiz.matchAll(OZELLIK)) {
    const ozellik = eslesme[1];
    const deger = degeriOku(temiz, eslesme.index + eslesme[0].length, yol.endsWith('.css'))
      .replace(/\s+/g, ' ')
      .trim();
    const satir = temiz.slice(0, eslesme.index).split('\n').length;
    const tamDeger = `${ozellik}: ${deger}`;
    const ekle = (neden) => {
      if (!istisnaMi(yol, tamDeger)) hatalar.push({ yol, satir, neden, deger: tamDeger });
    };
    const kucuk = deger.toLowerCase();
    const degiskensiz = kucuk.replace(/var\([^()]*\)/g, ' ');

    // Geçişte yalnız saydamlık, dönüşüm ve boya özellikleri olur. Boyut ve yer geçmez.
    if (/^transition(-property|Property)?$/.test(ozellik)) {
      for (const ad of gecisOzellikleri(degiskensiz, ozellik === 'transition')) {
        if (ad === 'all' || IZINLI_GECIS_OZELLIKLERI.has(ad)) continue;
        ekle(
          `"${ad}" geçişi yasak. Boyut ve yer hareket etmez. Yalnız opacity, transform ve boya geçer.`,
        );
      }
    }

    // Adlı animasyon yalnız kare yazabilen dosyalarda olur.
    if (/^animation(-name|Name)?$/.test(ozellik) && !kareDosyasi) {
      const hamDeger = deger.replace(/var\([^()]*\)/g, ' ');
      const ad = ozellik === 'animation' ? animasyonAdi(hamDeger) : hamDeger.trim();
      if (ad && ad !== 'none') {
        ekle(
          `Adlı animation ("${ad}") burada yazılmaz. Ortak kalıbı data-gecis ile seçin: ${ORTAK_DOSYA}.`,
        );
      }
    }

    if (/^transition(-property|Property)?$/.test(ozellik) && /(?<![\w-])all(?![\w-])/.test(kucuk)) {
      ekle('"all" yasak. Geçen özellikleri tek tek yazın.');
    }
    for (const egri of degiskensiz.matchAll(EGRI)) {
      if (!izinli.has(egriAnahtari(egri[1]))) {
        ekle(`İzin dışı cubic-bezier(${egri[1]}). var(--sp-egri) kullanın.`);
      }
    }
    const kelime = ANAHTAR_KELIME.exec(degiskensiz);
    if (kelime) {
      ekle(`"${kelime[1]}" anahtar kelimesi yasak. var(--sp-egri) kullanın.`);
    }
    for (const sure of degiskensiz.replace(EGRI, ' ').matchAll(SABIT_SURE)) {
      if (parseFloat(sure[1]) !== 0) {
        ekle(`Sabit süre "${sure[0]}" yasak. var(--sp-sure-*) kullanın.`);
      }
    }
  }
  return hatalar;
}

/** tokenlar.ts içindeki hareket nesnesini denetler. Dönüş: hata metinleri listesi. */
export function tokenlariDenetle(hareket) {
  const hatalar = [];
  if (hareket.egri.varsayilan !== VARSAYILAN_EGRI) {
    hatalar.push(`Varsayılan eğri ${VARSAYILAN_EGRI} olmalı. Bulunan: ${hareket.egri.varsayilan}`);
  }
  if (hareket.egri.guclu !== GUCLU_EGRI) {
    hatalar.push(`Güçlü eğri ${GUCLU_EGRI} olmalı. Bulunan: ${hareket.egri.guclu}`);
  }
  const adlar = Object.keys(hareket.sure);
  for (const [ad, sure] of Object.entries(hareket.sure)) {
    if (typeof sure !== 'number' || !Number.isFinite(sure) || sure <= 0) {
      hatalar.push(`"${ad}" süresi pozitif bir sayı olmalı. Bulunan: ${sure}`);
    } else if (sure < EN_KISA_SURE || sure > EN_UZUN_SURE) {
      hatalar.push(
        `"${ad}" süresi ${EN_KISA_SURE} ile ${EN_UZUN_SURE} milisaniye arasında olmalı. Bulunan: ${sure}`,
      );
    }
  }
  // Her açılışın bir kapanışı, her kapanışın bir açılışı olur. Hareket iki yönde de pozitiftir.
  for (const ad of adlar) {
    const es = ad.endsWith('Acilis')
      ? ad.replace(/Acilis$/, 'Kapanis')
      : ad.replace(/Kapanis$/, 'Acilis');
    if (es === ad) {
      hatalar.push(`"${ad}" süresinin adı "Acilis" ya da "Kapanis" ile bitmeli.`);
    } else if (!adlar.includes(es)) {
      hatalar.push(`"${ad}" süresinin eşi "${es}" yok. Hareket iki yönde de tanımlı olmalı.`);
    }
  }
  return hatalar;
}

async function dosyalariTopla(kok) {
  const girdiler = await readdir(path.join(kok, 'src'), { recursive: true, withFileTypes: true });
  return girdiler
    .filter((girdi) => girdi.isFile())
    .map((girdi) => path.relative(kok, path.join(girdi.parentPath, girdi.name)))
    .filter(denetlenirMi)
    .sort();
}

async function calistir() {
  const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { hareket } = await import('../src/tasarim/tokenlar.ts');
  const tokenHatalari = tokenlariDenetle(hareket);
  const izinli = [hareket.egri.varsayilan, hareket.egri.guclu];
  const dosyalar = await dosyalariTopla(kok);
  const hatalar = [];
  const kullanilan = new Set();
  for (const yol of dosyalar) {
    const metin = await readFile(path.join(kok, yol), 'utf8');
    hatalar.push(...metniDenetle(metin, yol, izinli));
    const sade = yorumlariSil(metin).replace(/\s+/g, ' ');
    for (const istisna of ISTISNALAR) {
      if (istisna.yol === yoluDuzelt(yol) && sade.includes(istisna.icerir)) kullanilan.add(istisna);
    }
  }
  // Kullanılmayan istisna listede kalmaz. Yoksa liste sessizce genişler.
  for (const istisna of ISTISNALAR) {
    if (!kullanilan.has(istisna)) {
      tokenHatalari.push(`Kullanılmayan istisna: ${istisna.yol} içinde "${istisna.icerir}" yok.`);
    }
  }
  for (const hata of tokenHatalari) {
    console.error(`hareket denetimi: ${hata}`);
  }
  for (const hata of hatalar) {
    console.error(`${hata.yol}:${hata.satir}: ${hata.neden} (${hata.deger})`);
  }
  const toplam = tokenHatalari.length + hatalar.length;
  if (toplam > 0) {
    console.error(`Hareket denetimi: ${toplam} hata bulundu.`);
    process.exit(1);
  }
  console.log(`Hareket denetimi: ${dosyalar.length} dosya tarandı. Hata yok.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await calistir();
}
