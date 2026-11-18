import { CloseOutlined } from '@ant-design/icons';
import { Drawer } from 'antd';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AciklamaPaneli } from '@/katalog/AciklamaPaneli';
import { AiEylemCubugu } from '@/katalog/AiEylemCubugu';
import { AI_OZNITELIK, aiBaglaminiOku, type AiBaglami, type AiEylemTuru } from '@/katalog/ai';
import { asistanaSorOlayiYayinla, useAsistanaSor } from '@/uygulama/hooks/asistanaSor';
import { useAciklama, type AciklamaNesnesi } from '@/uygulama/hooks/useAciklama';
import { useYerlesim } from '@/uygulama/hooks/useYerlesim';

/** Uzun basma süresi (telefon). Bu süre bir etkileşim eşiğidir, hareket süresi değildir. */
const UZUN_BASMA = 500;
/** Fare kayıttan çıkınca çubuğun ekranda kalma süresi. Çubuğa geçmek için zaman tanır. */
const AYRILMA_PAYI = 280;

interface Aktif {
  oge: HTMLElement;
  baglam: AiBaglami & { nesne: NonNullable<AiBaglami['nesne']> };
}

function kayitOgesi(hedef: EventTarget | null): Aktif | null {
  if (!(hedef instanceof Element)) return null;
  const oge = hedef.closest<HTMLElement>(`[${AI_OZNITELIK.eylemler}]`);
  if (!oge) return null;
  const baglam = aiBaglaminiOku(oge);
  if (!baglam?.nesne) return null;
  // Yalnız kapalı eylem olsa da çubuk açılır. Kullanıcı nedeni görür.
  if (!baglam.eylemler?.length && !baglam.yasakEylemler?.length) return null;
  return { oge, baglam };
}

/**
 * Uygulama geneli AI katmanı. Bütün katalog parçaları AI davranışını buradan kalıtır.
 *
 * Bir parça kökünde AI öznitelikleri taşıyorsa (kayıt ve eylemler), katman şunları sağlar:
 * - Masaüstü: fare kaydın üstüne gelince ya da odak kaydın içine girince küçük bir eylem çubuğu
 *   çıkar. Alt + Enter odağı çubuğa taşır. Escape odağı kayda geri verir.
 * - Telefon: kayda uzun basınca eylemler alttan açılan bir sayfada çıkar.
 * - Eylemler: açıklama (sunucunun hesap izi), asistana sorma, özet isteme, taslak isteme.
 *   Taslak ve para işlemlerinde onayı her zaman bir insan verir. Katman hiçbir işlemi kendisi yapmaz.
 */
