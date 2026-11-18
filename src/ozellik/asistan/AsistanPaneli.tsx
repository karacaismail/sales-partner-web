import { Bubble, Conversations, Prompts, type BubbleItemType } from '@ant-design/x';
import type { SenderRef } from './parcalar/senderRef';
import { useEffect, useId, useRef, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { BosDurum } from '@/katalog/BosDurum';
import type { Mesaj } from './model/konusmaDeposu';
import { useNiyetYuzeyi } from './model/useNiyetYuzeyi';
import { NiyetYuzeyi } from './NiyetYuzeyi';
import { AsistanMesaji } from './parcalar/AsistanMesaji';
import { OrnekAsistanEtiketi } from './parcalar/OrnekAsistanEtiketi';
import { XSaglayici } from './parcalar/XSaglayici';
import stiller from './parcalar/parcalar.module.css';

/**
 * Asistan paneli: örnek etiketi, niyet yüzeyi, hazır sorular, konuşmalar ve mesajlar.
 * Panel hem "Asistan" sayfasında hem masaüstü çekmecesinde aynı görünüm modelini kullanır.
 */
export function AsistanPaneli({
  girdiRef,
  aramaSecildi,
  otomatikOdak = false,
}: {
  girdiRef?: RefObject<SenderRef | null>;
  aramaSecildi?: () => void;
  /** Doğruysa panel açılınca soru kutusu odak alır. Çekmece bunu kullanır. */
  otomatikOdak?: boolean;
}) {
  const { t } = useTranslation();
  const yerelRef = useRef<SenderRef>(null);
  const ref = girdiRef ?? yerelRef;
  useEffect(() => {
    if (otomatikOdak) ref.current?.focus();
  }, [otomatikOdak, ref]);
  const vm = useNiyetYuzeyi();
  const oneriBasligi = useId();
  const konusmaBasligi = useId();
  const sonAsistan = [...vm.mesajlar].reverse().find((m) => m.rol === 'asistan')?.kimlik;

  const ogeler: BubbleItemType[] = vm.mesajlar.map((m: Mesaj) =>
    m.rol === 'kullanici'
      ? {
          key: m.kimlik,
          role: 'user',
          placement: 'end',
          content: m.metin,
          header: <span className={stiller.konusan}>{t('asistan:panel.siz')}</span>,
        }
      : {
          key: m.kimlik,
          role: 'ai',
          placement: 'start',
          content: m.kimlik,
          contentRender: () => <AsistanMesaji mesaj={m} son={m.kimlik === sonAsistan} />,
          header: <span className={stiller.konusan}>{t('asistan:panel.asistan')}</span>,
          rootClassName: stiller.aiKok,
          classNames: { body: stiller.aiGovde, content: stiller.aiIcerik },
        },
  );

  // Konuşma boşken hazır sorular üstte durur. Konuşma başlayınca cevaplar öne geçer.
  const oneriBolumu =
    vm.kip !== 'ara' && vm.oneriler.length > 0 ? (
      <section aria-labelledby={oneriBasligi} className={stiller.bolum}>
        <h2 id={oneriBasligi} className={stiller.bolumBasligi}>
          {t('asistan:panel.onerilerBasligi')}
        </h2>
        <Prompts
          items={vm.oneriler.map((o) => ({ key: o.kimlik, label: o.metin }))}
          onItemClick={({ data }) => {
            const oneri = vm.oneriler.find((o) => o.kimlik === data.key);
            if (oneri && !vm.yukleniyor) void vm.oneriSec(oneri);
          }}
          wrap
          rootClassName={stiller.oneriler}
          classNames={{ item: stiller.oneri }}
        />
      </section>
    ) : null;

  return (
    <XSaglayici>
      <div className={stiller.panel}>
        <OrnekAsistanEtiketi ornekVeri={vm.ornekVeri} />
        <NiyetYuzeyi vm={vm} girdiRef={ref} aramaSecildi={aramaSecildi} />

        {vm.mesajlar.length === 0 ? oneriBolumu : null}

        <section aria-labelledby={konusmaBasligi} className={stiller.bolum}>
          <h2 id={konusmaBasligi} className={stiller.bolumBasligi}>
            {t('asistan:panel.konusmalarBasligi')}
          </h2>
          {vm.konusmalar.length > 1 || vm.mesajlar.length > 0 ? (
            <Conversations
              items={vm.konusmalar.map((k) => ({
                key: k.kimlik,
                // X öğeyi tıklanan bir li olarak çizer. Klavye için içine gerçek düğme konur.
                // Düğmenin tıklaması li öğesine ulaşır ve konuşmayı seçer.
                label: (
                  <button
                    type="button"
                    className={stiller.konusmaDugmesi}
                    aria-current={k.kimlik === vm.aktifKonusma ? 'true' : undefined}
                  >
                    {k.baslik}
                  </button>
                ),
              }))}
              activeKey={vm.aktifKonusma}
              onActiveChange={(anahtar) => vm.konusmaSec(String(anahtar))}
              creation={{ onClick: vm.yeniKonusma }}
              rootClassName={stiller.konusmalar}
              classNames={{ item: stiller.konusma, creation: stiller.yeniKonusma }}
            />
          ) : null}
          {vm.mesajlar.length === 0 ? (
            <BosDurum
              baslik={t('asistan:panel.bosBaslik')}
              aciklama={t('asistan:panel.bosAciklama')}
            />
          ) : (
            <Bubble.List items={ogeler} autoScroll={false} rootClassName={stiller.mesajlar} />
          )}
        </section>

        {vm.mesajlar.length > 0 ? oneriBolumu : null}
      </div>
    </XSaglayici>
  );
}
