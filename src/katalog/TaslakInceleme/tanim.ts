import type { KatalogTanimi } from '@/katalog/katalog';

export const tanim: KatalogTanimi = {
  kimlik: 'taslak-inceleme',
  ad: 'TaslakInceleme',
  amac: 'Asistan taslağını önce ve sonra hâliyle gösterir. İnsan inceler, sonra onaylar ya da reddeder.',
  ozellikler: {
    taslak: 'Sunucunun Taslak yanıtı. Boşsa iskelet görünür.',
    onayla: 'Onay adımındaki "Evet, onaylayın" düğmesi çağırır.',
    reddet: 'Reddedin düğmesi çağırır.',
    onaySuruyor: 'Onay gönderilirken doğrudur.',
    retSuruyor: 'Ret gönderilirken doğrudur.',
    uyari: 'İncelemedeki sorun, örneğin taslağın değiştiği.',
    ornek: 'Taslak örnek asistandan geliyorsa "Örnek" etiketi görünür.',
    kaynakBaglantisi: 'Kaynak bağlantısını çizen işlev.',
    seviye: 'Başlık seviyesi, 2 ya da 3.',
  },
  telefon:
    'Önce ve sonra sütunları alt alta durur. Çekmece alttan açılır. Düğmeler tam genişliktedir.',
  masaustu: 'Önce ve sonra sütunları yan yana durur. Çekmece sağdan açılır.',
  erisilebilirlik: [
    'Parça article öğesidir. Adını başlığından alır.',
    'Değişen değer mark öğesidir. Yanında görünür "Değişti" sözü durur.',
    'Onay iki adımdır. Onay adımı para ya da kural etkisini yazıyla söyler.',
    'Yüklenirken meşgul durum bölgesi ve görünür yazı vardır.',
    'Adım değişince içerik Gecis parçasıyla girer. Az hareket tercihinde hemen değişir.',
    'Renkli kenar çizgisi ve kutu içinde kutu kullanılmaz.',
  ],
};
