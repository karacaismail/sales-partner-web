import { InfoCircleOutlined } from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { Select } from 'antd';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ORNEK_VERI_ETKIN } from '@/baglanti/api/ornekVeri';
import { ORNEK_ROLLER, ornekRolSec, seciliOrnekRol } from '@/baglanti/api/mock/oturumSecimi';
import type { Rol } from '@/baglanti/oturum';
import { rolAdi } from './gezinme';
import stiller from './OrnekVeriSeridi.module.css';

/** Geliştirmede örnek oturumun rolünü değiştirir. Oturum sorgusu yenilenir. */
function OrnekRolSecimi() {
  const { t } = useTranslation();
  const istemci = useQueryClient();
  const kimlik = useId();
  const [rol, rolAyarla] = useState<Rol>(() => seciliOrnekRol());

  function degistir(yeni: Rol) {
    ornekRolSec(yeni);
    rolAyarla(yeni);
    void istemci.invalidateQueries({ queryKey: ['oturum'] });
  }

  return (
    <div className={stiller.rolSecimi}>
      <label htmlFor={kimlik} className={stiller.etiket}>
        {t('ortak:ornekVeri.rolSecimi')}
      </label>
      <Select<Rol>
        id={kimlik}
        value={rol}
        onChange={degistir}
        className={stiller.secim}
        popupMatchSelectWidth={false}
        options={ORNEK_ROLLER.map((r) => ({ value: r, label: rolAdi(r, (a) => t(a)) }))}
      />
    </div>
  );
}

/**
 * Örnek veri şeridi. Sahte API açıkken her ekranda görünür.
 * Bu bir bilgidir, uyarı değildir.
 */
export function OrnekVeriSeridi({ rolSecimi = import.meta.env.DEV }: { rolSecimi?: boolean }) {
  const { t } = useTranslation();
  if (!ORNEK_VERI_ETKIN) {
    return null;
  }
  return (
    <aside className={stiller.kok} aria-label={t('ortak:ornekVeri.etiket')}>
      <p className={stiller.metin}>
        <InfoCircleOutlined aria-hidden className={stiller.ikon} />
        <strong>{t('ortak:ornekVeri.etiket')}:</strong> {t('ortak:ornekVeri.metin')}
      </p>
      {rolSecimi ? <OrnekRolSecimi /> : null}
    </aside>
  );
}
