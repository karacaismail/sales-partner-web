/**
 * "Rapor oluşturun" ucunun örnek işleyicisi: `GET /rapor/{nesne}/{kimlik}`.
 *
 * Örnek API sunucu gibi davranır. Grafiği, tabloyu ve neden ile sonuç çiftlerini
 * örnek veri dosyalarından ve var olan örnek sunucu işlevlerinden kurar.
 * Burada yeni tutar uydurulmaz. Her tutar dosyadaki bir alandan gelir.
 * Raporu kural üretir, yapay zekâ üretmez. Kullanıcının göremediği kayıt için
 * ve raporu olmayan tür için 404 döner. Böylece kaydın varlığı sızmaz.
 */
import { http, HttpResponse, type HttpHandler } from 'msw';
import { AY_DESENI, ayEkle, ayMetni, haftaGunluTarih, kurus, tutarMetni } from './bicim';
import { ekToplam, etkinOrtakKodu, odemeBicimi, ortakAyiOzeti, projeEkToplami } from './hakedis';
import { musteriIzi } from './musteriler';
import { gorunenTalepler, vergiDokumu } from './odemeler';
import { senaryoKaydi } from './senaryolar';
import type { Sema } from './tipler';
import {
  aylikOzetler,
  hakedisHaritasi,
  hakedisKayitlari,
  kadrolu,
  karlilik,
  meta,
  musteriOdemeleri,
  oduller,
  ortakAyi,
  ortakHaritasi,
  ortakSatirlari,
  projesi,
  turler,
} from './veri';
import { ayKapanisiBul, kararBul } from './yonetim';
import {
  API,
  baglamAl,
  BU_AY,
  gorebilir,
  HATALAR,
  personelBaglami,
  yanit,
  type Baglam,
  type OrnekYanit,
} from './yardimci';

type Rapor = Sema<'Rapor'>;
type Kaynak = Sema<'AciklamaKaynagi'>;
type Sutun = Sema<'RaporSutunu'>;
type Grafik = Sema<'RaporGrafigi'>;
type Cift = Sema<'NedenSonuc'>;
type Satir = Record<string, string | number | null>;
type Govde = Omit<Rapor, 'nesne' | 'kimlik' | 'uretim' | 'veri_zamani'>;

// ---------------------------------------------------------------------------
// Ortak yardımcılar
// ---------------------------------------------------------------------------

function rapor(nesne: string, kimlik: string, govde: Govde): Rapor {
  return { nesne, kimlik, ...govde, uretim: 'kural', veri_zamani: meta.bugun };
}

function sutun(anahtar: string, baslik: string, tur: Sutun['tur']): Sutun {
  return { anahtar, baslik, tur };
}

const yuzdeBicimi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });

/** Oranı yüzdeyle yazar: 0,15 → "%15". */
function yuzdeMetni(oran: number): string {
  return `%${yuzdeBicimi.format(oran * 100)}`;
}

/** `son` ayıyla biten `adet` ay. Eski ay öncedir. */
function aralik(son: string, adet: number): string[] {
  return Array.from({ length: adet }, (_, i) => ayEkle(son, i - adet + 1));
}

/** Ortağın başladığı aydan önceki aylar atılır. Son ay her zaman kalır. */
function baslangictanSonra(aylar: string[], ortakKodu: string): string[] {
  const ilk = ortakHaritasi.get(ortakKodu)?.baslangic_tarihi.slice(0, 7);
  const kalan = ilk ? aylar.filter((ay) => ay >= ilk) : aylar;
  return kalan.length > 0 ? kalan : aylar.slice(-1);
}

/** Sunucu ilk seviyeyi 0 olarak tutar. Okur ilk seviyeyi "1. seviye" diye bilir. */
function seviyeMetni(seviye: number | null): string | null {
  return seviye === null ? null : `${seviye + 1}. seviye`;
}

function kuralKaynagi(b: Baglam, turKodu: string | undefined): Kaynak {
  const surum = meta.kural_surumu;
  const tur = turler.find((t) => t.kod === turKodu);
  return {
    tur: 'kural-seti',
    kimlik: `${turKodu ?? 'genel'}-${surum}`,
    surum,
    baslik: tur ? `${tur.ad} kural seti, ${surum}. sürüm` : `Kural seti, ${surum}. sürüm`,
    adres: b.personel && turKodu ? `/yonetim/turler/${turKodu}/kurallar/${surum}` : null,
  };
}

function ayKaynagi(b: Baglam, ay: string, ortak: string | null): Kaynak {
  const ek = b.personel && ortak ? `?ortak=${encodeURIComponent(ortak)}` : '';
  return {
    tur: 'hakedis-ayi',
    kimlik: ortak ? `${ortak}-${ay}` : ay,
    surum: null,
    baslik: `${ayMetni(ay)} hakedişi`,
    adres: `/hakedis/${ay}${ek}`,
  };
}

function kapanisKaynagi(b: Baglam, ay: string): Kaynak {
  return {
    tur: 'ay-kapanisi',
    kimlik: `${b.proje}-${ay}`,
    surum: null,
    baslik: `${ayMetni(ay)} ay kapanışı`,
    adres: b.personel ? `/yonetim/ay-kapanisi/${ay}` : null,
  };
}

const KAPANIS_DURUM_SOZU: Record<Sema<'AyKapanisiDurumu'>, string> = {
  acik: 'Açık',
  on_kapanis: 'Ön kapanış',
  onayli: 'Onaylı',
  odeme_talebi_acildi: 'Ödeme talebi açıldı',
};

const TALEP_DURUM_SOZU: Record<Sema<'OdemeTalebi'>['durum'], string> = {
  bekliyor: 'Onay bekliyor',
  onaylandi: 'Onaylandı',
  odendi: 'Ödendi',
};

/** İki ay arasındaki değişimi tek çift olarak anlatır. Yönler aynı değilse çift yazılmaz. */
function degisimCifti(
  onceki: { ay: string; neden: number; sonuc: number },
  simdiki: { neden: number; sonuc: number },
  sozler: { neden: string; sonuc: string },
): Cift | null {
  const nedenFarki = kurus(simdiki.neden - onceki.neden);
  const sonucFarki = kurus(simdiki.sonuc - onceki.sonuc);
  if (nedenFarki === 0 || sonucFarki === 0) return null;
  if (Math.sign(nedenFarki) !== Math.sign(sonucFarki)) return null;
  const yon = (fark: number) => (fark > 0 ? 'arttı' : 'azaldı');
  const ayAdi = ayMetni(onceki.ay);
  return {
    neden: `${sozler.neden} ${ayAdi} ayına göre ${tutarMetni(Math.abs(nedenFarki))} ${yon(nedenFarki)}.`,
    sonuc: `${sozler.sonuc} ${ayAdi} ayına göre ${tutarMetni(Math.abs(sonucFarki))} ${yon(sonucFarki)}.`,
  };
}

// ---------------------------------------------------------------------------
// Ortağın ayları: hakediş ayı, ortak ve seviye raporlarının ortak gövdesi
// ---------------------------------------------------------------------------

interface OrtakAylari {
  grafik: Grafik;
  tablo: Rapor['tablo'];
  baslik: string;
  /** Aylardaki toplam kazanç. Ücretsiz kullanımda ay sayısıdır. */
  toplam: number;
  bicim: Sema<'OdemeBicimi'>;
}

