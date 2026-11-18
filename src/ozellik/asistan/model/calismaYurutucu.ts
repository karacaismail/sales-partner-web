import { ApiHatasi } from '@/baglanti/api';
import type { AsistanCalismaPortu, AsistanKipi, KipliSoru } from '@/baglanti/asistan';
import { bosCevap, olayUygula, type CevapGorunumu } from './cevapIsle';
import { konusmaDeposu } from './konusmaDeposu';

/**
 * Asistan çalışmasını yürütür. Bağlantı noktasının 2. sürümünü kullanır.
 *
 * 1. Çalışma başlar ve kodu alınır.
 * 2. Olaylar sıra numarasıyla gelir. Aynı ya da eski sıra yok sayılır.
 * 3. Her olaydan sonra çalışma kodu ve son sıra oturum deposuna yazılır.
 * 4. Sayfa yenilenirse çalışma son sıradan sonra sürer.
 * 5. Kullanıcı durdurursa sunucuya iptal isteği gider.
 *
 * Aynı anda tek çalışma yürür. Yürütücü React dışındadır. Böylece çekmece kapanınca çalışma kopmaz.
 */

const KAYIT_ANAHTARI = 'sp-asistan-calisma';
/** Bu kadar süre olay gelmezse aşama "yavaş" olur. Milisaniyedir. */
export const YAVAS_SURESI = 8000;
/** İptal isteğinden sonra sunucu bu sürede kapatmazsa akış yerelde kesilir. */
const IPTAL_BEKLEME = 3000;

export interface KayitliCalisma {
  oturum: string;
  calismaKodu: string;
  sonSira: number;
  soru: string;
  kip: AsistanKipi;
  cevap: CevapGorunumu;
}

