import { tutar } from '@/uygulama/bicim';
import stiller from './TutarCumlesi.module.css';

const YER_TUTUCU = '{{tutar}}';

export interface TutarCumlesiOzellikleri {
  /** Sunucudan gelen tutar. Burada hesap yapılmaz. */
  deger: number;
  /** Tam cümle. Tutarın yeri `{{tutar}}` ile gösterilir. */
  kalip: string;
  /** Tutar kalın yazılır. Varsayılan: açık. */
  vurgu?: boolean;
}

/** Tutarı her zaman bir cümlenin içinde gösterir. Tek başına sayı yazılmaz. */
export function TutarCumlesi({ deger, kalip, vurgu = true }: TutarCumlesiOzellikleri) {
  const yer = kalip.indexOf(YER_TUTUCU);
  if (yer < 0) {
    throw new RangeError('Kalıp {{tutar}} yerini içermelidir.');
  }
  const once = kalip.slice(0, yer);
  const sonra = kalip.slice(yer + YER_TUTUCU.length);
  const tutarMetni = tutar(deger);
  return (
    <span className={stiller.cumle} data-katalog="tutar-cumlesi">
      {once}
      {vurgu ? (
        <strong className={stiller.tutar}>{tutarMetni}</strong>
      ) : (
        <span className={stiller.duz}>{tutarMetni}</span>
      )}
      {sonra}
    </span>
  );
}
