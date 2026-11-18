# 0010. Veri kaynağı: örnek, karma ve sunucu

Bu karar 19 Kasım 2026 Perşembe günü alındı.

Bu karar kabul edildi.

## Bağlam

Ön yüz bugüne kadar yalnız örnek veriyle çalıştı. Örnek veriyi MSW verir. MSW, tarayıcının isteklerini yakalayan bir araçtır. Ayrıntı [0003 numaralı kararda](0003-ornek-veri-stratejisi.md) yazılıdır.

2. aşamada Frappe sunucusu bazı uçları gerçekten cevaplar. Uç, API'de bir adrestir. Örneğin `/api/v1/taslaklar` bir uçtur.

Sunucu ilk olarak şu bölümleri cevaplar:

- asistan çalışmaları,
- taslaklar,
- kararlar ve karar onayı,
- yetkiler,
- giriş, çıkış ve oturum.

Diğer bölümler bir süre daha örnek veriden gelir. Bu yüzden iki kaynak aynı anda çalışmalıdır.

## Karar

### 1. Kaynağı bir ortam değişkeni seçer

Değişkenin adı `VITE_API_KAYNAGI` olur. Değişken üç değer alır:

| Değer | Ne olur |
|---|---|
| `ornek` | Bütün veri örnek veriden gelir. Değişken yoksa bu değer kullanılır. |
| `karma` | 2. aşama uçları sunucudan gelir. Diğer uçlar örnek veriden gelir. |
| `sunucu` | Bütün veri sunucudan gelir. MSW hiç başlamaz. |

Eski `VITE_ORNEK_VERI=kapali` ayarı da çalışır. Bu ayar `sunucu` değeriyle aynıdır.

Seçim `src/baglanti/api/veriKaynagi.ts` dosyasında yapılır. Ekran kodu bu seçimi bilmez.

### 2. Karma kipte hangi uçlar sunucuya gider?

Liste `veriKaynagi.ts` dosyasındaki `KARMA_SUNUCU_YOLLARI` listesidir. Listede şu yollar vardır:

1. `/api/method/login` ve `/api/method/logout`
2. `/api/v1/oturum`
3. `/api/v1/yetkiler`
4. `/api/v1/asistan/calismalar` ve alt yolları
5. `/api/v1/taslaklar` ve alt yolları
6. `/api/v1/yonetim/kararlar`

Kararlar listesi de sunucuya gider. Çünkü sunucudaki taslak sunucudaki kararı gösterir. Liste örnek veriden gelseydi karar numaraları tutmazdı.

Şu uçlar örnek veride kalır:

- asistanın hazır soruları (`/asistan/oneriler`),
- asistanın 1. sürüm cevabı (`/asistan/sor`),
- süren işler listesi (`/asistan/isler`),
- hakediş, ağ, ödeme ve diğer bütün sayılar.

### 3. İstek sunucuya nasıl gider?

1. Tarayıcı isteği her zaman uygulamanın kendi adresine gönderir.
2. MSW isteği görür. Yol listedeyse MSW isteğe dokunmaz.
3. Vite geliştirme sunucusu `/api` ile başlayan isteği Frappe'ye aktarır.
4. Frappe cevabı aynı yoldan geri gönderir.

Tarayıcı yalnız tek bir adres görür. Bu yüzden Frappe oturum çerezi kendiliğinden çalışır. CSRF belirteci de aynı kalır. CSRF düzeni [0007 numaralı kararda](0007-keycloak-ve-frappe-oturumu.md) yazılıdır.

Aktarımın hedefini iki değişken belirler:

| Değişken | Varsayılan | Anlamı |
|---|---|---|
| `SP_API_HEDEFI` | `http://127.0.0.1:8510` | Frappe sunucusunun adresi. |
| `SP_API_SITESI` | yok | Frappe sitesinin adı. Verilirse istek bu adla gider. |

Frappe bir sunucuda birden çok site barındırabilir. Site adı verilmezse istek hedefin adıyla gider.

### 4. Giriş gerçek sunucuya yapılır

`karma` ve `sunucu` kipinde kişi gerçek sunucuya giriş yapar. Frappe oturum uyarlayıcısı değişmedi. Uyarlayıcı yine `POST /api/method/login` ucunu çağırır. Bu istek artık Frappe'ye gider.

Kişi sunucuda tanımlı kullanıcıyla girer. Örnek kullanıcıları sunucu ekibi kurar. Parolalar bu depoya yazılmaz.

Örnek rol seçimi yalnız `ornek` kipinde görünür. Giriş sayfasındaki örnek kişi listesi de yalnız `ornek` kipinde görünür. Çünkü örnek kişiler gerçek sunucuda yoktur.

`karma` kipinde örnek veri gerçek kişinin rolüyle cevap verir. Örneğin kişi Muhasebe rolüyle girerse örnek ekranlar da Muhasebe verisini gösterir. MSW bunu oturum yanıtından öğrenir. Gerçek kişi çıkış yaparsa örnek oturum da kapanır.

