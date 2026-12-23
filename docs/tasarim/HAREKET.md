# Hareket sistemi

Bu belge frontend ekranlarındaki hareketin kurallarını yazar.
Kurallar 23 Aralık 2026 Çarşamba günü yazıldı.
Sahibin kalıcı hareket sözleşmesi bu belgenin üstündedir.
Bu belge sözleşmeyi gevşetmez, yalnız bu ürüne uygular.

## Hareket ne işe yarar?

Hareket kullanıcıya tek bir şey söyler: "Ekranda şu parça değişti."
Hareket süs değildir ve işi yavaşlatmaz.
Kullanıcı bir öğeye tıklar. Yeni içerik hemen görünür.
Hareket bu değişimi yalnız yumuşatır.

Eski sistemin kusuru şuydu.
Eski ve yeni içerik aynı anda ekranda duruyordu.
Yazılar üst üste biniyor ve kırpılıyordu.
Her liste satırı ve her kart sayfa açılınca kendiliğinden giriyordu.
Yeni sistem bu üç kusuru kuralla yasaklar.

## Süreler ve eğri

Bütün değerler `src/tasarim/tokenlar.ts` dosyasındaki `hareket` nesnesindedir.
CSS bu değerleri `--sp-sure-*`, `--sp-egri`, `--sp-gecikme-*` ve `--sp-mesafe-*` adlarıyla kullanır.
Kod `src/tasarim/hareket.ts` dosyasındaki `hareketSuresi` işlevini kullanır.
Ant Design aynı değerleri temadan alır.

Eğri tektir: `cubic-bezier(.65, 0, .35, 1)`.
Giriş ve çıkış aynı eğriyi kullanır.
Güçlü eğri `cubic-bezier(.76, 0, .24, 1)` yalnız gerekçesi yazılı bir yerde kullanılır.
Bugün ekranlarımız güçlü eğriyi kullanmaz.

| Süre  | Açılış | Kapanış | Nerede kullanılır                                       |
| ----- | ------ | ------- | ------------------------------------------------------- |
| Kısa  | 120 ms | 100 ms  | Üzerine gelme, basma ve seçim. Yalnız renk ve gölge.    |
| Orta  | 160 ms | 120 ms  | Yerinde değişen içerik, açılan bölüm, sekme başparmağı. |
| Uzun  | 220 ms | 160 ms  | Çekmece, pencere, alt sayfa ve AI çubuğu.               |

Bu sayıları şu nedenlerle seçtik.

- İnsan 100 milisaniyenin altındaki değişimi anlık görür. Kısa süre bu sınırın hemen üstündedir.
- İçerik değişimi 160 milisaniye sürer. Bu süre yumuşaklığı gösterir ama okumayı bekletmez.
- Katman yol alır. Bu yüzden katman biraz daha uzun sürer.
- Kapanış açılıştan kısadır. Kullanıcı giden şeyi beklemez.
- Hiçbir süre 240 milisaniyeyi geçmez. Eski sistemde sahne girişi 520 milisaniyeydi.

Gecikme varsayılan olarak sıfırdır. Tek gecikme şudur.

- Yükleniyor iskeleti 300 milisaniye bekler. Cevap bu süreden önce gelirse iskelet hiç görünmez.

Giren katman 8 piksel yol alır.
Yerinde değişen içerik ilk karede yüzde 40 belirginlikle başlar.
Böylece yeni içerik ilk karede okunur.

## Kalıplar

Yalnız bu kalıplar vardır. Kalıplar `src/tasarim/hareket.css` dosyasındadır.
Bileşen kalıbı `data-gecis` özniteliğiyle seçer. Bileşen kendi `@keyframes` kuralını yazmaz.

### 1. Yerinde değişim

Aynı yerde duran içerik değişir. Örneğin kullanıcı listeden başka bir karar seçer.

1. Eski içerik hemen gider.
2. Yeni içerik hemen çizilir.
3. Yeni içerik 160 milisaniyede belirginleşir. Yalnız saydamlık değişir.

