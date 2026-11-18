import type { ReactNode } from 'react';
import { useYerlesim } from '@/uygulama/hooks/useYerlesim';
import { MasaustuKabugu } from './MasaustuKabugu';
import { TelefonKabugu } from './TelefonKabugu';
import './yuvaKayitlari';

/**
 * Kabuk seçici. Genişlik 1024 CSS pikselden azsa telefon kabuğu açılır.
 * İki kabuk aynı gezinme modelini ve aynı sayfa içeriğini kullanır.
 */
export function Kabuk({ children }: { children: ReactNode }) {
  const yerlesim = useYerlesim();
  return yerlesim === 'masaustu' ? (
    <MasaustuKabugu>{children}</MasaustuKabugu>
  ) : (
    <TelefonKabugu>{children}</TelefonKabugu>
  );
}
