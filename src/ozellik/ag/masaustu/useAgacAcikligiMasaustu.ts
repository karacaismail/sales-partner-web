import { useCallback, useState } from 'react';
import type { AgSatiri } from '../useAgEkrani';

export interface AgacAcikligiMasaustu {
  acikMi: (satir: AgSatiri) => boolean;
  degistir: (satir: AgSatiri) => void;
  hepsiniAc: (satirlar: AgSatiri[]) => void;
  hepsiniKapat: () => void;
}

function altiOlanKodlar(satirlar: AgSatiri[], hedef: Map<string, boolean>, deger: boolean) {
  for (const satir of satirlar) {
    if (satir.altlar.length > 0) {
      hedef.set(satir.kod, deger);
      altiOlanKodlar(satir.altlar, hedef, deger);
    }
  }
}

/**
 * Masaüstü ağacında hangi kişinin altının açık olduğunu tutar.
 * Bakan ortağın kendi satırı açık başlar. Böylece 1. seviye hemen görünür.
 * Seçili kişinin üstleri de açık başlar. Böylece seçili kişi ağaçta görünür.
 */
export function useAgacAcikligiMasaustu(seciliYol: ReadonlySet<string>): AgacAcikligiMasaustu {
  const [secimler, setSecimler] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [hepsiKapali, setHepsiKapali] = useState(false);

  const varsayilan = useCallback(
    (satir: AgSatiri) => !hepsiKapali && (satir.kendisi || seciliYol.has(satir.kod)),
    [hepsiKapali, seciliYol],
  );

  const acikMi = useCallback(
    (satir: AgSatiri) => secimler.get(satir.kod) ?? varsayilan(satir),
    [secimler, varsayilan],
  );

  const degistir = useCallback(
    (satir: AgSatiri) => {
      setSecimler((onceki) => {
        const sonraki = new Map(onceki);
        sonraki.set(satir.kod, !(onceki.get(satir.kod) ?? varsayilan(satir)));
        return sonraki;
      });
    },
    [varsayilan],
  );

  const hepsiniAc = useCallback((satirlar: AgSatiri[]) => {
    const sonraki = new Map<string, boolean>();
    altiOlanKodlar(satirlar, sonraki, true);
    setHepsiKapali(false);
    setSecimler(sonraki);
  }, []);

  const hepsiniKapat = useCallback(() => {
    setHepsiKapali(true);
    setSecimler(new Map());
  }, []);

  return { acikMi, degistir, hepsiniAc, hepsiniKapat };
}

/** Seçili kişiye giden yoldaki üst kişilerin kodları. Seçili kişi bulunmazsa boştur. */
export function seciliYolu(satirlar: AgSatiri[], kod: string | null): Set<string> {
  const yol = new Set<string>();
  if (!kod) return yol;
  function ara(liste: AgSatiri[]): boolean {
    for (const satir of liste) {
      if (satir.kod === kod) return true;
      if (ara(satir.altlar)) {
        yol.add(satir.kod);
        return true;
      }
    }
    return false;
  }
  ara(satirlar);
  return yol;
}