function ortakAylari(ortakKodu: string, aylar: string[]): OrtakAylari {
  const bicim = odemeBicimi(ortakKodu);
  const ozetler = aylar.map((ay) => ortakAyiOzeti(ortakKodu, ay));
  const etiketler = aylar.map(ayMetni);
  const adet = aylar.length;
  const donem = `${ayMetni(aylar[0] ?? BU_AY)} ile ${ayMetni(aylar.at(-1) ?? BU_AY)} arasındaki`;

  if (bicim === 'bordro') {
    const kayitlar = aylar.map((ay) =>
      kadrolu.find((k) => k.ortak_kodu === ortakKodu && k.ay === ay),
    );
    const primler = ozetler.map((o) => o.toplam_hakedis);
    return {
      bicim,
      baslik: `Son ${adet} ayın primi`,
      toplam: kurus(primler.reduce((t, p) => t + p, 0)),
      grafik: {
        tur: 'cubuk',
        ozet: `Grafik ${donem} aylık primi gösterir.`,
        etiketler,
        seriler: [{ ad: 'Prim', degerler: primler }],
        birim: 'tl',
      },
      tablo: {
        sutunlar: [
          sutun('ay', 'Ay', 'ay'),
          sutun('ciro', 'Ciro', 'tutar'),
          sutun('kota', 'Kota', 'tutar'),
          sutun('maas', 'Maaş', 'tutar'),
          sutun('prim', 'Prim', 'tutar'),
        ],
        satirlar: aylar.map((ay, i) => ({
          ay,
          ciro: kayitlar[i]?.ciro ?? null,
          kota: kayitlar[i]?.kota ?? null,
          maas: ozetler[i]?.maas ?? null,
          prim: primler[i] ?? 0,
        })),
      },
    };
  }

  if (bicim === 'ucretsiz_kullanim') {
    const sayilar = ozetler.map((o) => o.ucretsiz_ay ?? 0);
    return {
      bicim,
      baslik: `Son ${adet} ayın ücretsiz kullanım ödülü`,
      toplam: sayilar.reduce((t, s) => t + s, 0),
      grafik: {
        tur: 'cubuk',
        ozet: `Grafik ${donem} kazanılan ücretsiz kullanım ayını gösterir.`,
        etiketler,
        seriler: [{ ad: 'Ücretsiz ay', degerler: sayilar }],
        birim: 'adet',
      },
      tablo: {
        sutunlar: [sutun('ay', 'Ay', 'ay'), sutun('odul', 'Ücretsiz kullanım', 'metin')],
        satirlar: aylar.map((ay, i) => ({ ay, odul: `${sayilar[i] ?? 0} ay` })),
      },
    };
  }

  const hakedisler = ozetler.map((o) => o.toplam_hakedis);
  return {
    bicim,
    baslik: `Son ${adet} ayın hakedişi`,
    toplam: kurus(hakedisler.reduce((t, h) => t + h, 0)),
    grafik: {
      tur: 'cubuk',
      ozet: `Grafik ${donem} aylık hakedişi gösterir.`,
      etiketler,
      seriler: [{ ad: 'Hakediş', degerler: hakedisler }],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('ay', 'Ay', 'ay'),
        sutun('tahsilat', 'Tahsilat', 'tutar'),
        sutun('seviye', 'Seviye', 'metin'),
        sutun('oran', 'Oran', 'yuzde'),
        sutun('hakedis', 'Hakediş', 'tutar'),
      ],
      satirlar: ozetler.map((o): Satir => ({
        ay: o.ay,
        tahsilat: o.tahsilat,
        seviye: seviyeMetni(o.kota_seviyesi),
        oran: o.oran,
        hakedis: o.toplam_hakedis,
      })),
    },
  };
}

/**
 * Nakit ortağın bir ayının neden ve sonuç çiftleri.
 * `yalnizSeviye` doğruysa yalnız tahsilat, seviye ve oran çiftleri yazılır.
 */
function nakitCiftleri(
  b: Baglam,
  ortakKodu: string,
  ay: string,
  siz: boolean,
  yalnizSeviye = false,
): Cift[] {
  const ad = ortakHaritasi.get(ortakKodu)?.ad ?? ortakKodu;
  const turKodu = ortakHaritasi.get(ortakKodu)?.tur;
  const o = ortakAyiOzeti(ortakKodu, ay);
  const kayit = ortakAyi(ortakKodu, ay);
  const ayAdi = ayMetni(ay);
  const ciftler: Cift[] = [];
  if (o.tahsilat === null || o.kota_seviyesi === null || o.oran === null) {
    ciftler.push({
      neden: siz
        ? `${ayAdi} ayında tahsilat yapmadınız.`
        : `${ad} ${ayAdi} ayında tahsilat yapmadı.`,
      sonuc: 'Bu ay hakediş doğmadı.',
    });
  } else {
    const sira = o.kota_seviyesi + 1;
    ciftler.push(
      {
        neden: siz
          ? `${ayAdi} ayında toplam ${tutarMetni(o.tahsilat)} tahsilat yaptınız.`
          : `${ad} ${ayAdi} ayında toplam ${tutarMetni(o.tahsilat)} tahsilat yaptı.`,
        sonuc: siz
          ? `Bu tahsilatla ${sira}. seviyedesiniz.`
          : `Bu tahsilatla ${ad} ${sira}. seviyede.`,
        kaynak: kuralKaynagi(b, turKodu),
      },
      {
        neden: siz ? `${sira}. seviyedesiniz.` : `${ad} ${sira}. seviyede.`,
        sonuc: siz ? `Oranınız ${yuzdeMetni(o.oran)} oldu.` : `Oranı ${yuzdeMetni(o.oran)} oldu.`,
        kaynak: kuralKaynagi(b, turKodu),
      },
    );
  }
  const ek = yalnizSeviye ? 0 : ekToplam(ortakKodu, ay);
  if (ek !== 0) {
    ciftler.push({
      neden: ek < 0 ? 'Bu ay bazı ödemeler geri alındı.' : 'Bu ay düzeltme satırları eklendi.',
      sonuc:
        ek < 0
          ? `Toplam hakediş ${tutarMetni(-ek)} azaldı.`
          : `Toplam hakediş ${tutarMetni(ek)} arttı.`,
    });
  }
  const oncekiAy = ayEkle(ay, -1);
  const onceki = ortakAyiOzeti(ortakKodu, oncekiAy);
  const degisim = degisimCifti(
    { ay: oncekiAy, neden: onceki.tahsilat ?? 0, sonuc: onceki.toplam_hakedis },
    { neden: o.tahsilat ?? 0, sonuc: o.toplam_hakedis },
    { neden: 'Tahsilat', sonuc: 'Hakediş' },
  );
  if (degisim && !yalnizSeviye) ciftler.push(degisim);
  if (kayit?.sonraki_seviye_kalan && kayit.sonraki_oran !== null) {
    ciftler.push({
      neden: siz
        ? `Sonraki seviyeye ${tutarMetni(kayit.sonraki_seviye_kalan)} tahsilat kaldı.`
        : `${ad} için sonraki seviyeye ${tutarMetni(kayit.sonraki_seviye_kalan)} tahsilat kaldı.`,
      sonuc: siz
        ? `Bu tutarı geçerseniz oranınız ${yuzdeMetni(kayit.sonraki_oran)} olur.`
        : `Bu tutar geçilirse oran ${yuzdeMetni(kayit.sonraki_oran)} olur.`,
      kaynak: kuralKaynagi(b, turKodu),
    });
  }
  return ciftler;
}

/** Kadrolu uzmanın bir ayının çiftleri. Ciro, kota ve prim kadrolu dosyasından gelir. */
function bordroCiftleri(ortakKodu: string, ay: string, siz: boolean): Cift[] {
  const ad = ortakHaritasi.get(ortakKodu)?.ad ?? ortakKodu;
  const k = kadrolu.find((x) => x.ortak_kodu === ortakKodu && x.ay === ay);
  const ayAdi = ayMetni(ay);
  if (!k) {
    return [
      {
        neden: siz ? `${ayAdi} ayında kaydınız yok.` : `${ad} için ${ayAdi} ayında kayıt yok.`,
        sonuc: 'Bu ay prim doğmadı.',
      },
    ];
  }
  const ciro = tutarMetni(k.ciro);
  const kota = tutarMetni(k.kota);
  return [
    {
      neden: siz
        ? `${ayAdi} ayında cironiz ${ciro} oldu.`
        : `${ad} ${ayAdi} ayında ${ciro} ciro yaptı.`,
      sonuc: k.kota_tamam
        ? `Bu ciro ${kota} kotayı geçti.`
        : `Bu ciro ${kota} kotanın altında kaldı.`,
    },
    k.kota_tamam && k.prim > 0
      ? {
          neden: 'Kota aşıldı.',
          sonuc: siz
            ? `${tutarMetni(k.prim)} prim kazandınız.`
            : `${ad} ${tutarMetni(k.prim)} prim kazandı.`,
        }
      : { neden: 'Kota aşılmadı.', sonuc: 'Bu ay prim doğmadı.' },
  ];
}

