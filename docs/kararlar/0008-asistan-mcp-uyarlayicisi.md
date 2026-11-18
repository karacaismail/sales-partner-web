# 0008. Asistan bağlantı noktası ve MCP uyarlayıcısı

Bu karar 18 Kasım 2026 Çarşamba günü alındı.

Bu karar kabul edildi.

## Bağlam

Uygulamada bir asistan vardır. Asistan kullanıcının sorularını cevaplar. Bugün gerçek bir yapay zekâ sunucusu yoktur. Örnek veri açıkken cevabı örnek asistan verir.

İleride gerçek bir yapay zekâ ajanı gelecek. Ajan, kendi başına araç çalıştıran yapay zekâ programıdır. Ajan sisteme MCP ile bağlanacak. MCP, yapay zekâ araçlarının sisteme bağlandığı standart bir yoldur.

Ekranlar bu değişiklikten etkilenmemeli. Bu belge bağlantının nasıl kurulduğunu anlatır.

## Karar

### 1. Ekranlar yalnız bağlantı noktasını tanır

Bağlantı noktası `src/baglanti/asistan/port.ts` dosyasındadır. Adı `AsistanPortu` olur. Bu nokta en küçük sözleşmedir.

Bağlantı noktasında iki iş vardır:

1. `oneriler` hazır soruları getirir.
2. `sor` cevabı bir olay akışı olarak verir.

Olay akışı sırayla gelen küçük parçalardır. Beş tür olay vardır:

- `adim` gerçek bir araç adımını anlatır.
- `metin` cevabın yazısını taşır.
- `kart` onaylı bir kartın verisini taşır.
- `kaynak` cevabın dayandığı kaydı gösterir.
- `bitti` akışı kapatır.

`src/baglanti/asistan/olaylar.ts` dosyası olaylara ek alan koyar. Ek alanlar isteğe bağlıdır. Ek alanlar şunlardır:

- Araç adımı `sira`, `girdi` ve `sonuc` alanlarını taşır.
- `bitti` olayı `uretim` ve `zaman` alanlarını taşır.
- Soru bir kip taşır. Kip `sor`, `taslak` ya da `islem` olur.

Ekran ek alanı koruyucu işlevlerle okur. Koruyucu tutmazsa ekran ek alanı yok sayar.

Ekranlar bağlantı noktasını `useAsistanPortu()` ile alır. Ekranlar uyarlayıcı dosyasını hiçbir zaman çağırmaz. Uyarlayıcı, bağlantı noktasını gerçek bir kaynağa bağlayan dosyadır. Testler sahte bir bağlantı noktası verir. Testler bunun için `AsistanPortuSaglayici` bileşenini kullanır.

### 2. Bugünkü uyarlayıcı HTTP ile çalışır

Bugünkü uyarlayıcı `src/baglanti/asistan/uyarlayicilar/httpAsistan.ts` dosyasıdır. Uyarlayıcı iki uç çağırır:

- `GET /asistan/oneriler` hazır soruları getirir.
- `POST /asistan/sor` soruyu sorar.

Örnek veri açıkken bu istekleri MSW cevaplar. Cevabı "örnek asistan" verir. Örnek asistan yapay zekâ kullanmaz. Örnek asistan her seferinde aynı soruya aynı cevabı verir. Cevapta `uretim` alanı `kural` değerini taşır. Ekran bu cevabı "Örnek asistan" diye etiketler.

Uyarlayıcı sahte ilerleme üretmez. Uyarlayıcı uydurma bir "basladi" adımı göstermez. Ekranda yalnız sunucunun bildirdiği araç adımları görünür.

### 3. Gerçek ajan iki yoldan biriyle bağlanır

**A yolu tercih edilir.** Bu yolda iş sunucuda yapılır:

1. Sunucu ajanı çalıştırır.
2. Sunucu MCP istemcisini de çalıştırır.
3. Sunucu aynı `/asistan/sor` sözleşmesini korur.
4. Ön yüzdeki uyarlayıcı değişmez.

