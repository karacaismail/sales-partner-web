/**
 * Tarayıcıda örnek API'yi başlatır.
 *
 * Uygulama bu dosyayı yalnız `ORNEK_VERI_ETKIN` doğruysa dinamik olarak yükler.
 * Böylece örnek veri gerçek derlemenin ana paketine girmez.
 *
 * `karma` kipinde 2. aşama uçları örnek veriden cevaplanmaz. Bu uçların istekleri
 * MSW'den geçip gerçek sunucuya gider. Vite geliştirme sunucusu `/api` isteklerini
 * sunucuya aktarır. Yol listesi `veriKaynagi.ts` dosyasındadır.
 */
import { bypass, http, passthrough } from 'msw';
import { setupWorker } from 'msw/browser';
import { KARMA_SUNUCU_YOLLARI, VERI_KAYNAGI } from '../veriKaynagi';
import { isleyiciler } from './isleyiciler';
import { ornekOturumuGercegeUydur } from './oturum';
import { ORNEK_ROLLER } from './oturumSecimi';

/**
 * Gerçek oturum yanıtını okur ve örnek oturumu ona uydurur.
 * Böylece diğer örnek ekranlar gerçek kişinin rolüyle cevap verir.
 * Uygulama yanıtı ancak uydurma bitince alır. Böylece ilk örnek istek de doğru rolle gider.
 */
async function oturumuUydur(yanit: Response): Promise<void> {
  if (yanit.status === 401) {
    ornekOturumuGercegeUydur(null);
    return;
  }
  if (!yanit.ok) return;
  const govde: unknown = await yanit
    .clone()
    .json()
    .catch(() => null);
  const rol =
    typeof govde === 'object' && govde !== null
      ? (govde as { aktif_rol?: unknown }).aktif_rol
      : undefined;
  const ornekRol = ORNEK_ROLLER.find((r) => r === rol);
  if (ornekRol) ornekOturumuGercegeUydur(ornekRol);
}

/** `karma` kipinde sunucuya giden yolların işleyicileri. Bunlar listenin başında durur. */
function sunucuGecisleri() {
  if (VERI_KAYNAGI !== 'karma') return [];
  return [
    http.get('*/api/v1/oturum', async ({ request }) => {
      const yanit = await fetch(bypass(request));
      await oturumuUydur(yanit);
      return yanit;
    }),
    http.post('*/api/method/logout', async ({ request }) => {
      const yanit = await fetch(bypass(request));
      if (yanit.ok || yanit.status === 401) ornekOturumuGercegeUydur(null);
      return yanit;
    }),
    ...KARMA_SUNUCU_YOLLARI.map((yol) => http.all(`*${yol}`, () => passthrough())),
  ];
}

export const calisan = setupWorker(...sunucuGecisleri(), ...isleyiciler);

export async function ornekVeriyiBaslat(): Promise<void> {
  await calisan.start({
    onUnhandledFrame: 'bypass',
    quiet: true,
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
  });
}