/** Ücretsiz kullanım ödülünün çiftleri. Her kazanılan tavsiye bir çifttir. */
function odulCiftleri(ortakKodu: string, ay: string, siz: boolean): Cift[] {
  const ad = ortakHaritasi.get(ortakKodu)?.ad ?? ortakKodu;
  const kazanilan = oduller.filter(
    (o) => o.ortak_kodu === ortakKodu && o.tarih.startsWith(ay) && o.durum === 'kazandi',
  );
  if (kazanilan.length === 0) {
    return [
      {
        neden: `${ayMetni(ay)} ayında tavsiyeyle yeni müşteri gelmedi.`,
        sonuc: 'Bu ay ücretsiz kullanım ödülü doğmadı.',
      },
    ];
  }
  return kazanilan.map((o) => ({
    neden: siz
      ? `${o.musteri_adi} sizin tavsiyenizle müşteri oldu.`
      : `${o.musteri_adi} ${ad} tavsiyesiyle müşteri oldu.`,
    sonuc: siz
      ? `${o.tavsiye_eden_ucretsiz_ay} ay ücretsiz kullanım kazandınız.`
      : `${ad} ${o.tavsiye_eden_ucretsiz_ay} ay ücretsiz kullanım kazandı.`,
  }));
}

function ortakAyCiftleri(b: Baglam, ortakKodu: string, ay: string, siz: boolean): Cift[] {
  const bicim = odemeBicimi(ortakKodu);
  if (bicim === 'bordro') return bordroCiftleri(ortakKodu, ay, siz);
  if (bicim === 'ucretsiz_kullanim') return odulCiftleri(ortakKodu, ay, siz);
  return nakitCiftleri(b, ortakKodu, ay, siz);
}

/** Ortağın bir ayını tek cümleyle söyler. */
function ortakAyCumlesi(ortakKodu: string, ay: string, siz: boolean): string {
  const o = ortakAyiOzeti(ortakKodu, ay);
  const ad = ortakHaritasi.get(ortakKodu)?.ad ?? ortakKodu;
  const ayAdi = ayMetni(ay);
  if (o.odeme_bicimi === 'ucretsiz_kullanim') {
    const adet = o.ucretsiz_ay ?? 0;
    return siz
      ? `${ayAdi} ayında ${adet} ay ücretsiz kullanım kazandınız.`
      : `${ad} ${ayAdi} ayında ${adet} ay ücretsiz kullanım kazandı.`;
  }
  const tur = o.odeme_bicimi === 'bordro' ? 'prim' : 'hakediş';
  return siz
    ? `${ayAdi} ayında ${tutarMetni(o.toplam_hakedis)} ${tur} kazandınız.`
    : `${ad} ${ayAdi} ayında ${tutarMetni(o.toplam_hakedis)} ${tur} kazandı.`;
}

// ---------------------------------------------------------------------------
// Hakediş ayı
// ---------------------------------------------------------------------------

function ortakAyRaporu(b: Baglam, kimlik: string, ortakKodu: string, ay: string, siz: boolean) {
  const aylar = baslangictanSonra(aralik(ay, 6), ortakKodu);
  const govde = ortakAylari(ortakKodu, aylar);
  const turKodu = ortakHaritasi.get(ortakKodu)?.tur;
  return rapor('hakedis-ayi', kimlik, {
    baslik: govde.baslik,
    ozet_cumlesi: ortakAyCumlesi(ortakKodu, ay, siz),
    grafik: govde.grafik,
    tablo: govde.tablo,
    neden_sonuc: ortakAyCiftleri(b, ortakKodu, ay, siz),
    kaynaklar: [
      ayKaynagi(b, ay, b.personel ? ortakKodu : null),
      kuralKaynagi(b, turKodu),
      ...(b.personel ? [kapanisKaynagi(b, ay)] : []),
    ],
  });
}

function projeAyRaporu(b: Baglam, ay: string): Rapor | null {
  const kayitlar = aylikOzetler.projeler.filter((p) => p.proje === b.proje);
  const k = kayitlar.find((p) => p.ay === ay);
  if (!k) return null;
  const aylar = aralik(ay, 6).filter((a) => kayitlar.some((p) => p.ay === a));
  const satirlar = aylar.map((a) => {
    const p = kayitlar.find((x) => x.ay === a);
    const ek = projeEkToplami(b.proje, a);
    return {
      ay: a,
      tahsilat: p?.tahsilat ?? 0,
      nakit: p?.nakit_hakedis ?? 0,
      prim: p?.kadrolu_prim ?? 0,
      duzeltme: ek,
      odenecek: kurus((p?.ortaklara_odenecek ?? 0) + ek),
    };
  });
  const bu = satirlar.at(-1);
  const ayAdi = ayMetni(ay);
  const ciftler: Cift[] = [
    {
      neden: `${ayAdi} ayında müşteriler toplam ${tutarMetni(k.tahsilat)} ödedi.`,
      sonuc: `Ortaklar bu ödemelerden ${tutarMetni(k.nakit_hakedis)} nakit hakediş kazandı.`,
      kaynak: kuralKaynagi(b, undefined),
    },
  ];
  const kotaAsan = kadrolu.filter(
    (x) => x.ay === ay && x.kota_tamam && projesi(x.ortak_kodu) === b.proje,
  ).length;
  if (kotaAsan > 0) {
    ciftler.push({
      neden: `${kotaAsan} kadrolu uzman kotasını aştı.`,
      sonuc: `Kadrolu uzmanlar toplam ${tutarMetni(k.kadrolu_prim)} prim kazandı.`,
    });
  }
  if (bu && bu.duzeltme !== 0) {
    ciftler.push({
      neden:
        bu.duzeltme < 0 ? 'Bu ay bazı ödemeler geri alındı.' : 'Bu ay düzeltme satırları eklendi.',
      sonuc:
        bu.duzeltme < 0
          ? `Ortaklara ödenecek toplam ${tutarMetni(-bu.duzeltme)} azaldı.`
          : `Ortaklara ödenecek toplam ${tutarMetni(bu.duzeltme)} arttı.`,
    });
  }
  const onceki = satirlar.at(-2);
  if (onceki && bu) {
    const degisim = degisimCifti(
      { ay: onceki.ay, neden: onceki.tahsilat, sonuc: onceki.odenecek },
      { neden: bu.tahsilat, sonuc: bu.odenecek },
      { neden: 'Müşteri tahsilatı', sonuc: 'Ortaklara ödenecek toplam' },
    );
    if (degisim) ciftler.push(degisim);
  }
  return rapor('hakedis-ayi', ay, {
    baslik: `Son ${aylar.length} ayın tahsilatı ve ödemesi`,
    ozet_cumlesi: `${ayAdi} ayında ortaklara toplam ${tutarMetni(bu?.odenecek ?? 0)} ödenecek.`,
    grafik: {
      tur: 'cubuk',
      ozet: `Grafik ${ayMetni(aylar[0] ?? ay)} ile ${ayAdi} arasında tahsilatı ve ortaklara ödenecek tutarı gösterir.`,
      etiketler: aylar.map(ayMetni),
      seriler: [
        { ad: 'Müşteri tahsilatı', degerler: satirlar.map((s) => s.tahsilat) },
        { ad: 'Ortaklara ödenecek', degerler: satirlar.map((s) => s.odenecek) },
      ],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('ay', 'Ay', 'ay'),
        sutun('tahsilat', 'Müşteri tahsilatı', 'tutar'),
        sutun('nakit', 'Nakit hakediş', 'tutar'),
        sutun('prim', 'Kadrolu prim', 'tutar'),
        sutun('duzeltme', 'Düzeltme', 'tutar'),
        sutun('odenecek', 'Ortaklara ödenecek', 'tutar'),
      ],
      satirlar,
    },
    neden_sonuc: ciftler,
    kaynaklar: [ayKaynagi(b, ay, null), kapanisKaynagi(b, ay), kuralKaynagi(b, undefined)],
  });
}