Sunucu ileride cevabı parça parça da gönderebilir. Örneğin SSE bunun için bir yoldur. SSE, sunucunun tarayıcıya sırayla veri gönderdiği bir yöntemdir. Her parça aynı olay türüne birebir karşılık gelir.

**B yolu yedektir.** Bu yolda yeni bir uyarlayıcı yazılır:

1. Yeni dosya `src/baglanti/asistan/uyarlayicilar/mcpAsistan.ts` olur.
2. Yeni dosya `AsistanPortu` sözleşmesine uyar.
3. Uyarlayıcı `src/baglanti/asistan/saglayici.tsx` dosyasında seçilir.

İki yolda da ekran kodu değişmez.

### 4. Araçlar dar kapsamlıdır

Asistan yalnız dört araç çalıştırır:

| Araç | Kapsam | Ne yapar |
|---|---|---|
| `ozet_getir` | Okuma | Ayın özetini okur. |
| `hakedis_acikla` | Açıklama | Hakediş tutarının nedenini anlatır. |
| `senaryo_calistir` | Senaryo | Senaryo sonucunu karşılaştırır. |
| `kural_taslagi_hazirla` | Taslak | Kural için taslak önerisi yazar. |

Örnek veride `senaryo_calistir` senaryoyu yeniden hesaplamaz. Araç kayıtlı sonucu okur. `kural_taslagi_hazirla` taslağı hiçbir zaman kaydetmez.

Yayınlama aracı yoktur. Ödeme aracı yoktur. Onay aracı yoktur.

Her araç çağrısı girdisi ve sonucuyla kaydedilir. Kullanıcı da bu adımı ekranda görür.

### 5. Yetkiyi sunucu denetler

Sunucu rolün kapsamını denetler:

- Ortak yalnız kendi verisini görür.
- Personel yalnız kendi projesinin verisini görür.

Ön yüz kapsam düğmelerinin değerini gönderir. Bu değerler `ay` ve `ortak_kodu` alanlarıdır. Bu değerler yalnız ipucudur. Sunucu yetkiyi bu değerlere bakmadan kendisi denetler.

### 6. Son kararı insan verir

Bu düzene HITL denir. HITL, son kararı her zaman bir insanın verdiği düzendir.

Asistan yalnız iki şey üretebilir:

- Asistan taslak hazırlar.
- Asistan, işin yapılacağı ekranın bağlantısını verir.

Şu işleri bir insan normal ekranlarda yapar:

- Kural yayınlamak,
- Ödeme onaylamak,
- Ayı kapatmak.

Onayı Sahip rolündeki Murat Bey verir.

### 7. Kartlar onaylı bir katalogdan gelir

Asistan yalnız dört kart gösterebilir:

- `hakedis-aciklama`,
- `senaryo-karsilastirma`,
- `karar`,
- `kaynak`.

Kartlar X Cards ile çizilir. X Cards, Ant Design X ailesinin kart parçasıdır. Paket `@ant-design/x-card` paketidir. Ekran `XCard.Box` ve `XCard.Card` parçalarını kullanır. Kartlar A2UI v0.9 komutlarıyla kurulur. A2UI, ajanın arayüze hangi kartı göstereceğini söylediği bir biçimdir.

Kart kuralları şunlardır:

1. Katalogda olmayan kart kimliği atılır.
2. Kart verisi koruyucu işlevlerle denetlenir.
3. Koruyucular `src/ozellik/asistan/kartlar/katalog.ts` dosyasındadır.
4. Kart hiçbir zaman JSX, HTML ya da CSS taşımaz.
5. Her kart kaynağını ve zamanını gösterir.
6. Karttaki bağlantı yalnız uygulama içi bir yol olabilir. Yol `/` ile başlar. `//` ve `/\` ile başlayan yol atılır. Böylece kart başka siteye bağlantı veremez.

### 8. Süren işler şeridi geçici tiple çalışır

`GET /asistan/isler` ucu uzun süren işleri getirir. Örneğin ay kapanışı böyle bir iştir. Uç `api/paths/asistan.yaml` dosyasında tanımlıdır.

Uç henüz kök `api/openapi.yaml` belgesine bağlı değildir. Kök belgenin sahibi birleştirme paketidir. Bu yüzden üretilmiş tiplerde bu uç yoktur.

O güne kadar `src/baglanti/asistan/isler.ts` dosyası geçici çalışır. Dosyada elle yazılmış bir tip vardır. Gelen kaydı bir koruyucu denetler.

Birleştirme paketinden kök belgeye şu satırlar istendi. `paths:` altına şu satır eklenecek:

```yaml
/asistan/isler:
  $ref: ./paths/asistan.yaml#/isler
```

`components.schemas:` altına şu iki satır eklenecek:

```yaml
CalismaIsi:
  $ref: ./schemas/asistan.yaml#/CalismaIsi
CalismaIsiListesi:
  $ref: ./schemas/asistan.yaml#/CalismaIsiListesi
```

### 9. Konuşmalar oturuma aittir

Konuşmalar tarayıcının belleğinde durur. Kullanıcı sayfa değiştirince konuşma kaybolmaz.

Oturum değişince konuşmalar silinir. Oturum değişikliği şunlardan biridir:

- Kullanıcı çıkış yapar ve başka kişi girer.
- Proje değişir.
- Rol değişir.

Silinen mesaja geç gelen cevap yazılmaz. Böylece ortak cihazda sonraki kişi önceki cevabı görmez.

### 10. Ret cevaplarında kaynak yoktur

Port her cevapta en az bir kaynak ister. Bu kuralın bir istisnası vardır.

Asistan bazı isteklere araç çalıştırmadan "yapamam" der. Örneğin ödeme onayı istenirse asistan reddeder. Bu cevap veri okumaz. Bu yüzden kaynağı yoktur.

Ekran bu cevabı yine "Kurallı cevap" diye etiketler.

### 11. Dosya ekleme henüz yoktur

Ant Design X içinde dosya ekleme parçası vardır. Parçanın adı Attachments olur. Bu parça henüz kullanılmaz.

Sunucuda dosya yükleme ucu yoktur. Uç olmadan yükleme sahte olurdu. Bu yüzden parça eklenmedi.

## Nasıl çalışır

Kullanıcı bir soru sorunca şu adımlar olur:

1. Ekran `useAsistanPortu()` ile bağlantı noktasını alır.
2. Ekran `sor` işini çağırır.
3. Uyarlayıcı `POST /asistan/sor` isteğini gönderir.
4. Sunucu araçları çalıştırır ve yapılı cevabı döner.
5. Uyarlayıcı cevabı sıralı olaylara çevirir.
6. Olayların sırası adımlar, metin, kartlar, kaynaklar ve bitti olur.
7. Ekran olayları sırayla çizer.

## Sınırlar

- Bugün gerçek bir yapay zekâ bağlı değildir. Cevapları örnek asistan verir.
- Cevap tek parça gelir. Parça parça gönderim henüz yoktur.
- `GET /asistan/isler` ucu kök belgeye bağlanana kadar elle yazılmış tiple çalışır.
- Dosya ekleme yoktur.
- Örnek asistan yeni senaryo hesaplamaz.
- Soru gönderildikten sonra durdurulamaz. Durdurma için port bir iptal sinyali almalıdır. Port P0 paketine aittir. Bu iş sonraya kaldı.

## Sonuçlar

- Gerçek ajan gelince ekran kodu değişmez.
- A yolunda ön yüzün uyarlayıcısı da değişmez.
- Asistan hiçbir para işini kendisi yapamaz.
- Kullanıcı her araç adımını ve her kaynağı görür.
- Testler sunucu olmadan sahte bağlantı noktasıyla çalışır.
