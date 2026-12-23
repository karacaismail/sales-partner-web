import { describe, expect, it } from 'vitest';
import { acilirYerlesimiHesapla, EN_BUYUK_LISTE } from './acilirYerlesimi';

const SECENEK = 44;

describe('acilirYerlesimiHesapla', () => {
  it('yer varsa liste aşağı açılır ve boyu değişmez', () => {
    const sonuc = acilirYerlesimiHesapla({
      kutu: { ust: 200, alt: 244 },
      bant: { ust: 78, alt: 900 },
      ekranYuksekligi: 900,
      secenekSayisi: 8,
      secenekBoyu: SECENEK,
    });
    expect(sonuc).toEqual({ placement: 'bottomLeft', listHeight: EN_BUYUK_LISTE });
  });

  it('az seçenekte liste seçenekler kadar olur', () => {
    const sonuc = acilirYerlesimiHesapla({
      kutu: { ust: 100, alt: 144 },
      bant: { ust: 60, alt: 416 },
      ekranYuksekligi: 480,
      secenekSayisi: 3,
      secenekBoyu: SECENEK,
    });
    expect(sonuc).toEqual({ placement: 'bottomLeft', listHeight: 132 });
  });

  it('320 × 480 pikselde bantta yer varsa liste çubukların arasına sığar', () => {
    // Üst satır 60, alt sekmeler 416 pikselde başlar. Kutu bandın üstündedir.
    const kutu = { ust: 100, alt: 144 };
    const sonuc = acilirYerlesimiHesapla({
      kutu,
      bant: { ust: 60, alt: 416 },
      ekranYuksekligi: 480,
      secenekSayisi: 8,
      secenekBoyu: SECENEK,
    });
    expect(sonuc.placement).toBe('bottomLeft');
    // Liste, dolgusu ve aralığıyla birlikte alt sekmelerin üstünde biter.
    expect(kutu.alt + 4 + 8 + sonuc.listHeight).toBeLessThanOrEqual(416);
    // Yer yeterlidir: liste antd'nin varsayılan boyundadır. Altıncı seçenek kısmen görünür.
    expect(sonuc.listHeight).toBe(EN_BUYUK_LISTE);
  });

  it('liste yere sığmıyorsa son görünen seçenek yarım kalır', () => {
    const sonuc = acilirYerlesimiHesapla({
      kutu: { ust: 160, alt: 204 },
      bant: { ust: 60, alt: 416 },
      ekranYuksekligi: 480,
      secenekSayisi: 8,
      secenekBoyu: SECENEK,
    });
    expect(sonuc.placement).toBe('bottomLeft');
    // Altta 212 piksel vardır. Üç buçuk seçenek görünür, liste alt sekmelerin üstünde biter.
    expect(sonuc.listHeight).toBe(3.5 * SECENEK);
    expect(204 + 4 + 8 + sonuc.listHeight).toBeLessThanOrEqual(416);
  });

  it('bantta dört seçeneklik yer yoksa ekranın tamamını kullanır ve daha çok seçenek gösterir', () => {
    // Kutu bandın ortasındadır. Bantta üstte 158, altta 154 piksel vardır: üç seçenek sığar.
    const kutu = { ust: 218, alt: 262 };
    const sonuc = acilirYerlesimiHesapla({
      kutu,
      bant: { ust: 60, alt: 416 },
      ekranYuksekligi: 480,
      secenekSayisi: 6,
      secenekBoyu: SECENEK,
    });
    // Ekranın altına kadar 218 piksel vardır. Dört buçuk seçenek görünür.
    expect(sonuc).toEqual({ placement: 'bottomLeft', listHeight: 4.5 * SECENEK });
    // Liste ekrandan taşmaz ve kutunun altında başlar.
    expect(kutu.alt + 4 + 8 + sonuc.listHeight).toBeLessThanOrEqual(480);
  });

  it('kutu bandın altındaysa liste yukarı açılır ve üst çubuğu örtmez', () => {
    const kutu = { ust: 360, alt: 404 };
    const sonuc = acilirYerlesimiHesapla({
      kutu,
      bant: { ust: 60, alt: 416 },
      ekranYuksekligi: 480,
      secenekSayisi: 6,
      secenekBoyu: SECENEK,
    });
    expect(sonuc.placement).toBe('topLeft');
    expect(kutu.ust - 4 - 8 - sonuc.listHeight).toBeGreaterThanOrEqual(60);
  });

  it('yatay telefonda ekranın tamamını kullanır, kutuyu yine örtmez', () => {
    // Yatay telefon: 480 × 320. Üst çubuk 44, alt sekmeler 272 pikselde başlar.
    const kutu = { ust: 138, alt: 182 };
    const sonuc = acilirYerlesimiHesapla({
      kutu,
      bant: { ust: 44, alt: 272 },
      ekranYuksekligi: 320,
      secenekSayisi: 6,
      secenekBoyu: SECENEK,
    });
    const ust = sonuc.placement === 'topLeft';
    const bitis = ust ? kutu.ust - 4 - 8 - sonuc.listHeight : kutu.alt + 4 + 8 + sonuc.listHeight;
    if (ust) expect(bitis).toBeGreaterThanOrEqual(0);
    else expect(bitis).toBeLessThanOrEqual(320);
    expect(sonuc.listHeight).toBeGreaterThanOrEqual(SECENEK);
  });

  it('yer çok darsa en az bir seçenek gösterir', () => {
    const sonuc = acilirYerlesimiHesapla({
      kutu: { ust: 40, alt: 84 },
      bant: { ust: 0, alt: 120 },
      ekranYuksekligi: 120,
      secenekSayisi: 10,
      secenekBoyu: SECENEK,
    });
    expect(sonuc.listHeight).toBe(SECENEK);
  });
});