function hakedisAyiRaporu(b: Baglam, kimlik: string, ortakSuzgeci: string | null): Rapor | null {
  // Kabuk katmanı ortak süzgecini kimlikte de taşır: `ORTAK-AY`.
  const eslesme = /^(.+)-([0-9]{4}-[0-9]{2})$/.exec(kimlik);
  const ay = eslesme?.[2] ?? kimlik;
  const suzgec = ortakSuzgeci ?? eslesme?.[1] ?? null;
  if (!AY_DESENI.test(ay)) return null;
  const kendi = etkinOrtakKodu(b);
  if (kendi) return ortakAyRaporu(b, kimlik, kendi, ay, true);
  if (suzgec) {
    if (!ortakHaritasi.has(suzgec) || projesi(suzgec) !== b.proje) return null;
    return ortakAyRaporu(b, kimlik, suzgec, ay, false);
  }
  return projeAyRaporu(b, ay);
}

// ---------------------------------------------------------------------------
// Seviye
// ---------------------------------------------------------------------------

function seviyeRaporu(b: Baglam, kimlik: string, ortakSuzgeci: string | null): Rapor | null {
  const eslesme = /^(.+)-([0-9]{4}-[0-9]{2})$/.exec(kimlik);
  const ay = eslesme?.[2] ?? kimlik;
  const ortakKodu = eslesme?.[1] ?? ortakSuzgeci ?? etkinOrtakKodu(b);
  if (!AY_DESENI.test(ay) || !ortakKodu || !gorebilir(b, ortakKodu)) return null;
  const kayit = ortakAyi(ortakKodu, ay);
  const ortak = ortakHaritasi.get(ortakKodu);
  if (!kayit || !ortak || kayit.kota_seviyesi === null || kayit.oran === null) return null;
  const siz = !b.personel;
  const aylar = baslangictanSonra(aralik(ay, 6), ortakKodu);
  const kayitlar = aylar.map((a) => ortakAyi(ortakKodu, a));
  const tahsilatlar = kayitlar.map((k) => k?.tahsilat ?? 0);
  const ayAdi = ayMetni(ay);
  return rapor('seviye', kimlik, {
    baslik: `Son ${aylar.length} ayın tahsilatı ve seviyesi`,
    ozet_cumlesi: siz
      ? `${ayAdi} ayında oranınız ${yuzdeMetni(kayit.oran)} oldu.`
      : `${ortak.ad} için ${ayAdi} ayında oran ${yuzdeMetni(kayit.oran)} oldu.`,
    grafik: {
      tur: 'cubuk',
      ozet: `Grafik ${ayMetni(aylar[0] ?? ay)} ile ${ayAdi} arasındaki aylık tahsilatı gösterir.`,
      etiketler: aylar.map(ayMetni),
      seriler: [{ ad: 'Tahsilat', degerler: tahsilatlar }],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('ay', 'Ay', 'ay'),
        sutun('tahsilat', 'Tahsilat', 'tutar'),
        sutun('seviye', 'Seviye', 'metin'),
        sutun('oran', 'Oran', 'yuzde'),
      ],
      satirlar: aylar.map((a, i) => ({
        ay: a,
        tahsilat: tahsilatlar[i] ?? 0,
        seviye: seviyeMetni(kayitlar[i]?.kota_seviyesi ?? null),
        oran: kayitlar[i]?.oran ?? null,
      })),
    },
    neden_sonuc: nakitCiftleri(b, ortakKodu, ay, siz, true),
    kaynaklar: [kuralKaynagi(b, ortak.tur), ayKaynagi(b, ay, b.personel ? ortakKodu : null)],
  });
}

// ---------------------------------------------------------------------------
// Hakediş satırı
// ---------------------------------------------------------------------------

function hakedisSatiriRaporu(b: Baglam, kimlik: string): Rapor | null {
  const kayit = hakedisHaritasi.get(kimlik);
  const kod = etkinOrtakKodu(b);
  const izinli = kayit && (kod ? kayit.ortak_kodu === kod : gorebilir(b, kayit.ortak_kodu));
  if (!kayit || !izinli) return null;
  const siz = !b.personel;
  const ortak = ortakHaritasi.get(kayit.ortak_kodu);
  const ad = ortak?.ad ?? kayit.ortak_kodu;
  const musteriIziSonucu = musteriIzi(b, kayit.musteri_kodu);
  const musteriAdi = musteriIziSonucu?.musteri.ad ?? 'Müşteri';
  // Bu müşterinin bu ortağa doğurduğu satırlar, aylara göre toplanır.
  const aylik = new Map<string, { odeme: number; hakedis: number; oran: number }>();
  for (const s of ortakSatirlari.get(kayit.ortak_kodu) ?? []) {
    if (s.musteri_kodu !== kayit.musteri_kodu || s.tarih > kayit.tarih) continue;
    const onceki = aylik.get(s.ay) ?? { odeme: 0, hakedis: 0, oran: s.oran };
    aylik.set(s.ay, {
      odeme: kurus(onceki.odeme + s.odeme_tutari),
      hakedis: kurus(onceki.hakedis + s.hakedis),
      oran: s.oran,
    });
  }
  const aylar = [...aylik.keys()].sort().slice(-12);
  const ayAdi = ayMetni(kayit.ay);
  const ciftler: Cift[] = [
    {
      neden:
        kayit.katki === 'kapatir'
          ? siz
            ? 'Bu satışı siz kapattınız.'
            : `Bu satışı ${ad} kapattı.`
          : siz
            ? 'Bu müşteriyi siz tanıştırdınız.'
            : `Bu müşteriyi ${ad} tanıştırdı.`,
      sonuc: siz
        ? `${musteriAdi} ödemelerinden pay alırsınız.`
        : `${ad} ${musteriAdi} ödemelerinden pay alır.`,
      kaynak: kuralKaynagi(b, ortak?.tur),
    },
    {
      neden: siz
        ? `${ayAdi} ayında toplam ${tutarMetni(kayit.kisi_aylik_ciro)} tahsilat yaptınız.`
        : `${ad} ${ayAdi} ayında toplam ${tutarMetni(kayit.kisi_aylik_ciro)} tahsilat yaptı.`,
      sonuc: siz
        ? `Oranınız ${yuzdeMetni(kayit.oran)} oldu.`
        : `Oranı ${yuzdeMetni(kayit.oran)} oldu.`,
      kaynak: kuralKaynagi(b, ortak?.tur),
    },
    {
      neden: `${musteriAdi} ${haftaGunluTarih(kayit.tarih)} günü ${tutarMetni(kayit.odeme_tutari)} ödedi.`,
      sonuc:
        kayit.hakedis < 0
          ? `Bu satır hakedişten ${tutarMetni(-kayit.hakedis)} düştü.`
          : `Bu ödemeden ${yuzdeMetni(kayit.oran)} oranla ${tutarMetni(kayit.hakedis)} hakediş doğdu.`,
    },
  ];
  return rapor('hakedis-satiri', kimlik, {
    baslik: `${musteriAdi} ödemelerinden doğan hakediş`,
    ozet_cumlesi: siz
      ? `Bu satırdan ${tutarMetni(kayit.hakedis)} hakediş kazandınız.`
      : `${ad} bu satırdan ${tutarMetni(kayit.hakedis)} hakediş kazandı.`,
    grafik: {
      tur: 'cubuk',
      ozet: `Grafik ${musteriAdi} ödemelerinden her ay doğan hakedişi gösterir.`,
      etiketler: aylar.map(ayMetni),
      seriler: [{ ad: 'Hakediş', degerler: aylar.map((a) => aylik.get(a)?.hakedis ?? 0) }],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('ay', 'Ay', 'ay'),
        sutun('odeme', 'Müşteri ödemesi', 'tutar'),
        sutun('oran', 'Oran', 'yuzde'),
        sutun('hakedis', 'Hakediş', 'tutar'),
      ],
      satirlar: aylar.map((a) => ({
        ay: a,
        odeme: aylik.get(a)?.odeme ?? 0,
        oran: aylik.get(a)?.oran ?? null,
        hakedis: aylik.get(a)?.hakedis ?? 0,
      })),
    },
    neden_sonuc: ciftler,
    kaynaklar: [
      ...(musteriIziSonucu
        ? [
            {
              tur: 'musteri' as const,
              kimlik: kayit.musteri_kodu,
              surum: null,
              baslik: `${musteriAdi} kaydı`,
              adres: `/musteriler/${kayit.musteri_kodu}`,
            },
          ]
        : []),
      kuralKaynagi(b, ortak?.tur),
      ayKaynagi(b, kayit.ay, b.personel ? kayit.ortak_kodu : null),
    ],
  });
}

