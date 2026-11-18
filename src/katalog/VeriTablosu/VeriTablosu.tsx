import { Table } from 'antd';
import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { birincilSutun, enAzGenislik } from '@/katalog/VeriGorunumu/model';
import type { VeriModeli } from '@/katalog/VeriGorunumu/model';
import stiller from './VeriTablosu.module.css';

export interface VeriTablosuOzellikleri<T> {
  model: VeriModeli<T>;
  baslik: string;
}

/**
 * Masaüstü görünümü. Tablo kendi bölgesi içinde yana kayar.
 * Sayfa hiçbir zaman yana taşmaz.
 */
export function VeriTablosu<T extends object>({ model, baslik }: VeriTablosuOzellikleri<T>) {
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
      role="region"
      aria-label={t('liste:veri.tabloBolgesi', { baslik })}
      tabIndex={0}
    >
      <Table<T>
        className={stiller.tablo}
        columns={sutunlar}
        dataSource={model.satirlar}
        rowKey={(satir) => model.satirAnahtari(satir)}
        pagination={false}
        tableLayout="auto"
      />
    </div>
  );
}
