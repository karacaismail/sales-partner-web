import { MessageOutlined } from '@ant-design/icons';
import type { SenderRef } from './parcalar/senderRef';
import { Drawer } from 'antd';
import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ORNEK_VERI_ETKIN } from '@/baglanti/api';
import { useAktifAdres } from '@/uygulama/hooks/useAktifAdres';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { useKisayol } from './model/useKisayol';
import stiller from './parcalar/parcalar.module.css';

/** Panel ağırdır. Ant Design X ve X Cards yalnız çekmece ilk açılınca iner. */
const TembelPanel = lazy(() =>
  import('./AsistanPaneli').then((modul) => ({ default: modul.AsistanPaneli })),
);

/**
 * Masaüstü kabuğundaki niyet yüzeyi yuvası.
 * Kısa bir düğme durur. Düğme ya da Ctrl+K asistan çekmecesini açar.
 * "Asistan" sayfasında bu yuva boş kalır. Sayfa yüzeyi kendisi gösterir.
 */
export function NiyetCubugu() {
  const { t } = useTranslation();
  const { kimlik } = useAktifAdres();
  const [acik, acikAyarla] = useState(false);
  const [yuklendi, yuklendiAyarla] = useState(false);
  const girdi = useRef<SenderRef>(null);
  const dugme = useRef<HTMLButtonElement>(null);
  const sayfadaGorunur = kimlik !== 'asistan';
  const ac = useCallback(() => {
    yuklendiAyarla(true);
    acikAyarla(true);
    // Çekmece zaten açıksa odak soru kutusuna döner.
    girdi.current?.focus();
  }, []);
  useKisayol(ac, sayfadaGorunur);
  if (!sayfadaGorunur) return null;

  return (
    <div className={stiller.cubuk}>
      <button
        ref={dugme}
        type="button"
        className={stiller.cubukDugmesi}
        aria-haspopup="dialog"
        aria-expanded={acik}
        aria-keyshortcuts="Control+K Meta+K"
        onClick={ac}
      >
        <MessageOutlined aria-hidden />
        <span>{t('asistan:niyet.acDugmesi')}</span>
        <kbd className={stiller.kisayol}>Ctrl K</kbd>
        <kbd className={stiller.kisayol}>⌘ K</kbd>
      </button>
      {ORNEK_VERI_ETKIN ? (
        <span className={stiller.cubukEtiketi}>{t('asistan:etiket.ornek')}</span>
      ) : null}
      <Drawer
        open={acik}
        onClose={() => acikAyarla(false)}
        placement="right"
        size={560}
        title={t('asistan:niyet.cekmeceBasligi')}
        destroyOnHidden={false}
        afterOpenChange={(gorunur) => {
          if (gorunur) girdi.current?.focus();
          else dugme.current?.focus();
        }}
        rootClassName={stiller.cekmece}
      >
        {yuklendi ? (
          <Suspense fallback={<YukleniyorDurumu />}>
            <TembelPanel girdiRef={girdi} otomatikOdak aramaSecildi={() => acikAyarla(false)} />
          </Suspense>
        ) : null}
      </Drawer>
    </div>
  );
}