// ---------------------------------------------------------------------------
// Ortak
// ---------------------------------------------------------------------------

function ortakRaporu(b: Baglam, kod: string): Rapor | null {
  const ortak = ortakHaritasi.get(kod);
  if (!ortak || ortak.proje !== b.proje) return null;
  const aylar = baslangictanSonra(aralik(BU_AY, 12), kod);
  const govde = ortakAylari(kod, aylar);
  const ciftler: Cift[] = [];
  if (govde.bicim === 'bordro') {
    const kotaAylari = kadrolu.filter((k) => k.ortak_kodu === kod && k.kota_tamam);
    const prim = kurus(kotaAylari.reduce((t, k) => t + k.prim, 0));
    ciftler.push(
      kotaAylari.length > 0
        ? {
            neden: `${ortak.ad} ${kotaAylari.length} ayda kotasını aştı.`,
            sonuc: `${ortak.ad} bu aylarda toplam ${tutarMetni(prim)} prim kazandı.`,
          }
        : { neden: `${ortak.ad} kotasını hiç aşmadı.`, sonuc: `${ortak.ad} henüz prim kazanmadı.` },
    );
  } else {
    const satirlar = hakedisKayitlari.filter((h) => h.ortak_kodu === kod);
    const musteriSayisi = new Set(satirlar.map((h) => h.musteri_kodu)).size;
    if (musteriSayisi > 0) {
      ciftler.push({
        neden: `${ortak.ad} ${musteriSayisi} müşteriden pay aldı.`,
        sonuc: `Bu müşterilerden bugüne kadar toplam ${tutarMetni(kurus(satirlar.reduce((t, h) => t + h.hakedis, 0)))} hakediş doğdu.`,
      });
    }
  }
  if (ortak.k1_ilk_12_ay !== null) {
    ciftler.push(
      ortak.k1_ilk_12_ay
        ? {
            neden: `${ortak.ad} ilk 12 ayında tahsilat eşiğini geçti.`,
            sonuc: `${ortak.ad} 2. yıldan sonra da pay alır.`,
            kaynak: kuralKaynagi(b, ortak.tur),
          }
        : {
            neden: `${ortak.ad} ilk 12 ayında tahsilat eşiğini geçmedi.`,
            sonuc: `${ortak.ad} 2. yıldan sonra pay almaz.`,
            kaynak: kuralKaynagi(b, ortak.tur),
          },
    );
  }
  const son = aylar.at(-1) ?? BU_AY;
  ciftler.push(...ortakAyCiftleri(b, kod, son, false).slice(0, 2));
  const kazanc =
    govde.bicim === 'ucretsiz_kullanim'
      ? `${govde.toplam} ay ücretsiz kullanım`
      : `${tutarMetni(govde.toplam)} ${govde.bicim === 'bordro' ? 'prim' : 'hakediş'}`;
  return rapor('ortak', kod, {
    baslik: govde.baslik,
    ozet_cumlesi: `${ortak.ad} son ${aylar.length} ayda toplam ${kazanc} kazandı.`,
    grafik: govde.grafik,
    tablo: govde.tablo,
    neden_sonuc: ciftler,
    kaynaklar: [
      {
        tur: 'ortak',
        kimlik: kod,
        surum: null,
        baslik: `${ortak.ad} kaydı`,
        adres: `/yonetim/ortaklar/${kod}`,
      },
      kuralKaynagi(b, ortak.tur),
    ],
  });
}

// ---------------------------------------------------------------------------
// Müşteri
// ---------------------------------------------------------------------------

function musteriRaporu(b: Baglam, kod: string): Rapor | null {
  const iz = musteriIzi(b, kod);
  if (!iz) return null;
  const m = iz.musteri;
  const aylik = new Map<string, { odeme: number; hakedis: number }>();
  for (const o of musteriOdemeleri) {
    if (o.musteri_kodu !== kod || o.iade) continue;
    const ay = o.tarih.slice(0, 7);
    const onceki = aylik.get(ay) ?? { odeme: 0, hakedis: 0 };
    aylik.set(ay, { ...onceki, odeme: kurus(onceki.odeme + o.tutar) });
  }
  let hakedisToplami = 0;
  for (const h of hakedisKayitlari) {
    if (h.musteri_kodu !== kod) continue;
    const uygun = b.personel ? projesi(h.ortak_kodu) === b.proje : h.ortak_kodu === b.ortakKodu;
    if (!uygun) continue;
    hakedisToplami += h.hakedis;
    const onceki = aylik.get(h.ay) ?? { odeme: 0, hakedis: 0 };
    aylik.set(h.ay, { ...onceki, hakedis: kurus(onceki.hakedis + h.hakedis) });
  }
  const odemeToplami = kurus(
    musteriOdemeleri
      .filter((o) => o.musteri_kodu === kod && !o.iade)
      .reduce((t, o) => t + o.tutar, 0),
  );
  hakedisToplami = kurus(hakedisToplami);
  const aylar = [...aylik.keys()].sort().slice(-12);
  const siz = (ortakKodu: string) => !b.personel && b.ortakKodu === ortakKodu;
  const gorunenAd = (ortakKodu: string) =>
    b.personel || siz(ortakKodu) ? (ortakHaritasi.get(ortakKodu)?.ad ?? null) : null;
  const ciftler: Cift[] = [];
  const katkiCifti = (ortakKodu: string, kapatir: boolean): Cift | null => {
    if (siz(ortakKodu)) {
      return {
        neden: kapatir ? 'Satışı siz kapattınız.' : 'Müşteriyi siz tanıştırdınız.',
        sonuc: 'Bu müşterinin ödemelerinden pay alırsınız.',
      };
    }
    const ad = gorunenAd(ortakKodu);
    if (!ad) return null;
    return {
      neden: kapatir ? `Satışı ${ad} kapattı.` : `Müşteriyi ${ad} tanıştırdı.`,
      sonuc: `${ad} bu müşterinin ödemelerinden pay alır.`,
    };
  };
  const kapatan = katkiCifti(m.kapatan_kodu, true);
  if (kapatan) ciftler.push(kapatan);
  if (m.tanistiran_kodu) {
    const tanistiran = katkiCifti(m.tanistiran_kodu, false);
    if (tanistiran) ciftler.push(tanistiran);
  }
  ciftler.push({
    neden: `${m.ad} bugüne kadar ${tutarMetni(odemeToplami)} ödedi.`,
    sonuc: b.personel
      ? `Bu ödemelerden toplam ${tutarMetni(hakedisToplami)} hakediş doğdu.`
      : `Bu ödemelerden toplam ${tutarMetni(hakedisToplami)} hakediş kazandınız.`,
  });
  if (m.durum === 'ayrildi') {
    ciftler.push({ neden: 'Müşteri ayrıldı.', sonuc: 'Bu müşteriden yeni hakediş doğmaz.' });
  } else if (m.durum === 'iade') {
    ciftler.push({
      neden: 'Müşteri ödemesini iade aldı.',
      sonuc: 'İade edilen ödemenin hakedişi geri alınır.',
    });
  }
  return rapor('musteri', kod, {
    baslik: `${m.ad} ödemeleri ve hakedişi`,
    ozet_cumlesi: `${m.ad} bugüne kadar ${tutarMetni(odemeToplami)} ödedi.`,
    grafik: {
      tur: 'cubuk',
      ozet: `Grafik ${m.ad} müşterisinin aylık ödemesini ve doğan hakedişi gösterir.`,
      etiketler: aylar.map(ayMetni),
      seriler: [
        { ad: 'Müşteri ödemesi', degerler: aylar.map((a) => aylik.get(a)?.odeme ?? 0) },
        { ad: 'Hakediş', degerler: aylar.map((a) => aylik.get(a)?.hakedis ?? 0) },
      ],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('ay', 'Ay', 'ay'),
        sutun('odeme', 'Müşteri ödemesi', 'tutar'),
        sutun('hakedis', 'Hakediş', 'tutar'),
      ],
      satirlar: aylar.map((a) => ({
        ay: a,
        odeme: aylik.get(a)?.odeme ?? 0,
        hakedis: aylik.get(a)?.hakedis ?? 0,
      })),
    },
    neden_sonuc: ciftler,
    kaynaklar: [
      {
        tur: 'musteri',
        kimlik: m.kod,
        surum: null,
        baslik: `${m.ad} kaydı`,
        adres: `/musteriler/${m.kod}`,
      },
    ],
  });
}

