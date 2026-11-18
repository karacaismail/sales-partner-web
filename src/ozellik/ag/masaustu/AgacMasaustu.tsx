import { DownOutlined, RightOutlined, TeamOutlined } from '@ant-design/icons';
import { Link } from '@tanstack/react-router';
import { Avatar, Button, Tag } from 'antd';
import { forwardRef, useId, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { TutarCumlesi } from '@/katalog/TutarCumlesi';
import { KisiAvatari } from '../parcalar/KisiAvatari';
import type { AgSatiri } from '../useAgEkrani';
import type { AgacAcikligiMasaustu } from './useAgacAcikligiMasaustu';
import stiller from './AgacMasaustu.module.css';

interface DalOzellikleri {
  satir: AgSatiri;
  aciklik: AgacAcikligiMasaustu;
  seciliKod: string | null;
  baglantiRef?: Ref<HTMLAnchorElement>;
}

/**
 * Ağdaki tek kişi ve altındakiler.
 * Kişinin satırı yatay durur. Altındakiler çizgilerle bağlı ve girintili çizilir.
 */
function Dal({ satir, aciklik, seciliKod, baglantiRef }: DalOzellikleri) {
  const { t } = useTranslation();
  const adKimligi = useId();
  const listeKimligi = useId();
  const altVar = satir.altlar.length > 0;
  const acik = altVar && aciklik.acikMi(satir);
  const secili = satir.kod === seciliKod;

  return (
    <div className={stiller.dal} data-acik={acik || undefined} data-ortak-kodu={satir.kod}>
      <div className={stiller.kisi} data-secili={secili || undefined}>
        <KisiAvatari
          basHarfler={satir.basHarfler}
          adGizli={satir.adGizli}
          kendisi={satir.kendisi}
        />
        <div className={stiller.kimlik}>
          {satir.baglanti ? (
            <Link
              ref={baglantiRef}
              id={adKimligi}
              to="/ag/$ortakKodu"
              params={{ ortakKodu: satir.baglanti }}
              className={stiller.ad}
              aria-current={secili ? 'page' : undefined}
            >
              {satir.ad}
            </Link>
          ) : (
            <p id={adKimligi} className={stiller.adMetni}>
              {satir.ad}
            </p>
          )}
          <div className={stiller.etiketler}>
            <Tag className={stiller.etiket} data-kendisi={satir.kendisi || undefined}>
              {satir.seviyeMetni}
            </Tag>
            {satir.turAdi ? <Tag className={stiller.etiket}>{satir.turAdi}</Tag> : null}
          </div>
          {satir.ustMetni ? <p className={stiller.ikincil}>{satir.ustMetni}</p> : null}
        </div>

        <div className={stiller.bilgi}>
          {satir.tutarlar.map((cumle) => (
            <p key={cumle.kalip}>
              <TutarCumlesi kalip={cumle.kalip} deger={cumle.deger} />
            </p>
          ))}
          {satir.musteriMetni ? <p>{satir.musteriMetni}</p> : null}
          {satir.gizliMetni ? <p className={stiller.ikincil}>{satir.gizliMetni}</p> : null}
        </div>

        {altVar ? (
          <div className={stiller.altOzet}>
            <div className={stiller.altSayisi}>
              <Tag className={stiller.sayiEtiketi} icon={<TeamOutlined aria-hidden="true" />}>
                {satir.altSayisiMetni}
              </Tag>
              {acik ? null : (
                <Avatar.Group max={{ count: 3 }} className={stiller.onizleme} aria-hidden="true">
                  {satir.altlar.map((alt) => (
                    <KisiAvatari
                      key={alt.kod}
                      basHarfler={alt.basHarfler}
                      adGizli={alt.adGizli}
                      kendisi={false}
                    />
                  ))}
                </Avatar.Group>
              )}
            </div>
            {satir.derinMetni ? <p className={stiller.ikincil}>{satir.derinMetni}</p> : null}
            <Button
              className={stiller.acKapa}
              aria-expanded={acik}
              aria-controls={listeKimligi}
              aria-describedby={adKimligi}
              icon={
                acik ? <DownOutlined aria-hidden="true" /> : <RightOutlined aria-hidden="true" />
              }
              onClick={() => aciklik.degistir(satir)}
            >
              {acik ? t('ag:agac.gizle') : t('ag:agac.goster')}
            </Button>
          </div>
        ) : null}
      </div>

      {altVar ? (
        <ul
          id={listeKimligi}
          hidden={!acik}
          className={stiller.altlar}
          aria-label={
            satir.adGizli ? t('ag:agac.gizliAltListe') : t('ag:agac.altListe', { ad: satir.ad })
          }
        >
          {satir.altlar.map((alt) => (
            <li key={alt.kod} className={stiller.altOge}>
              <Dal satir={alt} aciklik={aciklik} seciliKod={seciliKod} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

interface AgacMasaustuOzellikleri {
  satirlar: AgSatiri[];
  baslik: string;
  aciklik: AgacAcikligiMasaustu;
  seciliKod: string | null;
  /** Bu sıradaki üst satırın bağlantısı dışarıya verilir. Odak için kullanılır. */
  odakSirasi: number | null;
}

/**
 * Masaüstü ağacı. Her en üst kişi kendi yüzeyinde bir gruptur.
 * Grubun içinde çizgiler üst kişiyi alt kişilere bağlar. Seçili kişinin satırı tonludur.
 */
export const AgacMasaustu = forwardRef<HTMLAnchorElement, AgacMasaustuOzellikleri>(
  function AgacMasaustu({ satirlar, baslik, aciklik, seciliKod, odakSirasi }, ref) {
    const baslikKimligi = useId();
    const { t } = useTranslation();
    return (
      <section className={stiller.bolum} aria-labelledby={baslikKimligi}>
        <div className={stiller.bolumBasi}>
          <div className={stiller.bolumMetni}>
            <h2 id={baslikKimligi} className={stiller.baslik}>
              {baslik}
            </h2>
            <p className={stiller.ikincil}>{t('ag:agMasaustu.cizgiAciklamasi')}</p>
          </div>
          <div className={stiller.toplu}>
            <Button onClick={() => aciklik.hepsiniAc(satirlar)}>
              {t('ag:agMasaustu.hepsiniAc')}
            </Button>
            <Button onClick={aciklik.hepsiniKapat}>{t('ag:agMasaustu.hepsiniKapat')}</Button>
          </div>
        </div>
        <ul className={stiller.gruplar} aria-labelledby={baslikKimligi}>
          {satirlar.map((satir, sira) => (
            <li key={satir.kod} className={stiller.grup}>
              <Dal
                satir={satir}
                aciklik={aciklik}
                seciliKod={seciliKod}
                baglantiRef={sira === odakSirasi ? ref : undefined}
              />
            </li>
          ))}
        </ul>
      </section>
    );
  },
);
