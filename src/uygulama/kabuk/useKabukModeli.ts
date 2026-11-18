import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useOturum, type Proje, type Rol } from '@/baglanti/oturum';
import { useAdresBasligi } from '@/uygulama/hooks/useAdresBasligi';
import { useAktifAdres } from '@/uygulama/hooks/useAktifAdres';
import { useKapsam } from '@/uygulama/hooks/useKapsam';
import { gezinmeModeli, rolAdi, type GezinmeModeli } from './gezinme';

export interface KabukModeli {
  gezinme: GezinmeModeli;
  ekranAdi: string;
  rol: Rol;
  rolAdi: string;
  proje: Proje | null;
}

/** İki kabuğun ortak görünüm modeli. Oturum yoksa en dar rol olan "Ortak" kullanılır. */
export function useKabukModeli(): KabukModeli {
  const { t } = useTranslation();
  const { oturum } = useOturum();
  const { ay } = useKapsam();
  const { kimlik } = useAktifAdres();
  const { baslik } = useAdresBasligi(kimlik);
  const rol: Rol = oturum?.aktifRol ?? 'ortak';
  const cevir = useMemo(() => (anahtar: string) => t(anahtar), [t]);
  const gezinme = useMemo(() => gezinmeModeli(rol, cevir, ay), [rol, cevir, ay]);
  return {
    gezinme,
    ekranAdi: baslik,
    rol,
    rolAdi: oturum ? rolAdi(oturum.aktifRol, cevir) : '',
    proje: oturum?.proje ?? null,
  };
}
