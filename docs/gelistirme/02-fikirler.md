# 02 · Aşama B: geniş fikir üretimi

Bu belgedeki her fikir, [01-inceleme](01-inceleme.md)'deki bir bulguya dayanır. Sorun kodları (S1–S12) inceleme belgesinin 6. bölümündeki tablodan, bölüm numaraları (§) da o belgeden.

**Kategoriler**

| Kod | Kategori |
|---|---|
| K1 | Öğrenme bilimi |
| K2 | Kişiselleştirme ve seviye |
| K3 | Poker'e özgü alıştırma tipi |
| K4 | Motivasyon (ödül sınırları içinde) |
| K5 | Akış ve kullanılabilirlik |
| K6 | Erişilebilirlik ve kapsayıcılık |
| K7 | İçerik ve müfredat araçları |
| K8 | Güven ve sorumlu oyun |

**Her fikirde sırayla:**

- **Ne:** tek cümlelik tanım.
- **Sorun:** çözdüğü sorun ve kanıtı.
- **Akış:** kullanıcının adımları.
- **Parçalar:** canlıda var olan sınıf ve bileşenlerle nasıl kurulduğu (`.btn`, `.card`, `.chip`, `.tag`, `.eyebrow`, `ogren.css` `og-*`, PokerTable, Cards, Simge).
- **Değişmez:** değişmezlerle uyumu.
- **Risk.**

Referans tasarım canlı dal (`8bb0faf`). `src/components/ui` canlıda olmadığı için parça olarak sayılmadı (01 §0.1).

---

## İlk tur: bariz olanlar (F01–F20)

### F01 · Seviye seçimi, kilitsiz yol ve yerleştirme · K2
- **Ne:** Her pist için 1–10 seviye seçilir. Yol hiç kilitlenmez. Öneri, iskeletin 4.1 kuralıyla başlangıç ünitesinden ya da en yakın hazır üniteden gelir.
- **Sorun:** S1. Seviye 6 oyuncu c9'a ulaşmak için 40+ dersi geçmek zorunda (§4.2). Turnuvacıya seviye 8 içeriğinin olmadığı söylenmiyor (§4.3). Kanıt: `ilerleme.ts:236`, `DersEkrani.tsx:47-57`.
- **Akış:**
  1. Pist seçilir.
  2. Seviye ekranı açılır: radyo grubu, grup adları, ünite adları, "(hazırlanıyor)".
  3. "Seviye 5'ten başla · 3-bet ve ötesi" butonuna basılır.
  4. Haritada önceki dersler "Seviyenle geçildi" görünür.
  5. Gerekiyorsa "Seviye N üniteleri hazırlanıyor" uyarısı çıkar.
- **Parçalar:** `.card`, `og-secenek` (radyo satırı), `.btn-primary`, `og-durum` (yeni bir `data-durum="gecildi"` değeri: mevcut "yakinda" kesikli çerçeve dili). Simge: `merdiven`.
- **Değişmez:** "kilit yok" değişmezini sağlar. XP vermez.
- **Risk:** Eski kayıtta `testle` ile açılmış dersler var, geçişte korunmalı (F17).

### F02 · Kısa seviye testi · K2
- **Ne:** "Emin değilim: kısa testle bul" düğmesi. Bantlı, en fazla 8 soruluk bir test seviye önerir.
- **Sorun:** S1. Seviyesini bilmeyen kullanıcı için bugün tek araç 20 soruluk, kilit açan atlama testi. Bu test de yalnızca kilitli balondan bulunuyor (`YolHaritasi.tsx:318`).
- **Akış:**
  1. Seviye ekranında testi başlatır.
  2. Ders ekranı gibi akan 2–8 soruya cevap verir.
  3. "Önerimiz: Seviye N" ekranı gelir.
  4. "Seviye N'den başla" ya da "Kendim seçeyim" seçer.
- **Parçalar:** mevcut `DersEkrani` oturumu (yeni bir `mod="yerlestirme"`), `og-ders-govde`, `og-ders-alt`, ders sonu `dl` kutuları.
- **Değişmez:** XP yok, hata defterine yazmaz, hiçbir şeyi açıp kapatmaz.
- **Risk:** Bant başına 2 soru gürültülü bir ölçüm. Öneri dili kesin olmamalı ("önerimiz").

### F03 · Hatalarım (hata defteri) · K1
- **Ne:** İlk turda yanlış cevaplanan sorular global bir defterde toplanır (en fazla 60). Ana ekrandan 10'luk tekrar oturumu açılır. İlk denemede doğru bilinen soru defterden düşer.
- **Sorun:** S3. Yanlışlar bugün yalnızca ders içi `yanlis` listesinde duruyor ve görünmüyor (`ilerleme.ts:42-43`). Ders ise aynı oturumda iki kez yeniden soruyor (`DersEkrani.tsx:33`). Geri çağırma, aynı oturumda tekrar etmekten çok, araya zaman koyarak etkili olur.
- **Akış:** Ana ekranda "Hatalarım: 3 soru bekliyor" kartı → oturum → ders sonu ekranı ("2 soru defterden çıktı").
- **Parçalar:** `.card` (mevcut "Bugünün tekrarı" kartının düzeni), Simge `tekrar`, `DersEkrani` oturumu.
- **Değişmez:** XP yalnızca ilk doğrulardan. Sayı nötr dille yazılır ("bekliyor"). Kayıp dili yok.
- **Risk:** Defter dolarsa (60) en eskisi sessizce düşer. Profilde sayı gösterilebilir.

### F04 · Zayıf dersler ana ekranda · K2
- **Ne:** `zayifDersler()` sonucu (şu an yalnızca profilde, `Learning.tsx:22`) "Tekrar zamanı" kartında nedeniyle birlikte gösterilir: "Doğruluk %50; ustalık %80".
- **Sorun:** S4. Kullanıcı neden o dersin önerildiğini bilmiyor (§4.4).
- **Akış:** Kartta ders adı ve tek satırlık bir neden.
- **Parçalar:** mevcut tekrar kartı (`AnaEkran.tsx:217-232`).
- **Değişmez:** nötr. Karşılaştırma yok.
- **Risk:** Yok denecek kadar az.

