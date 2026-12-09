# Karar günlüğü (Onay Ajanı)

Ürün sahibi 2026-11-12'de aşama onaylarını ve açık kararları Onay Ajanı'na devretti. Görev tanımı: [`ONAY-AJANI.md`](ONAY-AJANI.md). Her kapı kararı buraya eklenir.

## 2026-11-12 · Kapı 1: repo analizi ve altı açık karar · PLAN: ONAY

| # | Konu | Karar | Koşullar |
|---|---|---|---|
| 1 | Derleme aracı | Next.js'te kal | **Brif sapması** (aşağıda). `out/` üzerinde "harici istek yok" testi. Yeni çalışma anı bağımlılığı yok. |
| 2 | Koç canlı sitede | Pages'te yazılı ve kural tabanlı koç; sunuculu kurulumda aynı pencere yapay zekaya bağlanır | Pages'te pencere kendini "yapay zeka" diye tanıtmaz. Yalnızca spot verisindeki doğrulanmış sayılar. Çıktıda anahtar ya da API adresi olmadığı testle doğrulanır. |
| 3 | Rakip eli | 70 pot odds spotu rakip aralığına karşı yeniden üretilir; rakip eli veride durmaz, showdown'da türetilir | Kimlikler değişmez. Aralık "varsayım" olarak yazılır. Cevabı değişen spotlar önce/sonra tablosuyla raporlanır. Ayrı kapıdan geçer. O kapı geçilmeden pot odds spotlarına dokunan özellik yayınlanmaz. |
| 4 | XP, günlük seri, kutlama | Brif uygulanır, sınırlarla | XP, günlük seri, seviye yalnızca Öğren'de. Alıştırmada yalnızca 5 ve 10'luk seride "Şerefe!". XP sabit; rastgele ödül, sandık, çarpan, can, rozet, liderlik tablosu, bildirim, geri sayım yok. Seri kopunca nötr dil. Ara kartı korunur. |
| 5 | Zamanlanmış ekip çalışmaları | `HAFIZA.md` başına kural: yeniden tasarım süresince yalnızca `docs/` | Uygulayan ajan her aşama başında varsayılan dalda `src/` altında yabancı commit arar; kural çiğnenirse ürün sahibine bildirir. |
| 6 | Yayın | Aşama aşama | Yayın iş akışına derlemeden önce `npm test` ve `npm run typecheck` eklenir. Bitmemiş bölüm bağlantısız kalır. |

### Brif sapmaları

- **Karar 1.** Brif "derleme aracı yok, saf HTML/CSS/JS" diyor. Site Next.js ile derlenmeye devam ediyor; yayınlanan çıktı saf statik HTML/CSS/JS ve çalışma anında harici kütüphane yok. Gerekçe: 577 spot ve 631 testi elle yazılmış koda taşımak veri ve doğruluk için en yüksek risk. Son söz ürün sahibinde.
- **Karar 4, kalıcı sayaç.** Brif alıştırma üst çubuğunda bira ikonlu seri sayacı istiyor; ajan kalıcı sayacın geri gelmemesini koşul koydu. Uygulama: sayaç yalnızca seri 5'e ulaştığında görünür.

### Ek kurallar

1. Her kapıda kanıt: `npm test`, `npm run typecheck`, statik derleme, ekran görüntüsü.
2. Brif metninden her sapma bu dosyada "brif sapması" olarak yazılır.
3. İlerleme şemasına dokunan her değişiklikte eski `pd-…` anahtarlarını okuyan geçiş testi; XP ve seri yeni anahtarlarda.
4. Yeni poker sayıları üreticiden gelir ve testle sabitlenir; emin olunmayan "doğrulama gerekli".
5. Sızıntı testi ve "harici istek yok" testi her yayında zorunlu kapı.

Ajanın denetim notu: depo salt okunur incelendi; test ve derleme ajan tarafından çalıştırılmadı, spot ve test sayıları uygulayan ajanın beyanıdır.

## 2026-11-12 · Kapı 2a: müfredat iskeleti · DÜZELT → düzeltildi

Ajan `npm test` ve typecheck'i kendisi çalıştırdı; 13 düzeltme istedi, hepsi uygulandı:

- **Önkoşul delikleri:** `o3-d1`, `o4-d1`, `t3-d1` artık önceki ünitenin kontrolünü istiyor. İki yeni test: pistin ilk dersi dışında önkoşulsuz ders olamaz; bitirme testine ulaşmak pistteki bütün kontrol derslerini gerektirir.
- **Erken kullanılan kavramlar:** equity `c6-d1` ve `t3-d5` içinde, 3-bet `c6-d4` içinde, kombinasyon sayımı `o4-d1` içinde tanımlanıyor; `t5-d7` ICM'e ileri atıfla yazıldı. `c7-d2` kazanımına value/blöf dengesi eklendi.
- **Eksik ders:** turnuva pistine "Turnuvada açılış aralıkları" (`t3-d2`) eklendi.
- **Ortak testler:** `o2-t` ve `o4-t` yalnızca ortak üniteleri açar; piste özgü üniteler kendi testleriyle açılır.
- **Sızıntı denetimi:** simgeli ve bitişik yazım ("A♠ K♦", "Q♥Q♦"), hero eliyle aynı soruda geçen rakip eli ve seçenek metinleri de yakalanıyor; testleri eklendi.

Onaylanan tercihler: ortak temel üniteler (o1–o4), bankroll yönetiminin dışarıda kalması, tekrar derslerinin zorunlu olmaması.

### Brif sapması

- **Seviye testleri 20 alıştırma hedefliyor** (brif: ders başına 8–12). Test birkaç üniteyi örneklediği için.

Yayın: düzeltmeler yeşil olduğunda yeniden kapı gerekmeden birleştirilebilir (iskelet bağlantısız, kullanıcıya görünmez).

İçerik aşamasına notlar: `c9-d4` ve `t8-d3` "çoğunlukla" ile yumuşatılacak; `c8-d1`'deki equity sayıları üreticiden gelip testle sabitlenecek; dolu derslerde sözlük bağlantısı beklenir.

## 2026-11-12 · Çalışma düzeni: uygulayıcı ajanlar

Ürün sahibi "bana sormak yerine her seferinde bir ajan ata ve işi bitir" dedi. Bundan sonra:

- İşler birbirine dokunmayan iş kollarına bölünür ve her biri ayrı bir uygulayıcı ajana verilir (ayrı çalışma kopyasında). Koordinatör (Claude Code) sonuçları birleştirir, testleri ve derlemeyi çalıştırır.
- Her iş kolunun çıktısı Onay Ajanı kapısından geçer; ONAY alan ve testleri yeşil olan iş yayınlanır.
- Sıra sorusu (önce görünen işler mi, müfredat mı) paralel çalışmayla ortadan kalktı. İlk tur: (A) el motoru, (B) rakip eli sızıntısı ve 70 pot odds spotunun yeniden üretimi, (D) müfredat o1–o2 içeriği, (E) Öğren yol haritası ve ders ekranı. İkinci tur: (C) alıştırma ekranı ve koç penceresi (A ve B'ye dayanır), animasyonlar, kalan üniteler, ana sayfa, kutlama.

## 2026-11-12 · Kapı B: rakip eli sızıntısı ve 70 pot odds spotu · ONAY

Ajan 5 spotu projenin değerlendiricisini kullanmadan kendi yazdığı hesaplayıcıyla yeniden hesapladı (5/5 tuttu); `npm test` 662/662 ve typecheck'i kendisi çalıştırdı. Koordinatör statik derlemeyi yeşil gördü ve masanın ekran görüntüsünü aldı (`2026-11-12/kapi-b-masa.png`): rakip koltuğunda yalnızca kart sırtı, not aralıkla anlatıyor.

- **Görevden sapma:** 22 spotta hero eli değişti (4'ü sınırdaydı; 18'i aralığa karşı %10'un altında equity'li "ölü el"di, `DEAD_BELOW = 0.1`). Kimlikler, board, aksiyon dizisi ve pot değişmedi. Kabul edildi.
- Kimliğinde kart yazan 22 spotta kimlik eski hero elini taşıyor; kimlik arayüzde görünmüyor, rakip elini taşımıyor. Kabul edildi.
- 25 call cevabı, rakibin çekişle all-in yaptığı varsayımına bağlı; gerekçeler bunu söylüyor. Dar/geniş aralık sınırı "doğrulama gerekli" olarak raporda.
- **Ayrı iş olarak kayda alındı:** 17 spotta hero BTN'den açılış aralığı dışındaki bir elle açmış görünüyor (eski üretimden); pot odds hesabını etkilemiyor.
- **El motoru (A) kabul ölçütüne eklendi:** showdown'da rakip eli aralıktan sabit tohumla türetilir; el bitmeden hiçbir yerde bulunmaz.

## 2026-11-12 · Kapı D: müfredat o1–o2 içeriği · DÜZELT → düzeltildi (ONAY sayılır)

Ajan 58 kural/terim sorusunun hepsini ve betikli 111 sorunun neredeyse tamamını kendisi çözdü; doğrulukta hata yok. İstenen dört metin düzeltmesi uygulandı: preflop/postflop, pot, chip ve board ilk kullanıldıkları derste tanımlanıyor; "cep çifti" yerine "kapalı kartlarındaki çift"; bahis turunun bitiş kuralı tamamlandı ("elde kalan herkes en az bir kez konuşmuş ve aynı miktarı koymuşsa"); raporlardaki betik iddiası gerçeğe indirildi (pot ve sayı sorularında terimler elle girilir, betik işlemi doğrular). Kapının koşuluna göre testler yeşil olunca yeni kapı gerekmeden ONAY sayılır. İçerik, Öğren ekranı bağlanınca görünür olacak.

## 2026-11-12 · Kapı A: el motoru · ONAY

Ajan 699/699 testi ve typecheck'i kendisi çalıştırdı; eksik all-in, min raise, BB preflop seçeneği, postflop ve heads-up konuşma sırası, yan pot ve iade, ante senaryolarını elle kurup doğruladı. Gizlilik: rakip eli durumda tutulmuyor, yalnızca showdown olayında görünüyor; testler bunu tüm spotlarda iki hatla kanıtlıyor. Değerlendirme: ilk karardan sonra her karar "tahmini"; gerekçelerde kesinlik dili yok; MC tohumlu, aynı durum aynı kademeyi verir. Rakip: 2082 aksiyonun yaklaşık %5'i all-in, nuts ile fold yok.

Uygulayıcı kararları kabul edildi: seçeneklerde olmayan preflop hamlesi "hata"; stack'i bitiren call "call" (olayda stack 0); hero fold edince el oynatılmaz; board ve rakip elleri yalnızca spot kimliğine bağlı; küçük MC (tahmini etiketiyle); gizlilik kriptografik değil.

Engellemeyen notlar: bölünen potta artan kuruş butonun solundaki ilk oyuncuya gitmeli (şu an SEATS sırası); heroNet BB ante'yi düşmüyor (replay.ts ile aynı model).

Arayüz (C) için kabul ölçütleri: olaylar sırayla oynatılır, son rakip aksiyonu son `aksiyon` olayından türetilir, miktarlar sokakta toplamdır; arayüz ve koç isteği yalnızca `state` ve `olaylar` kullanır, `gizliDagitim`/`araliklar.ts` import edilmez; "Bu eli tekrar oyna" aynı kartları getirdiği için arayüz bunu açıkça söyler; tahmini kararlar "Tahmini değerlendirme" etiketiyle, özet ekranında "solver değildir" notu; hero fold edince çok oyunculu potta "el oynatılmadı" denir.

## 2026-11-13 · Kapı D2: müfredat o3–o4 içeriği · DÜZELT → düzeltildi (ONAY sayılır)

Ajan betiksiz soruların hepsini okudu, 13 betikli soruyu kendisi çözdü; cevap hatası yok. Düzeltilenler: "ante" ve "cash oyunları" ilk geçtikleri yerde tanımlandı; "erken pozisyondan girersen çoğunlukla pozisyon dışında kalırsın" yanılgısı düzeltildi (arkadaki HJ/CO/BTN'ye karşı OOP, blind'lere karşı IP; aynı iddianın o4-d5'teki eşi de); HJ'nin bazı kaynaklarda MP sayıldığı nota eklendi; domine tanımı daraltıldı ve iki cevaba açık soru (o4-d3/a4) düzeltildi; "multiway" metinde tanıtıldı. Testler yeşil; kapı koşuluna göre ONAY sayılır.

## 2026-11-13 · Kapı E: Öğren bölümü · ONAY

Ajan 737/737 test, typecheck ve statik derlemeyi kendisi çalıştırdı; derlenmiş sitede gerçek veriyle o1-d1'i yalnız klavyeyle bitirdi (eşleştirme ve sıralama dahil). Yanlışlar sonda yeniden soruluyor; XP sabit (9 doğru × 10 + 20 = 110); ilerleme yenilemede duruyor; kilitli derse adresle girilemiyor. Eski `pd-…` anahtarlarına yazılmıyor; altı farklı bozuk kayıtta çökme yok (yedeklenip nötr not); içe aktarma geçersiz dosyaları reddediyor. Koyu temada kontrast ihlali yok; odak görünür; durumlar simge ve yazıyla da bildiriliyor; hareket azaltma ayarına uyuyor. Yasak ödül mekaniği ya da suçlayıcı dil yok.

- Range matrisi hücreleri 390px'te 26,5px: WCAG 2.2 AA hedef boyutu (24px) karşılanıyor, ok tuşlarıyla gezilebiliyor; kabul edildi.
- Engellemeyen notlar: kontrol/tekrar düğümünün erişilebilir adında tür adı iki kez okunuyordu (düzeltildi); site menüsündeki bazı bağlantılar 44px genişliğin altında (Öğren kapsamı dışı, 24px'i geçiyor); yarıda bırakılan dersin cevapları kaydedilmiyor (çıkışta onay soruluyor); açık tema kontrastı ve gerçek ekran okuyucu denenmedi.

## 2026-11-13 · Kapı D3: sözlük eklemeleri, c5 ve c6 · DÜZELT → düzeltildi (ONAY sayılır)

Ajan betiksiz bütün sayı sorularını ve 16 betikli soruyu kendisi çözdü, ranges.json kombinasyonlarını saydı (UTG 202, HJ 256, CO 362, BTN 574, SB 506); aritmetik hatası yok. c34 (72o, BTN 3 BB) ve c35 (J4o, UTG) için tek cevap (fold) yerinde bulundu. Düzeltilenler: UTG offsuit aralığı anlatımı ranges.json ile uyumlu hâle getirildi; "solver" ve "Monte Carlo" ilk geçtikleri yerde tanımlandı ve sözlüğe eklendi (155 → 157); min-raise, equity eşiği ve "en ucuz savunma" genellemeleri yumuşatıldı; SB'de limp sorusunda (c04) limp "kabul edilebilir" ve "doğrulama gerekli" oldu; 3-bet öğretilmeden "Blind savunması" terimine bağlanılmadı.

## 2026-11-13 · Kapı F: turnuva t1–t2 · DÜZELT → düzeltildi (ONAY sayılır)

Ajan betiksiz soruların hepsini okudu ve 20'den fazla betikli soruyu kendisi hesapladı; olgu ve aritmetik hatası yok (format ayrımları, BB ante ve klasik ante, M oranı, çok oyunculu all-in'de risk, ICM formülsüz sezgi). Düzeltilenler: kısa stack ile push/fold sınırı sözlükle uyumlu hâle getirildi; "Rebuy / re-entry" tanımı tutarlı yazıldı; "puan" (yüzde puanı) tanımlandı; bağlamsız bir soru ve eksik gerekçeli bir seçenek düzeltildi; denetim betiğinin sayı okuyucusu Türkçe binlik yazımını doğru okuyor. Stack bölgeleri (40/20 BB) müfredat varsayımı olarak yazılı.

## 2026-11-13 · Kapı C: alıştırma ekranı ve koç penceresi · DÜZELT → düzeltildi (ONAY sayılır)

Ajan derlenmiş sitede 7 ekran boyutunda kurulumu ve masayı ölçtü (kayma yok, taşma yok, aksiyon butonları ve hero kartları görünür); 11 spotu kendisi oynadı (6'sında bet/raise) ve her karar anında metin, öznitelikler, depolar, window globalleri ve React durumunda rakip kartı aradı: el bitmeden yok. Animasyon sırası, hız ayarı ve "Atla", koç penceresinin küçült/geri aç davranışı, kural tabanlı pot odds yanıtı (4 durum elle hesaplandı), klavye ve odak, eski bağlantılar ve ara kartı doğrulandı.

Düzeltilenler: spotun seçeneklerine eşleşmeyen ilk hamle artık ilerleme kaydına doğru yazılmıyor (c17'de Raise 10 → correct:false, testli); "Hata" sonrası son rakip aksiyonu satırda görünüyor; tahmini kararlar görünür "Tahmini" rozetiyle; boyut kısayolları ve oturum özeti butonu ≥ 44 px; spotun kendi boyutu kısayolla seçilince yuvarlanmıyor. Koordinatör statik derlemede 7 boyutu yeniden ölçtü: kayma 0, butonlar görünür, konsol hatası 0; diğer sayfalar kayıyor.

Uygulayıcı kararları kabul edildi; **brif sapması:** kurulum ekranına brifte olmayan "Açılış" filtresi eklendi (119 spot ilk giriş kararı, başka seçeneğe girmiyor). "Limp" filtresi veride karşılığı olmadığı için 0 sayısıyla devre dışı.

Açık kalan (engellemeyen): 360x640'ta koç açıkken pencere hero kartlarını ve board'u örtüyor (aksiyon butonlarını örtmüyor); 18+ satırı dar ekranda koç açıkken pencerenin altında kalıyor. "Şerefe!" kutlaması henüz bağlı değil (ayrı iş kolu).

## 2026-11-13 · Kapı F2: turnuva t3–t4 · DÜZELT → düzeltildi (ONAY sayılır)

Ajan betiksiz bütün sayı sorularını ve 30'dan fazla betikli soruyu kendisi hesapladı (ante'li pot, gereken equity, başabaş fold, SPR, flop tutma); t26'yı tam sayımla doğruladı (%62,5–64,2; spot ~%63). 0,1 yuvarlama toleransı hata gizlemiyor. Düzeltilenler: set çekme sorusunun gerekçesi pottaki chip'leri hesaba katıyor (22,5 BB = call'un 7,5 katı, ancak başabaş); "SB'de orta stack'le çoğunlukla all-in ya da fold" genellemesi düzeltildi; derin stack ünitesinde kullanılan 25–35 BB'lik spotlara "orta stack derinliği" notu eklendi; ante'siz yazılmış soruya ante eklendi; başabaş fold denetim payı 0,6 → 0,06. Belirsizlik: cash açılış aralıklarının turnuvaya aktarılması nitelikli varsayım olarak raporda.

## 2026-11-13 · Kapı G: "Şerefe!" kutlaması ve ana sayfa · DÜZELT → düzeltildi (ONAY sayılır)

Ajan derlenmiş sitede 10'luk seriyi gerçekten oynadı (390x844 normal, 360x640 hareket azaltma): kutlama yalnızca 5 ve 10'da, oturumda eşik başına bir kez; ~1,8 sn; tıklamayı ve odağı engellemiyor; aria-live duyurusu nötr; hareket azaltmada yalnız solma; kalıcı sayaç yok. Ana sayfanın "kaldığın yer" alanı üç durumda doğru, seri dili nötr, tam müfredat ana sayfa JS'ine girmiyor, kontrast AA, yatay taşma ve konsol hatası yok, footer'daki 18+ metni aynen.

Düzeltilenler: Pages sürümünde yapay zeka vaat eden metinler nötr metne çevrildi (ana sayfa, site açıklaması, Öğren, Range, blog, profil; sunuculu kurulumda eski metin kalır). Spot kartlarının sayıları artık bağlantılarının filtresinden üretiliyor (Cash preflop 120, kısa stack 222, BB call 122, Cash postflop 88); kuruluma "Postflop" başlangıç noktası eklendi (`?sokak=postflop`). El sonu paneli dar ekranda tam genişlik. Kullanılmayan CSS silindi. Koordinatör statik derlemede ana sayfa, Öğren ve profilde "yapay zeka" geçmediğini doğruladı (Range'de kalan tek ifade, AiPanel'in "bu sürümde kapalı" bilgilendirmesi).

Açık kalan (engellemeyen): /gizlilik yapay zekanın veriyi nasıl işlediğini anlatıyor ve /yapay-zeka sayfası statik derlemede duruyor (sayfa "bu sürümde kapalı" der); kutlama el sonu ekranında 1,7 sn başlığı örtüyor; aksiyon butonu pasifleşince klavye odağı BODY'ye düşüyor.

## 2026-11-13 · Kapı H: cash c7–c8 · DÜZELT → düzeltildi (ONAY sayılır)

Ajan betiksiz bütün sayı sorularını çözdü ve 40'tan fazla betikli soruyu kendi yazdığı ayrı bir değerlendiriciyle yeniden hesapladı (outs, kirli outs, kesin tutma olasılığı 378/1081, flop el ele equity, bloker kombinasyonları, implied odds başabaşı, o- spot fiyatları); hata yok. 3-bet/4-bet/squeeze aralığı verilmemiş, boyutlar "yaygın başlangıç noktası" diye; 4 kuralının koşulu doğru öğretiliyor; gizlilik kapı B ile tutarlı. Düzeltilenler: squeeze'de fold etmesi gereken rakip sayısı (BB dahil dört); iki anlama açık soru; lineer aralık örneğinin A5s blöf adaylığıyla çelişmesi; "top pair" tanımı; preflop equity'lerin gereksiz ondalıkları (tam sayımla 1 puan içinde); spotFiyat payı 0,6 → 0,06; 2 ve 4 kuralı gerekçesi ve sözlük tanımının koşulu; raporlar. Koordinatör ayrıca c19 (8/46) ve c11 (iso-raise boyutu) spot gerekçelerini düzeltti.

## 2026-11-13 · Kapı J: cash c9–c10 · DÜZELT → düzeltildi (ONAY sayılır)

Ajan 15'ten fazla betikli soruyu elle yeniden hesapladı (outs, set kombinasyonları, fiyatlar, başabaşlar, SPR, tutma, board sınıfları); hata yok. Strateji sağlam ve yumuşatılmış; nut avantajının savunana kayabileceği, 9♥4♥ fold ve check-raise boyutu kabul edildi. Düzeltilenler: board dokusu gerekçelerinde öğretilen "en fazla 3 değer farkı" kuralıyla çelişen dört metin; çok bağlantılı gökkuşağı board notu; "Showdown değeri" tanımı; BB'nin 3-bet ettiği eller; river'da tamamlanan kentler; calling station ile fold eden zayıf aralığı ayıran iki soru; pot kontrolü cümlesi. **Dersler arası tutarlılık:** karışık stratejili c09 ve c24 spotları c7 ve c8'de de "kabul edilebilir" ikinci cevaplı ve "doğrulama gerekli" (docs/ekip/2026-11-11/01-spot-denetimi.md, B-1). **Spot gerekçeleri:** c20, c23, c26, c28, c32'deki kesin ya da hatalı ifadeler düzeltildi (doğru cevaplar değişmedi). Sözlük: Calling station, Slow play, Kuru board.

## 2026-12-08 · Kapı K: turnuva t5–t6 · DÜZELT → düzeltildi (ONAY sayılır)

Ajan betiksiz bütün sayı sorularını çözdü, bağımsız bir Monte Carlo hesaplayıcısıyla 21 aralık equity'sini yeniden hesapladı (hepsi ≤ 1 puan) ve push aralığı okumalarını ranges.json'dan saydı; hata yok. Düzeltilenler: Nash sömürülemezlik iddiası (iki oyunculu durumla sınırlı); küçük suited connector'ların Cheers aralığına özgü sonucu "doğrulama gerekli" notuyla; iki soruda konuşma sırası ve bağlam; t6-t testindeki kopya sorular yeni sayılarla yeniden yazıldı (20'nin 17'si betikli); t02'de push/fold çerçevesi; 15 BB dersinde konum notu; metin temizliği (yeni kapsam).

## 2026-12-08 · Kapsam değişikliği: yalnızca Duolingo yolu · brif güncellemesi

Ürün sahibinin yeni talimatları ([`docs/gelistirme/referans/cheers-gelistirme-prompt.md`](../gelistirme/referans/cheers-gelistirme-prompt.md) ve koordinatör aracılığıyla iletilen kesin talimatlar):

1. **Ürün yalnızca Duolingo mantığındaki öğrenme yoludur.** Alıştırma masası, range aracı, hesap makineleri, sözlük sayfası, blog, cash/turnuva rehberleri, yapay zeka koçu, hesap, API ve veritabanı çıkar. Kalan: `/ogren`, `/profil`, `/sorumlu-oyun`, `/gizlilik`.
2. **Tasarım kararı verilmez; canlı tasarım esastır.** Görsel referans GitHub'daki canlı dal `origin/claude/charming-davinci-emhvz1` (`8bb0faf`). Dalda canlıdan farklı olan her görsel değişiklik canlıya döner (`src/components/ui`, alt kümelenmiş fontlar, `globals.css` eklemeleri, profil/gizlilik/sorumlu oyun/404/altbilgi işaretlemesi). Tasarım kuralını esnetmeyi gerektiren fikir ürün sahibine sorulmaz, doğrudan elenir.
3. **Ürün sahibine soru sorulmaz, onay beklenmez.** Kapı kararlarını Onay Ajanı verir.
4. **Commit serbest; push ve yayını koordinatör yapar.**

`ONAY-AJANI.md` değişmezleri buna göre güncellendi: değişmez 1 ("sayfa adresleri aynı kalır") yerine "kaldırılan adresler statik yönlendirmeyle `/ogren/`'e gider, kırık bağlantı yok"; değişmez 2'de koç ve sayfalar çıktı, spot, sözlük ve range **verisi** korunur; yeni değişmez 9 (canlı tasarım esas, görsel regresyon canlı tabana karşı) ve 10 (erişilebilirlik). 18+, sorumlu oyun, rakip eli, uydurma sayı yok, ödül sınırları, Türkçe ve statik yayın aynen kaldı.

**Seçilen 15 özellik** ([`03-plan.md`](../gelistirme/03-plan.md) §3): S1 Duolingo dışı yüzeylerin silinmesi, S2 müfredat metin temizliği, S3 profil ve gizlilik sadeleşmesi, S4 kilitsiz yol, S5 canlı görünüme dönüş, S6 seviye, yerleştirme, karşılama ve sıradaki ders, S7 Hatalarım, S8 tekrar zamanı (1–3–7), S9 "Anlatıma bak" ipucu, S10 ders içi terimler, S11 masada karar spot setleri, S12 outs sayma, S13 hangi el önde, S14 klavye kısayolları, S15 spot masasının metin özeti.

**Dalgalar:** 0 hazırlık (bu kayıt, değişmezler, t5–t6 içerik kapısı, açık tasarım kapısının kapanışı, görsel taban `docs/gelistirme/ekran/once/`); 1 sadeleşme (S5, S1, S2, S10, S3); 2 kilitsiz yol (S4, S6); 3 öğrenme döngüsü (S7, S8, S9, S14); 4 poker alıştırmaları (S11, S12, S13, S15). Her dalga kendi başına yayınlanabilir ve Onay Ajanı ONAY'ı olmadan sonrakine geçilmez.

**Brif sapması yok.** Not: t5–t6 içerik kapısı (Kapı K) koordinatör tarafından ayrı yürütülüyor; t5–t6 kapıdan geçmeden hiçbir dalga yayınlanmaz.

## 2026-12-08 · Kapı I (sayfa tasarımı ve erişilebilirlik, `0e5a515`) · kapanış: konusuz kaldı

Kapı I DÜZELT ile açık kalmıştı. Açık maddeler (koç açıkken spot notunun board'u örtmesi; yatay ekran) alıştırma masası ekranına aitti. Masa ve koç kapsam değişikliğiyle silindi (Dalga 1, S1), maddeler konusuz kaldı. Kapının getirdiği görsel dil (`src/components/ui`, alt kümelenmiş fontlar, `globals.css` eklemeleri, sayfa işaretlemeleri) canlı tasarım esas alındığı için canlıya döndürüldü (Dalga 1, S5); erişilebilirlik kazanımlarından canlı işaretlemeye ait olmayanlar (menü ve altbilgi bağlantılarında `min-w-11`, fold koltuğunun opaklığı) da geri alındı ve görsel regresyon kapısında "beklenen fark yok" olarak ölçülür. Kapı kapatıldı; yeni karar gerektirmez.

## 2026-12-08 · Kapı L: Dalga 1 (sadeleşme) · ONAY

KARAR: ONAY (küçük düzeltmeler Onay Ajanı tarafından yapıldı, `dd231b4`). Yayın: EVET. Ajan raporlara dayanmadan yeniden ölçtü: `tsc` temiz, vitest 749/749, `iskelet.py --kontrol` ve `temizle.mts --kontrol` temiz, `denetle.mts` 1450 alıştırma / 808 betikli denetim hata 0, statik derleme yeşil, `baglanti-tara` 24 sayfa 213 bağlantı 0 hata. Canlı tabanı (`8bb0faf`) ayrıca derleyip aynı adreslerde kendi ekran görüntülerini aldı: `globals.css` ve `PokerTable.tsx` bayt bayt aynı; ders ekranlarında fark yalnızca terim satırı (1440'ta %0,28), diğer farklar menü/altbilgi sadeleşmesi, içerik sayıları, profil/gizlilik metni ve 404 düğmesi (hepsi planda beklenen); yeni renk, yazı tipi ya da CSS yok; konsol hatası ve yatay taşma 0. Canlıdaki 23 sayfa adresinin hepsi derlemede var; kaldırılan 17 adres JavaScript kapalıyken meta refresh ile `/ogren/`'e gidiyor, görünür "Öğrenme yoluna git" ve 18+/Sorumlu oyun/Gizlilik altbilgisi her sayfada. `pd-cevaplar`/`pd-kayitli` profil, ders ve yönlendirme gezintisinden sonra bayt bayt aynı, indirme bozuk JSON'u ham koruyor. Terimler: kapalı `<details>`, 44x44, Tab/Enter/Boşluk çalışıyor, tanım `glossary.ts` metniyle aynı. Müfredat: temizlik kuralının değiştirdiği 76 metnin hepsi okundu (t5–t6 temizliği Kapı K'da elle yapılmış, o da tarandı); cevap/denetim alanında değişiklik 0. Düzeltilenler: (1) "(ayrıntısı “Check-raise” dersi)" → "dersinde"; (2) temel testlerin (`o2-t`, `o4-t`) görünen kazanımında iç ünite kodu "o1'den" kalmıştı (iskelet.py üretiyor, rapordaki desen yakalamıyordu) → "“Kartlar ve eller” ünitesinden"; (3) `yasakKaliplar` artık ekli ünite kodunu ("o1'den", "c7'de") da yakalıyor, testli. Açık kalanlar (sonraki dalgalara, yayını engellemez): axe-core 4.14 `label-content-name-mismatch` kuralı `/ogren` pist kartlarının `aria-label`'ında ihlal buluyor (canlıda da var; 4.10.3'te deneysel olduğu için raporda 0 görünmüş) → görsel değişiklik gerektirmeden etiket görünen metni içerecek biçimde düzeltilmeli; sitemap'te `noindex` yönlendirme sayfası olan `/` duruyor; `axe-core` `package.json`'da var ama yerel `node_modules`'ta kurulu değil (`npm ci` ile gelir).

## 2026-12-08 · Kapı M: Dalga 2 (kilitsiz yol, seviye) · ONAY

KARAR: ONAY (iki küçük düzeltme Onay Ajanı tarafından yapıldı, `53d793f`). Yayın: EVET. Ajan raporlara dayanmadan yeniden ölçtü: `tsc` temiz, vitest 790/790 (düzeltme testi dahil), statik derleme (`STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npm run build`) yeşil, `baglanti-tara` 24 sayfa 213 bağlantı 0 hata; derlemede "kilitli", "Teste gir, ileri atla", "testle açıldı" yok. Kendi Playwright betiğiyle (statik `out/`, 390x844 ve 1440x900, axe-core 4.14 wcag2a/aa + wcag21/22aa + best-practice) ölçtü:
- Ürün sahibinin istekleri: Cash ve Turnuva ayrı yol, ayrı seviye ve öneri; PLO pist seçiminde devre dışı, "Yakında", klavyeyle odaklanmıyor; seviye yazılınca/seçilince o seviyeden öneri (Cash 5 → "3-bet nedir, neden yapılır", Cash 9 → "Value bet" + "Seviye 9 üniteleri hazırlanıyor", Turnuva 8 → "All-in'e call"ın ilk dersi); haritada `kilitli` durumu yok, boş kayıtla ileri derse (`c9-d1`) doğrudan girilip bitiriliyor.
- Yerleşim algoritması 2 pist × 10 seviyede ve kenar durumlarında (başlangıç ünitesi boş, hazır derslerin hepsi bitmiş → `null`, önerilen ünite tamamen bitmiş → bir önceki hazır ünite) iskelet §4.1 ile uyumlu. Bilinçli sapma (kabul): ünite sonu testi öneri olmaz (rapor karar 1).
- Depolama: `setItem`/`removeItem` casusuyla bütün akışlarda (v1 göçü, ders bitirme, kısa test, seviye değiştirme, temiz kurulum) yazılan tek anahtar `cheers:ogren:v2`; `cheers:ogren:v1` ve `pd-*` (bozuk değer dahil) bayt bayt aynı. v1 → v2: XP, seri (6 → 7 devam), tamam ve `testle` dersler, `yanlis` → `hata` korunuyor. Bozuk v2 türleri (JSON değil, `null`, dizi, metin, gelecek sürüm, aralık dışı seviye) `:yedek`e alınıp v1'den geçiyor; ikisi de bozuksa boş durum + nötr not.
- Kısa test: tarayıcıda v2 test boyunca hiç değişmiyor; "Seviye N'den başla" yalnızca `seviye`yi değiştiriyor (diğer alanlar anlamca aynı, yalnızca JSON anahtar sırası). Bantlar Cash 1/3/5/7, Turnuva 1/3/5/6; ilk yanlış → 1, 3. soru yanlış → 3, 5. soru yanlış → 5, hepsi doğru → 8 soru, son bant.
- Tasarım (değişmez 9): `ogren.css`'teki tek ekleme (`[data-durum="gecildi"] { border-style: dashed }`) canlıda tekrar düğümünün kullandığı kesikli çerçeve dili, yeni renk/font/gölge/yarıçap yok; kurulum ekranları yalnızca canlı sınıflarla (`.card`, `.og-secenek`, `.field`, `.tag`, `.btn*`, `border-dashed`, marka işareti) kurulmuş, ekran görüntüleri mevcut görsel dille tutarlı. Değişiklik gerekmedi.
- Türkçe: ayrılma ekleri 1–10 doğru ("Seviye 5'ten", "Seviye 8'den başla · Balon ve final masası", "Seviye 9'dan").

Düzeltilenler (`53d793f`): (1) Kapı L'den açık kalan WCAG 2.5.3: `AnaEkran.tsx` pist kartının `aria-label`'ı kaldırıldı, ad görünen içerikten geliyor (yüzde halkası ve "Başla/Devam et" yazısı artık `aria-hidden` değil); ekran görüntüsü önce/sonra piksel piksel aynı, axe 4.14 bütün ekranlarda 0 ihlal. (2) Öneri hazırlanmayan seviyeden önceki hazır üniteye düşünce (Cash 8–10, Turnuva 7–10) önerilen ders "Şu an · Seviyenle geçildi" görünüyor, ünitesi de "Seviyenle geçildi" bandı taşıyordu (iskelet §4.3: şu anki ders geçildiden önce gelir). `yerlestir` artık `gecildiSiniri` veriyor (başlangıç ya da önerinin ünitesi, hangisi önceyse); vitest eklendi.

Açık kalanlar (yayını engellemez): `seviyeOku` iskeletin kuralını harfiyen uyguluyor, bu yüzden "10 yıldır oynuyorum" → 10, "progress" → 9 (ipucu satırı seçilen seviyeyi gösteriyor, kullanıcı düzeltebilir); seviyesi seçilmemiş pist kartı "Seviye 1" gösteriyor (Dalga 1 davranışı); ana ekran kartında seviye rozeti + "Değiştir" yok (iç içe bağlantı; harita başlığı ve profilde var), iskelet §5'ten bilinçli sapma; ikinci bozulmada `:yedek` öncekinin üzerine yazılıyor.

## 2026-12-09 · Kapı N: Dalga 3 (öğrenme döngüsü) · ONAY

KARAR: ONAY (üç küçük düzeltme Onay Ajanı tarafından yapıldı, `b284f90`). Yayın: EVET. Ajan raporlara dayanmadan yeniden ölçtü: `tsc` temiz, vitest 812/812, statik derleme (`STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npm run build`) yeşil, `baglanti-tara` 24 sayfa 213 bağlantı 0 hata, `iskelet.py --kontrol` temiz. Kendi Playwright betiğiyle (statik `out/`, 390x844 ve 1440x900, saat taklidi `clock.setFixedTime`, `localStorage.setItem/removeItem` casusu, axe-core 4.14 wcag2a/aa + wcag21/22aa + best-practice) 106 ölçümden 104'ü geçti; kalan 2 ölçüm Dalga 3 dışı (aşağıda). Uygulayıcının kabul betiği (`d3/kabul.cjs`) düzeltilmiş derlemede axe 4.14 ile yeniden koşuldu: 136/136. Kısa anlatımlı panel görüntüsü 1440'ta önce/sonra piksel piksel aynı; 390'daki tek fark, panelin altında artık görünen KONTROL ET.
- S7 Hatalarım: tekrar oturumunda bilerek yanlış verilen 6 ilk deneme deftere giriyor (her biri yalnızca bir kez yeniden soruluyor), ders sonunda nötr satır, ana ekranda "Hatalarım: 6 soru bekliyor" (erişilebilir adda sayı). `?mod=hata` oturumu: ders kayıtları ve tekrar kutuları bayt bayt aynı, XP tam 5×10+20, ilk denemede doğru 5 soru düştü, yanlış 1 soru kaldı, sonda "Sonraki tekrar" satırı yok. Düşme kuralı (ilk deneme, anlatıma bakmadan doğru; her oturum türünde) tutarlı, karar 4 kabul.
- S8 1–3–7: tekrar alanı olmayan Dalga 2 kaydı (2 gün önce bitmiş ders) kartta "2 gündür bakılmadı" ile çıkıyor; başarılı tekrar → kutu 1, vade +3 ("Sonraki tekrar 3 gün sonra."); +2 günde kart yok, +3 günde var; ikinci başarı → kutu 2, vade +7; başarısız → kutu 0, vade ertesi gün. Bütün akışta yazılan tek anahtar `cheers:ogren:v2`; `cheers:ogren:v1` ve `pd-*` bayt bayt aynı. Kutu 4'ün 21 günde kalması (karar 1) kabul.
- S9 Anlatıma bak: odak açılınca panel başlığında, Esc ve "Kapat" kapatıp odağı düğmeye döndürüyor, panel açıkken Esc çıkış onayı açmıyor, yazılan cevap korunuyor, 25 Tab boyunca odak ders penceresinden çıkmıyor (arka plan `inert`).
- S14 Kısayollar: ana ekranda 1/2/Enter etkisiz; yazı alanında rakam yalnızca alana; Ctrl/Alt+rakam seçmiyor; "2" ikinci seçeneği seçip odaklıyor; seçenekteyken Enter kontrol ediyor; cevaptan önce Esc çıkıyor, sonra onay açıyor; onay açıkken rakam susuyor. Değiştiricisiz rakamlar ekran okuyucunun tarama kipinde okuyucuya gidiyor, sayfaya ulaşmıyor; tarayıcı kısayollarıyla (Ctrl/Cmd/Alt) çakışma yok. Girişte görünür açıklama satırı var. İskeletle uyumlu.
- Tasarım (değişmez 9): CSS dosyası değişmedi; kartlar canlı tekrar kartının işaretlemesi (`.card`, `size-12` simge kutusu, `.btn-primary`/`.btn`), yeni renk/font/gölge yok. Türkçe metinler ve gizlilik satırı (yanlış yapılan sorular, tekrar zamanları; v2'de gerçekten tutulan veriler) doğru.

Düzeltilenler (`b284f90`): (1) Uygulayıcının açık bıraktığı nokta gerçek bir kullanılabilirlik sorunuydu: ortanca uzunluktaki anlatımda (`o3-d4`) 390'da, en uzunda (`c9-d1`) 1440'ta bile panel açıkken KONTROL ET kaydırma alanının altında kalıyordu. Panel artık kendi içinde kayıyor (`min-h-0 overflow-y-auto`, negatif kenar + iç boşlukla yerleşim aynı, odak halkası kırpılmıyor); KONTROL ET hep görünür. Başlıkta odak varken ok tuşları paneli kaydırıyor, Tab sırası başlık → Kapat → KONTROL ET; axe 0. (2) Çıkış onayı "Derse dön" ya da Esc ile kapanınca odak `body`'ye düşüyordu (Dalga 1'den kalma, Esc kısayolu ile görünür oldu); artık DEVAM'a ya da soru başlığına dönüyor. (3) Tekrar kartı "Aralıklar 1, 3, 7 gün." diyordu, kod 21 günü de kullanıyor: "Aralıklar 1, 3, 7 ve 21 gün."

Açık kalanlar (yayını engellemez): eşleştirme düğmelerinde axe deneysel `label-content-name-mismatch` (görünen "1 UTG", ad "Terim 1: UTG. Eşlenmedi"; Dalga 0'dan beri, Dalga 3 dışı) ayrı bir işte düzeltilmeli; Enter basılı tutulunca native düğme tekrarı geri bildirimi hızla geçebilir (tarayıcı davranışı); `sonTekrar` yazılmaya devam ediyor (sonraki şema sürümünde kaldırılabilir); gerçek ekran okuyucuyla deneme yapılmadı.

## 2026-12-09 · Kapı O: Dalga 4 (poker alıştırmaları) · ONAY

KARAR: ONAY (Kapı N'den açık kalan bir erişilebilirlik maddesi Onay Ajanı tarafından düzeltildi, `69087b4`). Yayın: EVET. Ajan raporlara ve uygulayıcının denetim betiğine dayanmadan yeniden ölçtü: `tsc` temiz, vitest 827/827, statik derleme (`STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npm run build`) yeşil, `baglanti-tara` 24 sayfa 213 bağlantı 0 hata, `iskelet.py --kontrol` temiz, `denetle.mts` 1512 alıştırma / 870 betikli denetim 0 hata, `spotSec.mts`, `uret/outs.mts`, `uret/showdown.mts` `--kontrol` güncel. Uygulayıcının `kabul4.cjs`'i düzeltilmiş derlemede 88/88.

- **Poker sayıları (değişmez 8).** Ajan kendi Python el değerlendiricisini yazdı (projenin kodunu kullanmadan) ve 62 yeni alıştırmayı bağımsız hesapladı, 0 fark:
  - c8-d7 (11): her soruda görünmeyen 47/46 kart tek tek denendi; cevap ve gerekçedeki tamamlayan kart listesi birebir aynı (çakışan floş+kent outs'u bir kez sayılıyor: 9+8−2=15, 9+4−1=12).
  - o1-d6 (11): kazanan, 2 bölünen pot (board'u oynamak; aynı değerde beşli), 4 kicker kararı, el çeşidi sorusu ve "kendi kartından kaç tane" sorusu (aynı değerdeki bütün beşlilerde sayı tek); gerekçedeki iki beşli de doğru.
  - c8-m (10): fiyat (call / (pot + call)) ve rakip aralığı spot notundaki tanımdan yeniden kuruldu. Kombinasyon sayısı, hazır el oranı ve tam sayımla equity metindekiyle tam sayıya kadar aynı (ör. 457 kombinasyon, %75, %46,7 → "%47").
  - t6-m (10): fiyat aritmetiği ve `ranges.json` itme aralığına karşı Monte Carlo equity (6000 el, ±1,2 puan içinde); 10 kararın hepsi aynı.
  - t5-m ve c5-m (20): elin aralıkta olup olmadığı ve aralık yüzdeleri `ranges.json`'la aynı.
- **S11/5 konu uygunluğu.** Dört setin 40 spotunun hepsi okundu: c5-m herkes fold ettikten sonra açılış kararları (7'si HJ'den; tek koltukta yoğunlaşma kabul), c8-m turn all-in'e pot odds ile call/fold ("Pot odds" dersinin konusu), t5-m 6/10/15 BB push/fold, t6-m BB'den all-in'e call. Hepsi ünitenin konusunda; `dogrulamaGerekli` yok, gerekçe ve cevap spotun kendisi. Not: c8-m'de aynı başlık iki-üç kez geçiyor ("cep çiftiyle call?"); masa ve kartlar farklı, engel değil.
- **S13 ve değişmez 7: uygun.** El bitmiş (board 5 kart, 11 sorunun hepsi "El bitti, kartlar açıldı." ile başlıyor), hero yok; iki el sorunun konusu, kimsenin "rakibi" değil. Outs derslerinde rakip eli yok. Bütün spotların ve 577 elin S15 özetinde (726 metin) kahraman ve board dışında kart 0; masada rakip kartları kapalı çiziliyor.
- **S15 özeti.** Metin `replay()` çıktısıyla aynı: pot, call tutarı, sokak potları, "sen … açtın/ettin", birleşen fold'lar, ondalık virgül, "CO'dasın / BTN'desin". Masa etiketi = görünen satır (Playwright, c8-m ve t6-m'nin 20 spotu).
- **Kayıtlı kullanıcı.** Eski o1 ve c8 derslerini bitirmiş Dalga 3 kaydıyla harita ve ana ekran açıldı: kayıt bayt bayt aynı, o1-d6 ve c8-d7 "Açık", o1-k "Tamamlandı" kalıyor; `cheers:ogren:v1` ve `pd-*` değişmiyor, yazılan tek anahtar `v2`. Yüzde düşmesi beklenen, veri kaybı yok. `-m` düğümleri `zorunluMu` dışında: yüzdeye, öneriye, tekrar kutularına ve zayıf konulara girmiyor; ünitenin `-r` havuzu yalnızca `tur: "ders"` alıyor, spotlar karışmıyor.
- **Tasarım (değişmez 9).** CSS ve `layout.tsx` canlıyla aynı; yeni renk, font, gölge, yarıçap yok. Kart paneli mevcut `trainer`/`PlayingCard` ile kurulmuş.

**Fold koltuğu kontrastı: kabul, kayıtlı istisna.** axe 4.14 masada fold etmiş koltukların metnini işaretliyor (2,36:1 ve 3,91:1; spot başına 8–11 düğüm). Bu görünüm canlıdaki `PokerTable`'ın kendisi (`8bb0faf`, `opacity-45`), Kapı I kararıyla canlıya döndürüldü, Dalga 4 getirmedi. Değişmez 9 değiştirilmesini yasaklıyor. Kabul gerekçesi `role="img"` olması değil. Asıl gerekçe şu: soluk metnin taşıdığı bilgi (kim fold etti; fold edenin stack'i karar için gerekmez) hemen altındaki AA kontrastlı görünen özet satırında ve masanın erişilebilir adında tam olarak var. Soluklaştırma, oyuncunun elin dışında olduğunu gösteren bir durum işareti (WCAG 1.4.3 "incidental" kapsamına en yakın durum). Kapı ölçütü: axe'de 0 ihlal; tek istisna `PokerTable` içindeki `opacity-45` fold koltuğu düğümlerinin `color-contrast` sonucu. Başka her kontrast ihlali kapıyı kırmızı yapar. Değiştirmek ürün sahibinin tasarım kararıdır.

**S11'in 6 ünitede olmaması: yayını engellemez.** Düğümler isteğe bağlı tekrar; eksikliği kimseyi bir şeyden alıkoymuyor. Betikle doğrulanamayan spot yazmak değişmez 8'e aykırı olurdu. Plan S11/1 4/10 karşılandı; açık iş.

Düzeltilen (`69087b4`): Kapı N'den açık kalan WCAG 2.5.3. Eşleştirmede terim düğmesinin görünen metni "1 Fold", adı "Terim 1: Fold. Eşlenmedi" idi (axe `label-content-name-mismatch`, 5 düğüm). Ad artık "1 Fold. Eşlenmedi" (durum ve doğru/yanlış eki aynen). Numara rozetiyle terim arasına flex kapta çizilmeyen bir boşluk düğümü kondu. Eşleştirme ekranı 390 ve 1440'ta, seçimden önce ve sonra piksel piksel aynı; axe 0.

Açık kalanlar (yayını engellemez):
- S11, c6, c7, c9, c10, t3, t4'te yok (bu konularda betikle doğrulanabilir yeni spot üreticisi gerekir).
- Seviyesi seçilmemiş kayıtlı kullanıcının "şu anki ders"i yeni zorunlu derse (o1-d6) döner. Kilit yok, öneri kuralı gereği.
- Fold koltuğu kontrastı (yukarıdaki istisna).
- Gerçek ekran okuyucuyla deneme yapılmadı.

## 2026-12-09 · Kapı P: Turnuva kursu tasarımı · ONAY

KARAR: ONAY (düzeltmeler Onay Ajanı ve bağımsız ikinci uzman tarafından doğrudan `docs/poker-uzman/tasarim.md`'ye işlendi; bölüm 7 "Denetim düzeltmeleri"). Yayın: HAYIR (yalnızca tasarım belgesi; yayınlanacak kod yok). Adım 0 düzeltilmiş belgeyle başlayabilir.

Gerekçe:
- Ürün sahibinin isteği karşılanıyor: hesap alıştırması (gereken equity, başabaş fold, M, SPR, equity yüzdesi) yeni pistte yok; her ders tek karar ve "Hamlen?" senaryosu; "1–2 yıl / iyiyim" = seviye 6, ileri bölümden (Preflop ileri) başlar; kısa test tavanı 6 kimseyi ileri bölümün başından öteye yerleştirmiyor.
- Seviye derinliği: ileri bölüm (aralık/nut avantajı, kovalar, geometrik boyut, polarizasyon ve blocker'lı blöf, check-raise/overbet, ICM rolleri, PKO kapsama, satellite) 2 yıllık düzenli oyuncunun tipik bilgisinin üstünde. Temel bölüm (30 ders, 8–9 alıştırma) yeni başlayan için makul ve deneyimli kullanıcı için atlanıyor.
- Strateji denetimi: tasarımdaki bütün derslerin karar satırı ve tam metinli senaryoları okundu; 18 madde düzeltildi (fiyat ve SPR aritmetiği, BB istisnası, kısa stack açılış ve SB 15–20 BB stratejisi, backdoor'u yanlış sayılan örnek el, geometrik boyut kuralı ile örneğinin çelişkisi, kararı temsil etmeyen turn overbet örneği, lineer/polar 3-bet ölçütü, 4-bet value aralığı, düşük SPR'de underpair ile all-in yerine call, koltuğu eksik senaryolar, dayanaksız popülasyon iddiası, risk primi). Her biri `ogrenilenler.md`'ye ders olarak işlendi.
- Eksik profesyonel konular için 8 ders eklendi (t7-d8 ileri açılış boyutu ve canlı/online, t7-d9 BB savunma genişliği, t10-d9 check-raise'e karşı c-bet'çi, t10-d10 çok oyunculu pot, t10-d11 kısa stack postflop ve stop-and-go, t11-d12 river overbet'i, t16-d9 kendi geç kaydın ve yeniden giriş, t17-d11 canlı/online). Pist 20 ünite, 132 turnuva dersi (temel 30, ileri 102).
- Değişmez ihlali yok: kod değişmedi; kullanıcı kaydı korunuyor (emekli kimlikler yeniden kullanılmıyor, YENİDEN YAZ derslerinde alıştırma kimlikleri yenileniyor); rakip eli metinlerde yok; yeniden giriş dersi sorumlu oyun diliyle (bütçe, kayıp telafisi yok).

Açık sorulara kararlar (tasarım bölüm 6):
1. Ünite sınırı: KABUL, pist bazlı (turnuva 10–20, cash 10–14). Ürün sahibinin 2026-12-09 yazılı isteği iskelet brifinden yeni (ilke 3); yeni ünite kimlikleri kayıtta yok, geri alınabilir.
2. Kurulum placeholder/ipucu metni: KABUL, değişmez 9 için beklenen fark; koşul 390 ve 1440'ta yalnızca metin pikselleri değişir, satır sayısı artarsa metin kısaltılır. Ayrıca `seviyeOku`'da "iyi" kelime başında aranır, "iyi değilim" 6 vermez.
3. `stacklar` alanı: KABUL (veri alanı, görsel bileşen yok); mevcut spotlar bayt/piksel aynı kalır, doğrulayıcı ve test eklenir, karar stack farkına bağlıysa soru metninde de yazılır.
4. Değişmez 8a: KABUL, `ONAY-AJANI.md`'ye değişmez 8'in altına yorum olarak eklendi (5. koşul: popülasyon gözlemi her zaman "doğrulama gerekli").
5. Popülasyon iddiaları: gözlem dili + `dogrulamaGerekli: true` yeterli; t13-d11 kalır. Bağlam yazılır, "her zaman/asla" yok, tek dayanak buysa doğru cevap az riskli yön ve "kanıt varsa güncelle" cümlesi zorunlu; dayanaksız iddia yazılmaz.
6. ICM hesaplayıcısı: şimdi eklenmez; ICM soruları yön sorar, belirli ödül yapısına bağlı call/fold kararı `dogrulamaGerekli: true`. İleride yalnızca yazar iç denetimi için, testli olarak eklenebilir.
7. Taşınan t2 derslerinin tamamlama kaydı: taşınmaz (kayıt silinmiyor, değişmez 2 sağlanıyor; eş ad tablosunun kod yükü faydasından büyük).

Adım 0 ve yazar gruplarının kapısında ayrıca istenecek: `dogrula.ts` pist bazlı sınır testi; `stacklar` için mevcut spotların değişmediği kanıtı; Kurulum metni önce/sonra ekran görüntüsü; her ünite raporunda ikinci uzman örneklemi (ders başına ≥2 alıştırma) ve `tasarim.md` bölüm 7'deki "yazarlara ek kural"ın uygulandığı.

## 2026-12-09 · Adım 0 (turnuva haritası, kod, sözlük) · TASLAK, Onay Ajanı kapısı bekliyor

Uygulayan ajanın kanıt özeti (karar değildir; kapı Onay Ajanı'nındır). Ayrıntı: `docs/poker-uzman/tasarim.md` 5.1 ve 5.2 "Adım 0 sonrası yazar notu".
- Harita: turnuva pisti 20 ünite (o1, o2, t1, o3, o4, t3–t17), 132 turnuva dersi; t7–t17 "hazırlanıyor". Emekli kimlikler (`t1-d4`, `t2-*`, `t6-d1`, ünite `t2`) `iskelet.py`'de denetleniyor; negatif test kırmızıya düşürülerek denendi.
- İçerik: t2-d3/d5/d4 → t1-d6/d7/d8 mekanik taşındı; t1-d4 ve t6-d1 çıktı; hesap alıştırmalarına dokunulmadı (A grubu). `t6-m` aynen (iki spot `spotSec.mts`'de t6-d4'e ayrıldı).
- `dogrula.ts` pist sınırı pist bazlı (turnuva 10–20, cash 10–14), testli. `stacklar`: doğrulayıcı + test; mevcut 146 satır içi ve bağlı spotun masa verisi ve özeti önce/sonra bayt aynı.
- `seviyeOku`: "2 yıldır oynuyorum" → 6, "6 aydır" → 3, "iyiyim" → 6, "iyi değilim" 6 değil. Kısa test tavanı turnuva 6 (bugün bantlar 1, 3, 5; seviye 6 içeriği gelince 1, 3, 5, 6).
- Kurulum (değişmez 9, beklenen fark): ipucu metni tasarımdaki gibi; placeholder 390 px'te taştığı için "ör. “6”, “2 yıldır” ya da “orta seviyedeyim”" olarak kısaltıldı. 390x844 ve 1440x900 önce/sonra: fark yalnızca bu iki metin satırının pikselleri, sayfa boyu ve ipucu satır sayısı (390'da 2, 1440'ta 1) aynı. Seviye listesindeki ünite adları yeni haritadan gelir (içerik farkı; seviye 6–10 satırları uzadı).
- Kapılar: `tsc`, `vitest` (834), `iskelet.py --kontrol`, `denetle.mts`, statik derleme, `baglanti-tara` (0 hata) yeşil.