Bu işi katalogdaki `Gecis` parçası yapar.
`Gecis` parçası `belir` kalıbını ve `--sp-sure-orta-acilis` süresini kullanır.
Yüzeyi (zemin, gölge, dolgu) `Gecis` parçasının `className` özelliğine verin.
Böylece yüzey yerinde kalır ve yalnız içerik değişir.
Yeni içerik henüz yükleniyorsa `Gecis` eski yüksekliği tutar. Sayfa kısalıp uzamaz.

### 2. Giriş ve çıkış

Akıştaki bir parça ekrana gelir ya da gider. Örneğin bir sonuç cümlesi.
Parça `Gecis` içinde durur ve kimliği değişince yerinde değişim kalıbıyla gelir.
Giden parça hemen gider. Bu bir metin güncellemesidir, sözleşme metin güncellemesini bekletmez.

### 3. Açılma ve kapanma

Bir bölüm açılır ya da kapanır. Örneğin ağaçtaki alt liste ve antd açılır paneli.

1. Açılırken yer hemen açılır. İçerik sonra 160 milisaniyede görünür olur.
2. Kapanırken içerik 120 milisaniyede silikleşir. Yer sonra hemen kapanır.

Yükseklik hareket etmez. Böylece yazı hiçbir karede kırpılmaz.
Tıklanan başlık yerinde kalır.
Kalıp: `acilir` ve `data-acik`. antd panelleri için uyarlama `hareket.css` içindedir.

### 4. Katman açılışı ve kapanışı

Çekmece, pencere, alt sayfa, açılan seçim listesi ve AI çubuğu bu kalıptadır.
Katman saydamlık ve küçük bir kayma ile gelir ve gider.
Açılış 220, kapanış 160 milisaniyedir.
antd katmanları süreyi ve eğriyi temadan alır.
Kendi katmanımız `katman-gir`, `katman-cik` ve `katman-kay` kalıplarını kullanır.

### 5. Sayfa değişimi

Sayfa değişince hareket yoktur. Yeni sayfa hemen çizilir.
Sayfadaki kart ve satırlar kendiliğinden girmez.

### 6. Basma ve üzerine gelme

Yalnız renk ve gölge değişir. Süre kısadır: 120 ve 100 milisaniye.
Öğenin kutusu, dolgusu ve dokunma alanı değişmez.

### 7. Sürükleme

Sürüklenen kart parmağı ya da fareyi gecikmesiz izler. Arada geçiş yoktur.
Bırakılan kart yeni yerine hemen oturur.
Hedef sütun rengini kısa süreyle değiştirir.

### 8. Yükleniyor

İskelet 300 milisaniye bekler, sonra görünür olur.
İçerik gelince iskelet hemen gider. İskelet ile içerik üst üste görünmez.
Ekran okuyucu "yükleniyor" durumunu hemen duyar. Bekleyen yalnız görüntüdür.

## Kesin kurallar

1. Aynı bölgenin iki okunur sürümü aynı anda görünmez. Yazı ve düğme üst üste çapraz solmaz.
2. Yazı taşıyan kutunun boyutu hareket etmez. `height`, `width`, `max-height` ve benzerleri geçmez.
3. Yer açılacaksa yer hemen açılır. Yazı hiçbir karede kırpılmaz.
4. Varsayılan olarak yalnız `opacity` ve `transform` hareket eder. Renk ve gölge yalnız geri bildirimdir.
5. `clip-path` hareket etmez.
6. Hızlı tıklamada son hedef hemen kazanır. Sıra oluşmaz ve eski kare kalmaz.
7. Odak, `aria-*` değerleri, adres ve veri hemen güncellenir. Hareket bunları bekletmez.
8. İlk çizimde hareket yoktur.
9. Hızlı cevapta iskelet parlamaz.
10. Kaydırma yeri ve tıklanan öğe yerinde kalır.
11. Kullanıcı az hareket isterse (`prefers-reduced-motion`) hiçbir hareket oynamaz.
12. `transition: all` yazılmaz. Geçen özellikler tek tek yazılır.
13. Süre ve eğri yalnız tokenlardan gelir. Her açılışın bir kapanışı vardır ve ikisi de pozitiftir.
14. Zamanlayıcıyla hareket taklit edilmez. Kod bir hareketi bekleyecekse `hareketSuresi` kullanır.

