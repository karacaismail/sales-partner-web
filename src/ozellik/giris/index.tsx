import { useNavigate } from '@tanstack/react-router';
import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { useGirisYap, type GirisBilgisi } from '@/baglanti/oturum';
import { AnaDugme } from '@/katalog/AnaDugme';
import { SayfaBasligi } from '@/katalog/SayfaBasligi';
import { UyariKutusu } from '@/katalog/UyariKutusu';
import { adresBul } from '@/uygulama/adresler';
import stiller from './GirisSayfasi.module.css';

/** Giriş sayfası. Şimdilik yalın bir formdur. Gerçek akış oturum paketinde gelir. */
export default function GirisSayfasi({ adresKimligi }: { adresKimligi: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const girisYap = useGirisYap();

  async function gonder(bilgi: GirisBilgisi) {
    try {
      await girisYap.mutateAsync(bilgi);
    } catch {
      return;
    }
    await navigate({ to: adresBul('bugun')?.yol ?? '/' });
  }

  return (
    <div className={stiller.kok}>
      <SayfaBasligi
        baslik={t(`giris:rotalar.${adresKimligi}.baslik`)}
        aciklama={t(`giris:rotalar.${adresKimligi}.soru`)}
      />
      {girisYap.isError ? (
        <UyariKutusu baslik={t('giris:hata.baslik')}>{t('giris:hata.metin')}</UyariKutusu>
      ) : null}
      <Form<GirisBilgisi>
        layout="vertical"
        requiredMark={false}
        onFinish={(bilgi) => void gonder(bilgi)}
      >
        <Form.Item
          label={t('giris:form.eposta')}
          name="eposta"
          rules={[
            { required: true, message: t('giris:dogrulama.epostaGerekli') },
            { type: 'email', message: t('giris:dogrulama.epostaGecersiz') },
          ]}
        >
          <Input type="email" autoComplete="username" inputMode="email" />
        </Form.Item>
        <Form.Item
          label={t('giris:form.parola')}
          name="parola"
          rules={[{ required: true, message: t('giris:dogrulama.parolaGerekli') }]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <AnaDugme htmlType="submit" block loading={girisYap.isPending}>
          {t('giris:form.girisYapin')}
        </AnaDugme>
      </Form>
    </div>
  );
}