### F05 · Ders içi terimler · K5
- **Ne:** Ders girişindeki terimler, `/sozluk` bağlantısı yerine açılır kapanır tanımlar olur (`<details>`). Kaynak: `glossary.ts`.
- **Sorun:** S5. Sözlük sayfası silinince bağlantılar kırılır. Bugün de yolculuğu yeni sekmeyle bölüyor (§4.1/5). Bağlantılar 34 px genişlikte (§4.5).
- **Akış:** Anlatımın altında "Bu derste geçen terimler" → terime dokununca tanım açılır.
- **Parçalar:** YolHaritasi'ndaki "hazırlanıyor" `<details>` kalıbı (`YolHaritasi.tsx:156-171`): `rounded-2xl border`, `summary min-h-11`.
- **Değişmez:** sözlük verisi korunur (Onay Ajanı değişmez 2'nin veri kısmı).
- **Risk:** 152 terimin tanım uzunluğu farklı. Uzun tanımlar ders girişini uzatır, ama kapalı başlarlar.

### F06 · Klavye kısayolları · K6
- **Ne:** Derste 1–9 seçenek seçer. Enter kontrol eder ve devam ettirir. Esc çıkış onayını açar. Doğru/yanlışta 1 ve 2.
- **Sorun:** S7. Kısayol yok (`DersEkrani.tsx:124-133`). Klavye kullanıcısı her soruda Tab ile dolaşıyor (§4.5).
- **Akış:** Soru açılınca rakamla seçim. Yazı alanı odaktayken kısayollar kapalı.
- **Parçalar:** görünür öğe yok. Ders girişine tek satırlık "Klavye: 1–9 seç, Enter kontrol" notu (`text-sm text-muted`).
- **Değişmez:** WCAG 2.1.4. Tek tuşlu kısayollar yalnızca ders iletişim kutusu odaktayken çalışır.
- **Risk:** Ekran okuyucunun tuş kipleriyle çakışma. Kısayol, yazı ve sayı alanlarında devre dışı kalmalı.

### F07 · Son 7 gün grafiği · K4
- **Ne:** Profilde gün başına XP çubukları.
- **Sorun:** İlerlemenin zaman içinde görünmemesi (iskelet E7). Mevcut kayıtta yalnızca "bugün" sayacı var (`ilerleme.ts:54`).
- **Akış:** Profil → 7 çubuk, bugünkü vurgulu.
- **Parçalar:** canlıda grafik bileşeni yok. `og-cubuk` yatay ilerleme çubuğu dikey kullanılamaz, yeni bir görsel parça gerekir.
- **Değişmez:** karşılaştırma yok. Ama "boş gün" görünümü suçlayıcı okunabilir.
- **Risk:** Yeni görsel dil (grafik).

### F08 · İlk kurulumda günlük hedef adımı · K4
- **Ne:** Seviyeden sonra bir kez hedef seçilir (1/2/3 ders). Sonra ana ekrandaki düğmeler kalkar ve hedef profilden değişir.
- **Sorun:** Ana ekranda hedef düğmeleri, seri ve XP aynı kartta (`AnaEkran.tsx:180-215`, Ç08).
- **Akış:** Kurulum adımı 3/3.
- **Parçalar:** `.chip` + `aria-pressed` (mevcut).
- **Değişmez:** hedef ders sayısıyla kalır, XP hedefi olmaz. XP kovalamayı azaltır. Bu, iskeletten bilinçli bir sapma.
- **Risk:** Düşük.

### F09 · Ders sonunda "Sıradaki" · K5
- **Ne:** Ders sonu ekranında birincil buton "SIRADAKİ: <ders adı>", ikincil "Yola dön".
- **Sorun:** S9. "DEVAM ET" haritaya dönüyor (`DersEkrani.tsx:469`). Kullanıcı her ders arasında haritada kaydırıp düğüm arıyor.
- **Akış:** Ders sonu → tek dokunuşla sonraki ders.
- **Parçalar:** `.btn-primary btn-lg` + `.btn-ghost` (çıkış onayındaki çift düzen, `DersEkrani.tsx:218-224`).
- **Değişmez:** baskı yok. "Yola dön" eşit erişilebilir.
- **Risk:** "Bir ders daha" döngüsünü hızlandırır. Mola notuyla (F18) dengelenmeli.

### F10 · Karşılama, pist seçimi ve kök adres · K5
- **Ne:** `/` öğrenme yolunun girişi olur. İlk kez gelen kullanıcı karşılama → pist seçimi → seviye akışını görür. Kayıtlı kullanıcı doğrudan ana ekrana gelir.
- **Sorun:** S2. Ana sayfa acemiyi alıştırma masasına yolluyor ve iki başlangıç sunuyor (§4.1).
- **Akış:** "Poker kararlarını adım adım öğren." → BAŞLA → Cash / Turnuva.
- **Parçalar:** CheersMark, `.h1`, `.lead`, `.btn-primary btn-lg`, pist kartları (mevcut `AnaEkran` kartı).
- **Değişmez:** 18+ notu altbilgide kalır.
- **Risk:** Statik dışa aktarımda `/` için sunucu yönlendirmesi yok. İstemci yönlendirmesi ya da aynı bileşen kullanılmalı.

### F11 · PLO "Yakında" · K5
- **Ne:** Pist seçiminde devre dışı bir PLO kartı ve "hazırlanıyor" bilgisi.
- **Sorun:** Beklenti yönetimi (iskelet §3). İncelemede bu yönde bir kullanıcı sorunu gözlenmedi.
- **Akış:** Pist seçiminde soluk kart.
- **Parçalar:** `.card` + `.tag` "Yakında".
- **Değişmez:** sahte içerik yok.
- **Risk:** Sadelik testi zayıf: "eklemeseydik kullanıcı neyi kaybederdi?" sorusuna açık bir cevap yok.

### F12 · Sorumlu oyun ve gizlilik ekranının tamamlanması · K8
- **Ne:** Sorumlu oyun sayfasına uyarı işaretleri ve 112 eklenir. Gizlilik metni "hesap yok, veri yalnızca bu cihazda" diline indirilir.
- **Sorun:** S11. Gizlilik, var olmayan hesap ve yapay zekayı anlatıyor (`gizlilik/page.tsx:14-19, 65-79`). İskelet H4/H5.
- **Akış:** Altbilgiden iki sayfaya.
- **Parçalar:** canlıdaki sorumlu oyun ve gizlilik işaretlemesi.
- **Değişmez:** YEDAM 115 zayıflamaz.
- **Risk:** KVKK şablon metnini kısaltırken hukuki not kaybolmamalı.

### F13 · Ünite özeti kartı · K4
- **Ne:** Ünite bitince ders sonu ekranında ünitenin kazanımları (en fazla 5), ünite doğruluğu ve tekrar önerilen dersler listelenir.
- **Sorun:** Ünite bitişi bugün yalnızca "Ünite tamam: <ad>" satırı (`DersEkrani.tsx:450`). Ne öğrenildiği toparlanmıyor.
- **Akış:** Ders sonu → kazanım listesi.
- **Parçalar:** ders sonu `ul text-sm`, mevcut sakin "Şerefe!" işareti.
- **Değişmez:** rozet yok.
- **Risk:** Ders sonu ekranını uzatır.

### F14 · Yarıda kalan dersi sürdürme · K5
- **Ne:** Ders ortasında çıkılırsa ilk deneme cevapları ve sıra kaydedilir. Bir sonraki açılışta "Kaldığın yerden devam (5/11)" seçeneği çıkar.
- **Sorun:** S9. Cevaplar kaydedilmiyor (`DersEkrani.tsx:216`, Kapı E notu, §4.4).
- **Akış:** Düğüm balonunda "DEVAM ET (5/11)".
- **Parçalar:** mevcut balon butonu ("DEVAM ET" metni zaten var, `YolHaritasi.tsx:252`).
- **Değişmez:** sürümlü kayıt.
- **Risk:** İçerik güncellenip alıştırma kimlikleri değişirse yarım kayıt geçersiz olur. Kimlik denetimiyle atılmalı.

### F15 · Çevrimdışı kullanım (PWA) ve ana ekrana ekleme · K5
- **Ne:** Web manifest ve aynı kökenden önbellekleyen bir service worker.
- **Sorun:** Paket 1,9 MB (§5.4). Mobilde tekrar ziyaretler yavaş. İskelet 13.5.
- **Akış:** Tarayıcının kendi "ana ekrana ekle" önerisi.
- **Parçalar:** görünür arayüz yok. Simge: mevcut `apple-icon.png` / `icon.svg`.
- **Değişmez:** harici istek yok (yalnızca aynı köken).
- **Risk:** Service worker eski sürümü önbellekte tutabilir. Sürüm anahtarı ve güncelleme stratejisi gerekir. GitHub Pages'te `basePath` kapsamı dikkat ister.

### F16 · Kalibre aralıklı tekrar (1–3–7 gün kutuları) · K1
- **Ne:** Her tamamlanan ders bir tekrar kutusunda durur. Tekrarı iyi geçince aralık 1 → 3 → 7 → 21 güne uzar, zorlanınca 1'e döner. Ana ekrandaki "Tekrar zamanı" vadesi gelen dersleri (en fazla 2) gösterir.
- **Sorun:** S4. Bugünkü kural sabit eşikli ve günde tek ders (`ilerleme.ts:318-331`). İskelet 13.3 kalibrasyonu sonraki adım sayıyor.
- **Akış:** Ana ekranda "Tekrar zamanı: Pozisyon, Pot odds" → 6 soruluk tekrar.
- **Parçalar:** mevcut tekrar kartı ve tekrar oturumu (`mod=tekrar`).
- **Değişmez:** bildirim yok, geri sayım yok. Vadesi geçen tekrar için suçlayıcı dil yok ("hazır" denir, "gecikti" denmez).
- **Risk:** Kutu verisi kayıt şemasına girer (F17).

### F17 · Kayıt v2, eski kayıt geçişi, eski alıştırma verisini indirme · K8
- **Ne:**
  - Yeni anahtar `cheers:ogren:v2`. İlk okumada `cheers:ogren:v1` okunur ve dönüştürülür. v1'e yazılmaz.
  - `pd-cevaplar` ve `pd-kayitli` anahtarlarına dokunulmaz. Profilde "Eski alıştırma verini indir (JSON)" bağlantısı olur.
- **Sorun:** Seviye, hata defteri ve tekrar kutuları için şema değişiyor. Alıştırma masası silinince eski cevaplar görünmez olur (§2). Değişmez: veri kaybolmaz, eski anahtarlar okunur, üzerine yazılmaz.
- **Akış:** Görünmez geçiş. Profilde indirme bağlantısı.
- **Parçalar:** `.btn` (mevcut "Dışa aktar" düğmesi gibi).
- **Değişmez:** doğrudan bu değişmezi uygular.
- **Risk:** Geçiş hatası ilerlemeyi siler gibi görünebilir. Bozuk veride v1 olduğu gibi kalır, v2 boş başlar ve not gösterilir (`depo.ts` deseni).

### F18 · Mola notu · K8
- **Ne:** Öğren'de 25 dakikalık kesintisiz çalışmada ya da art arda 4 dersten sonra ders sonu ekranında engellemeyen bir not çıkar: "Biraz ara vermek iyi gelebilir". "Yola dön" ve "Sıradaki" eşit ağırlıkta kalır.
- **Sorun:** `rhythm.ts` silinince sorumlu oyun ritmi Öğren'de hiç kalmıyor (§2). F09 ders zincirini hızlandırıyor.
- **Akış:** Ders sonu ekranında bir satır.
- **Parçalar:** `text-sm text-muted` satırı, Simge `bilgi`.
- **Değişmez:** sorumlu oyun. Baskı yok.
- **Risk:** Saat enjekte edilerek test edilmeli.

### F19 · Spot masasının metin özeti · K6
- **Ne:** Spotun altında gizli olmayan kısa bir aksiyon özeti ("UTG fold, HJ fold, CO 2,5 BB açtı; sıra sende, BB'desin") ve masa için `role="img"` + `aria-label`.
- **Sorun:** S7. Ekran okuyucu koltuk parçalarını sırasız okuyor, aksiyon sırası hiç yok (§4.5/6). İskelet §6 "aksiyon özeti". Gören kullanıcı için de kimin ne yaptığı yalnızca fişlerden çıkarılıyor.
- **Akış:** Masanın altında, mevcut not satırının üstünde.
- **Parçalar:** mevcut spot notu satırı (`Alistirmalar.tsx:422-431`) ile aynı kutu.
- **Değişmez:** rakip eli yok. Özet yalnızca aksiyonları ve görünen board'u anlatır. Sızıntı testine eklenir.
- **Risk:** Spot ekranı 390 px'te uzar. Spot notunun board'u örtme sorunu yok (ayrı kutu).

### F20 · Kalıcı ustalık ve en iyi doğruluk · K4
- **Ne:** Bir kez ustalaşılan ders öyle kalır. Düğüm balonunda "En iyi doğruluk %92" gösterilir.
- **Sorun:** §4.4/6. Kayan pencere, tekrarda iki yanlışla tacı düşürüyor. Bu bir kayıp vurgusu (`ilerleme.ts:210-223`).
- **Akış:** Balonda bir satır.
- **Parçalar:** balon `text-sm text-muted` satırı.
- **Değişmez:** kayıp dili yok.
- **Risk:** Ustalık, artık "unutmayı" yansıtmaz. Tekrar kutusu (F16) bunu taşır.

---

## Dur: bakış açısı değişimi

İlk 20 fikir, iskeletin zaten istediği şeylerin ve incelemedeki bariz sorunların düz çevirisi. Bunlar gerekli ama ürünü bir **poker** öğrenme yolu yapan şeye dokunmuyorlar. Dört kişinin gözünden yeniden bakıldı.

## Poker koçunun istedikleri (F21–F25)

### F21 · Doğrulanmış spot havuzundan "Masada karar" setleri · K3
- **Ne:** Derslerde kullanılmayan 494 spottan (`hands.ts` + `drills.json`) konuya göre seçilenler, ilgili ünitenin tekrar düğümüne ya da yeni "Masada karar" düğümlerine `spot` alıştırması olarak bağlanır. Her ünite en fazla 10 spot alır.
- **Sorun:** S6. Spot oranı %7,5. Postflop ünitelerinde (c9–c10) 20 spot sorusu var. Bu spotların cevapları zaten testle sabit (§2).
- **Akış:** Yol haritasında ünite sonunda "Masada karar · 10 el" düğümü → spot soruları.
- **Parçalar:** mevcut `spot` tipi, PokerTable, düğüm (tekrar düğümü kalıbı).
- **Değişmez:** rakip eli yok (Kapı B sonrası veri). Cevaplar mevcut, yeni sayı yok.
- **Risk:**
  - Spot ile ünite eşlemesi elle yapılmazsa konu kayar. Seçim betiği konu etiketinden (`topic`) gider.
  - Her eşleme Onay Ajanı örneklemesinden geçer.
  - "Sınırda" spotlar (B-1) dışarıda kalmalı.

### F22 · Outs sayma · K3
- **Ne:** El ve flop ya da turn kartları gösterilir. "Floşa tamamlayan kaç kart var?" gibi hedef kategoriyle sayı sorulur. Cevap, değerlendiriciyle kalan 47 ya da 46 kart tek tek denenerek bulunur.
- **Sorun:** S6. c8 "Postflop matematiği" outs'u anlatıyor, ama sorular metin içinde kart adlarıyla ve elle yazılmış (§5.2, `sayi` 421). Kartı görmek, okumaktan daha gerçekçi.
- **Akış:** Kart görseli → sayı girişi → geri bildirimde tamamlayan kartların listesi.
- **Parçalar:** `sayi` girişi (mevcut) + Cards bileşeni (mevcut, PokerTable'ın kart çizimi).
- **Değişmez:** rakip eli yok. Outs, rakibe bakmadan hero'nun kategorisine göre tanımlanır ("kirli out" ayrımı soruda belirtilir).
- **Risk:** "Out" tanımı rakip elini varsaymadan yapılmalı. Soru metni hedef kategoriyi açıkça söylemeli. Üretici deterministik ve testli olmalı.

### F23 · Hangi el önde (showdown karşılaştırması) · K3
- **Ne:** Tam board ve iki açık el (A ve B) gösterilir. "Hangisi kazanır?" sorusunun seçenekleri A, B ve "Bölünür". Cevap değerlendiriciyle kesin bulunur.
- **Sorun:** S6. o1'deki el sıralaması soruları metinle. Kicker, board'un oynaması ve bölünen pot en çok karışan konular (o1 yanılgı metinleri).
- **Akış:** İki el, board, üç seçenek. Geri bildirimde her elin en iyi beşlisi.
- **Parçalar:** `secmeli` girişi + Cards.
- **Değişmez:** "Rakibin eli el bitmeden görünmez" değişmezi: bu soru bir el değil, bitmiş bir showdown karşılaştırması. İki el de "Oyuncu A / Oyuncu B" olarak sunulur, hero yok.
- **Risk:** Değişmezin ruhuna uygunluk Onay Ajanı'na açıkça sorulmalı.

### F24 · Pot odds hesap pratiği · K3
- **Ne:** Pot, bahis ve call miktarından gereken equity'yi soran üretilmiş sayı soruları. Zaman sınırı yok. Ünite tekrarlarına karışır.
- **Sorun:** Sayı soruları (421) elle yazılmış ve az çeşitli kalıplı (§5.3). Hesap akıcılığı tekrarla gelir.
- **Akış:** "Potta 12 BB, rakip 6 BB bet yaptı. Call için gereken equity?" → sayı → adım adım çözüm.
- **Parçalar:** `sayi` girişi.
- **Değişmez:** sayılar `math.ts` (taşınmış) ve testle doğrulanır. Geri sayım yok.
- **Risk:** Üretilmiş soru tekdüze olabilir. Pot hesabında karşılanmayan bahis kuralı (HAFIZA) uygulanmalı.

### F25 · Mini el (karar zinciri) · K3
- **Ne:** Bir spotta flop, turn ve river kararlarının sırayla sorulması.
- **Sorun:** Gerçek oyunda kararlar zincirlenir (§2, el motoru silinecek).
- **Akış:** 2–3 karar ekranı.
- **Parçalar:** spot girişi ard arda.
- **Değişmez:** her sokağın "doğru" kararı aralığa ve stratejiye bağlı. Solver olmadan kesin cevap verilemez. Kapı A'da motor kararları "tahmini" diye etiketlenmişti. **Uydurma solver sonucu riski.**
- **Risk:** Yüksek.

## Öğrenme bilimcinin istedikleri (F26–F30)

### F26 · Karışık tekrar (interleaving) · K1
- **Ne:** "Karışık tekrar" oturumu, tamamlanmış farklı ünitelerden 10 soruyu karıştırır.
- **Sorun:** S4. Tekrar tek dersten geliyor. Kontrol dersleri yalnızca kendi ünitesini karıştırıyor (§3.8).
- **Akış:** Ana ekran → "Karışık tekrar" → oturum.
- **Parçalar:** tekrar kartı + oturum.
- **Değişmez:** sorun yok.
- **Risk:** F16 ile birlikte iki ayrı tekrar kartı kafa karıştırır. F16'nın içine bir seçenek olarak girmeli.

### F27 · "Anlatıma bak" ipucu · K1
- **Ne:** Soru ekranında cevaptan önce açılabilen "Dersin anlatımına bak" bağlantısı. Dersin anlatım paragraflarını alttan bir panelde gösterir. Açan kullanıcının cevabı doğruysa XP'si yine sayılır, ama ustalık penceresine "k" (kabul edilebilir) olarak girer.
- **Sorun:** S3. Takılan acemi için tek seçenek tahmin etmek. Yanlış cevap iki kez yeniden soruluyor (§4.1). Tek kademeli bir ipucu, tahmini azaltır. İçerik ekibine yük getirmez, mevcut `anlatim` kullanılır.
- **Akış:** Soru → "Anlatıma bak" → panel → kapat → cevapla.
- **Parçalar:** `og-ders-alt` paneli (geri bildirim kutusunun yeri, `DersEkrani.tsx:369-391`), `.btn-ghost`.
- **Değişmez:** sorun yok.
- **Risk:**
  - Sınav niteliğindeki testlerde (kontrol, yerleştirme) kapalı olmalı.
  - Ustalık hesabına etkisi dürüstçe yazılmalı.

### F28 · Hata türüne göre geri bildirim · K1
- **Ne:** Sayı sorularında yaygın yanlış değerler (örneğin pot yerine call sonrası potu kullanmak) için özel açıklama: `yaygin: [{deger, aciklama}]`.
- **Sorun:** Bugün her yanlışa aynı `yanilgi` metni gösteriliyor (`DersEkrani.tsx:384-388`).
- **Akış:** Yanlış sayı → "Pot'u call'dan önce hesapladın gibi görünüyor…"
- **Parçalar:** mevcut geri bildirim kutusu.
- **Değişmez:** yaygın değerler betikle üretilmeli.
- **Risk:** 421 sayı sorusu için içerik ekibine büyük yük.

### F29 · Güven işareti ("Emin değilim") · K1
- **Ne:** Cevaplarken "Emin değilim" işaretlenebilir. Doğru ama emin olunmayan soru hata defterine düşük öncelikle girer.
- **Sorun:** Doğru/yanlış soruları %22. Şansla doğru bilinen soru ustalık sayılıyor (§5.2).
- **Akış:** Cevap seçiminin altında bir onay kutusu.
- **Parçalar:** `og-secenek` benzeri satır.
- **Değişmez:** sorun yok.
- **Risk:** Mevcut ders ekranının düzenine yeni bir kontrol ekler (tasarım kuralı 4). Her soruda bir adım daha.

### F30 · "Bugün ne öğrendin" ve hata özeti · K4
- **Ne:** Ders sonunda üç kazanım, ardından "Bu derste kaçırdıkların" listesi: soru ve doğru cevap kısa olarak, açılır kapanır.
- **Sorun:** S3. %9 doğrulukla "Ders tamam" deniyor, hatalar listelenmiyor (§4.1/8).
- **Akış:** Ders sonu → `<details>` "Kaçırdıkların (4)".
- **Parçalar:** ders sonu `ul`, `<details>` kalıbı.
- **Değişmez:** suçlayıcı dil yok ("kaçırdıkların" yerine "yeniden bakmaya değer" de olabilir).
- **Risk:** Ders sonunu uzatır. F03 ve F13 ile çakışır.

## Erişilebilirlik uzmanının istedikleri (F31–F35)

### F31 · Yazı boyutu ayarı · K6
- **Ne:** Profilde metin boyutu %100 / %115 / %130 (kök `font-size`).
- **Sorun:** Ders anlatımı 17 px. Az gören kullanıcı tarayıcı yakınlaştırmasına mahkûm.
- **Parçalar:** `.chip` grubu.
- **Değişmez:** sorun yok.
- **Risk:** Tipografi ölçeğini ve yerleşimi değiştirir (tasarım kuralı 1.4). Tarayıcı yakınlaştırması zaten var.

### F32 · Yüksek kontrast seçeneği · K6
- **Ne:** `data-kontrast` ile `--muted` gibi soluk metinlerin `--ink` değerini alması.
- **Sorun:** Soluk açıklama metinleri (`text-muted`) uzun okumada yorucu.
- **Parçalar:** tema düğmesinin yanında bir anahtar.
- **Değişmez:** sorun yok.
- **Risk:** Mevcut değişkenlerin değerlerini başka bir temada yeniden eşler, yani renk dilini değiştirir (tasarım kuralı 1.1).

### F33 · Haritada "şu anki derse atla" ve ünite daraltma · K6
- **Ne:** Yol haritasının başında "Şu anki derse git: <ad>" bağlantısı. Bitmiş üniteler varsayılan olarak tek satıra daralır (`<details>`), açılabilir.
- **Sorun:** S7. 67 düğüm, Tab ile ~35 adım (§4.5/2). Uzun harita mobilde de 15.000 px (ölçüm: sayfa yüksekliği 15.413 px).
- **Akış:** Harita → bağlantı → odak düğümde.
- **Parçalar:** `.btn-ghost` (mevcut "Pistler" geri bağlantısının stili), "hazırlanıyor" `<details>` kalıbı.
- **Değişmez:** sorun yok.
- **Risk:** Ünite daraltma haritanın görünümünü değiştirir (tasarım kuralı 4). Yalnızca atlama bağlantısı güvenli.

### F34 · Sade anlatım modu · K6
- **Ne:** Ders girişinde anlatımın yalnızca ilk paragrafı ve kazanımlar görünür. "Devamını oku" ile tamamı açılır.
- **Sorun:** Anlatımlar 4.400–8.800 karakter/ünite (§5.2). Bilişsel yük acemiyi yoruyor (§4.1).
- **Parçalar:** `<details>`.
- **Değişmez:** sorun yok.
- **Risk:** İlk paragrafın tek başına yeterli olduğu varsayımı içerikte denetlenmemiş.

### F35 · Range sorusunda liste görünümü · K6
- **Ne:** 13x13 matrise ek olarak, "Eller" listesi kipi: el grupları (çiftler, suited asları…) büyük düğmelerle.
- **Sorun:** Matris hücreleri 26 px (§4.5/7). Prompt hedefi 44 px.
- **Parçalar:** mevcut küçük evrenli range girişi zaten liste düğmeleri kullanıyor (`Alistirmalar.tsx:313-330`).
- **Değişmez:** sorun yok.
- **Risk:** 169 ellik listede kaydırma çok uzun. Yalnızca küçük evrenli sorulara uygun, bu zaten var.

## Hiç poker bilmeyen birinin istedikleri (F36–F40)

### F36 · "Cheers ne öğretir, ne yapmaz" karşılama notu · K8
- **Ne:** Karşılamada üç satır: "Kararları öğretir. Gerçek parayla oynatmaz. 18+." Sorumlu oyun bağlantısıyla.
- **Sorun:** Acemi, poker uygulamasını kumar uygulamasıyla karıştırabilir. Bugün bu bilgi yalnızca altbilgide.
- **Parçalar:** `.lead`, `.link`.
- **Değişmez:** güçlendirir.
- **Risk:** Düşük. F10'un parçası olabilir.

### F37 · Soru metninde terim tanımı · K6
- **Ne:** Soru ve geri bildirim metnindeki sözlük terimleri (`.term` sınıfı canlıda var) dokunulunca tanımı gösterir.
- **Sorun:** Acemi "c-bet", "equity" gibi kelimelere soru ortasında takılıyor. Ders girişindeki terimler soruda kayboluyor.
- **Parçalar:** `.term` (globals.css), `<details>` ya da balon.
- **Değişmez:** sorun yok.
- **Risk:** Metin içi otomatik bağlama (`glossaryLinker` deseni) yanlış eşleşme üretebilir. Ekran okuyucuda gürültü.

### F38 · Kısa oturum ("5 dakikam var") · K5
- **Ne:** Ana ekranda "Kısa çalış: 5 soru" seçeneği. Sıradaki dersin ilk 5 sorusu ya da hata defteri.
- **Sorun:** Ders + yeniden sormalar 30 soruya uzayabiliyor (§4.1/7).
- **Parçalar:** `.btn`.
- **Değişmez:** sorun yok.
- **Risk:** Dersi bölmek tamamlama mantığını karıştırır. F14 (yarım ders) varsa gereksiz.

### F39 · Anlatımda görsel el örnekleri · K7
- **Ne:** Anlatım paragraflarında `[[AhKd]]` gibi işaretler Cards bileşeniyle kart görseline döner.
- **Sorun:** o1–o4 anlatımı kart adlarını metinle yazıyor ("A♠ K♦"). Acemi için görsel daha kolay.
- **Parçalar:** Cards (mevcut).
- **Değişmez:** rakip eli yok (anlatımda hero dışı el yok kuralı denetlenmeli).
- **Risk:** İçerik dosyalarında biçim değişikliği gerekir. Sızıntı denetimi genişler.

### F40 · "Takıldım" yönlendirmesi · K2
- **Ne:** Bir derste ilk turda art arda 3 yanlıştan sonra geri bildirim kutusunda nazik bir öneri çıkar: "Bu ders, '<önkoşul ders>' dersine dayanıyor; önce ona bakmak isteyebilirsin."
- **Sorun:** Kilitler kalkınca (F01) seviye üstü seçen kullanıcı temelsiz kalabilir. Önkoşul verisi duruyor (`Ders.onkosul`).
- **Parçalar:** geri bildirim kutusunda bir `text-sm` satırı ve bir bağlantı.
- **Değişmez:** kilit yok, yalnızca öneri.
- **Risk:** Dersi bırakmaya iter gibi okunabilir. Dil önemli.

## Kategori tamamlama (F41–F48)

### F41 · Soru kalitesi ölçümü (yerel) · K7
- **Ne:** Cihazda soru başına ilk deneme sonuçları tutulur. Profilde "İçerik ekibine geri bildirim: anonim özet indir (JSON)" seçeneği olur.
- **Sorun:** Hangi sorunun herkesi yanılttığı bilinmiyor. Kullanıcı verisi yok (prompt §4).
- **Parçalar:** `.btn`.
- **Değişmez:** veri cihazda. Gönderim yok.
- **Risk:** Kimse indirmezse işe yaramaz. Kayıt büyür (1450 soru × sayaç).

### F42 · İçerik durumu raporu · K7
- **Ne:** `iskelet.py --kontrol`'e ek bir rapor:
  - ünite başına tip dağılımı;
  - doğru/yanlış oranı;
  - tekrarlanan soru kalıpları;
  - iç kod ve silinen özellik atfı sayısı;
  - boş seviyeler.
- **Sorun:** §5 elle sayıldı. Her içerik kapısında tekrar gerekecek.
- **Parçalar:** betik (arayüz yok).
- **Değişmez:** sorun yok.
- **Risk:** Düşük.

### F43 · "Bu soruda hata var" bildirimi · K7
- **Ne:** Geri bildirim kutusunda "Hata bildir" düğmesi. Soru kimliğini ve sürümü panoya kopyalar, bildirim yolunu gösterir.
- **Sorun:** İçerik hataları (Kapı H ve J'de bulunanlar gibi) yalnızca ajan denetimiyle yakalanıyor.
- **Parçalar:** `.btn-ghost`.
- **Değişmez:** sunucu yok. Dış bağlantı yalnızca kullanıcı tıklarsa.
- **Risk:** Bildirim kanalı (GitHub) acemiye uygun değil.

### F44 · Sorumlu oyun dersi · K8
- **Ne:** Ortak ünitelere (o2 sonu) "Poker ve sorumluluk" dersi:
  - varyans;
  - tilt;
  - uyarı işaretleri;
  - YEDAM 115.
  
  Kaynak, silinecek blog yazısı `tilt-ve-sorumlu-oyun`.
- **Sorun:** Sorumlu oyun yalnızca ayrı bir sayfa (§5.4). Blog silinince bu anlatım kaybolur (§2).
- **Parçalar:** normal ders.
- **Değişmez:** güçlendirir. Kumar özendirmez.
- **Risk:** Yeni içerik, Onay Ajanı içerik kapısı gerekir. Sorular "ahlak dersi" tonuna kaymamalı.

### F45 · Oturum süresi farkındalığı · K8
- **Ne:** Profilde "Bu hafta yaklaşık 48 dakika çalıştın" bilgisi (ders `sureDk` toplamı).
- **Sorun:** Sorumlu oyun ilkesi "süre sınırı koy" (`sorumlu-oyun/page.tsx`).
- **Parçalar:** `text-sm`.
- **Değişmez:** baskı ve karşılaştırma yok.
- **Risk:** Tahmini süre gerçek süreyle uyuşmaz. Ödül gibi okunabilir.

### F46 · El geçmişi okuma · K3
- **Ne:** Kısa bir aksiyon listesi (hand history biçiminde) verilir. "River'a girerken pot kaç BB?" ya da "Kim agresör?" sorulur. Cevap `replay()` ile kesin hesaplanır.
- **Sorun:** Spot sorularında aksiyon sırası metin olarak hiç verilmiyor (§3.19). Gerçek oyuncu el geçmişi okumak zorunda.
- **Parçalar:** `sayi` / `secmeli` + mevcut spot notu kutusu.
- **Değişmez:** rakip eli yok, yalnızca aksiyonlar.
- **Risk:** Üretici gerekir.

### F47 · Board okuma: nuts · K3
- **Ne:** Board gösterilir. "Bu board'da mümkün en güçlü el hangisi?" sorusu ve seçenekleri. Değerlendiriciyle kesin bulunur (`denetle.mts`'te `nuts` türü zaten var).
- **Sorun:** c9 board dokusunu anlatıyor, nuts sorusu metinle.
- **Parçalar:** `secmeli` + Cards.
- **Değişmez:** sorun yok.
- **Risk:** F23 ile örtüşür.

### F48 · Ustalık haritası · K4
- **Ne:** Profilde ünite × ders ızgarası. Her hücrede durum simgesi (taç, tik, boş).
- **Sorun:** İlerlemenin konu bazında görünmemesi.
- **Parçalar:** `og-dugum` küçültülmüş.
- **Değişmez:** rozet koleksiyonuna benzeme riski.
- **Risk:** Yeni görsel parça (küçük düğüm ızgarası). Harita zaten bu bilgiyi veriyor.

---

## Çıkarma, sadeleştirme ve birleştirme önerileri (Ç01–Ç11)

### Ç01 · Duolingo dışı sayfaların ve kodun silinmesi
- **Ne:** İskelet 0.4 listesi ile 01 §1.2'deki ölü kod silinir. PokerTable ve Cards kalır. `describeHand` taşınır, `math.ts` `scripts/` altına iner.
  - Silinen 8 adres (`/alistirma`, `/range`, `/araclar`, `/sozluk`, `/blog/**`, `/cash`, `/turnuva`, `/yapay-zeka`) için statik bir yönlendirme sayfası kalır: `<meta refresh>`, `location.replace` ve görünür bir "Öğrenme yoluna git" bağlantısı.
- **Gerekçe:** S2. Ürün tanımı.
- **Risk:** Testlerin bir kısmı silinen modülleri import ediyor (`sizinti.test.ts:13`, `text.test.ts:4`).

### Ç02 · Menü, altbilgi, meta, sitemap, robots ve README sadeleşmesi
- **Ne:**
  - Menü: Öğren, Profil (+ tema düğmesi). "Alıştırmaya başla" butonu kalkar.
  - Altbilgi: 18+ metni, Sorumlu oyun, Gizlilik.
  - `SITE_DESC`, başlık şablonu, sitemap ve robots yeni kapsama göre yazılır. Öğren'deki "Kaynaklar" bölümü kalkar.
- **Gerekçe:** 01 §1.2.
- **Risk:** Alt menü sütun sayısı değişir.

### Ç03 · Müfredat metin temizliği
- **Ne:** İskelet 8.4 kuralları kaynak içerik dosyalarına (`scripts/mufredat/icerik/*.json`) işlenir: 61 iç kod, 48 atıf. Ardından `mufredat.json` yeniden üretilir. Bu atıfların yeniden girmesini engelleyen bir test eklenir.
- **Gerekçe:** S8.
- **Risk:** Hal ekleri. Onay Ajanı metin örneklemesi gerekir.

### Ç04 · Profil ve gizlilik sadeleşmesi
- **Ne:**
  - Profilden çıkanlar: hesap formu, alıştırma istatistikleri, Gelişim kartı, kaydedilen eller, CSV ve JSON alıştırma dışa aktarımı.
  - Profilde kalanlar: Öğren ilerlemesi (pistler, seri, XP, zayıf dersler, hedef), dışa ve içe aktarma, sıfırlama, "eski alıştırma verini indir".
  - Gizlilik: hesap, Google ve yapay zeka bölümleri çıkar, "veri yalnızca bu cihazda" metni gelir.
- **Gerekçe:** S11.
- **Risk:** Kullanıcı eski istatistiklerini artık göremez. İndirme bağlantısı bunu telafi eder.

### Ç05 · Kilitlerin ve "testle açma"nın kaldırılması
- **Ne:**
  - `kilitli` durumu, Engel ekranı, "Teste gir, ileri atla" ve `testKapsami` ile toplu tamamlama kalkar.
  - Seviye testleri (o2-t, o4-t, c6-t, c8-t, t2-t, t4-t, t6-t) "ünite sonu testi" olarak kalır: kapsamındaki ünitelerden karışık bir sınav, hiçbir şeyi açmaz.
- **Gerekçe:** S1. Değişmez "kilit yok".
- **Risk:** Önkoşul verisi öneri için (F40) kalır.

### Ç06 · Canlıdan farklı görsel değişikliklerin geri döndürülmesi
- **Ne:** 01 §0.1'deki GD-1…GD-12:
  - `globals.css` canlı haline döner;
  - font alt kümesi yerine `@fontsource-variable` gelir;
  - `src/components/ui` silinir;
  - profil, sorumlu oyun, gizlilik ve 404 canlıdaki işaretlemeye döner;
  - altbilgi ve menü sınıfları canlıya döner;
  - pist başlığı yeniden `uppercase tracking-wide` olur;
  - yükleme iskeleti `60vh`'ye döner.
- **Gerekçe:** Ürün sahibinin talimatı: referans tasarım canlı dal.
- **Risk:**
  - Dalda yapılan erişilebilirlik düzeltmeleri (altbilgi bağlantılarının 44 px genişliği, `min-w-11`) de geri gider. Kısa adlı altbilgi bağlantısı kalmayacağı için (Ç02) etkisi yok.
  - Font boyutu 266 KB'a döner (performans maliyeti, §5.4).

### Ç07 · Yeniden sormayı ikiden bire indirmek
- **Ne:** `YENIDEN_EN_FAZLA = 1`. Kalan hatalar hata defterine (F03) gider.
- **Gerekçe:** S3. İskelet "bir kez" diyor. Ders uzunluğu yanlış sayısıyla patlıyor.
- **Risk:** Yok.

### Ç08 · Ana ekrandaki tekrar eden sayaçlar
- **Ne:** Pist kartlarındaki "Bugün 0/2 · 4 gün" kutusu (`AnaEkran.tsx:266-271`) kalkar. Seri ve hedef yalnızca üst kartta durur.
- **Gerekçe:** §4.4/5. Aynı bilgi üç yerde.
- **Risk:** Pist kartının düzeni değişir (3 kutudan 2'ye). Mevcut ekranın yerleşimi değişir.

### Ç09 · Örnek müfredatın üretim paketinden çıkması
- **Ne:** `ornek-mufredat.ts` ve `?ornek=1` yalnızca testlerde kalır.
- **Gerekçe:** 01 §1.2. 349 satırlık geliştirme verisi kullanıcıya iniyor.
- **Risk:** Elle deneme kolaylığı azalır.

### Ç10 · Turnuva sorularındaki tekrar eden varsayım cümlesi
- **Ne:** "BB ante 1 …" ile başlayan 115 sorudaki varsayım ders girişine bir kez yazılır. Soruda kısa bir etiket kalır.
- **Gerekçe:** §5.3.
- **Risk:** Soruyu tek başına okuyan (hata defteri, karışık tekrar) bağlamı kaybeder. Bu yüzden varsayım soruda **kalmalı**. Öneri zayıf.

### Ç11 · Bağımlılık ve yapılandırma temizliği
- **Ne:**
  - Silinenler: `pg`, `@anthropic-ai/sdk`, `server-only`, `@types/pg`, `.env.example`, `scripts/migrate.mjs`, iş akışındaki `rm -rf src/app/api` adımı.
  - `next.config.ts` sunucu dalı sadeleşir.
- **Gerekçe:** 01 §1.2.
- **Risk:** Düşük. Ç01 ile birlikte yapılır.

---

## Sayım

- **Fikir:** 48 (F01–F48).
- **Kategori başına:**

  | Kategori | Adet | Fikirler |
  |---|---|---|
  | K1 | 6 | F03, F16, F26, F27, F28, F29 |
  | K2 | 4 | F01, F02, F04, F40 |
  | K3 | 7 | F21, F22, F23, F24, F25, F46, F47 |
  | K4 | 6 | F07, F08, F13, F20, F30, F48 |
  | K5 | 7 | F05, F09, F10, F11, F14, F15, F38 |
  | K6 | 8 | F06, F19, F31, F32, F33, F34, F35, F37 |
  | K7 | 4 | F39, F41, F42, F43 |
  | K8 | 6 | F12, F17, F18, F36, F44, F45 |

- **Kendini zorlama adımı:** dört bakış açısından 5'er fikir (F21–F40).
- **Çıkarma önerisi:** 11 (Ç01–Ç11).