// ---------------------------------------------------------------------------
// Ay kapanışı
// ---------------------------------------------------------------------------

function kapanisRaporu(b: Baglam, nesne: string, kimlik: string, ay: string): Rapor | null {
  if (!AY_DESENI.test(ay)) return null;
  const kapanis = ayKapanisiBul(b.proje, ay);
  if (!kapanis) return null;
  const aylar = aralik(ay, 6).filter((a) => ayKapanisiBul(b.proje, a));
  const kapanislar = aylar.map((a) => ayKapanisiBul(b.proje, a));
  const ayAdi = ayMetni(ay);
  const k = aylikOzetler.projeler.find((p) => p.proje === b.proje && p.ay === ay);
  const ciftler: Cift[] = [];
  if (k) {
    ciftler.push({
      neden: `${ayAdi} ayında müşteriler toplam ${tutarMetni(k.tahsilat)} ödedi.`,
      sonuc: `Ortaklar bu ödemelerden ${tutarMetni(k.nakit_hakedis)} nakit hakediş kazandı.`,
      kaynak: kuralKaynagi(b, undefined),
    });
    const kotaAsan = kadrolu.filter(
      (x) => x.ay === ay && x.kota_tamam && projesi(x.ortak_kodu) === b.proje,
    ).length;
    if (kotaAsan > 0) {
      ciftler.push({
        neden: `${kotaAsan} kadrolu uzman kotasını aştı.`,
        sonuc: `Kadrolu uzmanlara toplam ${tutarMetni(k.kadrolu_prim)} prim ödenecek.`,
      });
    }
  }
  if (kapanis.duzeltme_toplami !== 0) {
    ciftler.push({
      neden: 'Ön kapanışta düzeltmeler yapıldı.',
      sonuc:
        kapanis.duzeltme_toplami < 0
          ? `Ödenecek toplam ${tutarMetni(-kapanis.duzeltme_toplami)} azaldı.`
          : `Ödenecek toplam ${tutarMetni(kapanis.duzeltme_toplami)} arttı.`,
    });
  }
  for (const engel of kapanis.engeller) {
    ciftler.push({ neden: engel, sonuc: 'Bu engel kalkmadan ay kapanmaz.' });
  }
  if (kapanis.kapatilabilir) {
    ciftler.push({ neden: 'Kapanışı engelleyen bir durum yok.', sonuc: 'Ay kapanabilir.' });
  }
  return rapor(nesne, kimlik, {
    baslik: `Son ${aylar.length} ayın kapanışı`,
    ozet_cumlesi:
      kapanis.engeller[0] ??
      `${ayAdi} kapanışında ${kapanis.ortak_sayisi} ortağın toplam hakedişi ${tutarMetni(kapanis.toplam_hakedis)}.`,
    grafik: {
      tur: 'cubuk',
      ozet: `Grafik ${ayMetni(aylar[0] ?? ay)} ile ${ayAdi} arasında her ay ödenecek toplamı gösterir.`,
      etiketler: aylar.map(ayMetni),
      seriler: [{ ad: 'Ödenecek toplam', degerler: kapanislar.map((x) => x?.toplam_hakedis ?? 0) }],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('ay', 'Ay', 'ay'),
        sutun('durum', 'Durum', 'metin'),
        sutun('ortak', 'Ortak sayısı', 'metin'),
        sutun('duzeltme', 'Düzeltme', 'tutar'),
        sutun('toplam', 'Ödenecek toplam', 'tutar'),
      ],
      satirlar: aylar.map((a, i) => {
        const x = kapanislar[i];
        return {
          ay: a,
          durum: x ? KAPANIS_DURUM_SOZU[x.durum] : null,
          ortak: x ? `${x.ortak_sayisi} ortak` : null,
          duzeltme: x?.duzeltme_toplami ?? 0,
          toplam: x?.toplam_hakedis ?? 0,
        };
      }),
    },
    neden_sonuc: ciftler,
    kaynaklar: [kapanisKaynagi(b, ay), ayKaynagi(b, ay, null), kuralKaynagi(b, undefined)],
  });
}

// ---------------------------------------------------------------------------
// Kârlılık satırı
// ---------------------------------------------------------------------------

function karlilikRaporu(b: Baglam, tur: string): Rapor | null {
  const satirlar = karlilik.filter((k) => k.proje === b.proje);
  const toplamMi = tur === 'toplam';
  const secilen = toplamMi
    ? {
        tur_adi: 'Bütün türler',
        musteri_sayisi: satirlar.reduce((t, s) => t + s.musteri_sayisi, 0),
        ciro: kurus(satirlar.reduce((t, s) => t + s.ciro, 0)),
        ortak_maliyeti: kurus(satirlar.reduce((t, s) => t + s.ortak_maliyeti, 0)),
        sirkete_kalan: kurus(satirlar.reduce((t, s) => t + s.sirkete_kalan, 0)),
      }
    : satirlar.find((s) => s.tur === tur);
  if (!secilen || satirlar.length === 0) return null;
  const kim = toplamMi ? 'Bütün ortaklar' : `“${secilen.tur_adi}” türündeki ortaklar`;
  return rapor('karlilik-satiri', tur, {
    baslik: 'Türlere göre ciro, ortak maliyeti ve şirkete kalan',
    ozet_cumlesi: toplamMi
      ? `Bütün türlerde ciroden şirkete ${tutarMetni(secilen.sirkete_kalan)} kaldı.`
      : `“${secilen.tur_adi}” türünde ciroden şirkete ${tutarMetni(secilen.sirkete_kalan)} kaldı.`,
    grafik: {
      tur: 'cubuk',
      ozet: 'Grafik her türde ortaklara ödenen tutarı ve şirkete kalan tutarı gösterir.',
      etiketler: satirlar.map((s) => s.tur_adi),
      seriler: [
        { ad: 'Ortaklara ödenen', degerler: satirlar.map((s) => s.ortak_maliyeti) },
        { ad: 'Şirkete kalan', degerler: satirlar.map((s) => s.sirkete_kalan) },
      ],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('tur', 'Ortak türü', 'metin'),
        sutun('musteri', 'Müşteri', 'metin'),
        sutun('ciro', 'Ciro', 'tutar'),
        sutun('maliyet', 'Ortaklara ödenen', 'tutar'),
        sutun('kalan', 'Şirkete kalan', 'tutar'),
        sutun('pay', 'Şirketin payı', 'yuzde'),
      ],
      satirlar: satirlar.map((s) => ({
        tur: s.tur_adi,
        musteri: `${s.musteri_sayisi} müşteri`,
        ciro: s.ciro,
        maliyet: s.ortak_maliyeti,
        kalan: s.sirkete_kalan,
        pay: s.ciro > 0 ? Math.round((s.sirkete_kalan / s.ciro) * 10000) / 10000 : null,
      })),
    },
    neden_sonuc: [
      {
        neden: `${kim} ${secilen.musteri_sayisi} müşteri getirdi.`,
        sonuc: `Bu müşteriler toplam ${tutarMetni(secilen.ciro)} ödedi.`,
      },
      {
        neden: `Bu ortaklara toplam ${tutarMetni(secilen.ortak_maliyeti)} ödendi.`,
        sonuc: `Ciroden şirkete ${tutarMetni(secilen.sirkete_kalan)} kaldı.`,
        kaynak: toplamMi ? null : kuralKaynagi(b, tur),
      },
    ],
    kaynaklar: [
      {
        tur: 'karlilik',
        kimlik: `${b.proje}-${tur}`,
        surum: null,
        baslik: 'Kârlılık raporu',
        adres: '/yonetim/karlilik',
      },
      ...(toplamMi ? [] : [kuralKaynagi(b, tur)]),
    ],
  });
}

