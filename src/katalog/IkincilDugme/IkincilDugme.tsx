import { Button, type ButtonProps } from 'antd';
import stiller from './IkincilDugme.module.css';

export type IkincilDugmeOzellikleri = Omit<ButtonProps, 'type'>;

/** Ana eylem dışındaki eylemler. Yazı fiille biter, örneğin "Tekrar deneyin". */
export function IkincilDugme({ className, ...ozellikler }: IkincilDugmeOzellikleri) {
  return (
    <Button
      {...ozellikler}
      type="default"
      data-katalog="ikincil-dugme"
      className={[stiller.dugme, className].filter(Boolean).join(' ')}
    />
  );
}
