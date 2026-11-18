import { RightOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { birincilSutun } from '@/katalog/VeriGorunumu/model';
import { SATIR_AI_EYLEMLERI } from '@/katalog/VeriGorunumu/model';
import type { SatirAi, VeriModeli } from '@/katalog/VeriGorunumu/model';
import { aiOznitelikleri, type AiBaglami } from '@/katalog/ai';
import { tanim } from './tanim';
import stiller from './SatirListesi.module.css';

export interface SatirListesiOzellikleri<T> {
  model: VeriModeli<T>;
  /** Listenin erişilebilir adı. */
  baslik?: string;
  /**
   * "kart": Her satır kendi beyaz yüzeyinde durur. Varsayılan budur.
   * "yok": Satırlar çerçevesiz durur. Liste zaten bir kartın içindeyse bunu seçin.
   * Kutu içinde kutu olmaz.
   */
  yuzey?: 'kart' | 'yok';
  /** Listenin AI bağlamı. Liste bütün olarak özetlenebilir. */
  ai?: AiBaglami;
  /** Her satırın AI bağlamı. Böylece her satır kendi kaydıdır. */
  satirAi?: SatirAi<T>;
}

/**
 * Telefon görünümü. Her satır bir liste öğesidir. Tablo kullanılmaz.
 * Her satır beyaz bir yüzeydir. Üstte satırın adı, altta etiket ve değer çiftleri durur.
 * Tutar büyük yazılır. Durum küçük bir rozet olur. Bağlantılı satırın sağında ok vardır.
 */
export function SatirListesi<T>({
  model,
  baslik,
  yuzey = 'kart',
  ai,
  satirAi,
}: SatirListesiOzellikleri<T>) {
  const birincil = birincilSutun(model.sutunlar);
  const digerleri = model.sutunlar.filter((s) => s !== birincil);

  return (
    <ul
      className={stiller.liste}
      aria-label={baslik}
      data-yuzey={yuzey}
      {...aiOznitelikleri('satir-listesi', ai, tanim.ai.eylemler)}
    >
      {model.satirlar.map((satir) => {
        const adres = model.satirBaglantisi?.(satir);
        const icerik = (
          <Flex align="flex-start" className={stiller.duzen}>
            <Flex vertical className={stiller.metin}>
              {birincil ? <span className={stiller.birincil}>{birincil.deger(satir)}</span> : null}
              <dl className={stiller.ciftler}>
                {digerleri.map((sutun) => {
                  const tur = sutun.tur ?? 'metin';
                  return (
                    <div key={sutun.anahtar} className={stiller.cift} data-tur={tur}>
                      <dt className={stiller.etiket}>{sutun.baslik}</dt>
                      <dd className={stiller.deger} data-tur={tur}>
                        {tur === 'durum' ? (
                          <span className={stiller.rozet}>{sutun.deger(satir)}</span>
                        ) : (
                          sutun.deger(satir)
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </Flex>
            {adres ? <RightOutlined aria-hidden className={stiller.ok} /> : null}
          </Flex>
        );
        return (
          <li
            key={model.satirAnahtari(satir)}
            className={stiller.satir}
            {...aiOznitelikleri('satir-listesi-satiri', satirAi?.(satir), SATIR_AI_EYLEMLERI, true)}
          >
            {adres ? (
              <a href={adres} className={stiller.baglanti}>
                {icerik}
              </a>
            ) : (
              <div className={stiller.govde}>{icerik}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