// ---------------------------------------------------------------------------
// Senaryo
// ---------------------------------------------------------------------------

function senaryoRaporu(b: Baglam, nesne: string, kimlik: string, no: string): Rapor | null {
  const s = senaryoKaydi(b.proje, no);
  if (!s || s.durum !== 'tamamlandi' || s.aylar.length === 0) return null;
  const aylar = s.aylar.slice(-12);
  const yon = (fark: number) => (fark < 0 ? 'daha az' : 'daha fazla');
  const ciftler: Cift[] = [];
  if (s.toplam.fark !== 0) {
    ciftler.push({
      neden: s.yeni_kural,
      sonuc: `Bu dönemde toplam ${tutarMetni(Math.abs(s.toplam.fark))} ${yon(s.toplam.fark)} ödenirdi.`,
    });
  }
  for (const d of s.en_buyuk_degisiklikler.slice(0, 3)) {
    if (d.fark === 0) continue;
    ciftler.push({
      neden: `Taslak kural ${d.etiket} için de geçerli olurdu.`,
      sonuc: `${d.etiket} ${tutarMetni(Math.abs(d.fark))} ${yon(d.fark)} alırdı.`,
    });
  }
  const tur = turler.find((t) => t.kod === s.tur);
  return rapor(nesne, kimlik, {
    baslik: `Son ${aylar.length} ayda iki kuralın tutarı`,
    ozet_cumlesi: s.ozet_cumlesi,
    grafik: {
      tur: 'cizgi',
      ozet: `Grafik son ${aylar.length} ayda şimdiki kuralla ve taslak kuralla ödenecek tutarı gösterir.`,
      etiketler: aylar.map((a) => ayMetni(a.ay)),
      seriler: [
        { ad: 'Şimdiki kural', degerler: aylar.map((a) => a.eski_tutar) },
        { ad: 'Taslak kural', degerler: aylar.map((a) => a.yeni_tutar) },
      ],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('ay', 'Ay', 'ay'),
        sutun('eski', 'Şimdiki kural', 'tutar'),
        sutun('yeni', 'Taslak kural', 'tutar'),
        sutun('fark', 'Fark', 'tutar'),
      ],
      satirlar: aylar.map((a) => ({
        ay: a.ay,
        eski: a.eski_tutar,
        yeni: a.yeni_tutar,
        fark: a.fark,
      })),
    },
    neden_sonuc: ciftler,
    kaynaklar: [
      {
        tur: 'kural-seti',
        kimlik: `${s.tur}-${s.kural_surumu ?? meta.kural_surumu}`,
        surum: s.kural_surumu,
        baslik: tur ? `${tur.ad} kural seti` : 'Kural seti',
        adres:
          s.kural_surumu === null ? null : `/yonetim/turler/${s.tur}/kurallar/${s.kural_surumu}`,
      },
    ],
  });
}

// ---------------------------------------------------------------------------
// Ödeme talebi
// ---------------------------------------------------------------------------

function odemeRaporu(b: Baglam, nesne: string, no: string): Rapor | null {
  const gorunen = gorunenTalepler(b);
  const talep = gorunen.find((t) => t.no === no);
  if (!talep) return null;
  const siz = !b.personel;
  const ad = talep.ortak_adi;
  const talepler = gorunen
    .filter((t) => t.ortak_kodu === talep.ortak_kodu && t.ay <= talep.ay)
    .sort((x, y) => x.ay.localeCompare(y.ay))
    .slice(-6);
  const tarih = haftaGunluTarih(talep.odeme_tarihi);
  const tutar = tutarMetni(talep.tutar);
  const ciftler: Cift[] = [];
  if (talep.belge_durumu === 'bekleniyor') {
    ciftler.push({
      neden: siz ? 'Faturanız henüz gelmedi.' : `${ad} henüz faturasını yüklemedi.`,
      sonuc: 'Fatura gelmeden ödeme onaylanmaz.',
    });
  } else if (talep.belge_durumu === 'geldi' && talep.durum === 'bekliyor') {
    ciftler.push({
      neden: siz ? 'Faturanız geldi.' : `${ad} faturasını yükledi.`,
      sonuc: 'Ödeme muhasebe ekibinin onayını bekliyor.',
    });
  }
  const dokum = vergiDokumu(talep);
  if (dokum) {
    if (dokum.kdv !== null && dokum.kdv_orani !== null) {
      ciftler.push({
        neden: `Faturaya ${yuzdeMetni(dokum.kdv_orani)} KDV eklenir.`,
        sonuc: `KDV ${tutarMetni(dokum.kdv)} olur.`,
      });
    }
    if (dokum.stopaj !== null && dokum.stopaj_orani !== null && dokum.stopaj > 0) {
      ciftler.push({
        neden: `${yuzdeMetni(dokum.stopaj_orani)} stopaj kesilir.`,
        sonuc: `Stopaj ${tutarMetni(dokum.stopaj)} olur.`,
      });
    }
    if (dokum.odenecek !== null) {
      const kdvVar = (dokum.kdv ?? 0) > 0;
      const stopajVar = (dokum.stopaj ?? 0) > 0;
      ciftler.push({
        neden:
          kdvVar && stopajVar
            ? 'Hakedişe KDV eklenir ve stopaj düşülür.'
            : kdvVar
              ? 'Hakedişe KDV eklenir. Stopaj kesilmez.'
              : stopajVar
                ? 'Hakedişten stopaj düşülür.'
                : 'Bu ödemede KDV ve stopaj yok.',
        sonuc: siz
          ? `Hesabınıza ${tutarMetni(dokum.odenecek)} yatar.`
          : `${ad} hesabına ${tutarMetni(dokum.odenecek)} yatar.`,
      });
    } else {
      ciftler.push({
        neden: 'Stopaj oranını muhasebe ekibi henüz belirlemedi.',
        sonuc: 'Hesaba yatacak tutar henüz belli değil.',
      });
    }
  }
  const ozet =
    talep.durum === 'odendi'
      ? `${tutar} ödeme ${tarih} günü yapıldı.`
      : talep.durum === 'onaylandi'
        ? `${tutar} ödeme ${tarih} günü yapılacak.`
        : `${tutar} ödeme onay bekliyor.`;
  const kaynaklar: Kaynak[] = [
    {
      tur: 'odeme-talebi',
      kimlik: talep.no,
      surum: null,
      baslik: `${talep.no} numaralı ödeme talebi`,
      adres: b.personel ? '/yonetim/odemeler' : '/odemeler',
    },
    ayKaynagi(b, talep.ay, b.personel ? talep.ortak_kodu : null),
  ];
  if (dokum) {
    kaynaklar.push({
      tur: 'vergi-profili',
      kimlik: ortakHaritasi.get(talep.ortak_kodu)?.vergi_profili_kodu ?? 'fatura',
      surum: null,
      baslik: 'Vergi profili',
      adres: b.personel ? '/yonetim/vergi' : '/profil',
    });
  }
  return rapor(nesne, no, {
    baslik: `Son ${talepler.length} ödeme talebi`,
    ozet_cumlesi: ozet,
    grafik: {
      tur: 'cubuk',
      ozet: siz
        ? `Grafik son ${talepler.length} ödeme talebinizin tutarını gösterir.`
        : `Grafik ${ad} için son ${talepler.length} ödeme talebinin tutarını gösterir.`,
      etiketler: talepler.map((t) => ayMetni(t.ay)),
      seriler: [{ ad: 'Talep tutarı', degerler: talepler.map((t) => t.tutar) }],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('ay', 'Ay', 'ay'),
        sutun('tutar', 'Talep tutarı', 'tutar'),
        sutun('durum', 'Durum', 'metin'),
        sutun('tarih', 'Ödeme günü', 'tarih'),
      ],
      satirlar: talepler.map((t) => ({
        ay: t.ay,
        tutar: t.tutar,
        durum: TALEP_DURUM_SOZU[t.durum],
        tarih: t.odeme_tarihi,
      })),
    },
    neden_sonuc: ciftler,
    kaynaklar,
  });
}

