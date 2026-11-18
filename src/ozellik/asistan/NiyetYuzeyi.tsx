import { Sender } from '@ant-design/x';
import type { SenderRef } from './parcalar/senderRef';
import { useId, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import type { NiyetYuzeyiModeli } from './model/useNiyetYuzeyi';
import { AramaSonuclari } from './parcalar/AramaSonuclari';
import { KapsamCipleri } from './parcalar/KapsamCipleri';
import { KipSecimi } from './parcalar/KipSecimi';
import { SoruAlani } from './parcalar/SoruAlani';
import stiller from './parcalar/parcalar.module.css';

/**
 * Niyet yüzeyi: kip, kapsam ve soru kutusu.
 * Kipler Ara, Sor, Taslak hazırla ve İşlem yap'tır. Soru kutusu Ant Design X Sender'dır.
 */
export function NiyetYuzeyi({
  vm,
  girdiRef,
  aramaSecildi,
}: {
  vm: NiyetYuzeyiModeli;
  girdiRef?: Ref<SenderRef>;
  aramaSecildi?: () => void;
}) {
  const { t } = useTranslation();
  const baslik = useId();
  const aciklama = useId();
  return (
    <section aria-labelledby={baslik} className={stiller.niyet}>
      <h2 id={baslik} className={stiller.bolumBasligi}>
        {t('asistan:niyet.baslik')}
      </h2>
      <KipSecimi kip={vm.kip} kipler={vm.kipler} kipSec={vm.kipSec} />
      <p id={aciklama} className={stiller.aciklama}>
        {vm.kipAciklamasi}
      </p>
      <KapsamCipleri cipler={vm.cipler} cipDegistir={vm.cipDegistir} />
      <Sender
        ref={girdiRef}
        value={vm.metin}
        onChange={(deger) => vm.metinDegistir(deger)}
        onSubmit={(deger) => void vm.gonder(deger)}
        loading={vm.yukleniyor}
        placeholder={vm.yerTutucu}
        autoSize={{ minRows: 1, maxRows: 4 }}
        components={{ input: SoruAlani }}
        rootClassName={stiller.sender}
        classNames={{ input: stiller.senderGirdi }}
        suffix={(_, { components: { SendButton, LoadingButton } }) =>
          vm.yukleniyor ? (
            <LoadingButton
              className={stiller.gonder}
              disabled
              aria-label={t('asistan:panel.calisiyor')}
            />
          ) : (
            <SendButton className={stiller.gonder} aria-label={t('asistan:niyet.gonder')} />
          )
        }
      />
      {vm.aramaSonuclari ? (
        <AramaSonuclari sonuclar={vm.aramaSonuclari} secildi={aramaSecildi} />
      ) : null}
    </section>
  );
}
