import { Select } from 'antd';
import type { SelectProps } from 'antd';
import { useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import stiller from './MarkaliSecim.module.css';

export type MarkaliSecimOzellikleri = Omit<SelectProps<string>, 'mode'> & {
  /** Görünür etiket. Seçim kutusuna bağlanır. */
  etiket: string;
};

function birlestir(...siniflar: (string | undefined)[]): string {
  return siniflar.filter(Boolean).join(' ');
}

/**
 * Markalı seçim kutusu.
 * İşletim sisteminin açılır listesini kullanmaz. Ant Design Select kullanır.
 * Etiket görünür ve seçim kutusuna bağlıdır.
 */
export function MarkaliSecim({
  etiket,
  id,
  className,
  classNames,
  open,
  onOpenChange,
  onKeyDown,
  ...digerleri
}: MarkaliSecimOzellikleri) {
  const [icAcik, setIcAcik] = useState(false);
  const acik = open ?? icAcik;

  function acikDegisti(yeni: boolean) {
    setIcAcik(yeni);
    onOpenChange?.(yeni);
  }

  // APG seçim kutusu: kapalıyken aşağı ve yukarı ok listeyi açar.
  function tusBasildi(olay: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(olay);
    if (!acik && (olay.key === 'ArrowDown' || olay.key === 'ArrowUp')) {
      olay.preventDefault();
      acikDegisti(true);
    }
  }
  const uretilen = useId();
  const kutuKimligi = id ?? `secim-${uretilen}`;
  const etiketKimligi = `${kutuKimligi}-etiket`;
  const ekSiniflar = typeof classNames === 'object' ? classNames : undefined;

  return (
    <div className={stiller.alan}>
      <label id={etiketKimligi} htmlFor={kutuKimligi} className={stiller.etiket}>
        {etiket}
      </label>
      <Select<string>
        {...digerleri}
        id={kutuKimligi}
        aria-labelledby={etiketKimligi}
        open={acik}
        onOpenChange={acikDegisti}
        onKeyDown={tusBasildi}
        className={birlestir(stiller.kutu, className)}
        classNames={{
          ...ekSiniflar,
          popup: {
            ...ekSiniflar?.popup,
            root: birlestir(stiller.acilir, ekSiniflar?.popup?.root),
            listItem: birlestir(stiller.secenek, ekSiniflar?.popup?.listItem),
          },
        }}
      />
    </div>
  );
}
