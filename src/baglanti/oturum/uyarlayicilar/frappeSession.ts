import {
  OTURUM_HATA_KODLARI,
  OturumHatasi,
  PROJELER,
  rolMu,
  type GirisBilgisi,
  type Oturum,
  type OturumPortu,
  type Proje,
} from '../port';

/**
 * Frappe oturum uyarlayıcısı.
 *
 * Ön yüz ve API aynı alan adındadır. Oturum çerezi tarayıcıda kalır.
 * Frappe sayfaya `window.csrf_token` yazar. Değiştiren isteklerde bu belirteç
 * `X-Frappe-CSRF-Token` başlığıyla gönderilir.
 */
export type FrappeOturumSecenegi = {
  tabanAdres?: string;
  fetchFn?: typeof fetch;
};

const CSRF_BASLIGI = 'X-Frappe-CSRF-Token';

function nesneMi(deger: unknown): deger is Record<string, unknown> {
  return typeof deger === 'object' && deger !== null && !Array.isArray(deger);
}

function gecersizYanit(): OturumHatasi {
  return new OturumHatasi(
    OTURUM_HATA_KODLARI.gecersizYanit,
    'Sunucudan gelen oturum bilgisi okunamadı.',
  );
}

function projeMi(deger: unknown): deger is Proje {
  return typeof deger === 'string' && (PROJELER as readonly string[]).includes(deger);
}

/** Sunucunun snake_case biçimini denetler ve bağlantı noktası modeline çevirir. */
function oturumaCevir(govde: unknown): Oturum {
  if (!nesneMi(govde) || !nesneMi(govde.kullanici)) throw gecersizYanit();
  const { ad, eposta } = govde.kullanici;
  const roller: unknown = govde.roller;
  const aktifRol: unknown = govde.aktif_rol;
  const ortakKodu: unknown = govde.ortak_kodu;
  const proje: unknown = govde.proje;
  if (typeof ad !== 'string' || typeof eposta !== 'string') throw gecersizYanit();
  if (!Array.isArray(roller) || roller.length === 0 || !roller.every(rolMu)) throw gecersizYanit();
  if (!rolMu(aktifRol) || !roller.includes(aktifRol)) throw gecersizYanit();
  if (ortakKodu !== null && typeof ortakKodu !== 'string') throw gecersizYanit();
  if (!projeMi(proje)) throw gecersizYanit();
  return { kullanici: { ad, eposta }, roller: [...roller], aktifRol, ortakKodu, proje };
}

async function hataOlustur(yanit: Response): Promise<OturumHatasi> {
  const govde: unknown = await yanit.json().catch(() => null);
  if (nesneMi(govde) && typeof govde.kod === 'string' && typeof govde.mesaj === 'string') {
    return new OturumHatasi(govde.kod, govde.mesaj, yanit.status);
  }
  return new OturumHatasi(
    OTURUM_HATA_KODLARI.sunucuHatasi,
    'Sunucu isteği tamamlayamadı. Biraz sonra yeniden deneyin.',
    yanit.status,
  );
}

function csrfOku(): string | null {
  const pencere = globalThis as { csrf_token?: unknown; document?: Document };
  if (typeof pencere.csrf_token === 'string' && pencere.csrf_token !== '') {
    return pencere.csrf_token;
  }
  const meta = pencere.document?.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
  return meta?.content ? meta.content : null;
}

export function frappeOturumUyarlayicisi(secenek: FrappeOturumSecenegi = {}): OturumPortu {
  const tabanAdres = secenek.tabanAdres ?? '/api/v1';
  const adres = `${tabanAdres}/oturum`;
  const getir: typeof fetch = secenek.fetchFn ?? ((...a) => fetch(...a));

  async function istek(yontem: 'GET' | 'POST' | 'DELETE', govde?: unknown): Promise<Response> {
    const basliklar = new Headers({ Accept: 'application/json' });
    if (govde !== undefined) basliklar.set('Content-Type', 'application/json');
    if (yontem !== 'GET') {
      const belirtec = csrfOku();
      if (belirtec) basliklar.set(CSRF_BASLIGI, belirtec);
    }
    try {
      return await getir(adres, {
        method: yontem,
        credentials: 'include',
        headers: basliklar,
        body: govde === undefined ? undefined : JSON.stringify(govde),
      });
    } catch {
      throw new OturumHatasi(
        OTURUM_HATA_KODLARI.baglantiYok,
        'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.',
      );
    }
  }

  async function oturumOku(yanit: Response): Promise<Oturum> {
    const govde: unknown = await yanit.json().catch(() => null);
    return oturumaCevir(govde);
  }

  return {
    async mevcutOturum() {
      const yanit = await istek('GET');
      if (yanit.status === 401) return null;
      if (!yanit.ok) throw await hataOlustur(yanit);
      return oturumOku(yanit);
    },
    async girisYap(bilgi: GirisBilgisi) {
      const yanit = await istek('POST', { eposta: bilgi.eposta, parola: bilgi.parola });
      if (!yanit.ok) throw await hataOlustur(yanit);
      return oturumOku(yanit);
    },
    async cikisYap() {
      const yanit = await istek('DELETE');
      if (!yanit.ok) throw await hataOlustur(yanit);
    },
    csrfBelirteci: csrfOku,
  };
}
