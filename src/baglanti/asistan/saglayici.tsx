import { createContext, useContext, type ReactNode } from 'react';
import type { AsistanPortu } from './port';
import { httpAsistanOlustur } from './uyarlayicilar/httpAsistan';

/**
 * Asistan bağlantı noktasının sağlayıcısı.
 *
 * Varsayılan uyarlayıcı HTTP uyarlayıcısıdır. Ekranlar uyarlayıcıyı doğrudan almaz.
 * Ekranlar `useAsistanPortu()` ile portu alır. Testler sahte port verebilir.
 */
const varsayilanPort: AsistanPortu = httpAsistanOlustur();

const AsistanPortuBaglami = createContext<AsistanPortu>(varsayilanPort);

export function AsistanPortuSaglayici({
  port,
  children,
}: {
  port: AsistanPortu;
  children: ReactNode;
}) {
  return <AsistanPortuBaglami.Provider value={port}>{children}</AsistanPortuBaglami.Provider>;
}

export function useAsistanPortu(): AsistanPortu {
  return useContext(AsistanPortuBaglami);
}