Ortak rolünde örnek veri yine örnek ortağı gösterir. Gerçek ortağın kodu örnek veride yoktur.

### 5. Şerit hangi bölümün gerçek olduğunu söyler

Kural şudur: Örnek veri hiçbir zaman gerçek diye yazılmaz.

Ekranın üstündeki şerit her kipte farklı bir cümle yazar:

| Kip | Şeritteki cümle |
|---|---|
| `ornek` | "Bu ekranda örnek veri var. Sayılar gerçek değildir." |
| `karma` | "Asistan, taslaklar ve kararlar sunucudan geliyor. Diğer sayılar örnek veridir. Örnek sayılar gerçek değildir." |
| `sunucu` | Şerit görünmez. |

Bazı ekranlar kendi içinde "Örnek" etiketi gösterir. Örneğin taslak çekmecesi ve asistan paneli böyledir. Bu etiketler `karma` kipinde de görünür. Bu bilerek seçildi. Etiket gerçek veriyi örnek diye yazabilir. Ama örnek veriyi gerçek diye yazmaz. Bu etiketler 3. aşamada bölüm bölüm düzeltilecek.

### 6. Asistan olayları yoklamayla gelir

2. aşama sunucusu olayları akış olarak göndermez. Akış, olayların tek bağlantıda sırayla gelmesidir. Bu yüzden uyarlayıcı olayları yoklar.

Yoklama, aynı adresi aralıklarla yeniden sormaktır. Adım adım şöyle çalışır:

1. Uyarlayıcı `GET /asistan/calismalar/{kod}/olaylar?sonra=N` ister. İstek `Accept: application/json` başlığını taşır.
2. Sunucu N sırasından sonraki olayları liste olarak döner.
3. Uyarlayıcı yeni olayları ekrana verir. Aynı ya da eski sırayı atar.
4. `bitti` olayı gelirse yoklama durur. Sunucu listede `bitti: true` derse de durur.
5. Yeni olay geldiyse sonraki yoklama 500 milisaniye sonra yapılır.
6. Olay gelmedikçe bekleme iki katına çıkar. Bekleme en çok 4 saniye olur.
7. Bağlantı koparsa uyarlayıcı en çok 3 kez yeniden dener.

Kullanıcı "Cevabı durdurun" düğmesine basarsa iptal isteği gider. Sunucu çalışmayı durdurur. Sonraki yoklama `bitti` olayını getirir.

Sayfa yenilenirse çalışma son sıradan sonra sürer. Yürütücü kodu ve son sırayı sekmenin deposunda tutar. Bu düzen akışta da aynıdır.

Seçim `VITE_ASISTAN_TASIMA` değişkeniyle değişir. Değer `akis` ya da `yoklama` olur. Değer yoksa seçim şöyledir:

- `ornek` kipinde akış kullanılır. Örnek sunucu akış gönderir.
- `karma` ve `sunucu` kipinde yoklama kullanılır.

Uyarlayıcı akış ister ama liste alırsa da yoklamaya geçer.

## Nasıl kullanılır

### Karma kipi açmak

1. Frappe sunucusunun çalıştığından emin olun.
2. Şu komutu çalıştırın: `npm run dev:karma`.
3. Tarayıcıda `http://localhost:5601` adresini açın.
4. Sunucu ekibinin verdiği kullanıcıyla giriş yapın.

Kapıyı değiştirmek için `PORT` değişkenini verin. Örnek: `PORT=5610 npm run dev:karma`.

Frappe başka bir adresteyse hedefi verin. Örnek: `SP_API_HEDEFI=http://127.0.0.1:8000 npm run dev:karma`.

Bu komut 5600 kapısındaki sunucuyu değiştirmez. O sunucu `ornek` kipinde kalır.

### Sunucu kipini açmak

Şu komutu çalıştırın: `VITE_API_KAYNAGI=sunucu npm run dev`.

Bu kipte bütün uçlar sunucuya gider. Sunucuda olmayan ekran hata gösterir.

## Bilinen sınırlar

- Aktarım yalnız Vite geliştirme sunucusunda çalışır. Yayın derlemesinde ön yüz ve API aynı alan adında durur.
- Tarayıcı testleri varsayılan olarak 5601 kapısını kullanır. Karma sunucu açıkken tarayıcı testleri o sunucuyu kullanabilir. Bunu önlemek için testlerde başka kapı verin. Örnek: `E2E_PORT=5650 npm run test:e2e`.
- Ekranlardaki "Örnek" etiketleri `karma` kipinde de görünür. Ayrıntı 5. bölümdedir.
- Süren işler listesi örnek veriden gelir. Bu listede sunucudaki çalışmalar görünmez.

## Sonuçlar

- Ekran kodu kaynağa göre değişmez.
- Yeni bir uç sunucuya geçince yalnız `KARMA_SUNUCU_YOLLARI` listesi değişir. Şerit cümlesi de güncellenir.
- Bütün uçlar sunucuya geçince `sunucu` kipi varsayılan olur. MSW yalnız testlerde kalır.
