# Poker uzmanı: öğrenme günlüğü

Turnuva kursu üzerinde çalışan uzman ajan her çalışmanın başında bu dosyayı okur, sonunda günceller (`.claude/skills/poker-turnuva-uzmani/SKILL.md`).

## 2026-12-09 · Ürün sahibinin geri bildirimi (2 yıllık turnuva oyuncusu)

- Mevcut turnuva pistini 1 yıllık bir turnuva oyuncusu zaten bilir; kurs ona yeni bir şey öğretmiyor.
- "Call için gereken equity nedir?" tipi hesap soruları istenmiyor: masada kimse equity hesaplamaz, genel mantık yeter.
- İstenen: pratik, uygulanabilir, profesyonel seviye bilgi. Board okuma, hangi board'da c-bet ve ne boyutta, oyuncu tiplerine (nit, maniac, calling station, …) karşı oyun, doğru polarizasyon, flop sonrası bucketing, ve listede olmayan daha birçok ileri konu.
- "İyiyim" diyen kullanıcı ileri bölümden başlamalı.
- Şimdilik yalnızca turnuva kursuna odaklanılacak.

## 2026-12-09 · Turnuva kursu tasarımı (uzmanın kendi notları)

Tasarım `docs/poker-uzman/tasarim.md`'de. Sonraki çalışmalarda kural olan maddeler:

- Ünite ve ders sınırları `tasarim.md`'dedir; bir dersin "Karar" satırı o dersin tek kararıdır, yazarken genişletme.
- t1–t6'daki 174 hesap alıştırmasının kaynağı aynı alışkanlıktı: kuralı öğretmek yerine kuralın arkasındaki aritmetiği sormak. Yeni soru yazarken kendine sor: "Bu soruyu bilen biri masada neyi farklı yapar?" Cevap yoksa soru yazılmaz.
- `sayi` yalnızca pratik sayılar için (stack kaç BB, efektif stack, el başında pot) ve ders başına en fazla 2.
- Strateji sayıları (boyut, sıklık) yalnızca "yaygın başlangıç noktası" diliyle ve yuvarlak değer ya da aralık olarak; seçenekler boyut sınıflarıdır. Popülasyon iddiaları gözlemdir, `dogrulamaGerekli: true`.
- Spot masası 6 koltuktur ve bugün herkese aynı stack'i çizer; farklı stack gerektiren senaryo `stacklar` alanı eklenene kadar seçmeli yazılır.
- Emekli ders kimlikleri (`t1-d4`, `t2-*`, `t6-d1`) bir daha kullanılmaz; yeniden yazılan derste alıştırma kimlikleri `b1`'den başlar (eski hata kayıtları yanlış soruya bağlanmasın).
- Kendi zayıflığım olarak fark ettiğim: örnek soru yazarken iki elin "yaklaşık eşit" çıkabileceği sıralama ve kartları kontrol etmeden seçmek (t6-d3 örneğinde ilk seçtiğim eller betiğin 3 puan kuralını geçmeyebilirdi). Betikle denetlenen her örnekte eli seçmeden önce betiğe sor.
- Kod okuma notu: `seviyeOku` metindeki ilk sayıyı seviye sayar; "2 yıldır oynuyorum" bugün seviye 2'ye düşer. Düzeltme önerisi tasarımın 3.3 bölümünde.

## 2026-12-09 · Bağımsız ikinci uzman denetimi (Kapı P)

Tasarımın denetiminde bulunan strateji hataları ve doğruları. Sonraki çalışmalarda kural:

