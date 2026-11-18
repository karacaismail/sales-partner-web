import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  EditOutlined,
  FolderOpenOutlined,
  HourglassOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import stiller from './DurumEtiketi.module.css';

export type EtiketDurumu =
  | 'bekliyor'
  | 'odendi'
  | 'iptal'
  | 'taslak'
  | 'onayli'
  | 'on-kapanis'
  | 'acik'
  | 'kapandi'
  | 'uyari';

export interface DurumEtiketiOzellikleri {
  durum: EtiketDurumu;
  /** Varsayılan söz yerine kullanılır. */
  metin?: string;
}

type Ton = 'uyari' | 'bilgi' | 'basari' | 'hata' | 'notr';

const DURUMLAR: Record<
  EtiketDurumu,
  { ikon: ComponentType<{ 'aria-hidden'?: boolean | 'true' }>; ton: Ton }
> = {
  bekliyor: { ikon: ClockCircleOutlined, ton: 'uyari' },
  odendi: { ikon: CheckCircleOutlined, ton: 'basari' },
  iptal: { ikon: CloseCircleOutlined, ton: 'hata' },
  taslak: { ikon: EditOutlined, ton: 'notr' },
  onayli: { ikon: SafetyCertificateOutlined, ton: 'basari' },
  'on-kapanis': { ikon: HourglassOutlined, ton: 'uyari' },
  acik: { ikon: FolderOpenOutlined, ton: 'bilgi' },
  kapandi: { ikon: LockOutlined, ton: 'notr' },
  uyari: { ikon: WarningOutlined, ton: 'uyari' },
};

/** Çeviri anahtarları düz yazılır. Böylece çeviri denetimi her anahtarı görür. */
function durumSozu(t: TFunction, durum: EtiketDurumu): string {
  switch (durum) {
    case 'bekliyor':
      return t('katalog:durum.bekliyor');
    case 'odendi':
      return t('katalog:durum.odendi');
    case 'iptal':
      return t('katalog:durum.iptal');
    case 'taslak':
      return t('katalog:durum.taslak');
    case 'onayli':
      return t('katalog:durum.onayli');
    case 'on-kapanis':
      return t('katalog:durum.onKapanis');
    case 'acik':
      return t('katalog:durum.acik');
    case 'kapandi':
      return t('katalog:durum.kapandi');
    case 'uyari':
      return t('katalog:durum.uyari');
  }
}

/**
 * Durumu ikon ve sözle gösterir. Yalnız renge dayanmaz.
 * Koyu bölümde ayrı ayar gerekmez. Renkler `--sp-durum-*` tokenlarıdır ve koyu bölümde koyu değeri alır.
 */
export function DurumEtiketi({ durum, metin }: DurumEtiketiOzellikleri) {
  const { t } = useTranslation();
  const { ikon: Ikon, ton } = DURUMLAR[durum];
  return (
    <span className={stiller.etiket} data-durum={durum} data-ton={ton} data-katalog="durum-etiketi">
      <Ikon aria-hidden="true" />
      <span>{metin ?? durumSozu(t, durum)}</span>
    </span>
  );
}
