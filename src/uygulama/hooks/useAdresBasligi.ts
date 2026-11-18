import { useTranslation } from 'react-i18next';
import { BULUNAMADI_KIMLIGI, adresBul } from '@/uygulama/adresler';

export interface AdresBasligi {
  /** Ekranın adı. */
  baslik: string;
  /** Ekranın cevapladığı soru. */
  soru: string;
}

/** Adres kimliğinden ekran adını ve sorusunu çeviri dosyasından okur. */
export function useAdresBasligi(kimlik: string | null | undefined): AdresBasligi {
  const { t } = useTranslation();
  const ozellik =
    kimlik === BULUNAMADI_KIMLIGI ? 'hata' : kimlik ? adresBul(kimlik)?.ozellik : null;
  if (!kimlik || !ozellik) {
    return { baslik: t('ortak:uygulama.ad'), soru: '' };
  }
  return {
    baslik: t(`${ozellik}:rotalar.${kimlik}.baslik`),
    soru: t(`${ozellik}:rotalar.${kimlik}.soru`),
  };
}
