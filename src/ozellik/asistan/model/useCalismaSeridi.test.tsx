import { screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { sunucu } from '@/baglanti/api/mock/sunucu';
import { ornekRolSec } from '@/baglanti/api/mock/oturumSecimi';
import { asistanIleCiz, testOturumu } from '../test/ciz';
import { useCalismaSeridi, type CalismaSeridiModeli } from './useCalismaSeridi';

/**
 * Kabul cümlesi: Süren işler şeridi işleri sunucudaki durumlarıyla gösterir.
 * Her iş açılabilir bir adrese gider. Ortak için şerit görünmez.
 */
let vm: CalismaSeridiModeli;

function Sonda() {
  const model = useCalismaSeridi();
  useEffect(() => {
    vm = model;
  });
  return <p>{model.yukleniyor ? 'yükleniyor' : `${model.ogeler.length} iş`}</p>;
}

beforeAll(() => sunucu.listen());
afterEach(() => {
  sunucu.resetHandlers();
  ornekRolSec('sahip');
});
afterAll(() => sunucu.close());

describe('useCalismaSeridi', () => {
  it('sahip için işleri Türkçe etiketlerle verir', async () => {
    ornekRolSec('sahip');
    asistanIleCiz(<Sonda />, { oturum: testOturumu('sahip') });
    expect(await screen.findByText('4 iş')).toBeInTheDocument();
    expect(vm.gorunur).toBe(true);
    expect(vm.ogeler[0]).toMatchObject({
      turEtiketi: 'Ay kapanışı',
      baslik: 'Kasım 2026 ay kapanışı',
      durum: 'sirada',
      durumEtiketi: 'Sırada',
      adres: '/yonetim/ay-kapanisi/2026-11',
    });
    expect(vm.ogeler[3]?.tarihler).toEqual(['Başladı: 1 Kasım 2026 Pazar günü']);
  });

  it('ortak için istek atmaz ve görünmez', async () => {
    asistanIleCiz(<Sonda />, { oturum: testOturumu('ortak') });
    await screen.findByText('0 iş');
    await waitFor(() => expect(vm.gorunur).toBe(false));
  });
});
