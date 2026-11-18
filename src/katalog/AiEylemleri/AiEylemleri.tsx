import { EditOutlined, MessageOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { Actions } from '@ant-design/x';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import stiller from './AiEylemleri.module.css';

export interface AiEylemleriOzellikleri {
  /**
   * Eylemlerin ilgili olduğu şeyin yalın adı. Örneğin "Kasım 2026 hakedişi".
   * Ekranda görünmez. Ekran okuyucu her düğmede bu adı da okur.
   */
  konu: string;
  /** Verilirse "Açıklayın" düğmesi çizilir. Açıklama panelini açar. */
  aciklayin?: () => void;
  /** Verilirse "Asistana sorun" düğmesi çizilir. Asistanı bu konuyla açar. */
  asistanaSorun?: () => void;
  /** Verilirse "Taslak hazırlayın" düğmesi çizilir. Taslağı bir insan onaylar. */
  taslakHazirlayin?: () => void;
}

interface Eylem {
  anahtar: string;
  etiket: string;
  ikon: ReactNode;
  calistir: () => void;
  pencereAcar: boolean;
}

/**
 * Bir tutarın ya da durumun yanındaki yapay zekâ eylemleri.
 * Kap Ant Design X `Actions` parçasıdır. Her eylem gerçek bir `button` öğesidir.
 * Böylece Tab ile her eyleme gidilir. Enter ve Space eylemi çalıştırır.
 * Bu parça tutar göstermez ve hesap yapmaz.
 */
export function AiEylemleri({
  konu,
  aciklayin,
  asistanaSorun,
  taslakHazirlayin,
}: AiEylemleriOzellikleri) {
  const { t } = useTranslation();
  const eylemler: Eylem[] = [];
  if (aciklayin) {
    eylemler.push({
      anahtar: 'aciklayin',
      etiket: t('aciklama:eylem.aciklayin'),
      ikon: <QuestionCircleOutlined />,
      calistir: aciklayin,
      pencereAcar: true,
    });
  }
  if (asistanaSorun) {
    eylemler.push({
      anahtar: 'asistana-sorun',
      etiket: t('aciklama:eylem.asistanaSorun'),
      ikon: <MessageOutlined />,
      calistir: asistanaSorun,
      pencereAcar: true,
    });
  }
  if (taslakHazirlayin) {
    eylemler.push({
      anahtar: 'taslak-hazirlayin',
      etiket: t('aciklama:eylem.taslakHazirlayin'),
      ikon: <EditOutlined />,
      calistir: taslakHazirlayin,
      pencereAcar: false,
    });
  }
  if (eylemler.length === 0) return null;

  return (
    <Actions
      role="group"
      aria-label={t('aciklama:eylem.grup', { konu })}
      data-katalog="ai-eylemleri"
      className={stiller.kok}
      items={eylemler.map((eylem) => ({
        key: eylem.anahtar,
        label: eylem.etiket,
        actionRender: () => (
          <button
            key={eylem.anahtar}
            type="button"
            className={stiller.dugme}
            data-eylem={eylem.anahtar}
            aria-haspopup={eylem.pencereAcar ? 'dialog' : undefined}
            onClick={eylem.calistir}
          >
            <span className={stiller.ikon} aria-hidden="true">
              {eylem.ikon}
            </span>
            <span>{eylem.etiket}</span>
            <span className={stiller.gizli}> ({konu})</span>
          </button>
        ),
      }))}
    />
  );
}
