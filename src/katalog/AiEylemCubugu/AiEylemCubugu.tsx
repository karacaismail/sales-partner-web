import {
  EditOutlined,
  FileSearchOutlined,
  LockOutlined,
  MessageOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { Tooltip } from 'antd';
import { forwardRef, type ReactNode } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { aiOznitelikleri } from '../ai/oznitelikler';
import type { AiBaglami, AiEylemTuru, AiYasakEylem } from '../ai/tipler';
import { tanim } from './tanim';
import stiller from './AiEylemCubugu.module.css';

/** Bu eylemler bir pencere açar: açıklama paneli ya da asistan. Ekran okuyucu bunu önceden duyar. */
const PENCERE_ACAN: ReadonlySet<AiEylemTuru> = new Set(['acikla', 'sor']);

const IKONLAR: Record<AiEylemTuru, ReactNode> = {
  acikla: <QuestionCircleOutlined aria-hidden />,
  sor: <MessageOutlined aria-hidden />,
  taslak: <EditOutlined aria-hidden />,
  ozetle: <FileSearchOutlined aria-hidden />,
};

/** İpucu yüzen çubuğun (z-index 1100) üstünde durur. */
const IPUCU_KATI = 1101;

/** Çeviri anahtarları düz yazılır. Böylece çeviri denetimi her anahtarı görür. */
function eylemSozu(t: TFunction, eylem: AiEylemTuru): string {
  switch (eylem) {
    case 'acikla':
      return t('katalog:aiEylemCubugu.acikla');
    case 'sor':
      return t('katalog:aiEylemCubugu.sor');
    case 'taslak':
      return t('katalog:aiEylemCubugu.taslak');
    case 'ozetle':
      return t('katalog:aiEylemCubugu.ozetle');
  }
}

export interface AiEylemCubuguOzellikleri {
  /** Gösterilecek eylemler, sırasıyla. */
  eylemler: readonly AiEylemTuru[];
  /**
   * İzin verilmeyen eylemler ve nedenleri. Bu eylemler kapalı düğme olarak görünür.
   * Telefon listesinde neden düğmenin altında yazıyla görünür.
   * Masaüstünde neden ipucunda görünür. Ekran okuyucu nedeni her biçimde okur.
   */
  yasakEylemler?: readonly AiYasakEylem[];
  /** Eylemlerin ilgili olduğu kaydın yalın adı. Ekran okuyucu her düğmede okur. */
  konu: string;
  /** Bir eylem seçilince çağrılır. */
  sec: (eylem: AiEylemTuru) => void;
  /** Escape basılınca çağrılır. */
  vazgec?: () => void;
  /**
   * "yuzen": masaüstünde kaydın yanında yüzen çubuk.
   * "liste": telefonda alttan açılan sayfada liste.
   * "satir": içerikle akan, sabit konumsuz düğme sırası. Örneğin tutarın altında.
   */
  bicim?: 'yuzen' | 'liste' | 'satir';
  /** Grubun erişilebilir adı. Verilmezse "Bu kayıt için yapay zekâ eylemleri" okunur. */
  etiket?: string;
  /**
   * Kökteki katalog kimliği. Bu ana parçadan kalıtan parça kendi kimliğini verir.
   * Örneğin AiEylemleri "ai-eylemleri" verir.
   */
  parca?: string;
  /** Parçanın AI bağlamı. Eylem çubuğu kendisi AI eylemi sunmaz. */
  ai?: AiBaglami;
  className?: string;
  style?: React.CSSProperties;
  onPointerLeave?: () => void;
  /**
   * Yüzen çubuğun hareket durumu.
   * "giriyor": yavaşça açılarak gelir. "yerinde": kayıt değişince yeni yerine kayar.
   * "cikiyor": yavaşça kapanarak gider. Süreler ve eğri hareket tokenlarındandır.
   */
  hareket?: 'giriyor' | 'yerinde' | 'cikiyor';
}

/**
 * Ana AI eylem çubuğu. Uygulamadaki bütün AI eylem düğmeleri bu parçadan kalıtır.
 * Her eylem gerçek bir `button` öğesidir. Tab, Enter ve Space çalışır. Escape vazgeçer.
 * Parça hiçbir işlemi kendisi yapmaz. Seçimi çağırana bildirir.
 */
export const AiEylemCubugu = forwardRef<HTMLDivElement, AiEylemCubuguOzellikleri>(
  function AiEylemCubugu(
    {
      eylemler,
      yasakEylemler = [],
      konu,
      sec,
      vazgec,
      bicim = 'yuzen',
      etiket,
      parca = 'ai-eylem-cubugu',
      ai,
      className,
      style,
      onPointerLeave,
      hareket,
    },
    ref,
  ) {
    const { t } = useTranslation();
    return (
      <div
        ref={ref}
        role={bicim === 'satir' ? 'group' : 'toolbar'}
        aria-label={etiket ?? t('katalog:aiEylemCubugu.baslik')}
        className={className ? `${stiller.kok} ${className}` : stiller.kok}
        data-bicim={bicim}
        data-hareket={hareket}
        {...aiOznitelikleri(parca, ai, tanim.ai.eylemler)}
        style={style}
        onPointerLeave={onPointerLeave}
      >
        {eylemler.map((eylem) => (
          <button
            key={eylem}
            type="button"
            className={stiller.dugme}
            data-eylem={eylem}
            aria-haspopup={PENCERE_ACAN.has(eylem) ? 'dialog' : undefined}
            onClick={() => sec(eylem)}
            onKeyDown={(olay) => {
              if (olay.key === 'Escape' && vazgec) {
                olay.preventDefault();
                vazgec();
              }
            }}
          >
            {IKONLAR[eylem]}
            <span>{eylemSozu(t, eylem)}</span>
            <span className={stiller.gizli}> ({konu})</span>
          </button>
        ))}
        {yasakEylemler
          .filter((y) => !eylemler.includes(y.eylem))
          .map((y) => (
            <YasakDugme
              key={y.eylem}
              yasak={y}
              konu={konu}
              bicim={bicim}
              vazgec={vazgec}
              sozu={eylemSozu(t, y.eylem)}
            />
          ))}
      </div>
    );
  },
);

interface YasakDugmeOzellikleri {
  yasak: AiYasakEylem;
  konu: string;
  bicim: 'yuzen' | 'liste' | 'satir';
  sozu: string;
  vazgec?: () => void;
}

/**
 * İzin verilmeyen eylemin kapalı düğmesi.
 * Düğme odak alır ama bir şey yapmaz. Böylece klavye kullanıcısı da nedeni duyar.
 * Telefonda neden görünür yazıdır. Masaüstünde neden ipucunda görünür.
 */
function YasakDugme({ yasak, konu, bicim, sozu, vazgec }: YasakDugmeOzellikleri) {
  const dugme = (
    <button
      type="button"
      className={stiller.dugme}
      data-eylem={yasak.eylem}
      data-yasak="evet"
      aria-disabled="true"
      onClick={(olay) => olay.preventDefault()}
      onKeyDown={(olay) => {
        if (olay.key === 'Escape' && vazgec) {
          olay.preventDefault();
          vazgec();
        }
      }}
    >
      <LockOutlined aria-hidden />
      <span className={stiller.yasakMetni}>
        <span>{sozu}</span>
        <span className={stiller.gizli}> ({konu})</span>
        {/* Neden düğmenin adına girer. Böylece ekran okuyucu nedeni her biçimde okur. */}
        <span className={bicim === 'liste' ? stiller.neden : stiller.gizli}>
          {bicim === 'liste' ? yasak.neden : ` ${yasak.neden}`}
        </span>
      </span>
    </button>
  );
  if (bicim === 'liste') return dugme;
  return (
    <Tooltip title={yasak.neden} zIndex={IPUCU_KATI}>
      {dugme}
    </Tooltip>
  );
}
