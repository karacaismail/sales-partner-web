import { Navigate, Outlet } from '@tanstack/react-router';
import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useOturum } from '@/baglanti/oturum';
import { YukleniyorDurumu } from '@/katalog/YukleniyorDurumu';
import { adresBul } from '@/uygulama/adresler';
import { useAdresBasligi } from '@/uygulama/hooks/useAdresBasligi';
import { useAktifAdres } from '@/uygulama/hooks/useAktifAdres';
import { KapsamSaglayici } from '@/uygulama/hooks/useKapsam';
import { AcikDuzen } from './AcikDuzen';
import { IcerigeGecis } from './IcerigeGecis';
import { Kabuk } from './Kabuk';
import { OrnekVeriSeridi } from './OrnekVeriSeridi';

const GIRIS_YOLU = adresBul('giris')?.yol ?? '/giris';

/**
 * Oturum koruması. Oturum yoksa giriş sayfasına yönlendirir.
 * Rol denetimi yapılmaz. Sunucu her role yalnız kendi verisini verir.
 */
function OturumKorumasi({ children }: { children: ReactNode }) {
  const { oturum, yukleniyor } = useOturum();
  if (yukleniyor) {
    return (
      <AcikDuzen>
        <YukleniyorDurumu />
      </AcikDuzen>
    );
  }
  if (!oturum) {
    return <Navigate to={GIRIS_YOLU} replace />;
  }
  return <>{children}</>;
}

/** Belge başlığını "Ekran adı | Satış Ortaklığı" biçiminde yazar. */
function useBelgeBasligi(kimlik: string | null) {
  const { t } = useTranslation();
  const { baslik } = useAdresBasligi(kimlik);
  const uygulamaAdi = t('ortak:uygulama.ad');
  useEffect(() => {
    document.title = baslik === uygulamaAdi ? uygulamaAdi : `${baslik} | ${uygulamaAdi}`;
  }, [baslik, uygulamaAdi]);
}

/** Kök düzen: içeriğe geçiş bağlantısı, örnek veri şeridi ve uygun kabuk. */
export function KokDuzen() {
  const { kimlik, acik } = useAktifAdres();
  useBelgeBasligi(kimlik);
  return (
    <KapsamSaglayici>
      <IcerigeGecis />
      <OrnekVeriSeridi />
      {acik ? (
        <AcikDuzen>
          <Outlet />
        </AcikDuzen>
      ) : (
        <OturumKorumasi>
          <Kabuk>
            <Outlet />
          </Kabuk>
        </OturumKorumasi>
      )}
    </KapsamSaglayici>
  );
}