- **Fiyat cümlesini toplamadan yazma.** BB savunmasında "potta 3,5 BB varken 1,2 BB" yazılmıştı (iki farklı açılış boyutu karışmış). Doğrusu: 2,2 BB açılışa karşı pot 4,7 BB (2,2 + 0,5 + 1 + 1), call 1,2 BB; min-raise'e karşı pot 4,5 BB, call 1 BB.
- **Kuralı istisnasız yazınca başka dersle çelişir.** "20–35 BB'de pozisyon dışında call etme" BB'yi de yasaklıyordu. BB potu kapatır ve fiyatı iyidir; kural esas olarak SB içindir. Her "asla/hiç" kuralında BB'yi, kısa stack'i ve çok oyunculu potu ayrıca düşün.
- **Kısa stack açılışı:** 12–20 BB'de ante'li yapıda min-raise ve open-jam birlikte kullanılır (güçlü eller min-raise/call, orta eller jam); 10–12 BB altı push/fold ağırlıklı. "12 BB altı her zaman push" fazla kesin.
- **SB 15–20 BB:** limp (limp-jam dahil) önemli bir araçtır; "SB'nin ana silahı all-in" yalnızca 10–15 BB için doğru genellemedir.
- **Push aralığı ve her şeyi call eden rakip:** aralık daralır ama ölü para yüzünden "yalnızca ortalamanın üstü" kadar dar değildir.
- **Backdoor sayımı:** örnek eli board'la kart kart karşılaştır. A♠K♣, 9♥8♥6♣'ta backdoor floş taşır (6♣); "backdoor'u yok" denecekse el A♠K♦ olmalı. A♣4♣ gibi nut backdoor floşlu eller OOP'de de küçük c-bet adayıdır; tek doğru "check" yazma.
- **Geometrik boyut:** turn boyutu, turn ve river'da potun aynı oranında bahisle stack'i bitirecek biçimde seçilir. Pot 12 / kalan 18 → yarım pot + yarım pot. Stack potun ~4 katıysa iki pot bahsi, ~1,5 katıysa iki yarım pot. "Çoğu turnuva stack'inde üçte iki" gibi genelleme uydurmadır.
- **Örnek kararı temsil etmeli:** turn overbet'inin koşulu rakibin tavanlı olması ve kartın nut'ları açana vermesidir. T♠9♠4♦ → J♣ BB'nin 87, Q8 çekişlerini de tamamlar; bu kötü örnektir. İyi örnek: K72r → A turn'ü (BB AK/AA'yı çoğunlukla 3-bet eder).
- **Lineer/polar 3-bet:** esas ölçüt flat seçeneğinin olup olmamasıdır (BB, derin BTN → polar; SB, kısa stack → lineer) ve rakibin 3-bet'e call eğilimi.
- **25–40 BB 4-bet all-in value aralığı:** yaygın başlangıç JJ+ ve AQ+; "QQ+, AK" bu derinlikte fazla dar.
- **Bluff catcher'ı blöfe çevirme:** düşük SPR'li 3-bet potunda underpair (99, T63) ile c-bet'e all-in yapınca ıskalamış büyük kartlar fold eder, yalnızca daha iyiler call eder. Doğrusu çoğunlukla call; fold ise en pahalı hata.
- **SPR'yi sözle verirken hesapla:** 35 BB, 8 BB'lik 3-bet potu → pot 17,5, kalan 27 (≈1,5 kat); "iki katı" yazılmıştı.
- **Senaryoda arkadaki koltuk:** kahraman CO'dayken BTN'nin durumu yazılmazsa karar eksik kalır. Ya kahramanı BTN'ye al ya da arkadakileri yaz.
- **Popülasyon iddiası:** dayanağı zayıf, ters de okunabilen iddia yazma ("küçük 3-bet'e değil büyük 3-bet'e fazla fold" çıkarıldı). Risk primi "en çok orta stack'te" değil, kapsayan stack'le karşılaşan orta stack'te en çok, kapsayan için en az.
- **Eksik bıraktığım profesyonel konular** (eklendi): ileri açılış boyutu ve canlı/online ayarı, koltuğa ve boyuta göre BB savunma genişliği, c-bet'ine check-raise gelince, çok oyunculu pot, kısa stack postflop ve stop-and-go, river overbet'i, kendi geç kaydın ve yeniden giriş (sorumlu oyun dili), canlı/online farkları. Yeni ünite tasarlarken kendine sor: "her sokak için hem bahis yapanın hem karşılık verenin kararı var mı?" (ilk taslak çoğunlukla BTN'nin, yani bahis yapanın tarafındaydı).
- **Tekrar eden zayıflık:** ayrıntılı yazdığım dersin örnek senaryosunu kararın koşullarına karşı sınamamak. Her örnekte üç kontrol: kartlar (renk, kent, backdoor), sayılar (topla), karar başka bir koltuğa bağlı mı.

## 2026-12-09 · Adım 0 uygulaması (uzmanın kendi notları)

- **Tasarımdaki kimliği koddan doğrula.** Tasarım 2.4, t6-d1'in spotunu "s10-BTN-A7o" diye yazmıştı; içerik dosyasındaki gerçek spot `s10-BTN-J7o`. Bir kimliği, spotu ya da sayıyı belgeden aktarmadan önce kaynağında (içerik JSON'u, hands.ts, drills.json) ara.
- **Ünite sırası değişince "gördüğün gibi" atıfları ters döner.** t2 içeriği t1'e taşınınca "“Pozisyon” ünitesinde gördüğün gibi" cümlesi, turnuva pistinde Pozisyon ünitesi artık sonra geldiği için yanlış oldu. Taşınan ya da yeri değişen her derste geriye atıfları pist sırasına göre yeniden oku; önkoşullar da aynı nedenle kayabilir (t2-d1'in `o3-d5` önkoşulu t1'de geçersiz).
- **Bir ders kaldırılınca rastgele seçimler de değişir.** `spotSec.mts` "masada karar" setini derslerde kullanılmayan spotlardan sabit tohumla seçer; t6-d1 kalkınca iki spot serbest kaldı ve t6-m değişecekti. Ders silerken ya da spot bağlarken bu türev seçimleri (spotSec, testteki sayılar) kontrol et; yazar grupları drills.json spotlarına `spotKimlik` ile bağlanmamalı, satır içi `spot` yazmalı (5.2 yazar notu).
- **Ekrana giren metni ölçerek yaz.** Tasarımdaki placeholder ("ör. “6”, “2 yıldır oynuyorum” ya da “orta seviyedeyim”") 390 px'te alanı aşıyordu (374 > 328 px). Görünen her yeni metni dar ekranda ölç; taşıyorsa anlamı koruyarak kısalt.
- **Paylaşılan testi içerikten bağımsız kur.** Gerçek içeriğe bağlı turnuva yerleştirme testleri, yazar grupları ileri üniteleri doldurunca kırılacaktı; testler ileri bölümü boş bir kopyada çalışacak biçimde yazıldı. Paralel çalışmayı hazırlarken "bu test, başka grup içerik ekleyince de yeşil kalır mı?" diye sor.

## 2026-12-10 · Ürün sahibi: hesap soruları hâlâ var

- Ürün sahibi canlı sitede hâlâ equity/outs hesap sorularıyla karşılaştı. Bu tür bütün sorular (H1–H5, `docs/poker-uzman/hap-bilgi.md`) bulunup silinecek ya da masa kararına çevrilecek. Sayı yalnızca yuvarlak hap bilgi olarak anlatımda geçer ("yarım pot bahse 3'te 1 yeter"), öğrenciden hesap istenmez. Bu kural turnuva ve cash/ortak bütün üniteler için geçerli.