export function AiKatmani() {
  const { t } = useTranslation();
  const yerlesim = useYerlesim();
  const aciklama = useAciklama();
  const asistanaSor = useAsistanaSor();
  const [aktif, aktifAyarla] = useState<Aktif | null>(null);
  const [yer, yerAyarla] = useState<{ ust: number; sol: number } | null>(null);
  const [sayfaAcik, sayfaAcikAyarla] = useState(false);
  const cubuk = useRef<HTMLDivElement>(null);
  const ayrilma = useRef<ReturnType<typeof setTimeout> | null>(null);

  const konumla = useCallback((oge: HTMLElement) => {
    const kutu = oge.getBoundingClientRect();
    const genislik = cubuk.current?.offsetWidth ?? 320;
    const sol = Math.min(Math.max(8, kutu.right - genislik), window.innerWidth - genislik - 8);
    const ust = Math.max(8, kutu.top - 44);
    yerAyarla({ ust, sol });
  }, []);

  const goster = useCallback(
    (yeni: Aktif | null) => {
      if (ayrilma.current) clearTimeout(ayrilma.current);
      if (!yeni) return;
      aktifAyarla((onceki) => (onceki?.oge === yeni.oge ? onceki : yeni));
      konumla(yeni.oge);
    },
    [konumla],
  );

  const gizleSonra = useCallback(() => {
    if (ayrilma.current) clearTimeout(ayrilma.current);
    ayrilma.current = setTimeout(() => {
      if (cubuk.current?.matches(':hover, :focus-within')) return;
      aktifAyarla(null);
    }, AYRILMA_PAYI);
  }, []);

  // Masaüstü: fare ve odak.
  useEffect(() => {
    if (yerlesim !== 'masaustu') return undefined;
    const uzerine = (olay: PointerEvent) => {
      if (olay.pointerType !== 'mouse') return;
      if (cubuk.current?.contains(olay.target as Node)) return;
      const yeni = kayitOgesi(olay.target);
      if (yeni) goster(yeni);
      else gizleSonra();
    };
    const odak = (olay: FocusEvent) => {
      if (cubuk.current?.contains(olay.target as Node)) return;
      const yeni = kayitOgesi(olay.target);
      if (yeni) goster(yeni);
      else gizleSonra();
    };
    const tus = (olay: KeyboardEvent) => {
      if (olay.key === 'Enter' && olay.altKey) {
        const yeni = kayitOgesi(document.activeElement);
        if (!yeni) return;
        olay.preventDefault();
        goster(yeni);
        requestAnimationFrame(() => cubuk.current?.querySelector('button')?.focus());
      }
    };
    document.addEventListener('pointerover', uzerine);
    document.addEventListener('focusin', odak);
    document.addEventListener('keydown', tus);
    return () => {
      document.removeEventListener('pointerover', uzerine);
      document.removeEventListener('focusin', odak);
      document.removeEventListener('keydown', tus);
    };
  }, [goster, gizleSonra, yerlesim]);

  // Telefon: uzun basma.
  useEffect(() => {
    if (yerlesim !== 'telefon') return undefined;
    let zamanlayici: ReturnType<typeof setTimeout> | null = null;
    let baslangic: { x: number; y: number } | null = null;
    let uzunBasildi = false;
    const basla = (olay: PointerEvent) => {
      uzunBasildi = false;
      const yeni = kayitOgesi(olay.target);
      if (!yeni) return;
      baslangic = { x: olay.clientX, y: olay.clientY };
      zamanlayici = setTimeout(() => {
        uzunBasildi = true;
        aktifAyarla(yeni);
        sayfaAcikAyarla(true);
      }, UZUN_BASMA);
    };
    const birak = () => {
      if (zamanlayici) clearTimeout(zamanlayici);
      zamanlayici = null;
      baslangic = null;
    };
    /*
     * Uzun basmadan sonra parmak kalkınca tarayıcı bir tıklama üretir.
     * Bu tıklama yeni açılan sayfanın arka planına düşer ve sayfayı kapatırdı. Tek seferlik yutulur.
     */
    const tiklamayiYut = (olay: MouseEvent) => {
      if (!uzunBasildi) return;
      uzunBasildi = false;
      olay.preventDefault();
      olay.stopPropagation();
    };
    // Parmak yalnız gerçekten kayınca uzun basma iptal olur. Küçük titremeler sayılmaz.
    const kaydir = (olay: PointerEvent) => {
      if (!baslangic) return;
      if (Math.hypot(olay.clientX - baslangic.x, olay.clientY - baslangic.y) > 10) birak();
    };
    document.addEventListener('pointerdown', basla);
    document.addEventListener('pointerup', birak);
    document.addEventListener('pointercancel', birak);
    document.addEventListener('pointermove', kaydir);
    document.addEventListener('click', tiklamayiYut, true);
    return () => {
      document.removeEventListener('click', tiklamayiYut, true);
      birak();
      document.removeEventListener('pointerdown', basla);
      document.removeEventListener('pointerup', birak);
      document.removeEventListener('pointercancel', birak);
      document.removeEventListener('pointermove', kaydir);
    };
  }, [yerlesim]);

  // Çubuk çizildikten sonra gerçek genişliğiyle yeniden yerleşir. Böylece ekranın sağından taşmaz.
  useLayoutEffect(() => {
    if (aktif && yerlesim === 'masaustu') konumla(aktif.oge);
  }, [aktif, konumla, yerlesim]);

  // Kaydırma ve boyut değişince çubuk kaydın yanında kalır.
  useEffect(() => {
    if (!aktif || yerlesim !== 'masaustu') return undefined;
    const izle = () => konumla(aktif.oge);
    window.addEventListener('scroll', izle, { passive: true, capture: true });
    window.addEventListener('resize', izle);
    return () => {
      window.removeEventListener('scroll', izle, { capture: true });
      window.removeEventListener('resize', izle);
    };
  }, [aktif, konumla, yerlesim]);

  const calistir = useCallback(
    (eylem: AiEylemTuru) => {
      if (!aktif) return;
      const { nesne, konu: verilenKonu } = aktif.baglam;
      const konu = verilenKonu ?? nesne.kimlik;
      sayfaAcikAyarla(false);
      // Eylem seçilince çubuk kalkar. Açılan panelin üstünde kalmaz.
      aktifAyarla(null);
      if (eylem === 'acikla') {
        aciklama
          .eylemler({ nesne: nesne.tur as AciklamaNesnesi, kimlik: nesne.kimlik, konu })
          .aciklayin?.();
      } else if (eylem === 'sor') {
        asistanaSor(nesne, konu);
      } else {
        const soru =
          eylem === 'ozetle'
            ? t('ortak:aiKatmani.ozetSorusu', { konu })
            : t('ortak:aiKatmani.taslakSorusu', { konu });
        const islendi = asistanaSorOlayiYayinla({ nesne, konu, soru });
        if (!islendi) asistanaSor(nesne, konu);
      }
    },
    [aciklama, aktif, asistanaSor, t],
  );

  const eylemler = aktif?.baglam.eylemler ?? [];
  const yasakEylemler = aktif?.baglam.yasakEylemler ?? [];
  const konu = aktif?.baglam.konu ?? '';
  const vazgec = () => {
    aktif?.oge.focus();
    aktifAyarla(null);
  };

  return (
    <>
      {yerlesim === 'masaustu' && aktif && yer
        ? createPortal(
            <AiEylemCubugu
              ref={cubuk}
              eylemler={eylemler}
              yasakEylemler={yasakEylemler}
              konu={konu}
              sec={calistir}
              vazgec={vazgec}
              bicim="yuzen"
              style={{ insetBlockStart: yer.ust, insetInlineStart: yer.sol }}
              onPointerLeave={gizleSonra}
            />,
            document.body,
          )
        : null}
      {yerlesim === 'telefon' ? (
        <Drawer
          open={sayfaAcik}
          onClose={() => sayfaAcikAyarla(false)}
          placement="bottom"
          size="auto"
          title={konu}
          closeIcon={<CloseOutlined aria-label={t('ortak:aiKatmani.kapat')} />}
        >
          <AiEylemCubugu
            eylemler={eylemler}
            yasakEylemler={yasakEylemler}
            konu={konu}
            sec={calistir}
            vazgec={() => sayfaAcikAyarla(false)}
            bicim="liste"
          />
        </Drawer>
      ) : null}
      <AciklamaPaneli {...aciklama.panel} />
    </>
  );
}
