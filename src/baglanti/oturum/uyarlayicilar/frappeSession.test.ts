import { afterEach, describe, expect, it, vi } from 'vitest';
import { OturumHatasi, OTURUM_HATA_KODLARI } from '../port';
import { frappeOturumUyarlayicisi } from './frappeSession';

const telOturum = {
  kullanici: { ad: 'Ayşe Yılmaz', eposta: 'ayse@ornek.com' },
  roller: ['ortak'],
  aktif_rol: 'ortak',
  ortak_kodu: 'ORT-001',
  proje: 'istoc',
};

function yanit(durum: number, govde?: unknown): Response {
  return new Response(govde === undefined ? null : JSON.stringify(govde), {
    status: durum,
    headers: govde === undefined ? {} : { 'Content-Type': 'application/json' },
  });
}

type CagriKaydi = { adres: string; secenek: RequestInit | undefined };

function sahteFetch(...yanitlar: Response[]): { fetchFn: typeof fetch; cagrilar: CagriKaydi[] } {
  const cagrilar: CagriKaydi[] = [];
  const fetchFn = vi.fn((girdi: RequestInfo | URL, secenek?: RequestInit) => {
    cagrilar.push({ adres: String(girdi), secenek });
    const siradaki = yanitlar.shift();
    if (!siradaki) throw new Error('Beklenmeyen istek');
    return Promise.resolve(siradaki);
  }) as unknown as typeof fetch;
  return { fetchFn, cagrilar };
}

function basliklar(secenek: RequestInit | undefined): Headers {
  return new Headers(secenek?.headers);
}

afterEach(() => {
  delete (window as { csrf_token?: string }).csrf_token;
  document.head.querySelectorAll('meta[name="csrf-token"]').forEach((m) => m.remove());
});

