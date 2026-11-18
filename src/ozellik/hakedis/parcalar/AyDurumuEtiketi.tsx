import { useTranslation } from 'react-i18next';
import { DurumEtiketi, type EtiketDurumu } from '@/katalog/DurumEtiketi';
import { ayDurumuSozu, type AyDurumu } from './sozler';

/**
 * Ayın dört durumunu ayrı görünen etiketlerle gösterir.
 * Katalogda "ön kapanış" durumu yok. Bu yüzden saat ikonlu "bekliyor" görünümü kullanılır.
 * Her etiketin kendi sözü ve ikonu vardır. Etiket yalnız renge dayanmaz.
 */
const GORUNUM: Record<AyDurumu, EtiketDurumu> = {
  acik: 'acik',
  on_kapanis: 'bekliyor',
  onayli: 'onayli',
  odendi: 'odendi',
};

export function AyDurumuEtiketi({ durum }: { durum: AyDurumu }) {
  const { t } = useTranslation();
  return (
    <span data-ay-durumu={durum}>
      <DurumEtiketi durum={GORUNUM[durum]} metin={ayDurumuSozu(t, durum)} />
    </span>
  );
}