function depo(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

function kayitMi(d: unknown): d is KayitliCalisma {
  if (typeof d !== 'object' || d === null) return false;
  const k = d as Record<string, unknown>;
  return (
    typeof k.oturum === 'string' &&
    typeof k.calismaKodu === 'string' &&
    typeof k.sonSira === 'number' &&
    typeof k.soru === 'string' &&
    typeof k.kip === 'string' &&
    typeof k.cevap === 'object' &&
    k.cevap !== null
  );
}

/** Oturuma ait yarım kalmış çalışmayı okur. Başka oturumun kaydı silinir. */
export function kayitliCalismaOku(oturum: string): KayitliCalisma | null {
  try {
    const ham = depo()?.getItem(KAYIT_ANAHTARI);
    if (!ham) return null;
    const kayit: unknown = JSON.parse(ham);
    if (!kayitMi(kayit) || kayit.oturum !== oturum) {
      depo()?.removeItem(KAYIT_ANAHTARI);
      return null;
    }
    // Eski sürümden kalan kayıtta yeni alanlar eksik olabilir. Boş cevapla tamamlanır.
    return { ...kayit, cevap: { ...bosCevap(), ...kayit.cevap } };
  } catch {
    return null;
  }
}

function kaydet(kayit: KayitliCalisma): void {
  try {
    depo()?.setItem(KAYIT_ANAHTARI, JSON.stringify(kayit));
  } catch {
    // Depo dolu ya da kapalı olabilir. Çalışma yine sürer. Yalnız yenilemeden sonra sürmez.
  }
}

function kayitSil(): void {
  try {
    depo()?.removeItem(KAYIT_ANAHTARI);
  } catch {
    // Depo kapalıysa silinecek kayıt da yoktur.
  }
}

interface AktifCalisma {
  port: AsistanCalismaPortu;
  mesajKimligi: string;
  calismaKodu: string | null;
  denetci: AbortController;
}

let aktif: AktifCalisma | null = null;

export function calismaSuruyorMu(): boolean {
  return aktif !== null;
}

export interface YurutmeMetinleri {
  /** Kullanıcı durdurunca gösterilen cümle. */
  durduruldu: string;
}

type Baslangic = { tur: 'yeni'; soru: KipliSoru } | { tur: 'devam'; kayit: KayitliCalisma };

/**
 * Bir çalışmayı yürütür. Mesaj zaten depoda olmalıdır.
 * Söz, çalışma bitince ya da durunca çözülür. Hata fırlatmaz. Hata mesaja yazılır.
 */
export async function calismayiYurut(
  port: AsistanCalismaPortu,
  mesajKimligi: string,
  oturum: string,
  baslangic: Baslangic,
  metinler: YurutmeMetinleri,
): Promise<void> {
  const denetci = new AbortController();
  const bu: AktifCalisma = { port, mesajKimligi, calismaKodu: null, denetci };
  aktif = bu;
  let cevap = baslangic.tur === 'devam' ? baslangic.kayit.cevap : bosCevap();
  let sonSira = baslangic.tur === 'devam' ? baslangic.kayit.sonSira : 0;
  const soru = baslangic.tur === 'devam' ? baslangic.kayit.soru : baslangic.soru.metin;
  const kip = baslangic.tur === 'devam' ? baslangic.kayit.kip : baslangic.soru.kip;
  let yavasZamanlayici: ReturnType<typeof setTimeout> | undefined;

  const yaz = (yeni: CevapGorunumu) => {
    cevap = yeni;
    konusmaDeposu.cevapGuncelle(mesajKimligi, () => yeni);
  };
  // Uzun süre olay gelmezse kullanıcıya yavaşlık söylenir. Adım uydurulmaz.
  const yavasKur = () => {
    clearTimeout(yavasZamanlayici);
    yavasZamanlayici = setTimeout(() => {
      if (!cevap.bitti) yaz({ ...cevap, asama: 'yavas' });
    }, YAVAS_SURESI);
  };
  const oturumDegisti = () => konusmaDeposu.durum().oturum !== oturum;

  try {
    let calismaKodu: string;
    if (baslangic.tur === 'devam') {
      calismaKodu = baslangic.kayit.calismaKodu;
    } else {
      ({ calismaKodu } = await port.baslat(baslangic.soru, { sinyal: denetci.signal }));
    }
    bu.calismaKodu = calismaKodu;
    yaz({ ...cevap, calismaKodu });
    kaydet({ oturum, calismaKodu, sonSira, soru, kip, cevap });
    yavasKur();
    for await (const { sira, olay } of port.devamEt(calismaKodu, sonSira, {
      sinyal: denetci.signal,
    })) {
      if (oturumDegisti()) {
        denetci.abort();
        break;
      }
      if (sira <= sonSira) continue;
      sonSira = sira;
      yaz(olayUygula(cevap, olay));
      yavasKur();
      if (cevap.bitti) break;
      kaydet({ oturum, calismaKodu, sonSira, soru, kip, cevap });
    }
    if (oturumDegisti()) {
      kayitSil();
      return;
    }
    if (!cevap.bitti) {
      // Akış sunucunun "bitti" olayı olmadan kesildi. Bu yalnız kullanıcı durdurunca olur.
      yaz({ ...cevap, bitti: true, asama: null, sonuc: 'durduruldu' });
    }
    kayitSil();
    konusmaDeposu.mesajDurumu(
      mesajKimligi,
      'tamam',
      cevap.sonuc === 'durduruldu' ? metinler.durduruldu : undefined,
    );
  } catch (hata) {
    if (denetci.signal.aborted) {
      kayitSil();
      yaz({ ...cevap, bitti: true, asama: null, sonuc: 'durduruldu' });
      konusmaDeposu.mesajDurumu(mesajKimligi, 'tamam', metinler.durduruldu);
      return;
    }
    // Bağlantı koptuysa kayıt kalır. Sayfa yenilenince çalışma yeniden denenir.
    if (!(hata instanceof ApiHatasi && hata.kod === 'akis-koptu')) kayitSil();
    konusmaDeposu.mesajDurumu(
      mesajKimligi,
      'hata',
      hata instanceof ApiHatasi ? hata.mesaj : undefined,
    );
  } finally {
    clearTimeout(yavasZamanlayici);
    if (aktif === bu) aktif = null;
  }
}

/**
 * Süren çalışmayı durdurur. Sunucuya iptal isteği gider.
 * Sunucu akışı "durduruldu" sonucuyla kapatır. Kapatmazsa akış kısa süre sonra yerelde kesilir.
 */
export function calismayiDurdur(): void {
  const bu = aktif;
  if (!bu) return;
  const kes = () => bu.denetci.abort();
  if (!bu.calismaKodu) {
    kes();
    return;
  }
  const zamanlayici = setTimeout(kes, IPTAL_BEKLEME);
  bu.denetci.signal.addEventListener('abort', () => clearTimeout(zamanlayici), { once: true });
  bu.port.iptalEt(bu.calismaKodu).catch(kes);
}

/** Yalnız testler için. */
export function yurutucuyuSifirla(): void {
  aktif?.denetci.abort();
  aktif = null;
  kayitSil();
}
