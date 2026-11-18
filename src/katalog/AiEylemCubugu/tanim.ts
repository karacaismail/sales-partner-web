import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'ai-eylem-cubugu',
  ad: 'AiEylemCubugu',
  amac: 'Bir kayıt için yapay zekâ eylemlerini sunar: açıklama, soru, özet, taslak.',
  ozellikler: {
    eylemler: 'Gösterilecek eylemler.',
    yasakEylemler:
      'İzin verilmeyen eylemler ve nedenleri. Kapalı düğme olarak görünür. Neden telefonda yazı, masaüstünde ipucudur.',
    konu: 'Kaydın yalın adı.',
    sec: 'Bir eylem seçilince çağrılır.',
    bicim: '"yuzen" masaüstü çubuğu, "liste" telefon sayfası, "satir" içerikle akan düğme sırası.',
    etiket: 'Grubun erişilebilir adı.',
    parca: 'Kalıtan parçanın katalog kimliği. Örneğin "ai-eylemleri".',
    ai: 'AI bağlamı: kayıt, konu, üretim, veri zamanı ve izin verilen eylemler.',
  },
  telefon: 'Alttan açılan sayfada tam genişlik satırlar.',
  masaustu:
    'Kaydın yanında yüzen koyu hap çubuk. "satir" biçimi içerikte bağlantı düğmeleri sırasıdır.',
  erisilebilirlik: [
    'Her eylem gerçek bir düğmedir. Tab, Enter ve Space çalışır.',
    'Escape vazgeçer ve odağı kayda geri verir.',
    'Ekran okuyucu her düğmede kaydın adını da okur.',
    'Kapalı eylem odak alır ama bir şey yapmaz. Ekran okuyucu nedeni düğmenin adıyla okur.',
  ],
  ai: {
    anlam: 'Bir kaydın yapay zekâ eylemlerinin ana çubuğu.',
    eylemler: [],
    uretilebilir: false,
    veriSemasi: {},
    akis: false,
  },
};