## Ant Design

- Tema bütün eğrileri varsayılan eğriye bağlar. Hızlı, orta ve yavaş süre kısa, orta ve uzun tokendir.
- Seçim listesi, açılır menü, ipucu ve pencere ölçeklenerek açılır. Uyarlama ölçeği kaldırır.
  Bu katmanlar ortak katman kalıbıyla açılır: saydamlık ve 8 piksel kayma.
  Böylece listedeki seçenek açılırken de kendi boyundadır.
- Açılır panel yüksekliği hareket ettirir ve yazıyı kırpar. Uyarlama bunu kapatır, 3. kalıbı uygular.
- Düğme `transition: all` yazar. Uyarlama yalnız boya özelliklerini bırakır.
- Sekmelerde içerik geçişi kapalıdır. Yalnız başparmak kayar.
- Az hareket tercihinde antd hareketi tamamen kapanır.

## Sözleşme ile ayrıldığımız tek nokta

Sözleşme der ki normal durum değişiminde giriş de çıkış da pozitif sürelidir.
Yerinde değişimde eski içerik hareketsiz gider. Bunu bilerek seçtik.
Eski içerik çıkışını oynarsa iki sürüm aynı anda görünür ya da yeni içerik bekler.
Sözleşme metin ve anlam güncellemesini bekletmeyi ve zorla soldurmayı zaten istemez.
Katman, açılan bölüm, üzerine gelme ve seçim iki yönde de pozitif sürelidir.
Sözleşmenin öteki maddelerinin hepsi aynen geçerlidir.

## Kapılar

- `npm run denetim:hareket` kaynağı tarar. Yukarıdaki 2, 4, 5, 12 ve 13. kuralları reddeder.
  Ortak dosya dışında `@keyframes` ve adlı `animation` yazılmasını da reddeder.
  Eski ve yeni içeriği üst üste gösterebilen araçları da reddeder.
  Örneğin view transition ve hareket kütüphaneleri reddedilir.
- İstisnalar betikte gerekçesiyle kayıtlıdır. Bugün iki istisna vardır.
  Birincisi antd açılır panelinin kapanış sinyalidir. İkincisi sekme başparmağıdır.
- `src/katalog/Gecis/Gecis.test.tsx` 1, 6, 7 ve 8. kuralları sınar.
- `testler/e2e/hareket.spec.ts` gerçek tarayıcıda kareleri ölçer.
  Test karar ekranını ve CRM fırsat listesini Chromium ve WebKit ile açar.
  Test masaüstünde ve 320 pikselde çalışır. Az hareket tercihini de sınar.
- Ölçüm aracı `testler/olcum/hareket.olcum.ts` dosyasıdır. Kabul testi değildir, sayı ve kare toplar.

## Ölçüm: önce ve sonra

Ölçüm karar ekranında yapıldı. Tarayıcı Chromium, genişlik 1440 pikseldi.
Kullanıcı dört kez hızlıca tıkladı. Tıklamalar arası 70 milisaniyeydi.

| Ölçü                                   | Önce            | Sonra    |
| -------------------------------------- | --------------- | -------- |
| İki başlığın birlikte göründüğü kare   | 33              | 0        |
| İki ana düğmenin birlikte göründüğü kare | 12            | 0        |
| Yazının kırpıldığı kare                | 34              | 0        |
| Bir karede süren en çok animasyon      | 19              | 1        |
| Hareket eden özellikler                | kırpma ve kayma | saydamlık |
| Eylem satırının en büyük sapması       | 32 piksel       | 0 piksel |
| Son tıklamadan durulmaya kadar süre    | 640 ms          | 138 ms   |

Aynı tıklamanın aynı anındaki kareler `docs/tasarim/kanit/hareket/` klasöründedir.
