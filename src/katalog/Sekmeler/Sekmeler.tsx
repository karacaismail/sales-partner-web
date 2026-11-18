import { Tabs, type TabsProps } from 'antd';
import stiller from '../SekmeGrubu/sekmeTasarimi.module.css';

export type SekmelerOzellikleri = Omit<TabsProps, 'className' | 'type' | 'size'> & {
  className?: string;
};

/**
 * Ana sekme parçası. İçerik değiştiren bütün sekmeler bu parçadır.
 * Görünüm SekmeGrubu ile aynı tasarım dosyasından kalıtılır.
 */
export function Sekmeler({ className, ...ozellikler }: SekmelerOzellikleri) {
  return (
    <Tabs
      {...ozellikler}
      className={className ? `${stiller.sekmeler} ${className}` : stiller.sekmeler}
      data-katalog="sekmeler"
    />
  );
}