// ---------------------------------------------------------------------------
// Karar
// ---------------------------------------------------------------------------

/** Ödeme kararının raporu: o ayın talepleri durumlarına göre toplanır. */
function odemeKarariRaporu(b: Baglam, no: string, ay: string, aciklama: string): Rapor | null {
  const talepler = gorunenTalepler(b).filter((t) => t.ay === ay);
  if (talepler.length === 0) return null;
  const durumlar = (['bekliyor', 'onaylandi', 'odendi'] as const)
    .map((durum) => {
      const grup = talepler.filter((t) => t.durum === durum);
      return {
        durum,
        sayi: grup.length,
        tutar: kurus(grup.reduce((t, x) => t + x.tutar, 0)),
      };
    })
    .filter((d) => d.sayi > 0);
  const ayAdi = ayMetni(ay);
  const ciftler: Cift[] = [];
  const kapanis = ayKapanisiBul(b.proje, ay);
  if (kapanis?.durum === 'odeme_talebi_acildi') {
    ciftler.push({
      neden: `${ayAdi} ay kapanışı tamamlandı.`,
      sonuc: `${talepler.length} ödeme talebi açıldı.`,
      kaynak: kapanisKaynagi(b, ay),
    });
  }
  const belgesiz = talepler.filter((t) => t.belge_durumu === 'bekleniyor').length;
  if (belgesiz > 0) {
    ciftler.push({
      neden: `${belgesiz} ortak henüz faturasını yüklemedi.`,
      sonuc: 'Bu talepler fatura gelmeden onaylanmaz.',
    });
  }
  return rapor('karar', no, {
    baslik: `${ayAdi} ödeme talepleri`,
    ozet_cumlesi: aciklama,
    grafik: {
      tur: 'halka',
      ozet: `Grafik ${ayAdi} ödeme taleplerinin tutarını durumlarına göre gösterir.`,
      etiketler: durumlar.map((d) => TALEP_DURUM_SOZU[d.durum]),
      seriler: [{ ad: 'Talep tutarı', degerler: durumlar.map((d) => d.tutar) }],
      birim: 'tl',
    },
    tablo: {
      sutunlar: [
        sutun('durum', 'Durum', 'metin'),
        sutun('sayi', 'Talep sayısı', 'metin'),
        sutun('tutar', 'Tutar', 'tutar'),
      ],
      satirlar: durumlar.map((d) => ({
        durum: TALEP_DURUM_SOZU[d.durum],
        sayi: `${d.sayi} talep`,
        tutar: d.tutar,
      })),
    },
    neden_sonuc: ciftler,
    kaynaklar: [
      {
        tur: 'karar',
        kimlik: no,
        surum: null,
        baslik: `${ayAdi} ödeme kararı`,
        adres: '/yonetim/kararlar',
      },
      {
        tur: 'odeme-talebi',
        kimlik: ay,
        surum: null,
        baslik: `${ayAdi} ödeme talepleri`,
        adres: `/yonetim/odemeler?ay=${ay}`,
      },
    ],
  });
}

/**
 * Kararın raporu kararın konusundan kurulur.
 * Ödeme kararı o ayın taleplerini, kapanış kararı ay kapanışını, kural kararı senaryoyu raporlar.
 * Sayısal verisi olmayan kararın raporu yoktur.
 */
function kararRaporu(b: Baglam, no: string): Rapor | null {
  const karar = kararBul(b.proje, no, b.rol);
  if (!karar) return null;
  const odemeAyi = /[?&]ay=([0-9]{4}-[0-9]{2})/.exec(karar.adres)?.[1];
  if (karar.tur === 'odeme_talebi' && odemeAyi) {
    return odemeKarariRaporu(b, no, odemeAyi, karar.aciklama);
  }
  const kapanisAyi = /\/ay-kapanisi\/([0-9]{4}-[0-9]{2})/.exec(karar.adres)?.[1];
  if (karar.tur === 'ay_kapanisi' && kapanisAyi) {
    return kapanisRaporu(b, 'karar', no, kapanisAyi);
  }
  const senaryoNo = /\/senaryolar\/(S-[0-9]+)/.exec(karar.adres)?.[1];
  if (senaryoNo) return senaryoRaporu(b, 'karar', no, senaryoNo);
  return null;
}

// ---------------------------------------------------------------------------
// İşleyici
// ---------------------------------------------------------------------------

/** Yalnız yönetim ekibinin açtığı rapor türleri. */
const PERSONEL_NESNELERI = new Set([
  'ortak',
  'karar',
  'ay-kapanisi',
  'karlilik-satiri',
  'senaryo',
  'odeme-talebi',
]);

/** Raporu olan bütün türler. Diğer türler 404 döner. */
const RAPOR_NESNELERI = new Set([
  ...PERSONEL_NESNELERI,
  'hakedis-ayi',
  'hakedis-satiri',
  'musteri',
  'odeme',
  'seviye',
]);

function raporKur(nesne: string, kimlik: string, ortak: string | null): Rapor | null | OrnekYanit {
  if (!RAPOR_NESNELERI.has(nesne)) return null;
  const b = PERSONEL_NESNELERI.has(nesne) ? personelBaglami() : baglamAl();
  if (b instanceof HttpResponse) return b;
  switch (nesne) {
    case 'hakedis-ayi':
      return hakedisAyiRaporu(b, kimlik, b.personel ? ortak : null);
    case 'hakedis-satiri':
      return hakedisSatiriRaporu(b, kimlik);
    case 'seviye':
      return seviyeRaporu(b, kimlik, b.personel ? ortak : null);
    case 'musteri':
      return musteriRaporu(b, kimlik);
    case 'odeme':
    case 'odeme-talebi':
      return odemeRaporu(b, nesne, kimlik);
    case 'ortak':
      return ortakRaporu(b, kimlik);
    case 'karar':
      return kararRaporu(b, kimlik);
    case 'ay-kapanisi':
      return kapanisRaporu(b, 'ay-kapanisi', kimlik, kimlik);
    case 'karlilik-satiri':
      return karlilikRaporu(b, kimlik);
    case 'senaryo':
      return senaryoRaporu(b, 'senaryo', kimlik, kimlik);
    default:
      return null;
  }
}

export const raporIsleyicileri: HttpHandler[] = [
  http.get(`${API}/rapor/:nesne/:kimlik`, ({ params, request }) => {
    const ortak = new URL(request.url).searchParams.get('ortak');
    const sonuc = raporKur(String(params.nesne), String(params.kimlik), ortak);
    if (sonuc instanceof HttpResponse) return sonuc;
    // Görülemeyen kayıt ve raporu olmayan tür için 404 döner. Kaydın varlığı sızmaz.
    if (!sonuc) return HATALAR.kayitYok();
    return yanit(sonuc satisfies Rapor);
  }),
];
