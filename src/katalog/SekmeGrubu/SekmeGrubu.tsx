import { Segmented, type SegmentedProps } from 'antd';
import stiller from './sekmeTasarimi.module.css';

export type SekmeGrubuOzellikleri<D extends string | number> = Omit<
  SegmentedProps<D>,
  'className' | 'block' | 'size' | 'shape'
> & {
  /** Doğruysa grup kabın tam genişliğini kaplar ve düğmeler eşit paylaşır. */
  blok?: boolean;
  className?: string;
};

/**
 * Ana seçim grubu. Uygulamadaki bütün seçim ve süzgeç grupları bu parçadır.
 * Tasarım `sekmeTasarimi.module.css` dosyasından gelir. Özellikler stil vermez.
 */
export function SekmeGrubu<D extends string | number>({
  blok = false,
  className,
  ...ozellikler
}: SekmeGrubuOzellikleri<D>) {
  return (
    <Segmented<D>
      {...ozellikler}
      className={className ? `${stiller.grup} ${className}` : stiller.grup}
      data-blok={blok || undefined}
      data-katalog="sekme-grubu"
    />
  );
}