describe('frappeOturumUyarlayicisi', () => {
  it('maps the wire format to the port model', async () => {
    const { fetchFn, cagrilar } = sahteFetch(yanit(200, telOturum));
    const port = frappeOturumUyarlayicisi({ fetchFn });
    await expect(port.mevcutOturum()).resolves.toEqual({
      kullanici: { ad: 'Ayşe Yılmaz', eposta: 'ayse@ornek.com' },
      roller: ['ortak'],
      aktifRol: 'ortak',
      ortakKodu: 'ORT-001',
      proje: 'istoc',
    });
    expect(cagrilar[0]?.adres).toBe('/api/v1/oturum');
    expect(cagrilar[0]?.secenek?.method ?? 'GET').toBe('GET');
    expect(cagrilar[0]?.secenek?.credentials).toBe('include');
  });

  it('uses the given base address', async () => {
    const { fetchFn, cagrilar } = sahteFetch(yanit(200, telOturum));
    await frappeOturumUyarlayicisi({ fetchFn, tabanAdres: '/x/api' }).mevcutOturum();
    expect(cagrilar[0]?.adres).toBe('/x/api/oturum');
  });

  it('returns null on 401', async () => {
    const { fetchFn } = sahteFetch(yanit(401, { kod: 'oturum-yok', mesaj: 'Oturum açık değil.' }));
    await expect(frappeOturumUyarlayicisi({ fetchFn }).mevcutOturum()).resolves.toBeNull();
  });

  it('rejects an unknown role', async () => {
    const { fetchFn } = sahteFetch(yanit(200, { ...telOturum, aktif_rol: 'patron' }));
    const hata = await frappeOturumUyarlayicisi({ fetchFn })
      .mevcutOturum()
      .catch((e: unknown) => e);
    expect(hata).toBeInstanceOf(OturumHatasi);
    expect((hata as OturumHatasi).kod).toBe(OTURUM_HATA_KODLARI.gecersizYanit);
  });

  it('rejects an unknown role inside the role list', async () => {
    const { fetchFn } = sahteFetch(yanit(200, { ...telOturum, roller: ['ortak', 'misafir'] }));
    await expect(frappeOturumUyarlayicisi({ fetchFn }).mevcutOturum()).rejects.toBeInstanceOf(
      OturumHatasi,
    );
  });

  it('rejects an active role that is not in the role list', async () => {
    const { fetchFn } = sahteFetch(yanit(200, { ...telOturum, aktif_rol: 'sahip' }));
    await expect(frappeOturumUyarlayicisi({ fetchFn }).mevcutOturum()).rejects.toBeInstanceOf(
      OturumHatasi,
    );
  });

  it('sends the CSRF header from window.csrf_token on POST', async () => {
    (window as { csrf_token?: string }).csrf_token = 'belirtec-1';
    const { fetchFn, cagrilar } = sahteFetch(yanit(200, telOturum));
    const port = frappeOturumUyarlayicisi({ fetchFn });
    const oturum = await port.girisYap({ eposta: 'ayse@ornek.com', parola: 'gizli' });
    expect(oturum.aktifRol).toBe('ortak');
    const cagri = cagrilar[0];
    expect(cagri?.secenek?.method).toBe('POST');
    expect(cagri?.secenek?.credentials).toBe('include');
    expect(basliklar(cagri?.secenek).get('X-Frappe-CSRF-Token')).toBe('belirtec-1');
    expect(basliklar(cagri?.secenek).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(cagri?.secenek?.body))).toEqual({
      eposta: 'ayse@ornek.com',
      parola: 'gizli',
    });
  });

  it('reads the CSRF token from the meta tag and sends it on DELETE', async () => {
    const meta = document.createElement('meta');
    meta.name = 'csrf-token';
    meta.content = 'belirtec-meta';
    document.head.appendChild(meta);
    const { fetchFn, cagrilar } = sahteFetch(yanit(204));
    const port = frappeOturumUyarlayicisi({ fetchFn });
    expect(port.csrfBelirteci()).toBe('belirtec-meta');
    await expect(port.cikisYap()).resolves.toBeUndefined();
    expect(cagrilar[0]?.secenek?.method).toBe('DELETE');
    expect(basliklar(cagrilar[0]?.secenek).get('X-Frappe-CSRF-Token')).toBe('belirtec-meta');
  });

  it('does not send the CSRF header on GET', async () => {
    (window as { csrf_token?: string }).csrf_token = 'belirtec-1';
    const { fetchFn, cagrilar } = sahteFetch(yanit(200, telOturum));
    await frappeOturumUyarlayicisi({ fetchFn }).mevcutOturum();
    expect(basliklar(cagrilar[0]?.secenek).has('X-Frappe-CSRF-Token')).toBe(false);
  });

  it('returns null CSRF token when Frappe gave none', () => {
    const { fetchFn } = sahteFetch();
    expect(frappeOturumUyarlayicisi({ fetchFn }).csrfBelirteci()).toBeNull();
  });

  it('turns an error body into OturumHatasi with the Turkish message', async () => {
    const { fetchFn } = sahteFetch(
      yanit(401, { kod: 'giris-hatali', mesaj: 'E-posta ya da parola yanlış.' }),
    );
    const hata = await frappeOturumUyarlayicisi({ fetchFn })
      .girisYap({ eposta: 'a@b.c', parola: 'x' })
      .catch((e: unknown) => e);
    expect(hata).toBeInstanceOf(OturumHatasi);
    expect((hata as OturumHatasi).kod).toBe('giris-hatali');
    expect((hata as OturumHatasi).mesaj).toBe('E-posta ya da parola yanlış.');
    expect((hata as OturumHatasi).durum).toBe(401);
  });

  it('uses a plain Turkish message when the error body is unreadable', async () => {
    const { fetchFn } = sahteFetch(new Response('<html>', { status: 500 }));
    const hata = await frappeOturumUyarlayicisi({ fetchFn })
      .mevcutOturum()
      .catch((e: unknown) => e);
    expect(hata).toBeInstanceOf(OturumHatasi);
    expect((hata as OturumHatasi).kod).toBe(OTURUM_HATA_KODLARI.sunucuHatasi);
    expect((hata as OturumHatasi).mesaj).toMatch(/\S/);
  });

  it('turns a network failure into OturumHatasi', async () => {
    const fetchFn = vi.fn(() =>
      Promise.reject(new TypeError('Failed to fetch')),
    ) as unknown as typeof fetch;
    const hata = await frappeOturumUyarlayicisi({ fetchFn })
      .mevcutOturum()
      .catch((e: unknown) => e);
    expect(hata).toBeInstanceOf(OturumHatasi);
    expect((hata as OturumHatasi).kod).toBe(OTURUM_HATA_KODLARI.baglantiYok);
  });
});
