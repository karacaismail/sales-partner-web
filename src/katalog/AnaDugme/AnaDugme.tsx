import { Button, type ButtonProps } from 'antd';
import stiller from './AnaDugme.module.css';

export type AnaDugmeOzellikleri = ButtonProps;

/**
 * Ekranın tek ana eylemi. Bir ekranda yalnız bir tane olur.
 * Yazı fiille biter, örneğin "Ayı kapatın".
 */
export function AnaDugme({ className, ...ozellikler }: AnaDugmeOzellikleri) {
  return (
    <Button
      {...ozellikler}
      type="primary"
      data-katalog="ana-dugme"
      className={[stiller.dugme, className].filter(Boolean).join(' ')}
    />
  );
}
