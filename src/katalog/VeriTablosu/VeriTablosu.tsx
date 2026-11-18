import { ConfigProvider, Table } from 'antd';
import type { TableColumnsType, ThemeConfig } from 'antd';
import type { HTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { birincilSutun, enAzGenislik } from '@/katalog/VeriGorunumu/model';
import { SATIR_AI_EYLEMLERI } from '@/katalog/VeriGorunumu/model';
import type { SatirAi, VeriModeli } from '@/katalog/VeriGorunumu/model';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { tanim } from './tanim';
import stiller from './VeriTablosu.module.css';

/**
 * Tablonun antd bileşen tokenları. Değerler merkezi CSS değişkenlerinden gelir.
 * Başlık satırı ayrı yüzey tonundadır. Başlık hücreleri arasında dikey çizgi yoktur.
 * Köşeleri dış bölge yuvarlar. Bu yüzden iç tablo köşe çizmez.
 */
const TABLO_TEMASI: ThemeConfig = {
  components: {
    Table: {
      headerBg: 'var(--sp-renk-yuzey-ikincil)',
      headerColor: 'var(--sp-renk-baslik)',
      headerSplitColor: 'transparent',
      headerBorderRadius: 0,
      rowHoverBg: 'var(--sp-renk-zemin)',
      borderColor: 'var(--sp-renk-ayirici)',
    },
  },
};

export interface VeriTablosuOzellikleri<T> {
  model: VeriModeli<T>;
  baslik: string;
  /**
   * "kart": tablo kendi beyaz bölgesinde durur. Varsayılan budur.
   * "yok": tablo çerçevesiz durur. Tablo zaten bir kartın içindeyse bunu seçin.
   * Kutu içinde kutu olmaz.
   */
  yuzey?: 'kart' | 'yok';
  /** Tablonun AI bağlamı. Tablo bütün olarak özetlenebilir. */
  ai?: AiBaglami;
  /** Her satırın AI bağlamı. Böylece her satır kendi kaydıdır. */
  satirAi?: SatirAi<T>;
}

/**
 * Masaüstü görünümü. Tablo kendi bölgesi içinde yana kayar.
 * Bölge beyaz yüzeydir. Köşeleri yuvarlaktır ve yumuşak gölgesi vardır.
 * Sayfa hiçbir zaman yana taşmaz.
 */
export function VeriTablosu<T extends object>({
  model,
  baslik,
  yuzey = 'kart',
  ai,
  satirAi,
}: VeriTablosuOzellikleri<T>) {
  const { t } = useTranslation();
  const birincil = birincilSutun(model.sutunlar);

  const sutunlar: TableColumnsType<T> = model.sutunlar.map((sutun) => {
    const genislik = enAzGenislik(sutun);
    const tur = sutun.tur ?? 'metin';
    return {
      key: sutun.anahtar,
      title: sutun.baslik,
      align: tur === 'tutar' ? 'right' : 'left',
      onHeaderCell: () => ({ style: { minWidth: genislik }, className: stiller.baslikHucresi }),
      onCell: () => ({ style: { minWidth: genislik }, 'data-tur': tur }) as object,
      render: (_: unknown, satir: T) => {
        const icerik = sutun.deger(satir);
        const adres = sutun === birincil ? model.satirBaglantisi?.(satir) : undefined;
        return adres ? (
          <a href={adres} className={stiller.baglanti}>
            {icerik}
          </a>
        ) : (
          icerik
        );
      },
    };
  });

  return (
    <div
      className={stiller.bolge}
      data-yuzey={yuzey}
      role="region"
      aria-label={t('liste:veri.tabloBolgesi', { baslik })}
      tabIndex={0}
      {...aiOznitelikleri('veri-tablosu', ai, tanim.ai.eylemler)}
    >
      <ConfigProvider theme={TABLO_TEMASI}>
        <Table<T>
          className={stiller.tablo}
          columns={sutunlar}
          dataSource={model.satirlar}
          rowKey={(satir) => model.satirAnahtari(satir)}
          pagination={false}
          tableLayout="auto"
          onRow={(satir) =>
            aiOznitelikleri(
              'veri-tablosu-satiri',
              satirAi?.(satir),
              SATIR_AI_EYLEMLERI,
              true,
            ) as HTMLAttributes<HTMLTableRowElement>
          }
        />
      </ConfigProvider>
    </div>
  );
}
