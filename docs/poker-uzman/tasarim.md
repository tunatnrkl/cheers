# Turnuva kursu tasarımı

Yazan: poker turnuva uzmanı ajanı (`.claude/skills/poker-turnuva-uzmani/SKILL.md`), 2026-12-09. Dal `claude/wizardly-meitner-ch8abk`, taban `12d35d2`.

Bu belge turnuva pistinin yeni haritasıdır: hangi mevcut ders kalır, hangisi yeniden yazılır ya da emekliye ayrılır; yeni ünite ve derslerin sınırları; seviye yerleştirmesi; içerik yazım kuralları; uygulama planı. İçerik yazan her ajan önce bu belgeye uyar (skill, "Her çalışmaya başlarken" 2. adım). Belge içerik JSON'u değildir; buradaki alıştırma örnekleri yazarlara yön vermek içindir, birebir kopyalanmaları zorunlu değildir ama doğru cevap ve gerekçe çizgisi korunur.

**Özet karar**

- Turnuva pisti 4 ortak + 16 turnuva ünitesi = **20 ünite**, **132 ders** (`tur: "ders"`). Temel bölüm (seviye 1–5) 5 turnuva ünitesi ve 30 ders; ileri bölüm (seviye 6–10) 11 ünite ve 102 ders. Ağırlık ileri bölümde (%77). (Kapı P denetiminde 8 ders eklendi ve 18 strateji maddesi düzeltildi; bkz. bölüm 7.)
- Mevcut t1–t6'nın 34 dersinden 18'i konu ve anlatımıyla **korunur** (yalnızca hesap alıştırmaları senaryoya çevrilir), 12'si **yeniden yazılır**, 4'ü **emekliye ayrılır** (silinir ya da birleştirilir). t2 ünitesi t1'e katılır.
- t1–t6'daki 574 alıştırmanın 174'ü hesap alıştırmasıdır (92'si doğrudan gereken equity, başabaş fold, aralığa karşı equity yüzdesi, M ya da SPR hesabı). Bunlar çıkarılır; yerlerine karar senaryosu gelir.
- "1–2 yıl turnuva oynuyorum / iyiyim" diyen kullanıcı **seviye 6**'dan, yani "Preflop ileri" ünitesinden başlar.
- Uygulama: önce tek ajanın yaptığı **Adım 0** (harita, kod ve sözlük), sonra dosya çakışmasız **4 paralel yazar grubu**, en sonda **birleştirme ve seviye testleri**.

---

## 1. Mevcut t1–t6 değerlendirmesi

### 1.1 Genel teşhis

Ürün sahibinin (2 yıllık turnuva oyuncusu) "bana hiçbir şey öğretmedi" tespiti doğru. Sayılarla:

| Ünite | Ders | Alıştırma (kontrol, tekrar, test dahil) | `sayi` | Hesap alıştırması* | Sorun |
|---|---|---|---|---|---|
| t1 Turnuva nedir | 5 | 75 | 26 | 26 | Sıra sayma, dakika hesabı, ödül payı farkı. Doğru ama hiçbir karar öğretmiyor. |
| t2 Stack'i ölçmek | 5 | 95 | 36 | 32 | M oranı (6 soru + kontrol + test), ortalama stack hesabı. Modern oyuncu M kullanmıyor. |
| t3 Derin stack | 6 | 86 | 27 | 28 | Başabaş fold ve gereken equity yüzdeleri; set ihtimali. Konular iyi, alıştırmalar hesap. |
| t4 Orta stack | 5 | 95 | 37 | 30 | Stack yüzdesi, SPR ve başabaş hesapları. Konular doğru seçilmiş. |
| t5 Push/fold | 7 | 107 | 18 | 19 | En iyi ünite: spot alıştırmaları betikle denetli. Hesaplar yalnızca süs. |
| t6 All-in'e call | 6 | 116 | 28 | 39 | Gereken equity dersi baştan sona hesap; aralığa karşı equity yüzdesi ezberi. |

\* Hesap alıştırması: denetimi `gerekenEquity`, `basabasFold`, `equityAraliga`, `mOrani`, `spr`, `oranYuzde`, `flopTutma`, `odul`, `ortalamaStack`, `carpim`, `bbErime`, `toplam`, `yuzde`, `aralikYuzde`, `pushYuzde`, `kombo` olan ya da denetimsiz `sayi` sorusu. "Stack kaç BB" (`bolum`, `bolumEsleme`), efektif stack (`efektif`), stack bölgesi (`bolge`) ve el başındaki pot (`antePot`) masada gerçekten yapılan pratik sayılardır; ders başına en fazla 2 tane kalabilir.

Asıl sorun hesapların varlığı değil, **kararın yerine geçmeleri**: t6-d1'i bitiren biri "SB 10 BB itti, call için %42,9 gerekir" der ama hangi ellerle call edeceğini söyleyemez. Yeni kural: hesap yalnızca anlatımda bir kuralın *neden* doğru olduğunu tek cümleyle gösterir; alıştırma her zaman "ne yaparsın?" sorusudur.

İkinci sorun **seviye**: t1–t6'nın tamamı, 1 yıl oynamış birinin zaten bildiği konulardır. Bunlar silinmez (gerçekten yeni başlayan için gerekli), ama kısalır ve deneyimli kullanıcı tarafından atlanır (bölüm 3).

### 1.2 Karar sözlüğü

- **KORU:** konu, anlatım ve hesap dışı alıştırmalar kalır. Tablodaki hesap alıştırmaları çıkarılır, yerine senaryo (spot ya da seçmeli) yazılır. Ders kimliği aynı kalır.
- **YENİDEN YAZ:** konu kalır, ders tek bir karar öğretecek biçimde anlatım ve alıştırmalarıyla yeniden yazılır. Ders kimliği aynı kalır (kullanıcının "tamamlandı" kaydı anlamını korur), **alıştırma kimlikleri yenilenir** (bölüm 5.3).
- **TAŞI:** içerik başka üniteye yeni kimlikle taşınır; eski kimlik emekliye ayrılır.
- **SİL / BİRLEŞTİR:** ders kalkar, kimliği emekliye ayrılır ve bir daha kullanılmaz.

### 1.3 Ders ders karar

Kolonlar: kimlik, başlık, karar, çıkarılacak hesap alıştırmaları (mevcut alıştırma kimliği: denetim türü), not.

**t1 · Turnuva nedir → "Turnuva temelleri"** (t2 buraya katılır)

| Ders | Karar | Çıkarılacak | Not |
|---|---|---|---|
| t1-d1 Turnuva ile cash farkı | KORU | a7, a10 (sıra sayma) | Yerine "elenme kalıcı, bu yüzden…" senaryosu. |
| t1-d2 Formatlar | KORU | a9 (giriş sayısı toplama) | |
| t1-d3 Blind seviyeleri | YENİDEN YAZ | a3, a8 (dakika), a5, a6, a9 (BB erimesi) | Yeni adı "Stack'i BB ile oku: blind, ante, seviye". t1-d4 ve t2-d1 buraya birleşir. "Kaç BB" (`bolum`) ve "el başında pot kaç BB" (`antePot`) en fazla ikişer soru kalır. |
| t1-d4 Ante ve BB ante | BİRLEŞTİR → t1-d3 | tümü | Emekli. Ante'nin özü (BB ante = el başında 2,5 BB, ölü para çalmayı değerli yapar) t1-d3'e iki cümle olarak girer. |
| t1-d5 Ödül yapısı | YENİDEN YAZ | a3, a5, a7, a8, a10 (pay farkı), a6 (yüzde), a9 | Yeni karar: "paranın çoğu üst sıralarda; min-cash için oynama". |
| t1-k, t1-r | YENİDEN YAZ | t1-k a6, a8, a9, a10; t1-r a2, a3, a5, a6, a7 | Yeni ders kapsamına göre. |

**t2 · Stack'i ölçmek** (ünite emekliye ayrılır)

| Ders | Karar | Not |
|---|---|---|
| t2-d1 Stack kaç BB | BİRLEŞTİR → t1-d3 | Emekli. o3-d5 "BB cinsinden düşünmek" ile neredeyse aynı içerik. |
| t2-d2 M oranı | SİL | Emekli. Bugünkü turnuva pratiği ve bütün yaygın çalışma araçları BB ile konuşur; M, Harrington dönemi ölçüsüdür. İki ölçü öğretmek kafa karıştırır, karar değiştirmez. "M oranı" terimi sözlükte kalır. |
| t2-d3 Efektif stack turnuvada | TAŞI → t1-d6 | KORU niteliğinde; a6, a9 (`toplam`) çıkar. Başlık "Efektif stack ve kapsama". |
| t2-d4 Ortalama stack ve aşamalar | TAŞI + YENİDEN YAZ → t1-d8 | `ortalamaStack`, `carpim` soruları çıkar. Yeni karar: "aşamayı tanı, önceliği seç". |
| t2-d5 Chip'in değeri sabit değil | TAŞI → t1-d7 | KORU niteliğinde; a3, a4, a8 çıkar. ICM ünitesinin sezgisel girişidir. |
| t2-k, t2-r, t2-t | SİL | Emekli. Seviye 1–2 testi kalkar; temel testleri o2-t ve o4-t yeter. |

**t3 · Derin stack oyunu → "Derin stack: açılış ve savunma"**

| Ders | Karar | Çıkarılacak | Not |
|---|---|---|---|
| t3-d1 Erken aşama planı | YENİDEN YAZ | a3, a5 (set ihtimali) | Karar: spekülatif eli pozisyonda ve derin rakibe karşı oyna. Set ihtimali anlatımda bir cümle kalabilir. |
| t3-d2 Turnuvada açılış aralıkları | KORU | a2 (aralık yüzdesi) | Range ve açılış spotları betikle denetli; iyi. |
| t3-d3 Turnuvada açılış boyutu | YENİDEN YAZ | a2, a3, a4, a9, a10 | Karar: her elle aynı boyut; SB'de ve kısa stack'te ayar. |
| t3-d4 Ante'li potta çalma | YENİDEN YAZ | a3, a4, a5, a8, a10 (başabaş fold) | Karar: kimin blind'ine karşı ne kadar geniş açılır. a7 spotu (t24) kalır. |
| t3-d5 Ante ile BB savunması | YENİDEN YAZ | a3, a4, a6 (gereken equity), a8, a11 (equity yüzdesi) | Karar: hangi el sınıflarıyla savunulur, hangileri fold. Gereken equity yalnızca "neden geniş" cümlesinde kalır. a9 spotu (t25) kalır. |
| t3-d6 3-bet'e kısa giriş | KORU | a4 (`toplam`), a3 (pot) isteğe bağlı | a8 spotu kalır. |
| t3-k, t3-r | YENİDEN YAZ | t3-k a3, a5, a8, a11; t3-r a2, a4, a6 | |

**t4 · Orta stack oyunu**

| Ders | Karar | Çıkarılacak | Not |
|---|---|---|---|
| t4-d1 Stack kısaldıkça ne değişir | KORU | a3, a4, a7 (implied odds katları) | |
| t4-d2 3-bet ya da fold | YENİDEN YAZ | a2, a6 (stack yüzdesi), a9, a4, a8 (pot) | Karar: 20–35 BB'de pozisyon dışında call yerine 3-bet ya da fold. Senaryo ağırlıklı. |
| t4-d3 Resteal: 3-bet all-in | KORU | a3, a5 (başabaş fold) | a8 spotu iyi. Konu ileri bölümde (t7-d3) derinleşir. |
| t4-d4 Açılışa call mı, all-in mi | KORU | a4, a5, a11 (SPR), a9 (equity yüzdesi, spot olarak kalabilir) | |
| t4-d5 Düşük SPR'de postflop | YENİDEN YAZ | a2, a4, a6 (SPR), a8 (gereken equity) | Karar: "pot ile kalan stack aşağı yukarı eşitse top pair ile oyundasın" göz kararı. a9 spotu (t26) kalır. |
| t4-k, t4-r, t4-t | YENİDEN YAZ | t4-k a2, a5, a7, a9, a10; t4-r a2, a4; t4-t a3, a5, a7, a10, a13, a16, a17, a18, a20 | t4-t "Turnuva seviye 3-4 testi" adı kalır. |

**t5 · Push/fold**

| Ders | Karar | Çıkarılacak | Not |
|---|---|---|---|
| t5-d1 Neden all-in ya da fold | KORU | a2, a5 (yüzde), a7 (SPR) | |
| t5-d2 Fold equity | YENİDEN YAZ | a3, a4 (başabaş), a6, a7 (gereken equity) | Karar: arkada kalan oyuncu ve rakibin call eğilimi push aralığını nasıl değiştirir. |
| t5-d3 10 BB: pozisyona göre push | KORU | a3 (push yüzdesi) | En iyi ders; spot, range, sıralama betikli. |
| t5-d4 6 BB ve altı | KORU | a1, a2, a3 | |
| t5-d5 15 BB: push mu, açılış mı | KORU | a2, a3, a4 | |
| t5-d6 SB'den BB'ye karşı | KORU | a2, a3, a10 | |
| t5-d7 Nash mantığı | KORU | — | Hesap yok, kavram dersi. |
| t5-k, t5-r, t5-m | KORU | t5-k a2; t5-r a1 | t5-m (masada karar) aynen kalır. |

**t6 · All-in'e call**

| Ders | Karar | Çıkarılacak | Not |
|---|---|---|---|
| t6-d1 Fiyat: gereken equity | SİL | tümü | Emekli. Baştan sona hesap dersi. "Fiyat ne kadar iyiyse call o kadar geniş" kuralı t6-d4 anlatımına bir paragraf olarak girer; a9, a10 spotları (callShove) t6-d4'e yeni kimlikle taşınabilir. |
| t6-d2 Rakibin itme aralığı | KORU | a3, a4 (yüzde ezberi) | Sıralama ve spotlar kalır. |
| t6-d3 Aralığa karşı equity | YENİDEN YAZ | a2, a3, a6, a7, a11 (equity yüzdesi seçmeli) | Yeni karar: "geniş aralığa karşı yüksek kart ve çift, dar aralığa karşı yalnızca çift ve güçlü as". `equitySirasi` ve `equityEnIyi` (sıralama, kullanıcı sayı görmez) kalır. |
| t6-d4 BB'den call | KORU | a2 | Spotlar (callShove) dersin özü. |
| t6-d5 Arkanda oyuncu varken | KORU | a2, a3 | |
| t6-d6 Açılışına all-in gelirse | YENİDEN YAZ | a2, a3, a4, a8 | Karar: rakibin resteal aralığını tahmin et, batık maliyeti unut. a7 spotu (t13) kalır. |
| t6-k, t6-r, t6-t, t6-m | YENİDEN YAZ (k, r, t), KORU (m) | t6-k a2, a3, a5, a9, a10; t6-r a1, a3, a4; t6-t a2, a4, a5, a6, a9, a11, a14, a15, a16, a17, a19 | t6-t adı "Turnuva seviye 5 testi" olur (t6 artık seviye 5). |

### 1.4 Hesap alıştırmaları nereye gider

- Hiçbir yere. Gereken equity, başabaş fold, M, SPR ve aralığa karşı equity **yüzdesi** soran alıştırma yeni pistte yoktur.
- Çıkarılan sorunun öğrettiği fikir korunur: ya anlatımda tek cümle ("BB ante'li potta min-raise'e karşı fiyat çok iyidir; bu yüzden savunma geniştir") ya da aynı fikri karara çeviren bir senaryo ("BTN 2,2 BB açtı, BB'desin, K♦4♣: fold / call / 3-bet").
- `sayi` tipi yalnızca masada gerçekten yapılan, betikle denetlenen pratik sayılar için kalır: stack kaç BB, efektif stack kaç BB, el başında pot kaç BB, "kaç BB'lik açılış". Ders başına en fazla 2.
- Denetimi betikte kalan türler (`gerekenEquity`, `basabasFold` …) silinmez; cash pisti kullanıyor ve spot denetimlerinde içeride kullanılıyor. Yalnızca turnuva içeriğinde alıştırma konusu olmaz.

---

## 2. Yeni turnuva pisti

### 2.1 Harita

Pist sırası (`iskelet.py` `PIST["turnuva"]["uniteler"]`):
`o1, o2, t1, o3, o4, t3, t4, t5, t6, t7, t8, t9, t10, t11, t12, t13, t14, t15, t16, t17`

| # | Ünite | Seviye | Ders | Kaynak | Seviye testi |
|---|---|---|---|---|---|
| 1 | o1 Kartlar ve eller (ortak) | 1 | 6 | değişmez | |
| 2 | o2 Masa ve el akışı (ortak) | 1 | 5 | değişmez | o2-t |
| 3 | **t1 Turnuva temelleri** | 1 | 7 | t1 + t2 | |
| 4 | o3 Pozisyon (ortak) | 2 | 5 | değişmez | |
| 5 | o4 Başlangıç elleri (ortak) | 3 | 5 | değişmez | o4-t |
| 6 | **t3 Derin stack: açılış ve savunma** | 3 | 6 | t3 | |
| 7 | **t4 Orta stack: 3-bet/fold ve resteal** | 4 | 5 | t4 | t4-t |
| 8 | **t5 Push/fold** | 5 | 7 | t5 | |
| 9 | **t6 All-in'e call** | 5 | 5 | t6 | t6-t |
| 10 | **t7 Preflop ileri: stack derinliğine göre** | 6 | 9 | yeni | |
| 11 | **t8 Blind'e karşı blind** | 6 | 6 | yeni | t8-t |
| 12 | **t9 Board okuma, c-bet ve boyut** | 7 | 10 | yeni | |
| 13 | **t10 Flop sonrası plan: kovalar ve flop oyunları** | 7 | 11 | yeni | t10-t |
| 14 | **t11 Turn ve river** | 8 | 12 | yeni | |
| 15 | **t12 3-bet potları ve 4-bet savaşları** | 8 | 7 | yeni | t12-t |
| 16 | **t13 Oyuncu tipleri ve sömürü** | 9 | 11 | yeni | |
| 17 | **t14 ICM pratikte ve balon** | 9 | 8 | yeni | t14-t |
| 18 | **t15 Final masası ve heads-up** | 10 | 8 | yeni | |
| 19 | **t16 PKO ve özel formatlar** | 10 | 9 | yeni | |
| 20 | **t17 Gelişim: sık hatalar, el analizi, zihinsel oyun** | 10 | 11 | yeni | t17-t (bitirme) |

Turnuvaya özgü: 16 ünite, 132 ders (temel 30, ileri 102). Ortak üniteler (21 ders) değişmez; cash pistini de taşırlar. Her ünitede ayrıca kontrol (`-k`) ve tekrar (`-r`) dersi vardır (iskelet otomatik üretir).

**Neden bu sıra.** Preflop ileri ve blind'e karşı blind ilk sırada: 2 yıllık oyuncunun en çok chip kaybettiği yer orta stack preflop kararlarıdır (flat, reshove, BvB) ve postflop'a ihtiyaç duymazlar. Sonra flop (board → c-bet → boyut → kova planı), sonra turn/river, sonra düşük SPR'li 3-bet potları (board okumayı varsayar). Oyuncu tipleri bütün sokakları bildikten sonra gelir, çünkü sömürü "neyi neye göre değiştirdiğini" bilmeyi gerektirir. ICM, final masası ve PKO en sonda: stratejinin üstüne ödül yapısı düzeltmesidir. Gelişim ünitesi kapanıştır.

**Ünite sayısı kısıtı.** `dogrula.ts` bugün pist başına 10–14 ünite ister (iskelet brifinden). Bu tasarım turnuva pistini 20 üniteye çıkarır; Adım 0'da sınır turnuva pisti için **10–20** yapılır, cash pisti 10–14 kalır (Kapı P kararı, bölüm 6/1). Onay Ajanı reddederse yedek plan: ileri bölümdeki yeni üniteler ikişer birleştirilir (t7+t8, t9+t10, t11+t12, t13, t14+t15, t16+t17 → 6 ünite; dersler ve sıraları aynı kalır, yalnızca ünite kimlikleri değişir). Yeni ünitelerin kimliği henüz kullanıcı kaydında olmadığı için bu kararın yazımdan **önce** verilmesi yeterlidir.

### 2.2 Uzman eklemeleri

Skill'deki listeye (board dokusu, aralık ve nut avantajı, c-bet ve boyut, oyuncu tipleri ve turnuva tipleri, polarizasyon ve blöf seçimi, bucketing, BvB, 3-bet potları ve 4/5-bet, stack derinliği ayarı, reshove, ICM pratik, balon ve FT, PKO, flat/reshove, delayed c-bet, probe, check-raise, turn barrel, river kalın value, popülasyon eğilimleri, sık hatalar, el gözden geçirme) ek olarak bu tasarımda bulunan konular:

1. Squeeze (t7-d5) ve squeeze boyutu.
2. Limp'e karşı izolasyon ve turnuvada limp eden oyuncu (t7-d6).
3. BB'de kısa stack savunması: call, rejam ya da fold (t7-d7).
4. Cold call / flat call'un turnuvadaki daralması (t7-d4).
5. Pozisyon dışında c-bet (t9-d9) ve çok oyunculu potta c-bet (t9-d10).
6. Slow play ile hızlı oynama ayrımı (t10-d8) ve donk bet'in neden nadir olduğu (t10-d7).
7. Turn kartı sınıfları (t11-d1), turn'de check-back ve pot kontrolü (t11-d3), turn'de stack planı (t11-d4), turn overbet'i (t11-d5).
8. River check-raise'e karşı oynamak (t11-d10) ve boyuta göre value/blöf dengesi (t11-d11).
9. 3-bet boyutu ve lineer/polar 3-bet aralığı (t12-d2), 3-bet blöf seçimi (t12-d4).
10. Oyuncu tipini HUD olmadan tanıma (t13-d1), balina (t13-d7), geç kayıt kısa stack'i (t13-d10).
11. Paraya girdikten hemen sonraki "kısa stack patlaması" (t14-d6), ICM'de postflop (t14-d7), ICM'de 3-bet (t14-d8).
12. Final masasına giden yol ve ladder (t15-d1, t15-d3), kısa elli masa (t15-d5), heads-up push/fold ve postflop (t15-d6–d8).
13. Kapsanan oyuncu olarak PKO (t16-d4), satellite balonu (t16-d7), turbo ve hyper yapılar (t16-d8).
14. Sonuç odaklı düşünme ve varyans (t17-d8), çalışma planı (t17-d10).
15. Kapı P denetiminde eklenenler: ileri açılış boyutu ve canlı/online ayarı (t7-d8), BB savunma genişliği (t7-d9), c-bet'ine check-raise gelince (t10-d9), çok oyunculu potta flop sonrası (t10-d10), kısa stack postflop ve stop-and-go (t10-d11), river overbet'i ve overbet'e karşı (t11-d12), kendi geç kaydın ve yeniden giriş kararı (t16-d9), canlı ve online farkları (t17-d11).

### 2.3 Ortak varsayımlar (bütün turnuva derslerinde)

Aksi yazılmadıkça: BB ante 1 BB (el başında pot 2,5 BB); açılış 2–2,3 BB; ICM yok (t14'e kadar); masa spotta 6 koltukla çizilir (UTG, HJ, CO, BTN, SB, BB; 8–9 kişilik masadaki erken koltuklar "UTG" ile temsil edilir); stack'ler efektif BB'dir. Varsayım her soru metninde kısaca tekrar edilir ("Turnuva, BB ante, 30 BB efektif").

Her dersin yazımında üslup şablonu (skill): **kural → neden (1–3 cümle) → ne zaman bozulur → masada örnek.** Aşağıdaki "Alıştırma örneği" satırları yazara verilen bir senaryodur; tam metin, seçenekler, doğru cevap ve kısa gerekçe içerir.

### 2.4 Temel bölüm (seviye 1–5): kısa, hızlı geçilebilir

Temel bölüm yeni başlayan için tamdır, deneyimli kullanıcı için atlanır. Yazım ilkesi: her derste 8–9 alıştırma (alt sınır 8), anlatım 2–3 paragraf; hesap yok.

#### t1 · Turnuva temelleri (seviye 1) · 7 ders

Özet: "Turnuvayı cash'ten ayıran ne, stack'i nasıl ölçersin, ödül nereye gider, chip neden eşit değer taşımaz."

**t1-d1 · Turnuva ile cash farkı** (sv 1, KORU)
- Karar: elenme kalıcıdır ve blind'ler artar; bu yüzden turnuvada hem chip toplamak hem hayatta kalmak gerekir.
- İçerik: chip geri alınamaz, eklenemez · blind'ler oynamasan da stack'i eritir · ödül sıralamaya göre dağılır.
- Alıştırma (seçmeli): "Cash oyununda 100 BB ile yazı-tura bir all-in'i rahatça kabul eden bir oyuncu, turnuvanın ilk saatinde aynı all-in'e neden daha temkinli bakar?" Seçenekler: (A) Turnuvada elenirsen o turnuvaya chip ekleyemezsin; hata kalıcıdır ✓ (B) Turnuva chip'inin değeri yoktur (C) Turnuvada kartlar farklı dağıtılır. Neden: cash'te stack yenilenebilir, turnuvada elenmek oyunun sonudur.

**t1-d2 · Formatlar** (sv 1, KORU)
- Karar: formatı tanı; re-entry'de geç kayıt sonrası oyun freezeout'a döner.
- İçerik: freezeout, re-entry, sit & go, MTT · geç kayıt · turbo ve PKO'nun adı geçer (ayrıntısı t16).
- Alıştırma (seçmeli): "Re-entry turnuvasında geç kayıt bitti ve 12 BB'ye düştün. Hangisi doğru?" (A) Artık elenirsen turnuva biter; oyun freezeout gibidir ✓ (B) Elenirsen geç kayıt yeniden açılır (C) Stack'in otomatik yenilenir.

**t1-d3 · Stack'i BB ile oku: blind, ante, seviye** (sv 1, YENİDEN YAZ; t1-d4 ve t2-d1 birleşir)
- Karar: her kararı chip değil BB ile ver; BB ante el başındaki potu 2,5 BB'ye çıkarır ve çalmayı değerli yapar.
- İçerik: chip / BB · seviye artınca BB sayın kendiliğinden azalır (yön, hesap yok) · BB ante tek ödemedir, ölü paradır · bölgeler: derin 40+, orta 20–40, kısa 20'nin altı.
- Alıştırma (sayı, `bolum`): "Blind'ler 1.000 / 2.000, BB ante 2.000. Stack'in 50.000 chip. Kaç BB'n var?" Doğru: 25. Neden: 50.000 / 2.000. Ante BB'ye eklenmez.

**t1-d5 · Ödül yapısı: para üst sıralarda** (sv 1, YENİDEN YAZ)
- Karar: min-cash için değil, üst sıralar için oyna; ödül basamakları finale doğru büyür.
- İçerik: girişlerin kabaca onda biri ile beşte biri arası paraya girer (mevcut anlatımdaki aralık korunur) · min-cash ödül havuzunun küçük bir payıdır, büyük paylar final masasındadır · balon kavramı.
- Alıştırma (seçmeli): "Paraya 2 kişi kaldı. 45 BB ile masanın ikinci büyük stack'isin; masada 6 ve 8 BB'lik iki kısa stack var. Planın?" (A) Her eli fold edip paraya girmeyi beklemek (B) Kısa stack'lerin sıkıştığını bilerek açılışlarını sürdürmek, seni kapsayan tek stack'le gereksiz çatışmadan kaçınmak ✓ (C) Her elde all-in. Neden: balonda baskı kurabilen stack'sin; ayrıntısı ICM ünitesinde.

**t1-d6 · Efektif stack ve kapsama** (sv 1, TAŞI ← t2-d3)
- Karar: bir elde riskteki miktar küçük stack'tir; seni kapsayan rakip turnuvanı bitirebilir, senin kapsadığın bitiremez.
- İçerik: efektif stack · kapsamak (cover) · çok oyunculu all-in'de en fazla kayıp.
- Alıştırma (seçmeli): "Sen 22 BB'sin. BTN'de 60 BB'lik, SB'de 12 BB'lik oyuncu var. Hangisine karşı kaybettiğin bir all-in turnuvanı bitirir?" (A) BTN ✓ (B) SB (C) İkisi de.

**t1-d7 · Chip'in değeri sabit değil** (sv 1, TAŞI ← t2-d5)
- Karar: turnuvada kaybedilen chip kazanılandan daha değerlidir; bu yüzden yazı-tura riskler ödül yaklaştıkça kötüleşir.
- İçerik: ödül sıraya göre · iki katı chip iki katı para değil · etkinin en küçük olduğu an (başlangıç, heads-up).
- Alıştırma (seçmeli): "Balonda 20 BB'n var. Bir elde %50 ihtimalle 40 BB'ye çıkacak, %50 ihtimalle eleneceksin. Hangisi doğru?" (A) Chip olarak başabaş ama ödül olarak kötü bir anlaşma ✓ (B) Tam başabaş (C) Çok kârlı.

**t1-d8 · Aşamalar: erken, orta, geç ve balon** (sv 1, TAŞI + YENİDEN YAZ ← t2-d4)
- Karar: aşamayı ortalama stack'in BB değeri ve paraya uzaklıkla tanı; önceliği aşamaya göre seç.
- İçerik: erken (derin, pozisyonla el seç) · orta (ante, çalma ve resteal) · geç ve balon (stack baskısı, ICM) · final masası.
- Alıştırma (seçmeli): "Ortalama stack 22 BB, paraya 40 kişi var, blind'ler hızla artıyor. Önceliğin?" (A) Spekülatif ellerle ucuz flop görmek (B) Ante'li potları çalmak ve geç açılışlara resteal ✓ (C) Paraya girene kadar hiç el oynamamak.

#### t3 · Derin stack: açılış ve savunma (seviye 3) · 6 ders

**t3-d1 · Erken aşama planı** (sv 3, YENİDEN YAZ)
- Karar: derin stack'te spekülatif elleri (küçük çift, suited connector) pozisyonda ve derin rakibe karşı oyna; kısa rakibe karşı oynama.
- İçerik: kazancın kaynağı rakibin stack'idir · pozisyon dışında spekülatif el zayıflar · erken aşamada büyük potu tek çiftle şişirme.
- Alıştırma (spot): "Turnuva, BB ante, 100 BB efektif. HJ 2,2 BB açtı. BTN'desin, 5♣5♦. Hamlen?" Seçenekler: Fold / Call / 3-bet 7 BB. Doğru: Call. Kabul edilebilir: Fold. `dogrulamaGerekli: true` (arkada iki blind varken BTN'de küçük çift call/3-bet/fold karışık bir karardır). Neden: derin, pozisyonda, açan da derin; set yaparsan büyük pot kazanma şansı var. Yanılgı: "küçük çift her zaman 3-bet ya da fold".

**t3-d2 · Turnuvada açılış aralıkları** (sv 3, KORU)
- Karar: herkes fold ettiğinde koltuğa göre açılış aralığı; geç pozisyonda genişler.
- İçerik: mevcut anlatım · Cheers'ın yaklaşık çalışma aralıkları · sınırdaki eller.
- Alıştırma (spot, `acilis`): "Turnuva, BB ante, 50 BB. CO'dasın, herkes sana kadar fold etti. A♣9♦. Hamlen?" Fold / Aç 2,2 BB. Doğru: aç (mevcut a10 aynen).

**t3-d3 · Açılış boyutu** (sv 3, YENİDEN YAZ)
- Karar: aynı koltukta her elle aynı boyutta aç; 2–2,3 BB yaygın başlangıçtır. Boyutu stack ve koltuk değiştirir, el gücü değiştirmez.
- İçerik: büyük açılış eli ele verir · kısa stack'te (20 BB altı) min-raise'e iner · SB'nin boyutu ayrı konu (t8) · ne zaman bozulur: blind'lerin çok call ettiği masalarda (canlı turnuvada sık) boyut bütün aralık için biraz büyür; ayrıntısı "Açılış boyutu ileri" dersinde.
- Alıştırma (seçmeli): "Masada herkes 2,2 BB açıyor. CO'dasın, 50 BB, A♠A♦. Açılışın?" (A) 2,2 BB ✓ (B) 4 BB, çünkü elim güçlü (C) Limp, tuzak için. Yanılgı: güçlü elle büyük açmak; rakipler bunu kısa sürede okur.

**t3-d4 · Ante'li potta çalma** (sv 3, YENİDEN YAZ)
- Karar: ante varken geç pozisyondan geniş aç; genişliği blind'lerdeki oyuncular belirler.
- İçerik: ölü para açılışı değerli yapar · sıkı blind'ler → daha geniş · çok savunan ya da 3-bet'çi blind'ler → daha dar ve daha değerli eller · kısa stack blind (10–15 BB) arkanda → rejam'a call edebileceğin ellerle aç.
- Alıştırma (spot, t24 korunur) ve ek seçmeli: "BTN'desin, 35 BB. BB her açılışa sık 3-bet yapan agresif bir oyuncu. Açılış aralığını nasıl ayarlarsın?" (A) Genişletirim (B) Biraz daraltır, 3-bet'e devam edebileceğim elleri tercih ederim ✓ (C) Hiç açmam.

**t3-d5 · BB savunması** (sv 3, YENİDEN YAZ)
- Karar: BB ante'li potta geç pozisyonun min-raise'ine karşı çok geniş savun; erken pozisyona karşı daralt. Fold edilenler: kopuk, düşük offsuit eller; erken pozisyona karşı ayrıca zayıf offsuit as ve papazlar (domine olanlar).
- İçerik: fiyat neden iyi (tek cümle: 2,2 BB'lik açılışa karşı potta 4,7 BB varken 1,2 BB ödeyerek görüyorsun; 2,2 + 0,5 + 1 + 1 = 4,7) · suited ve bağlantılı eller oynanabilir · açanın koltuğu aralığı belirler.
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. UTG 2,2 BB açtı, herkes fold etti. BB'desin, K♦4♣. Hamlen?" Fold / Call / 3-bet. Doğru: Fold. Neden: UTG'nin dar aralığına karşı K4o çoğu zaman domine; t25'teki BTN'e karşı aynı el call'dur. İki soru birlikte verilir.

**t3-d6 · 3-bet'e kısa giriş** (sv 3, KORU)
- Karar: 3-bet'in iki amacı (value, fold equity); derin stack'te value ve blöf 3-bet'i ayır.
- İçerik ve alıştırma: mevcut; a8 spotu kalır.

#### t4 · Orta stack: 3-bet/fold ve resteal (seviye 4) · 5 ders

**t4-d1 · Stack kısaldıkça ne değişir** (sv 4, KORU)
- Karar: 20–40 BB'de spekülatif eller değer kaybeder, yüksek kartlar ve as'lı eller kazanır.
- Alıştırma (spot): "Turnuva, BB ante, 30 BB efektif. CO 2,2 BB açtı. BTN'desin, 6♥5♥. Hamlen?" Fold / Call / 3-bet. Doğru: Fold. Kabul edilebilir: Call. `dogrulamaGerekli: true` (masaya göre karışık karar). Neden: 30 BB'de set ya da kent yapınca kazanılacak stack küçük.

**t4-d2 · 3-bet ya da fold** (sv 4, YENİDEN YAZ)
- Karar: 20–35 BB'de pozisyon dışında açılışa call etme; 3-bet ya da fold. İstisna BB'dir: potu kapatır ve fiyatı çok iyidir, geniş call eder ("BB savunması" dersi). Kural en çok SB için geçerlidir.
- İçerik: pozisyon dışında call → arkadan squeeze, sonra zor flop · 3-bet/fold ucuz, 3-bet/all-in güçlü ellerle · SB'de özellikle.
- Alıştırma (spot): "Turnuva, BB ante, 28 BB efektif. BTN 2,2 BB açtı. SB'desin, A♠J♦. Hamlen?" Fold / Call / 3-bet 7 BB / All-in. Doğru: 3-bet 7 BB. Kabul edilebilir: All-in. Neden: SB'den call hem BB'yi hem pozisyonsuz postflop'u davet eder.

**t4-d3 · Resteal: 3-bet all-in** (sv 4, KORU)
- Karar: 15–25 BB'de geç pozisyon açılışına all-in; aday eller fold equity ve makul equity taşıyanlar.
- Alıştırma: mevcut a8 spotu (sık açan BTN, SB 18 BB).

**t4-d4 · Açılışa call mı, all-in mi** (sv 4, KORU)
- Karar: stack ve koltuğa göre call ile all-in'i karşılaştır; 20 BB altına inince all-in doğal seçenek olur.
- Alıştırma: mevcut a9 spotu.

**t4-d5 · Düşük SPR'de postflop** (sv 4, YENİDEN YAZ)
- Karar: flop'ta kalan stack potla aşağı yukarı aynıysa top pair ve güçlü draw ile stack'i koymaya hazırsın; hesap gerekmez, göz kararı yeter.
- İçerik: SPR'nin anlamı tek cümle · düşük SPR'de fold etmek çoğu zaman en pahalı hata · yüksek SPR'de aynı el temkinli.
- Alıştırma (seçmeli): "3-bet potu, flop'ta potta 14 BB, senin 12 BB'n kaldı. Flop K♣8♦3♠, elinde A♥K♠. Rakip check etti. Planın?" (A) Check edip pot kontrolü (B) Bahis yapıp all-in'e hazır olmak ✓ (C) Rakip bahis yaparsa fold. Ve t26 spotu kalır.

#### t5 · Push/fold (seviye 5) · 7 ders

Dersler aynı kalır (bkz. 1.3). Yeniden yazılan tek ders:

**t5-d2 · Fold equity** (sv 5, YENİDEN YAZ)
- Karar: push aralığını iki şey genişletir: arkanda az oyuncu kalması ve rakiplerin sık fold etmesi. Rakip her şeyi call ediyorsa aralığı, call edildiğinde de yeterli equity'si olan ellere daralt (ölü para yüzünden sanıldığı kadar dar değildir).
- İçerik: all-in'in iki kazanma yolu · koltuk ilerledikçe fold equity artar · call eğilimli rakibe karşı aralık daralır ve güçlenir · stack çok kısalınca fold equity kalmaz.
- Alıştırma (seçmeli): "Turnuva, BB ante, 10 BB. SB'desin, herkes fold etti. BB'deki oyuncu neredeyse her all-in'e call ediyor. Elin 7♠4♦. Hamlen?" (A) All-in (B) Fold ✓ (C) Min-raise. Neden: fold equity yokken push'un değeri elin gücüne kalır; 74o ortalamanın altında.

Diğer t5 derslerine örnek (hesap yerine): t5-d4 için "Turnuva, BB ante, herkesin 5 BB'si var. BTN'desin, herkes fold etti. Q♣6♦. Hamlen?" (spot, `push`, Cheers'ın 6 BB aralığından ve sınır dışında bir el seçilir; betik doğrular).

#### t6 · All-in'e call (seviye 5) · 5 ders

**t6-d2 · Rakibin itme aralığı** (sv 5, KORU) — yüzde ezberi soruları çıkar; sıralama ve spotlar kalır.

**t6-d3 · Hangi el hangi aralığa karşı iyi** (sv 5, YENİDEN YAZ)
- Karar: geniş push aralığına karşı yüksek kartlı eller ve her çift call edilir; dar aralığa karşı yalnızca orta-üst çiftler ve güçlü as'lar.
- İçerik: aralık daraldıkça zayıf as'lar ve broadway'ler domine olur · küçük çift geniş aralığa karşı iyi, dar aralığa karşı yazı-tura · rakibin koltuğu ve stack'i aralığı söyler.
- Alıştırma (sıralama, `equitySirasi`): "SB 10 BB ile itti (geniş aralık). Bu elleri, bu aralığa karşı güçten zayıfa sırala: A♥K♣ · 7♣7♦ · K♠9♦ · 8♦3♣". Betik sırayı denetler (komşu eller en az 3 puan aralıklı olmalı; tutmazsa yazar eli değiştirir); kullanıcı sayı görmez. Yanılgı: "as'lı her el call".

**t6-d4 · BB'den call** (sv 5, KORU) — t6-d1'in "fiyat ne kadar iyiyse call o kadar geniş" kuralı anlatıma bir paragraf olarak eklenir; t6-d1'in iki callShove spotu (s6-SB-33, s10-BTN-A7o) yeni alıştırma kimliğiyle buraya taşınabilir.

**t6-d5 · Arkanda oyuncu varken** (sv 5, KORU)

**t6-d6 · Açılışına all-in gelirse** (sv 5, YENİDEN YAZ)
- Karar: açılış için koyduğun chip batık maliyettir; kararı rakibin resteal aralığı ve elinin o aralığa karşı durumu verir.
- İçerik: sık resteal yapan → call aralığı genişler · sıkı oyuncunun all-in'i → yalnızca güçlü eller · arkada BB varken daha dar.
- Alıştırma: mevcut t13 spotu (HJ 2,2 açtın, SB 14 BB all-in, 88) ve seçmeli: "Çok sıkı bir oyuncu SB'den 20 BB all-in yaptı; BTN'den 2,2 BB açmıştın, elin A♦T♣. Hamlen?" (A) Call (B) Fold ✓. Neden: sıkı oyuncunun all-in aralığına karşı AT çoğunlukla domine.

### 2.5 İleri bölüm (seviye 6–10)

Yazım ilkesi: her derste 10–12 alıştırma; en az 4'ü karar senaryosu (`spot` ya da senaryolu `secmeli`), en az 1 `dogruYanlis` (kural ve istisnası), en az 1 `eslestirme` ya da `siralama`. Anlatım 3–4 paragraf: kural, neden, ne zaman bozulur, masada örnek.

Varsayılan postflop senaryosu (aksi yazılmadıkça): "Turnuva, BB ante, 35 BB efektif. BTN 2,2 BB açtı, SB fold, BB call etti." Pot flop'ta 5,9 BB (2,2 + 2,2 + 0,5 SB + 1 ante). Spot aksiyonu: `["BTN r2.2", "SB f", "BB c", "F …", "BB x"]`.

#### t7 · Preflop ileri: stack derinliğine göre (seviye 6) · 9 ders

Özet: "Aynı el 60, 30 ve 18 BB'de farklı oynanır: açılış, flat, 3-bet, reshove, squeeze, izolasyon."

**t7-d1 · Stack derinliği haritası** (sv 6)
- Karar: elin değil stack'in hangi araçları kullanabileceğini belirlediğini bil: 40+ BB açılış/flat/küçük 3-bet; 25–40 BB 3-bet/fold ve 3-bet/all-in, flat daralır; 15–25 BB reshove bölgesi; 12–20 BB arası açılışta min-raise ve open-jam birlikte kullanılır; 10–12 BB civarı ve altı push/fold ağırlıklı.
- İçerik: her bölgede "rakibe ne yaptırmak istiyorum?" · aynı elin üç bölgede üç hamlesi (A♦J♣ örneği) · bölge sınırları yumuşaktır, ante ve rakip değiştirir.
- Alıştırma (spot): "Turnuva, BB ante, 20 BB efektif. CO 2,1 BB açtı. BTN'desin, A♦J♣. Hamlen?" Fold / Call / 3-bet 5 BB / All-in. Doğru: All-in. Kabul edilebilir: Call. Neden: 20 BB'de küçük 3-bet'ten sonra fold edemezsin, call ise pozisyonda zor SPR bırakır; all-in fold equity'yi ve AJ'nin equity'sini birlikte kullanır. Yanılgı: "AJ güçlü, 3-bet küçük yapıp bakarım".

**t7-d2 · Kısa stack'te açılış: arkandaki all-in'leri hesaba kat** (sv 6)
- Karar: 15–25 BB'de açarken arkadaki reshove yapabilecek stack'leri düşün; açıp all-in'e fold edeceğin eller çok olmasın. 12–20 BB'de güçlü eller min-raise (all-in'e call için), orta eller ve arkada sık reshove eden stack'ler varken open-jam; 10–12 BB civarı ve altında açılış çoğunlukla push'tur.
- İçerik: aç-fold'un maliyeti · arkada 10–20 BB'lik agresif stack'ler → aralık daralır, değer ağırlıklı olur · arkada derin ve pasif oyuncular → normal aralık.
- Alıştırma (seçmeli): "Turnuva, BB ante. HJ'desin, 22 BB, herkes fold etti. Arkanda CO 15 BB, BTN 14 BB ve SB 18 BB; üçü de açılışlara sık all-in yapıyor. Elin Q♠9♦. Hamlen?" (A) Fold ✓ (B) 2 BB açmak (C) All-in. Neden: bu el all-in'e call edemez; sık reshove eden üç stack'in önünde açılış çoğu zaman fold'la biter.

**t7-d3 · Reshove (3-bet all-in) aralığı** (sv 6)
- Karar: 15–25 BB'de geç pozisyon açılışına all-in; adaylar fold equity + makul equity taşıyan eller (orta çiftler, as'lı eller, güçlü broadway); açan ne kadar geç ve geniş ise aralık o kadar geniş.
- İçerik: kimin açılışına (UTG'ye dar, BTN'ye geniş) · hangi eller (call edilince ezilmeyenler) · açanın stack'i (kısa açan "committed"dır, fold etmez) · çok güçlü eller de jam'ler, tuzak az.
- Alıştırma (spot): "Turnuva, BB ante. BTN 2,1 BB açtı (40 BB, sık açan). SB'desin, 18 BB, 7♠7♥. Hamlen?" Fold / Call / All-in. Doğru: All-in.

**t7-d4 · Flat call: kim, nereden, ne zaman** (sv 6)
- Karar: turnuvada açılışa cold call en çok BB'den ve BTN'den yapılır; CO ve HJ'den flat arkadaki blind'lerin squeeze'ine açıktır, 3-bet ya da fold tercih edilir. 25 BB altında flat (BB hariç) neredeyse kalkar.
- İçerik: flat'in iki koşulu (pozisyon ve arkada az oyuncu) · squeeze riski · flat aralığı: suited broadway, orta çiftler; offsuit zayıf as değil.
- Alıştırma (spot): "Turnuva, BB ante, 35 BB efektif. HJ 2,2 BB açtı. CO'dasın, 9♠9♦. Hamlen?" Fold / Call / 3-bet 5,5 BB / All-in. Doğru: 3-bet 5,5 BB. Kabul edilebilir: Call. `dogrulamaGerekli: true`. Neden: arkanda BTN ve iki blind var; flat squeeze'e açık, 3-bet inisiyatif ve fold equity verir.

**t7-d5 · Squeeze** (sv 6)
- Karar: açılış ve call'dan sonra yapılan 3-bet; call edenin aralığı tavanlı olduğu için fold equity yüksektir. 25 BB civarı ve altında squeeze çoğunlukla all-in'dir; derinde boyut tek açılışa 3-bet'ten büyüktür (yaygın başlangıç: her call eden için yaklaşık bir açılış kadar ekle).
- İçerik: tavanlı aralık · aday eller (as'lı suited, orta çiftler, güçlü broadway) · açan sıkıysa ve call eden tuzakçıysa dikkat.
- Alıştırma (spot): "Turnuva, BB ante. CO 2,2 BB açtı (35 BB), BTN call etti (40 BB). SB'desin, 24 BB, A♠5♠. Hamlen?" Fold / Call / All-in. Doğru: All-in. Neden: iki rakip de çoğunlukla fold etmek zorunda; potta zaten yaklaşık 7 BB var; A5s call edilince bile oynanabilir.

**t7-d6 · Limp'e karşı izolasyon** (sv 6)
- Karar: zayıf oyuncunun limp'ini pozisyondan büyük raise ile izole et; yaygın başlangıç: 3–4 BB + limp eden başına 1 BB. Değerli ellerle izole et, çöp ellerle değil.
- İçerik: limp-call eden pasif oyuncuya value · pozisyon şart · blind'ler arkada · kısa stack limp'i (10 BB altı limp genellikle limp-jam olabilir, dikkat).
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. UTG'deki zayıf oyuncu limp etti, herkes sana kadar fold etti. BTN'desin, K♣J♦. Hamlen?" Fold / Limp / Raise 5 BB. Doğru: Raise 5 BB.

**t7-d7 · BB'de kısa stack: call, rejam ya da fold** (sv 6)
- Karar: BB'de 12–20 BB ile geç pozisyon açılışına karşı rejam geniştir; call suited ve bağlantılı ellerle; fold domine olan offsuit ellerle.
- İçerik: BB'nin fiyat avantajı · rejam'ın fold equity'si · call'dan sonra düşük SPR planı.
- Alıştırma (spot): "Turnuva, BB ante. BTN 2 BB açtı (geniş açan). BB'desin, 14 BB, K♥8♣. Hamlen?" Fold / Call / All-in. Doğru: All-in. Kabul edilebilir: Call.

**t7-d8 · Açılış boyutu ileri: koltuk, stack ve masa** (sv 6, Kapı P eki)
- Karar: BB ante'li yapıda varsayılan açılış 2–2,3 BB'dir; boyutu el değil koşullar değiştirir: derin stack ve erken aşamada biraz büyük (2,3–2,5 BB civarı), 20 BB altında min-raise, SB'de ayrı plan ("Blind'e karşı blind" ünitesi), blind'lerin çok call ettiği masada (canlı düşük limitte sık) bütün aralıkla daha büyük (2,5–3 BB civarı).
- İçerik: küçük açılış neden ante'li yapıda yeterli (ölü para çok, az riskle aynı fold'u alırsın) · büyük açılış blind'leri daraltır, küçük açılış onlara iyi fiyat verir; seçim masaya göre · boyutu değiştireceksen bütün aralık için değiştir · ne zaman bozulur: limp'çi var (izolasyon boyutu, "Limp'e karşı izolasyon" dersi).
- Alıştırma (seçmeli): "Canlı turnuva, BB ante, 60 BB. Blind'ler neredeyse her açılışa call ediyor, 3-bet nadir. CO'dasın, herkes fold etti, açacaksın. Boyutun?" (A) 2 BB (B) Bütün açılış aralığınla 2,5–3 BB civarı ✓ (C) Güçlü ellerle 4 BB, zayıf ellerle 2 BB. `dogrulamaGerekli: true`. Yanılgı: "AA'da büyük, çalarken küçük açarım".

**t7-d9 · BB savunma genişliği: açanın koltuğu ve boyutu** (sv 6, Kapı P eki)
- Karar: BB'de savunma genişliğini iki şey belirler: açanın koltuğu (geç pozisyona geniş, erken pozisyona dar) ve açılış boyutu (min-raise'e en geniş, 2,5 BB ve üstüne belirgin dar). Suited ve bağlantılı eller offsuit kopuk ellerden önce savunulur; geç açana karşı 3-bet daha sık.
- İçerik: fiyat tek cümle (min-raise'e karşı potta 4,5 BB varken 1 BB ödersin; 2 + 0,5 + 1 + 1 = 4,5) · offsuit ellerin oynanabilirlik sorunu · 20 BB altında call yerine rejam ("BB'de kısa stack" dersi) · BB'den 3-bet boyutu ("3-bet boyutu" dersi).
- Alıştırma (spot, iki soru birlikte): "Turnuva, BB ante, 40 BB. CO 2,5 BB açtı. BB'desin, J♦5♣. Hamlen?" Fold / Call / 3-bet. Doğru: Fold. Ve: "BTN 2 BB açtı. BB'desin, J♦5♦." Doğru: Call. `dogrulamaGerekli: false` (yön tartışmasız). Neden: büyük açılış ve daha dar aralık + offsuit el fold; min-raise, geniş açan ve suited el call.

#### t8 · Blind'e karşı blind (seviye 6) · 6 ders

Özet: "Herkes fold ettiğinde iki blind arasında çok geniş aralıklarla savaş: SB'nin raise/limp planı, BB'nin cevabı, limp potları."

**t8-d1 · BvB neden farklı** (sv 6)
- Karar: herkes fold edince SB ve BB çok geniş aralıklarla oynar; sıkı oynayan taraf ölü parayı sürekli verir.
- İçerik: tek rakip ve 2,5 BB ölü para · BB'nin pozisyon avantajı · SB'nin dezavantajı (pozisyonsuz) · BvB'de sık fold eden oyuncu sömürülür.
- Alıştırma (seçmeli): "Herkes SB'ye kadar fold etti. Hangisi doğrudur?" (A) SB yalnızca premium ellerle oynamalı (B) SB ellerin büyük bölümüyle pota girebilir; tek rakip var ve potta ölü para var ✓ (C) SB her zaman limp etmeli.

**t8-d2 · Derin SB: raise mi, limp mi** (sv 6)
- Karar: 30+ BB'de SB için iki yaygın yaklaşım vardır: "raise ya da fold" (geniş, yaygın başlangıç 3 BB civarı) ya da limp ağırlıklı plan (limp aralığına bazı güçlü eller de konur). Seçtiğin planı tutarlı uygula; yalnızca zayıfları limp edip güçlüleri raise etme.
- İçerik: limp'in avantajı (ucuz, oynanabilir eller) · raise'in avantajı (fold equity, inisiyatif) · BB'nin tipi seçimi değiştirir (agresif BB → raise ya da fold daha iyi).
- Alıştırma (spot): "Turnuva, BB ante, 50 BB. Herkes fold etti, SB'desin, Q♦7♦. BB pasif, nadiren raise eden bir oyuncu. Hamlen?" Fold / Limp / Raise 3 BB. Doğru: Limp. Kabul edilebilir: Raise 3 BB. `dogrulamaGerekli: true`.

**t8-d3 · Kısa SB: all-in, limp-jam** (sv 6)
- Karar: 10–15 BB'de SB'nin ana silahı all-in'dir; 15–20 BB'de limp de önemli bir araçtır (güçlü ellerin bir kısmı limp edilip raise'e all-in ile cevap verilir: limp-jam). Limp aralığını yalnızca zayıf ellerden kurma.
- İçerik: push aralığı en geniş koltuk SB'dir (t5-d6 hatırlatma, ders kodu görünmez) · limp-jam neden çalışır · BB'nin tipine göre ayar.
- Alıştırma (spot, `push`): "Turnuva, BB ante, 15 BB. Herkes fold etti, SB'desin, K♠9♥. Hamlen?" Fold / Limp / All-in. Doğru: All-in. (Yazar elin Cheers'ın 15 BB SB push aralığında ve sınırdan uzak olduğunu betikle doğrular; değilse eli değiştirir.)

**t8-d4 · BB, SB limp'ine karşı** (sv 6)
- Karar: SB limp ettiğinde BB'de değerli ve fold equity'si iyi ellerle büyük raise (yaygın başlangıç 3–4 BB); zayıf ellerle check. SB'nin limp aralığı tavanlıysa raise sıklığını artır.
- İçerik: tavanlı limp aralığı · raise boyutu · limp-jam'ci SB'ye karşı daha dar ve güçlü raise.
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. SB limp etti. BB'desin, K♥T♣. Hamlen?" Check / Raise 3,5 BB / All-in. Doğru: Raise 3,5 BB.

**t8-d5 · BB, SB raise'ine karşı** (sv 6)
- Karar: SB'nin açılışına karşı BB pozisyondadır ve çok geniş savunur; 3-bet değerli ve bazı blöf ellerle; 20 BB civarında rejam.
- İçerik: savunulacak el sınıfları (suited her el, bağlantılı offsuit, yüksek kartlar) · SB'nin boyutu büyüdükçe savunma daralır · rejam bölgesi.
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. SB 3 BB açtı. BB'desin, J♠6♠. Hamlen?" Fold / Call / 3-bet 9 BB. Doğru: Call.

**t8-d6 · BvB postflop: limp potu** (sv 6)
- Karar: limp potunda BB pozisyondadır; SB check ettiğinde tavanlı aralığa karşı küçük bahisle sık pot alır. SB check-raise'i value ve draw ile kullanır.
- İçerik: kimin aralığı daha güçlü (SB raise-or-limp yapıyorsa limp aralığı zayıf) · küçük boyut · SB'nin check-raise'ine karşı dikkat.
- Alıştırma (spot): aksiyon `["SB l", "BB x", "F Ks8d3c", "SB x"]`, "Turnuva, BB ante, 40 BB. SB limp etti, sen check ettin. Flop K♠8♦3♣, SB check etti. BB'desin, 7♥6♥. Hamlen?" Check / Potun üçte biri / Pot. Doğru: Potun üçte biri. Kabul edilebilir: Check. `dogrulamaGerekli: true`.

#### t9 · Board okuma, c-bet ve boyut (seviye 7) · 10 ders

Özet: "Önce board'u oku: kimin aralığına yarıyor, kimde nut'lar var. Sonra c-bet mi check mi, hangi boyutta."

**t9-d1 · Board dokusu: altı aile** (sv 7)
- Karar: c-bet kararından önce board'u aileye koy: as-yüksek kuru, papaz/kız-yüksek kuru, orta bağlantılı, düşük, çiftli, monoton (ve iki renkli varyantları).
- İçerik: betiğin sınıfları (kuru, ıslak, çiftli, monoton) ile stratejik aileler arasındaki ilişki · iki renkli board'da floş çekişi · bağlantı (kent çekişleri).
- Alıştırma (seçmeli, `boardDoku`): "Flop 9♥8♥6♣. Bu board hangi sınıftadır?" Kuru / Islak / Çiftli / Monoton. Doğru: Islak (betik doğrular).

**t9-d2 · Aralık avantajı ve nut avantajı** (sv 7)
- Karar: board kimin preflop aralığına daha çok yarıyorsa (aralık avantajı) o daha sık bahis yapar; en güçlü elleri kim daha çok tutuyorsa (nut avantajı) o büyük bahis yapabilir.
- İçerik: açanın büyük kartları ve overpair'leri · BB'nin düşük, bağlantılı, suited elleri · iki avantajın ayrılabildiği board'lar.
- Alıştırma (seçmeli): "BTN açtı, BB call etti. Hangi flop BB'nin aralığına en çok yarar?" A♠K♦4♣ / 7♥6♥5♣ ✓ / K♠K♦2♣ / A♣Q♦J♠. Neden: düşük bağlantılı board'da BB'nin iki per, set ve kent kombinasyonları daha fazla.

**t9-d3 · Kuru, yüksek board: küçük ve sık c-bet** (sv 7)
- Karar: K72, A83 gibi kuru yüksek board'da pozisyondaki açan aralığının büyük kısmıyla küçük c-bet yapar (yaygın başlangıç: potun üçte biri civarı).
- İçerik: neden küçük (aralık avantajı, rakibin çoğu eli ıskaladı, küçük boyut ucuza çok fold alır) · hangi eller yine de check (bazı orta güçteki eller, tuzak) · istisna: çok sık check-raise yapan rakip.
- Alıştırma (spot): "Turnuva, BB ante, 35 BB efektif. BTN 2,2 BB açtın, BB call etti. Flop K♠7♦2♣, BB check. BTN'desin, 6♠5♠. Hamlen?" Check / Potun üçte biri / Potun dörtte üçü. Doğru: Potun üçte biri. Yanılgı: "elim yok, check" ya da "büyük bahis daha çok fold alır".

**t9-d4 · Orta bağlantılı board: daha az bahis, bahiste büyük** (sv 7)
- Karar: T98, 986 gibi board'lar savunanın aralığına yarar; açan daha sık check eder, bahis yaptığında güçlü eller ve güçlü draw'larla daha büyük boyut kullanır.
- İçerik: BB'nin iki per, set, kent elleri · check-raise riski · overcard'larla check.
- Alıştırma (spot): "Varsayılan senaryo. Flop 9♥8♥6♣, BB check. BTN'desin, A♠K♦. Hamlen?" Check / Potun üçte biri / Potun dörtte üçü. Doğru: Check. Neden: board BB'ye yarar; A♠K♦'nin backdoor floşu yok (board'da maça ve karo yok), check-raise gelirse fold etmek zorundasın.

**t9-d5 · Düşük board** (sv 7)
- Karar: 642, 532 gibi düşük board'larda savunan daha çok kombinasyon tutar; açan overpair ve iyi draw'larla bahis yapar, çoğu overcard elini check eder.
- İçerik: overpair'in değeri · iki overcard + backdoor ile bazen küçük bahis · BB'nin bu board'larda lead edebildiği (t10-d7).
- Alıştırma (spot): "Varsayılan senaryo. Flop 6♦4♠2♥, BB check. BTN'desin, Q♣J♣. Hamlen?" Check / Potun üçte biri / Potun dörtte üçü. Doğru: Check. Kabul edilebilir: Potun üçte biri.

**t9-d6 · Çiftli board** (sv 7)
- Karar: 883, KK4 gibi çiftli board'larda ikisi de nadiren tutar; açan çok sık ve çok küçük c-bet yapar (yaygın başlangıç: potun dörtte biri ile üçte biri).
- İçerik: kimse trips'i kolay tutmaz · küçük bahis ucuz blöf · check-raise'e karşı dikkat (pasif oyuncunun check-raise'i trips).
- Alıştırma (spot): "Varsayılan senaryo. Flop 8♦8♣3♠, BB check. BTN'desin, A♥T♠. Hamlen?" Check / Potun dörtte biri / Potun dörtte üçü. Doğru: Potun dörtte biri.

**t9-d7 · Monoton board** (sv 7)
- Karar: üç aynı renk kartlı board'da c-bet daha seyrek ve küçüktür; o rengin yüksek kartını taşıyan eller (ör. A♥ ya da K♥) bahis için önceliklidir, renksiz overcard'lar check eder.
- İçerik: floş yapmış eller her iki aralıkta · bloker değeri · büyük bahsin neden kötü olduğu.
- Alıştırma (spot): "Varsayılan senaryo. Flop J♥8♥3♥, BB check. BTN'desin, K♠Q♣. Hamlen?" Check / Potun üçte biri / Potun dörtte üçü. Doğru: Check.

**t9-d8 · Boyut seçiminin mantığı** (sv 7)
- Karar: boyutu board ve hedef belirler: küçük (dörtte bir – üçte bir) aralık bahsi; orta (yarım pot); büyük (üçte iki – dörtte üç) ıslak board'da polar ve korumalı bahis; overbet nut avantajında.
- İçerik: "hangi elleri fold ettirmek, hangilerinden call almak istiyorum?" · aynı board'da tek boyut kullanmak kolay başlangıçtır · boyut tell'i (popülasyonun küçük bahsi zayıf, büyük bahsi güçlü).
- Alıştırma (eşleştirme): "Board'u, açanın IP'de en yaygın c-bet planıyla eşleştir: K♠7♦2♣ · T♥9♥7♣ · Q♠Q♦5♣ · J♥8♥3♥" ↔ "sık ve küçük · seyrek ve büyük · çok sık ve çok küçük · seyrek ve küçük". Board sınıfları `boardDokuEsleme` ile ayrı bir soruda denetlenebilir; plan eşleştirmesi strateji iddiasıdır.

**t9-d9 · Pozisyon dışında c-bet** (sv 7)
- Karar: açıp pozisyonda call edildiğinde (CO açtı, BTN call) c-bet daha seyrek yapılır; check-call ve check-raise planıyla check etmek daha sık doğrudur.
- İçerik: pozisyonsuzluk el değerini düşürür · OOP bahis aralığı daha güçlü ve daha büyük · BvB'de SB'nin OOP c-bet'i (t8 ile bağ).
- Alıştırma (spot): "Turnuva, BB ante, 35 BB. CO 2,2 BB açtın, BTN call etti, blind'ler fold etti. Flop Q♠9♣5♦. CO'dasın, A♣4♣. Hamlen?" Check / Potun üçte biri / Potun dörtte üçü. Doğru: Check. Kabul edilebilir: Potun üçte biri. `dogrulamaGerekli: true` (A♣4♣ nut backdoor floş taşır; küçük c-bet adayı da olabilir).

**t9-d10 · Çok oyunculu potta c-bet** (sv 7)
- Karar: iki ya da daha çok rakibe karşı c-bet çok daha seyrek, değer ağırlıklı ve equity'li ellerle yapılır; saf blöf neredeyse kalkar.
- İçerik: birinin tutma ihtimali artar · value eşiği yükselir · pozisyon hâlâ önemli.
- Alıştırma (spot): "Turnuva, BB ante, 35 BB. BTN 2,2 BB açtın, SB ve BB call etti. Flop Q♦8♣4♥, ikisi de check. BTN'desin, A♥5♥. Hamlen?" Check / Potun üçte biri / Potun dörtte üçü. Doğru: Check.

#### t10 · Flop sonrası plan: kovalar ve flop oyunları (seviye 7) · 11 ders

Özet: "Flop'ta elini dört kovadan birine koy ve planı kovaya göre seç; delayed c-bet, probe, check-raise, slow play."

**t10-d1 · Bucketing: dört kova** (sv 7)
- Karar: flop'ta her eli dört kovadan birine koy: güçlü value (top pair iyi kicker ve üstü), zayıf value / showdown değeri (orta ve zayıf per), draw / equity (floş, kent çekişleri, overcard + backdoor), hava. Plan kovadan gelir.
- İçerik: kova elin mutlak gücüyle değil, bu board ve bu rakibe göre belirlenir · güçlü value büyür, zayıf value pot kontrolü, draw yarı blöf, hava çoğu zaman vazgeçer (aralık bahsi hariç).
- Alıştırma (eşleştirme): "Flop K♠9♦4♣. Eli kovasıyla eşleştir: A♠K♦ · 9♣8♣ · Q♠J♠ · 6♥5♥" ↔ "güçlü value · zayıf value / showdown · draw / equity · hava". (Kartlar birbirinden ve board'dan farklı.)

**t10-d2 · Pozisyonda kova planı** (sv 7)
- Karar: IP'de güçlü value ile bahis, zayıf value ile çoğu zaman check-back (pot kontrolü ve showdown), draw ile bahis ya da bedava kart, hava ile aralık bahsi dışında vazgeç.
- İçerik: check-back'in değeri (turn'de bedava kart, river'da ucuz showdown) · ıslak board'da korumanın önemi.
- Alıştırma (spot): "Varsayılan senaryo. Flop J♥9♥4♣, BB check. BTN'desin, A♣9♣. Hamlen?" Check / Potun üçte biri / Potun dörtte üçü. Doğru: Check. `dogrulamaGerekli: true`. Neden: orta per, ıslak board; bahis yaparsan daha iyiler call, daha kötüler fold eder.

**t10-d3 · BB'den c-bet'e karşı savunma** (sv 7)
- Karar: küçük c-bet'e karşı BB geniş savunur: per'ler, gutshot ve backdoor'lu eller call; güçlü eller ve en iyi draw'lar check-raise; hava fold.
- İçerik: küçük boyut = geniş savunma · büyük boyut = dar savunma · backdoor'un değeri.
- Alıştırma (spot): "Varsayılan senaryo. Flop K♠8♦4♣, BB check, BTN potun üçte biri bahis yaptı. BB'desin, 7♦6♦. Hamlen?" Fold / Call / Check-raise. Doğru: Call. `dogrulamaGerekli: true`. Neden: gutshot ve backdoor floş, küçük bahse karşı devam etmek için yeterli.

**t10-d4 · Delayed c-bet** (sv 7)
- Karar: flop'ta check-back yaptığın ve rakibin turn'de yine check ettiği potta, overcard'lı ve equity'li ellerle turn'de bahis yap.
- İçerik: iki check'ten sonra rakibin aralığı zayıflar · flop'ta check'in nedeni (ıslak board, check-raise korkusu) · boyut yarım pot civarı yaygın başlangıçtır.
- Alıştırma (spot): "Varsayılan senaryo. Flop 9♠8♠5♦, ikiniz de check. Turn 2♣, BB yine check. BTN'desin, A♦K♣. Hamlen?" Check / Yarım pot / Pot. Doğru: Yarım pot. `dogrulamaGerekli: true`.

**t10-d5 · Probe bet** (sv 7)
- Karar: açan flop'ta check-back yaptığında aralığı tavanlıdır; BB turn'de orta güçteki ve equity'li ellerle bahis (probe) yapabilir.
- İçerik: tavanlı aralık · probe boyutu (yarım pot civarı) · açan check-back'te tuzak kuran bir oyuncuysa dikkat.
- Alıştırma (spot): "Varsayılan senaryo. Flop Q♦7♣3♠, BB check, BTN check. Turn 4♥. BB'desin, 8♣8♦. Hamlen?" Check / Yarım pot / All-in. Doğru: Yarım pot. `dogrulamaGerekli: true`.

**t10-d6 · Flop check-raise** (sv 7)
- Karar: BB'de flop check-raise'i iki grup elle yapılır: güçlü value (set, iki per) ve güçlü draw (floş + kent, iki uçlu kent + overcard). Boyut: küçük c-bet'e karşı yaygın başlangıç c-bet'in yaklaşık 3–4 katı; büyük c-bet'e karşı daha küçük kat; stack kısaysa (SPR düşük) doğrudan all-in.
- İçerik: denge (yalnızca value ile check-raise okunur) · hangi board'da (BB'ye yarayan) · kısa stack'te check-raise = all-in.
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. BTN açtı, BB call. Flop J♥8♦4♥, BB check, BTN potun üçte biri bahis. BB'desin, T♥9♥. Hamlen?" Fold / Call / Check-raise. Doğru: Check-raise. Kabul edilebilir: Call.

**t10-d7 · Donk bet neden nadir** (sv 7)
- Karar: savunan taraf olarak flop'ta açana karşı ilk bahis (donk) çoğu board'da yapılmaz; açanın aralık avantajı olan board'da check, onun bahsine cevap ver. İstisna: board savunanın nut avantajına çok yarıyorsa ve rakip c-bet'i sık kaçırıyorsa küçük lead.
- İçerik: donk'un aralığı ikiye bölmesi · popülasyonun donk bet'i çoğunlukla orta güçte el · ona karşı raise ya da call.
- Alıştırma (doğru/yanlış): "BTN açılışına BB'den call ettin. Flop A♠K♦7♣. Bu board'da BB'nin flop'ta ilk bahsi (donk) genellikle iyi bir fikirdir." Doğru cevap: Yanlış. Neden: board açanın aralığına yarar.

**t10-d8 · Slow play mi, hızlı mı** (sv 7)
- Karar: çok güçlü eli ıslak board'da hızlı oyna (bahis, check-raise); slow play yalnızca kuru board'da ve agresif rakibe karşı düşünülür.
- İçerik: ıslak board'da bedava kart vermenin bedeli · draw'lardan value almak · kuru board'da tuzak.
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. BTN açtı, BB call. Flop J♥T♥4♣, BB check, BTN potun üçte biri bahis. BB'desin, 4♠4♦. Hamlen?" Fold / Call / Check-raise. Doğru: Check-raise.

**t10-d9 · C-bet'ine check-raise gelince** (sv 7, Kapı P eki)
- Karar: küçük c-bet'ine gelen check-raise'e karşı yalnızca güçlü value ve iyi draw'lar devam eder (call; çok güçlüyse all-in); havanın ve zayıf showdown ellerinin çoğu fold. Stack kısaysa (SPR düşük) top pair genellikle devam eder.
- İçerik: aralık bahsinin bedeli (geniş bahsettin, check-raise'e geniş fold edeceksin; bu hata değil) · pasif oyuncunun check-raise'i güçlüdür · ıslak board'da check-raise'te daha çok draw vardır, devam aralığın genişler.
- Alıştırma (spot): "Varsayılan senaryo. Flop K♠7♦2♣, potun üçte biri c-bet yaptın, BB check-raise ile 7 BB'ye çıkardı. BTN'desin, Q♥J♥. Hamlen?" Fold / Call / All-in. Doğru: Fold. `dogrulamaGerekli: false`. Neden: Q♥J♥ bu board'da ne per ne kent çekişi taşır, board'da kupa yok; küçük c-bet'in havasıydı. Yanılgı: "Bahsettim, artık bırakamam".

**t10-d10 · Çok oyunculu pot: flop sonrası** (sv 7, Kapı P eki)
- Karar: üç ya da daha çok oyunculu potta el değerleri düşer: top pair zayıf kicker zayıf value'ya iner; bahis + call ya da bahis + raise çok güçlüdür; blöf ve ince value neredeyse kalkar.
- İçerik: aradaki oyuncu (iki rakip arasında kalmak) · çok oyunculu potta check-raise ve raise'in anlamı · squeeze sonrası çok oyunculu pot ("Squeeze" dersi).
- Alıştırma (spot): "Turnuva, BB ante, 35 BB. CO 2,2 BB açtı, BTN ve sen BB'den call ettiniz. Flop Q♦8♣4♥. Sen check ettin, CO potun üçte biri bahis yaptı, BTN raise etti. BB'desin, Q♠9♠. Hamlen?" Fold / Call / All-in. Doğru: Fold. `dogrulamaGerekli: true`. Neden: iki rakipten bahis ve raise, zayıf kicker'lı top pair'i çoğu zaman geride bırakır. Yanılgı: "Top pair'im var, fold edemem".

**t10-d11 · Kısa stack postflop (15–25 BB)** (sv 7, Kapı P eki)
- Karar: 15–25 BB'lik potlarda stack pota yakındır: flop'ta küçük c-bet yeterlidir; top pair ve güçlü draw stack'i koyar; check-raise çoğu zaman doğrudan all-in'dir. BB'den call ettikten sonra flop'ta ilk konuşan olarak all-in (stop-and-go) güçlü draw'lar ve per'lerle bir silahtır.
- İçerik: kalan stack ile potu göz kararı karşılaştır ("Düşük SPR'de postflop" dersi) · küçük bahis büyük bahisle aynı fold'u alır · stop-and-go: preflop all-in'e call alacağın yerde, flop'ta ilk all-in'le fold equity kazanmak.
- Alıştırma (spot): "Turnuva, BB ante, 18 BB efektif. BTN 2 BB açtı, BB'den call ettin. Flop T♥7♥3♣. BB'desin, 9♥8♥. Hamlen?" Check / Potun üçte biri / All-in. Doğru: All-in. Kabul edilebilir: Check (check-raise all-in planıyla). `dogrulamaGerekli: true`. Neden: iki uçlu kent ve floş çekişi; potta 5,5 BB, 16 BB'lik all-in hem fold alır hem call edilince çok equity taşır (2 + 2 + 0,5 + 1 = 5,5; 18 − 2 = 16).

#### t11 · Turn ve river (seviye 8) · 12 ders

Özet: "Turn kartı kimin aralığına yaradı? Barrel mı, check mi, hangi boyut? River'da polar ol, doğru eli blöfle, ince value'yu kaçırma, büyük bahse doğru eli call et."

**t11-d1 · Turn kartı sınıfları** (sv 8)
- Karar: turn'de önce kartı sınıfla: boş kart, overcard, draw tamamlayan, board eşleyen; sonra hangi aralığa yaradığını sor.
- İçerik: overcard'lar çoğunlukla açana · düşük bağlantılı kartlar savunana · floş tamamlanınca iki aralığın nut'ları.
- Alıştırma (seçmeli): "BTN açtın, BB call etti. Flop K♠8♦4♣'te c-bet yaptın, BB call etti. Hangi turn kartı en çok senin aralığına yarar?" A♥ ✓ / 7♦ / 5♣ / 6♠.

**t11-d2 · İkinci barrel seçimi** (sv 8)
- Karar: turn'de ikinci bahis için elin ya equity kazanmış (draw), ya value'su sürmüş, ya da kart senin aralığına yaramış olmalı. Equity'si olmayan havayla kötü turn'de vazgeç.
- İçerik: yarı blöf barrel · blocker'lı barrel · boş kartta neden çoğu hava vazgeçer.
- Alıştırma (spot): "Varsayılan senaryo, 35 BB. Flop K♠8♦4♣, potun üçte biri c-bet yaptın, BB call. Turn 7♦, BB check. BTN'desin, Q♦J♦. Hamlen?" Check / Potun üçte ikisi / All-in. Doğru: Potun üçte ikisi.

**t11-d3 · Turn'de check-back ve pot kontrolü** (sv 8)
- Karar: orta güçteki elle (ikinci per, zayıf top pair) turn'de check-back yap; showdown değerini koru, river'da ucuza bak.
- İçerik: bahis yapınca daha iyiler call, daha kötüler fold · river'da ince value ya da ucuz call · rakip agresifse check'in ek değeri.
- Alıştırma (spot): "Varsayılan senaryo. Flop K♠8♦4♣, c-bet yaptın, BB call. Turn 2♥, BB check. BTN'desin, A♣8♣. Hamlen?" Check / Potun üçte ikisi / All-in. Doğru: Check.

**t11-d4 · Turn'de stack planı** (sv 8)
- Karar: büyük value elinle turn'de boyutu, turn ve river'da potun **aynı oranında** bahis yapınca stack'in river'da tam bitmesini sağlayacak biçimde seç (geometrik boyut). Pota göre kalan stack ne kadar azsa iki bahis de o kadar küçük olur; stack potun yaklaşık 4 katıysa iki pot büyüklüğünde bahis, 1,5 katıysa iki yarım pot bahis stack'i bitirir.
- İçerik: "iki sokakta stack'i ortaya koymak" · çok küçük turn bahsi river'da pota göre çok büyük bir all-in bırakır, çok büyük turn bahsi river'da küçük bir artık bırakır · tek cümlelik aritmetik örnek (potta 12 BB, kalan 18 BB: turn'de 6 BB → pot 24, kalan 12 → river'da yarım pot all-in; 12 + 6 + 6 = 24, 18 − 6 = 12).
- Alıştırma (seçmeli): "25 BB efektif. Turn'de potta 12 BB, senin 18 BB'n kalmış, set yaptın; rakip draw'lı ve call etmeye eğilimli. Turn boyutun?" (A) Check (B) Yarım pot civarı ✓ (C) Hemen all-in (potun 1,5 katı). Kabul edilebilir: C. `dogrulamaGerekli: true`. Neden: yarım pot, river'da yarım pot all-in bırakır; draw'lar iki sokakta da ödeme yapar. Hemen all-in de kötü değildir ama draw'ların bir kısmı fold eder.

**t11-d5 · Turn overbet** (sv 8)
- Karar: turn kartı nut'ları senin aralığına verdiyse ve rakip flop'ta check-call ile tavanlıysa, nut ve güçlü blöflerle pottan büyük bahis yap.
- İçerik: overbet'in koşulları · hangi blöfler (nut'u bloke eden) · popülasyonun overbet'e cevabı.
- Alıştırma (spot): "Varsayılan senaryo, 40 BB. Flop K♠7♦2♣, potun üçte biri c-bet, BB call. Turn A♥, BB check. BTN'desin, A♣K♦. Hamlen?" Check / Potun üçte ikisi / Potun 1,25 katı. Doğru: Potun 1,25 katı. Kabul edilebilir: Potun üçte ikisi. `dogrulamaGerekli: true`. Neden: BB'nin flop'ta call eden aralığı tavanlıdır (AK, AA'yı çoğunlukla preflop 3-bet eder); as turn'ü en güçlü elleri açanın aralığına verir. (İlk taslaktaki T♠9♠4♦ → J♣ örneği kaldırıldı: J, BB'nin flop'ta call ettiği 8♠7♠, Q8 gibi kent çekişlerini de tamamlar; kararı temsil etmez.)

**t11-d6 · River'da polarizasyon** (sv 8)
- Karar: river'da büyük bahis aralığın iki uçtan oluşur: çok güçlü eller ve showdown değeri olmayan blöfler. Orta eller check eder.
- İçerik: polar ve birleşik (lineer) aralık · küçük bahisle ince value (birleşik) · boyut ile aralık arasındaki bağ.
- Alıştırma (seçmeli): "River'da pot büyüklüğünde bahis yapacaksın. Bahis aralığına hangi eller girmeli?" (A) Çok güçlü eller ve showdown değeri olmayan blöfler ✓ (B) Orta güçteki eller (C) Yalnızca nut.

**t11-d7 · Blöf seçimi** (sv 8)
- Karar: river blöfünü showdown değeri olmayan elle yap (kaçan draw'lar, hava); showdown değeri olan eli check et. Eşitlikte, rakibin call edeceği elleri bloke eden ve fold edeceği elleri bloke etmeyen eli seç.
- İçerik: kaçan draw · blocker ve unblocker (sade anlatım) · çok sık call eden rakibe blöf yok (t13 ile bağ).
- Alıştırma (seçmeli): "River board K♠9♠4♦ 2♣ 5♥. Rakip üç sokak boyunca pasif kaldı ve river'da check etti. Hangi elin olsa en iyi blöf adayı olurdu?" (A) A♣9♦ (B) 7♥6♥ ✓ (C) K♣Q♣. Neden: 7♥6♥ showdown'da kazanamaz; A9 ve KQ check ederek kazanabilir.

**t11-d8 · Kalın ve ince value** (sv 8)
- Karar: river'da "daha kötü hangi eller call eder?" sorusunun cevabı varsa bahis yap; ince value'da boyutu küçük tut.
- İçerik: kalın value (çok sayıda daha kötü el call eder) · ince value (az sayıda) · rakip tipi (station'a karşı genişlet).
- Alıştırma (spot): "Varsayılan senaryo. Board Q♠8♦5♣ 3♥ 2♠; flop'ta c-bet yaptın, BB call; turn'de ikiniz check; river'da BB check. BTN'desin, K♣Q♦. Hamlen?" Check / Yarım pot / All-in. Doğru: Yarım pot.

**t11-d9 · Bluff catch: hangi elle, kime karşı** (sv 8)
- Karar: büyük river bahsine yalnızca rakibin blöf yapabildiğini düşündüğün yerde ve blöfleri yenen, value'yu bloke eden elle call et. Pasif rakibin ilk büyük bahsi çoğunlukla güçlüdür.
- İçerik: bluff catcher nedir · rakip tipi her şeydir · popülasyon büyük river bahislerinde az blöf yapar (gözlem; "doğrulama gerekli").
- Alıştırma (seçmeli): "Pasif bir oyuncu el boyunca yalnızca call etti, river'da ilk kez pot büyüklüğünde bahis yaptı. Elin top pair zayıf kicker. Hamlen?" (A) Call (B) Fold ✓. `dogrulamaGerekli: true`.

**t11-d10 · River check-raise'e karşı** (sv 8)
- Karar: ince value bahsine gelen river check-raise'e karşı tek per'le çoğu zaman fold; düşük ve orta limitte bu aksiyon value ağırlıklıdır.
- İçerik: ince value eli yalnızca blöfleri yener · check-raise blöfü yapan rakip azdır · istisna: agresif ve blöfçü olduğunu bildiğin rakip.
- Alıştırma (seçmeli): "River'da ince value için yarım pot bahis yaptın (top pair iyi kicker). Tanımadığın rakip check-raise all-in yaptı. Hamlen?" (A) Call (B) Fold ✓. `dogrulamaGerekli: true`.

**t11-d11 · Boyut ve value/blöf dengesi** (sv 8)
- Karar: bahis büyüdükçe aralığında daha çok blöf olabilir ama value hep çoğunluktadır; pot büyüklüğündeki bahiste teorik çıpa her iki value eline bir blöf. Popülasyon bu orandan az blöf yaptığı için sen de tanımadığın rakibe karşı blöfü azalt, value'yu artır.
- İçerik: çıpanın nereden geldiği tek cümle (rakibe call için 1'e 2 fiyat verirsin) · çıpa kural değil, başlangıç noktası · rakip sık fold ediyorsa blöf artar.
- Alıştırma (doğru/yanlış): "River'da pot büyüklüğünde bahis yapan dengeli bir oyuncunun bahis aralığında blöf, value'dan azdır." Doğru cevap: Doğru.

**t11-d12 · River overbet ve overbet'e karşı** (sv 8, Kapı P eki)
- Karar: river'da nut avantajın varsa ve rakibin aralığı tavanlıysa (önceki sokaklarda check-call ile en güçlü ellerini göstermediyse), nut'lar ve en iyi blöflerle pottan büyük bahis yap. Overbet'e karşı bluff catcher'larını daralt ama rakibin blöf yapabileceği spotlarda hepsini fold etme; nut'u bloke eden elle call et.
- İçerik: overbet'in koşulları (turn overbet'iyle aynı mantık: "Turn overbet" dersi) · neden orta eller overbet yapmaz · popülasyon river overbet'lerinde az blöf yapar (gözlem, "doğrulama gerekli").
- Alıştırma (seçmeli): "River'da pottan büyük bahis en çok hangi durumda doğrudur?" (A) Rakip el boyunca check-call yaptı, river en güçlü elleri senin aralığına verdi ve sen nut'u tutuyorsun ✓ (B) Orta güçteki elinle rakibi korkutmak için (C) Rakip river'da önce büyük bahis yaptığında. `dogrulamaGerekli: false`.

#### t12 · 3-bet potları ve 4-bet savaşları (seviye 8) · 7 ders

Özet: "3-bet'e karşı stack'e göre devam; 3-bet boyutu ve aralığın yapısı; 4-bet ve 5-bet all-in; düşük SPR'li 3-bet potlarında flop planı."

**t12-d1 · Açtın, 3-bet geldi** (sv 8)
- Karar: 40+ BB'de pozisyondaysan call aralığın geniş, pozisyonsuzsan dar; 20–35 BB'de 4-bet all-in ya da fold, call yalnızca pozisyonda ve oynanabilir ellerle.
- İçerik: 3-bet'çinin koltuğu ve tipi · stack derinliği · blocker'lı 4-bet blöf (t12-d3).
- Alıştırma (spot): "Turnuva, BB ante, 30 BB efektif. CO 2,2 BB açtın, BTN 6 BB'ye 3-bet yaptı. A♠Q♦. Hamlen?" Fold / Call / All-in. Doğru: All-in.

**t12-d2 · 3-bet boyutu ve aralığın yapısı** (sv 8)
- Karar: pozisyonda 3-bet açılışın yaklaşık 2,5–3 katı, pozisyonsuz 3,5–4,5 katı yaygın başlangıçtır (`dogrulamaGerekli: true`). Flat seçeneğin yoksa ya da zayıfsa (SB, kısa stack) ve rakip 3-bet'e çok call ediyorsa 3-bet aralığı lineerdir (güçlü ve iyi orta eller); flat seçeneğin varsa (BB, derin BTN) ve rakip 3-bet'e sık fold ediyorsa polardır (güçlü eller + blocker'lı blöfler, orta eller call).
- İçerik: lineer ve polar 3-bet · boyutun stack'e oranı (3-bet stack'in yaklaşık üçte birini geçiyorsa genellikle doğrudan all-in daha iyidir) · 3-bet'e call eden rakip tipi.
- Alıştırma (seçmeli): "BB'desin, 45 BB. BTN 2,2 BB açtı. 3-bet yapacaksın. Yaygın başlangıç boyutu?" (A) 4,5 BB (B) 9–10 BB civarı ✓ (C) 20 BB. `dogrulamaGerekli: true`.

**t12-d3 · 4-bet all-in ve 5-bet all-in** (sv 8)
- Karar: 25–40 BB'de 4-bet çoğunlukla all-in'dir: value (yaygın başlangıç JJ+ ve AQ+; geç pozisyondan sık 3-bet yapana karşı daha geniş, sıkı oyuncuya karşı daha dar) ve sık 3-bet yapana karşı as'lı blocker'lı blöfler. 3-bet'ine 4-bet gelince 5-bet all-in value ile.
- İçerik: blocker'lı blöf (A5s) · rakibin 3-bet sıklığı · 4-bet boyutu stack'in büyük kısmıysa doğrudan all-in.
- Alıştırma (spot): "Turnuva, BB ante, 28 BB. CO 2,2 BB açtın, BTN (sık 3-bet yapan agresif oyuncu) 6 BB'ye 3-bet yaptı. A♦5♦. Hamlen?" Fold / Call / All-in. Doğru: All-in. Kabul edilebilir: Fold. `dogrulamaGerekli: true`.

**t12-d4 · 3-bet blöf seçimi** (sv 8)
- Karar: blöf 3-bet'i geniş açana (geç pozisyon), 3-bet'e sık fold edene ve nadiren 4-bet all-in yapana karşı; blocker taşıyan ve call edilince oynanabilen ellerle (küçük suited as'lar, suited broadway'ler).
- İçerik: erken pozisyon nit'ine blöf 3-bet yok · kısa stack açana blöf 3-bet yok (committed) · ICM'de daha da az (t14).
- Alıştırma (spot): "Turnuva, BB ante, 45 BB. CO (geniş açan, 3-bet'e sık fold eden) 2,2 BB açtı. BTN'desin, A♣4♣. Hamlen?" Fold / Call / 3-bet 5,5 BB. Doğru: 3-bet 5,5 BB.

**t12-d5 · Pozisyonda 3-bet potunda c-bet** (sv 8)
- Karar: 3-bet potunda aralık avantajı çoğunlukla 3-bet yapandadır; yüksek board'da küçük ve sık c-bet. SPR düşük olduğu için top pair ve üstü stack'i koymaya hazırdır.
- İçerik: düşük SPR'nin anlamı (t4-d5 hatırlatma, kod görünmez) · küçük boyut yeterli · düşük bağlantılı board'da daha seyrek.
- Alıştırma (spot): "Turnuva, BB ante, 30 BB. CO 2,2 BB açtı, BTN'den 6 BB'ye 3-bet yaptın, CO call etti. Flop K♣7♠2♦, CO check. BTN'desin, A♦Q♣. Hamlen?" Check / Potun üçte biri / All-in. Doğru: Potun üçte biri.

**t12-d6 · Pozisyonsuz 3-bet potu** (sv 8)
- Karar: blind'den 3-bet yapıp pozisyonda call edildiğinde, board call edenin aralığına yarıyorsa (orta bağlantılı) çoğunlukla check; yüksek board'larda küçük c-bet.
- İçerik: call edenin aralığı (orta çiftler, suited connector'lar) · check-call ve check-jam planı · overpair ile check-jam.
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. BTN açtı, BB'den 3-bet yaptın, BTN call etti. Flop 8♠7♠5♦. BB'desin, A♣K♦. Hamlen?" Check / Potun üçte biri / All-in. Doğru: Check.

**t12-d7 · 3-bet'i call ettiğin pot ve stack'i koymak** (sv 8)
- Karar: stack pota yakınsa (SPR yaklaşık 2–3) overpair, top pair ve güçlü draw stack'i koyar; c-bet'e karşı fold etmek en pahalı hatadır.
- İçerik: SPR'yi göz kararı oku · hangi eller "commit" · underpair ile karar rakibin 3-bet aralığına bağlı.
- Alıştırma (seçmeli): "Turnuva, BB ante. CO'dan 2,2 BB açtın, BB 8 BB'ye 3-bet yaptı, call ettin; 35 BB ile başlamıştınız. Flop'ta potta 17,5 BB, ikinizin de 27 BB'si kaldı (kalan stack potun yaklaşık 1,5 katı). Flop T♦6♣3♠, BB potun üçte biri bahis yaptı. Elin 9♠9♣. Hamlen?" (A) Fold (B) Call ✓ (C) All-in. Kabul edilebilir: All-in. `dogrulamaGerekli: true`. Neden: düşük SPR'de 99 fold edilmez; ama all-in yaparsan BB'nin ıskalamış büyük kartları (AK, AQ) fold eder, yalnızca seni yenen eller call eder. Call bu elleri pota tutar, turn'de karar yine senin. (Aritmetik: 8 + 8 + 0,5 + 1 = 17,5; 35 − 8 = 27.)

#### t13 · Oyuncu tipleri ve sömürü (seviye 9) · 11 ders

Özet: "Rakibi tanı ve neyi değiştireceğini bil: blöf sıklığı, value boyutu, 3-bet aralığı, savunma genişliği. Tanımadığın rakibe popülasyonun eğilimlerini varsay."

Her tip dersinde aynı dört soru cevaplanır (yazar bunu bir `eslestirme` ya da tablo paragrafı olarak verir): blöf sıklığın, value boyutun, preflop aralığın (açılış ve 3-bet), savunman (call/fold eşiğin).

**t13-d1 · Tipi tanımak (HUD olmadan)** (sv 9)
- Karar: rakibe etiketi tek ele göre değil, birkaç kanıta göre koy: kaç ele giriyor, girdiğinde raise mi call mı, bahis boyutları, showdown'da gösterdiği eller (el bittikten sonra).
- İçerik: VPIP ve PFR fikri (sade dille) · 20–30 elde ilk tahmin, sonra güncelle · sömürünün sınırı: kanıt azsa varsayılana yakın oyna.
- Alıştırma (seçmeli): "Masaya oturalı 25 el oldu. Bir oyuncu 10 ele girdi, 9'unda limp ya da call etti; showdown'da iki kez ikinci per gösterdi. Hangi tip?" (A) Calling station / pasif oyuncu ✓ (B) Nit (C) LAG.

**t13-d2 · Nit** (sv 9)
- Karar: nit'in blind'ini sık çal, 3-bet'ine ve büyük postflop bahsine inan; ona karşı ince value'yu azalt (daha kötü elle call etmez).
- İçerik: nit'in balonda daha da sıkılaşması · nit'e karşı c-bet sık · nit'in limp-call'u bile güçlü.
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. BTN 2,2 BB açtın. Çok sıkı bir oyuncu (nit) BB'den 10 BB'ye 3-bet yaptı. T♠T♦. Hamlen?" Fold / Call / All-in. Doğru: Fold. Kabul edilebilir: Call. `dogrulamaGerekli: true`.

**t13-d3 · TAG ve düzenli oyuncu (reg)** (sv 9)
- Karar: dengeye yakın oyuncuya karşı varsayılan stratejini oyna; sömürüyü onun küçük sızıntılarında ara (3-bet'e fazla fold, BvB'de sıkı, river'da az blöf).
- İçerik: reg'le gereksiz savaş yerine zayıf oyuncuya yönel · reg'in turnuva aşamasına göre değişimi.
- Alıştırma (seçmeli): "Masadaki reg, CO'dan geniş açıyor ve 3-bet'e çoğunlukla fold ediyor. BTN'desin, 45 BB. Hangisi en kârlı ayar?" (A) Ona karşı blocker'lı ellerle daha sık 3-bet ✓ (B) Açılışlarına hiç karışmamak (C) Her açılışına all-in.

**t13-d4 · LAG** (sv 9)
- Karar: geniş açan ve sık 3-bet yapana karşı rejam ve 4-bet all-in aralığını genişlet, güçlü ellerle tuzak kur, bluff-catch'i genişlet.
- İçerik: LAG'in aralığı geniş ama fold'u da var · ona karşı blöf 3-bet değil value ağırlıklı · postflop'ta check-call ile blöf yaptır.
- Alıştırma (spot): "Turnuva, BB ante. LAG bir oyuncu BTN'den 2,1 BB açtı (40 BB). SB'desin, 22 BB, A♦T♣. Hamlen?" Fold / Call / All-in. Doğru: All-in.

**t13-d5 · Maniac** (sv 9)
- Karar: her şeyi bahisleyen oyuncuya blöf yapma; value'yu büyüt, call down'ı genişlet, check ederek ona blöf yaptır.
- İçerik: maniac'ın varyansı · konumlan (onun solunda olmak avantaj) · ona karşı ince value az, kalın value çok.
- Alıştırma (seçmeli): "Maniac her river'da pot büyüklüğünde bahis yapıyor. Board A♣9♦5♠ 2♥ K♦; elin A♥8♥ (top pair orta kicker). River'da bahis yaptı. Hamlen?" (A) Fold (B) Call ✓ (C) All-in raise.

**t13-d6 · Calling station ve pasif oyuncu** (sv 9)
- Karar: çok call eden oyuncuya blöf yapma; value'yu ince ve büyük yap. Pasif oyuncunun büyük bahsi ya da raise'i güçlüdür.
- İçerik: üç sokak value · c-bet blöfü azalır · ona karşı river'da ikinci per ile ince value.
- Alıştırma (spot): "Turnuva, BB ante, 35 BB. BTN açtın, BB'deki calling station call etti. Board J♣8♦4♠ 2♥ 7♣; flop'ta c-bet call, turn'de ikiniz check, river'da check. BTN'desin, K♠8♠. Hamlen?" Check / Yarım pot / All-in. Doğru: Yarım pot. `dogrulamaGerekli: true`.

**t13-d7 · Balina ve eğlence oyuncusu** (sv 9)
- Karar: çok el oynayan, limp-call eden oyuncuyu pozisyonda büyük raise ile izole et; çok oyunculu pottan kaçın; value bahisle, blöfü azalt.
- İçerik: izolasyon boyutu (t7-d6) · onun solunda oturmanın değeri · tilt ettirecek davranıştan kaçın (sorumlu oyun dili).
- Alıştırma (spot): "Turnuva, BB ante, 40 BB. Balina UTG'de limp etti, herkes sana kadar fold etti. BTN'desin, A♠9♣. Hamlen?" Fold / Limp / Raise 5 BB. Doğru: Raise 5 BB.

**t13-d8 · Min-cash nit ve balon** (sv 9)
- Karar: balonda paraya girmek için neredeyse her şeyi fold eden orta stack'lere baskı kur; para patlayınca aynı oyuncular gevşer, ayarını geri al.
- İçerik: balonda kime saldırılır (t14 ile bağ) · paraya girince "artık kaybedecek bir şeyim yok" jam'leri.
- Alıştırma (seçmeli): "Paraya 3 kişi kaldı. Herkes sana kadar fold etti, BTN'desin, 30 BB. Blind'lerde yalnızca paraya girmeyi bekleyen iki orta stack (20 ve 22 BB) var. Elin K♣7♦. Hamlen?" (A) Fold (B) 2,1 BB açmak ✓ (C) All-in.

**t13-d9 · Bounty avcısı** (sv 9)
- Karar: PKO'da seni kapsayan ve bounty için geniş call eden oyuncuya karşı blöf all-in'ini azalt, value all-in'ini genişlet.
- İçerik: kapsanmanın etkisi · bounty avcısının açılışlarına karşı tuzak · t16 ile bağ.
- Alıştırma (seçmeli): "PKO. Sen 12 BB'sin. BB'deki oyuncu seni kapsıyor ve bounty için çok geniş call ediyor. BTN'desin, herkes fold etti, J♠6♦. Hamlen?" (A) All-in (B) Fold ✓. `dogrulamaGerekli: true`.

**t13-d10 · Geç kayıt kısa stack'i** (sv 9)
- Karar: geç kayıtla kısa stack'le gelen ya da yeni girmiş ve sabırsız oyuncular çok geniş all-in yapar; onların all-in'ine call aralığını genişlet, onların önünde açarken all-in'e call edebileceğin elleri seç.
- İçerik: kısa stack'in "iki katına çık ya da yeniden gir" davranışı (para teşviki dili kullanılmadan, gözlem olarak) · masaya yeni oturanların ilk elleri.
- Alıştırma (spot, `callShove` uygun değilse seçmeli): "Turnuva, BB ante. Geç kayıtla gelen 10 BB'lik oyuncu BTN'den her elde all-in yapıyor. SB fold etti. BB'desin, K♦T♣. Hamlen?" Fold / Call. Doğru: Call.

**t13-d11 · Popülasyon eğilimleri** (sv 9)
- Karar: tanımadığın rakibe karşı popülasyonun yaygın sızıntılarını varsay ve sömür; kanıt gelince güncelle.
- İçerik (hepsi "gözlem; doğrulama gerekli" diliyle): river'da büyük bahis ve raise'ler value ağırlıklıdır · açılışlar 3-bet'e, özellikle pozisyon dışında, fazla fold eder · BB'ler min-raise'e karşı yeterince savunmaz · turn'de ikinci bahse fazla fold edilir · balondan sonra kısa stack'ler çok geniş jam yapar.
- Alıştırma (doğru/yanlış): "Düşük limitli turnuvalarda tanımadığın bir rakibin river check-raise'i, varsayılan olarak çoğunlukla blöf kabul edilmelidir." Doğru cevap: Yanlış. `dogrulamaGerekli: true`.

#### t14 · ICM pratikte ve balon (seviye 9) · 8 ders

Özet: "Hesap yok: ICM'nin masadaki etkisi. Kaybedilen chip daha değerlidir; kim seni kapsıyor, kime saldırırsın, kimden kaçarsın, balonda her stack'in planı."

**t14-d1 · ICM'nin özü: risk primi** (sv 9)
- Karar: ödüle yakınken all-in'e call için ICM'siz duruma göre daha güçlü el gerekir; all-in yapan taraf ise fold equity kazanır.
- İçerik: chip EV ve ödül değeri (sezgi, hesap yok) · risk primi çoğu zaman en çok, kendisini kapsayan büyük stack'le karşılaşan orta stack'te; kapsayan stack için en az · ödül basamağı büyüdükçe etki büyür.
- Alıştırma (doğru/yanlış): "Balonda all-in'e call için, ICM'siz bir duruma göre daha güçlü bir el gerekir." Doğru.

**t14-d2 · Kapsama: kime saldır, kimden kaç** (sv 9)
- Karar: seni kapsamayan (senden kısa) stack'lere baskı kur; seni kapsayan büyük stack'le gereksiz çatışmadan kaçın.
- İçerik: kapsayan oyuncunun all-in'i seni eler, seninki onu elemez · açılış aralığını arkadaki stack'lere göre ayarla.
- Alıştırma (seçmeli): "Balon. Sen 30 BB ile BTN'desin. SB'de 25 BB'lik, BB'de 70 BB'lik oyuncu var. Açılış kararını en çok hangisi kısıtlar?" (A) SB'deki 25 BB'lik oyuncu (B) BB'deki 70 BB'lik oyuncu ✓ (C) İkisi eşit.

**t14-d3 · Balonda büyük stack** (sv 9)
- Karar: büyük stack olarak orta stack'lere sürekli baskı kur (geniş açılış ve all-in); çok kısa stack'leri değil, kaybetmekten en çok korkan orta stack'leri hedefle.
- İçerik: orta stack'in call edemediği aralıklar · ikinci büyük stack'le çatışmadan kaçın · hands.ts'teki t19 spotu kullanılabilir (yazar cevabını yeniden denetler).
- Alıştırma (spot): "Turnuva, BB ante. Ödüle 1 kişi kaldı. Herkes sana kadar fold etti, BTN'desin, 60 BB, chip lideri sensin. Blind'lerde 22 ve 25 BB'lik iki orta stack var. J♣8♣. Hamlen?" Fold / 2,1 BB aç / All-in. Doğru: 2,1 BB aç. (Spotta farklı stack'ler için `stacklar` alanı gerekir; bölüm 4.3.)

**t14-d4 · Balonda orta stack** (sv 9)
- Karar: orta stack en kısıtlı oyuncudur: büyük stack'in all-in'ine çok dar call, kısa stack'lere karşı normale yakın.
- İçerik: masada çok kısa stack'ler varken beklemenin değeri · "ben de çalarım" tuzağı · chip lideri senden sonra konuşuyorsa açılış daralır.
- Alıştırma (seçmeli): "Ödüle 1 kişi kaldı; masada 4'er BB'lik iki kısa stack var. BB'desin, 25 BB. Chip lideri (80 BB) BTN'den all-in yaptı, SB fold etti. A♠J♦. Hamlen?" (A) Call (B) Fold ✓. `dogrulamaGerekli: true` (ödül yapısına bağlı).

**t14-d5 · Balonda kısa stack** (sv 9)
- Karar: balonda kısa stack'in all-in'i daha çok fold alır; başka kısa stack yoksa geniş all-in yap. Senden daha kısa stack'ler varsa ve onlar önce blind'e girecekse sıkılaşmak değerli olabilir.
- İçerik: fold equity'nin balonda artması · ladder fikri · hands.ts t22 spotu (yazar yeniden denetler).
- Alıştırma (spot): "Turnuva, BB ante. Ödüle 1 kişi kaldı; masada senden kısa stack yok. BTN'desin, 6 BB, herkes fold etti. K♥7♣. Hamlen?" Fold / All-in. Doğru: All-in.

**t14-d6 · Para patladıktan sonra** (sv 9)
- Karar: balon patlayınca kısa stack'ler all-in aralığını çok genişletir; onlara karşı call aralığını genişlet, kendi çalma girişimlerinde arkandaki kısa stack'leri hesaba kat.
- İçerik: ödül basamakları küçükse ICM baskısı düşer · "hayatta kaldım, şimdi chip" dönemi.
- Alıştırma (spot): "Turnuva, BB ante. Balon yeni patladı. CO'daki 9 BB'lik oyuncu all-in yaptı, BTN ve SB fold etti. BB'desin, 40 BB, A♣8♦. Hamlen?" Fold / Call. Doğru: Call.

**t14-d7 · ICM'de postflop** (sv 9)
- Karar: ICM baskısındaki rakip c-bet'e daha çok fold eder: küçük bahis yeterlidir. Sen baskı altındaysan büyük potu tek per'le şişirme ve check-raise blöfünü azalt.
- İçerik: büyük stack'in küçük c-bet'leri · orta stack'in pot kontrolü · all-in'e götüren blöfün bedeli.
- Alıştırma (seçmeli): "Balon. Büyük stack olarak BTN'den açtın, 25 BB'lik orta stack BB'den call etti. Flop K♠7♦2♣, BB check. Elin 9♣8♣. Hangisi en yaygın doğru plan?" (A) Küçük c-bet ✓ (B) Check-back (C) All-in.

**t14-d8 · ICM'de 3-bet ve 4-bet** (sv 9)
- Karar: seni kapsayan stack'e karşı 3-bet blöfünü azalt; senin kapsadığın orta stack'e karşı 3-bet daha kârlıdır. 4-bet all-in'e call aralıkları balonda çok daralır.
- İçerik: kim kimi kapsıyor tablosu · lineer 3-bet · 4-bet jam'e karşı "eşikteki eller fold".
- Alıştırma (spot): "Turnuva, BB ante. Balon. CO'daki 30 BB'lik oyuncu (seni kapsamıyor) 2,2 BB açtı. BTN'desin, 45 BB, A♦5♦. Hamlen?" Fold / Call / 3-bet 5,5 BB. Doğru: 3-bet 5,5 BB. `dogrulamaGerekli: true`.

#### t15 · Final masası ve heads-up (seviye 10) · 8 ders

Özet: "Son masalara giden yol, final masasında stack rolleri, kısa elli oyun ve heads-up."

**t15-d1 · Final masasına giden yol** (sv 10)
- Karar: son iki-üç masada ödül basamakları küçükse chip toplamak önceliklidir; basamaklar büyüdükçe ICM ağırlık kazanır.
- İçerik: masa kırılması ve yeni rakipler · kısa stack'lerin basamak atlamak için beklemesi · final masasına iyi stack'le girmenin değeri.
- Alıştırma (seçmeli): "Kalan 20 oyuncu, iki masa. Ödül basamakları şimdilik küçük. 30 BB'lik orta stack'sin. Önceliğin?" (A) Basamak atlamak için fold etmek (B) Ante'li potlarda chip toplamaya devam etmek ✓ (C) Her eli all-in.

**t15-d2 · Final masasında roller** (sv 10)
- Karar: her stack'in rolünü belirle (lider, ikinci büyük, orta, kısa) ve agresifliğini, sana baskı kurabilecek stack'in koltuğuna göre ayarla.
- İçerik: lider solundaysa (senden sonra konuşuyorsa) sıkılaş · lider sağındaysa onun açılışlarına karşı dikkatli resteal · hands.ts t15 spotu.
- Alıştırma (seçmeli): "9 kişilik final masası. 35 BB ile 3. büyük stack'sin; 80 BB'lik lider hemen solunda, senden sonra konuşuyor. Açılış aralığını nasıl ayarlarsın?" (A) Biraz daraltırım ✓ (B) Genişletirim (C) Değiştirmem.

**t15-d3 · Final masasında kısa stack ve basamak atlamak** (sv 10)
- Karar: en kısa stack sen değilsen ve başka çok kısa stack'ler varsa all-in aralığını daralt; en kısa sensen, fold equity'n varken all-in yap.
- İçerik: ladder'ın değeri ödül basamağının büyüklüğüne bağlı · hands.ts t21 spotu.
- Alıştırma (seçmeli): "Final masası, 7 kişi. Sen 7 BB'sin; masada 2 ve 3 BB'lik iki stack daha var. UTG'desin, ilk konuşan sensin, Q♦T♣. Hamlen?" (A) All-in (B) Fold ✓. Kabul edilebilir: All-in. `dogrulamaGerekli: true`.

**t15-d4 · Final masasında büyük stack** (sv 10)
- Karar: lider olarak orta stack'lere geniş açılış ve all-in'le baskı kur; seni kapsayan tek rakip olan ikinci büyük stack'le gereksiz büyük pot oynama.
- İçerik: orta stack'lerin basamak için fold etmesi · liderin hatası: her kısa stack'in all-in'ine call.
- Alıştırma (spot): "Turnuva, BB ante. Final masası. Sen 90 BB ile lidersin, BTN'desin; blind'lerde 25 ve 30 BB'lik iki orta stack var. 8♥6♥. Hamlen?" Fold / 2 BB aç / All-in. Doğru: 2 BB aç.

**t15-d5 · Kısa elli masa (3–6 kişi)** (sv 10)
- Karar: masada kişi azaldıkça açılış aralıkları genişler; erken koltuk, 9 kişilik masadaki erken koltuk gibi oynanmaz.
- İçerik: blind'ler daha sık gelir · BvB daha önemli · aralığı oyuncu sayısına göre seç.
- Alıştırma (doğru/yanlış): "Masada 4 kişi kaldığında, ilk konuşan oyuncu 9 kişilik masadaki UTG aralığıyla açmalıdır." Doğru cevap: Yanlış.

**t15-d6 · Heads-up: ICM biter, aralıklar açılır** (sv 10)
- Karar: iki kişi kaldığında kalan ödül farkı chip'le orantılıdır; ICM baskısı kalkar, aralıklar çok genişler.
- İçerik: SB = buton, preflop ilk, postflop son konuşur · BB savunması çok geniş · el değerleri yükselir.
- Alıştırma (doğru/yanlış): "Heads-up'ta chip kazancı ile ödül kazancı arasındaki fark ortadan kalkar." Doğru.

**t15-d7 · Heads-up push/fold** (sv 10)
- Karar: heads-up'ta 10 BB ve altında SB'den push aralığı çok geniştir; BB call aralığı da geniştir.
- İçerik: iki kişilik masada fold equity · as'lı her el, papazlı çoğu el · BB'nin call aralığı.
- Alıştırma (spot): `oyuncuSayisi: 2`. "Heads-up, BB ante, 8 BB efektif. SB'desin (buton), K♦4♣. Hamlen?" Fold / Min-raise / All-in. Doğru: All-in.

**t15-d8 · Heads-up postflop** (sv 10)
- Karar: heads-up'ta c-bet ve pot alma girişimleri sıklaşır; top pair çok güçlü, ikinci per çoğu zaman showdown elidir.
- İçerik: küçük boyut · BB'nin flop'ta geniş savunması · el değeri kayması.
- Alıştırma (spot): `oyuncuSayisi: 2`. "Heads-up, 25 BB. SB'den 2 BB açtın, BB call etti. Flop Q♣7♦3♠, BB check. SB'desin, 9♠5♠. Hamlen?" Check / Potun üçte biri / Pot. Doğru: Potun üçte biri.

#### t16 · PKO ve özel formatlar (seviye 10) · 9 ders

Özet: "Bounty kararları nasıl değiştirir, kapsayan ve kapsanan; satellite ve hızlı yapılar."

**t16-d1 · Bounty mantığı** (sv 10)
- Karar: bounty, ancak rakibi kapsıyorsan (ya da eşitsen) senin all-in kararına değer ekler; kapsanıyorsan rakibin call kararına ekler.
- İçerik: düz bounty ve PKO (eleme ödülünün bir kısmı nakit, bir kısmı kendi başına eklenir) · bounty'nin büyüklüğü turnuva ilerledikçe değişir.
- Alıştırma (doğru/yanlış): "Seni kapsayan bir oyuncunun all-in'ine call edip kazanırsan, onun bounty'sini alırsın." Doğru cevap: Yanlış (onu elemiyorsun).

**t16-d2 · Bounty'yi kabaca chip'e çevirmek** (sv 10)
- Karar: bounty'nin değerini, o anki chip'in yaklaşık para değeriyle karşılaştırarak kaba bir chip karşılığına çevir; sonuç kaba tahmindir, kararı yönlendirir, kesin eşik vermez.
- İçerik: kaba yöntemin mantığı (bölümün anlatımında tek cümle; alıştırma konusu değil, `dogrulamaGerekli: true`) · bounty büyüdükçe call ve all-in aralığı genişler · aşamaya göre etkisi.
- Alıştırma (seçmeli): "PKO'da kapsadığın bir rakibin başındaki ödül büyüdükçe, onun all-in'ine call aralığın?" (A) Daralır (B) Genişler ✓ (C) Değişmez.

**t16-d3 · Kapsıyorsan: call geniş** (sv 10)
- Karar: kısa stack'in all-in'ine karşı onu kapsıyorsan ve bounty büyükse call aralığın chip EV'ye göre belirgin genişler.
- İçerik: kısa stack + büyük bounty = çok geniş call · arkada konuşacak oyuncu varken daha dar · multiway'de bounty paylaşımı yok, kazanan alır.
- Alıştırma (spot): "PKO, BB ante. SB 8 BB ile all-in yaptı; başında büyük bir ödül var. BB'desin, 40 BB, Q♣6♦. Hamlen?" Fold / Call. Doğru: Call. `dogrulamaGerekli: true`.

**t16-d4 · Kapsanıyorsan** (sv 10)
- Karar: başındaki ödül büyük ve seni kapsayan oyuncular varken daha geniş call edilirsin; blöf all-in'ini azalt, value all-in'ini koru.
- İçerik: fold equity kaybı · açılış ve izolasyon girişimlerinde dikkat.
- Alıştırma (seçmeli): "PKO. Sen 15 BB'sin ve başında büyük bir ödül var. BTN'desin; blind'lerdeki iki oyuncu da seni kapsıyor. All-in aralığın normal turnuvaya göre?" (A) Daralır ✓ (B) Genişler (C) Değişmez.

**t16-d5 · PKO'da açılış ve izolasyon** (sv 10)
- Karar: büyük ödüllü kısa stack'in limp'ine ya da açılışına karşı, onu kapsıyorsan izole etmek için daha geniş raise; arkada seni kapsayan başka oyuncu varsa dikkat.
- İçerik: tek rakibe karşı all-in'i almak · multiway'de ödül bir kişiye gider · erken aşamada bounty'nin görece büyüklüğü.
- Alıştırma (spot): "PKO, BB ante, 40 BB. HJ'deki 10 BB'lik oyuncu (başında büyük ödül) limp etti, CO fold etti. BTN'desin, K♠9♣. Hamlen?" Fold / Raise 4 BB / All-in. Doğru: Raise 4 BB. Kabul edilebilir: All-in. `dogrulamaGerekli: true`.

**t16-d6 · PKO'da geç aşama ve final masası** (sv 10)
- Karar: final masasına yaklaştıkça ödül basamakları bounty'ye göre büyür; ICM yeniden ağır basar, bounty için marjinal call'lar azalır.
- İçerik: bounty / ödül basamağı oranı · final masasında kalan bounty'ler · her iki etkiyi birlikte tartmak.
- Alıştırma (seçmeli): "PKO final masası, 6 kişi; ödül basamakları büyük, bounty'ler görece küçük. Kısa stack'in all-in'ine call kararın normal bir final masasına göre?" (A) Bounty yüzünden çok daha geniş (B) Biraz daha geniş ama ICM yine belirleyici ✓ (C) Daha dar.

**t16-d7 · Satellite: hedef bilet** (sv 10)
- Karar: bütün ödüller eşitse (bilet), bileti neredeyse garantilediğinde en güçlü elleri bile fold et; fazladan chip değersizdir.
- İçerik: satellite balonu · kısa stack'lerin varlığı · hands.ts t18 spotu.
- Alıştırma (seçmeli): "Satellite: 10 bilet, 11 oyuncu kaldı. Sen 40 BB ile 2. sıradasın; masada 2 BB'lik iki kısa stack var. UTG'deki 20 BB'lik oyuncu all-in yaptı. BTN'desin, A♣A♦. Hamlen?" (A) Call (B) Fold ✓. Neden: fold edersen bilet neredeyse garanti; call edip kaybedersen tehlikeye girersin; kazanmak bileti büyütmez.

**t16-d8 · Turbo ve hyper yapılar** (sv 10)
- Karar: blind'lerin hızlı arttığı yapıda erken chip toplamak daha değerlidir, push/fold bölgesine erken girilir, spekülatif eller değer kaybeder.
- İçerik: stack derinliği haritası (t7-d1) hızlı akar · erken aşamada daha agresif açılış ve 3-bet.
- Alıştırma (seçmeli): "Hyper turbo, ilk seviyelerde 25 BB'n var. Normal yapıya göre hangisi doğru?" (A) Spekülatif ellerle ucuz flop görmek daha değerli (B) Yüksek kartlı ellerle daha erken all-in ve resteal ✓ (C) Paraya kadar beklemek.

**t16-d9 · Kendi geç kaydın ve yeniden giriş** (sv 10, Kapı P eki)
- Karar: geç kayıtla masaya 15–25 BB ile oturuyorsan kısa stack'sin: ilk turlarda push/fold, reshove ve squeeze araçlarıyla oyna, derin stack oyunu oynamaya çalışma. Yeniden giriş yalnızca oturumdan önce belirlediğin bütçenin içindeyse düşünülür; kaybı telafi etmek için yeniden giriş yapılmaz.
- İçerik: geç kayıtta stack'in BB değerini ilk elde oku · rakipleri tanımadan popülasyon varsayımı ("Popülasyon eğilimleri" dersi) · sorumlu oyun: bütçe, mola, "yeniden giriş yeni bir karardır" (para teşviki ve kazanç vaadi dili yok).
- Alıştırma (seçmeli): "Turnuvadan elendin, geç kayıt hâlâ açık ve oturumdan önce belirlediğin giriş sayısına ulaştın. En doğru adım?" (A) "Bu kez olacak" deyip yeniden girmek (B) Planına uyup oturumu bitirmek ✓ (C) Kaybı çıkarmak için daha pahalı bir turnuvaya girmek. `dogrulamaGerekli: false`. İkinci örnek (spot): "Turnuva, BB ante. Geç kayıtla 18 BB ile oturdun. CO 2,2 BB açtı (40 BB), herkes fold etti. BTN'desin, A♠J♦. Hamlen?" Fold / Call / All-in. Doğru: All-in.

#### t17 · Gelişim: sık hatalar, el analizi, zihinsel oyun (seviye 10) · 11 ders

Özet: "1–2 yıllık oyuncunun en pahalı altı hatası, elini sonuçtan bağımsız gözden geçirmek, uzun turnuvada odak."

**t17-d1 · Sık hata: BB'yi fazla fold etmek** (sv 10)
- Karar: BB ante'li potta geç pozisyonun min-raise'ine karşı suited ve bağlantılı elleri fold etme.
- Alıştırma (spot): "Turnuva, BB ante, 35 BB. BTN 2 BB açtı. BB'desin, Q♠5♠. Hamlen?" Fold / Call / 3-bet. Doğru: Call.

**t17-d2 · Sık hata: her board'a c-bet, turn'de otomatik vazgeçme** (sv 10)
- Karar: c-bet'i board'a göre seç; turn'de vazgeçmeyi de turn kartına göre.
- Alıştırma (spot): "Varsayılan senaryo. Flop 9♥8♥7♣, BB check. BTN'desin, A♠K♦. Hamlen?" Check / Potun üçte biri / Pot. Doğru: Check.

**t17-d3 · Sık hata: orta stack'te pozisyonsuz 3-bet'e call** (sv 10)
- Karar: 20–35 BB'de pozisyonsuz kaldığın 3-bet'e call yerine all-in ya da fold.
- Alıştırma (spot): "Turnuva, BB ante, 25 BB efektif. HJ'den 2,2 BB açtın, BTN 6 BB'ye 3-bet yaptı, blind'ler fold etti. K♠J♦. Hamlen?" Fold / Call / All-in. Doğru: Fold. Neden: call edersen pozisyonsuz ve düşük SPR'li bir potta domine olan bir elle kalırsın; KJo bu 3-bet'e karşı all-in için de yeterince güçlü değil. Yanılgı: "6 BB'yi görmek ucuz".

**t17-d4 · Sık hata: river'da ince value'yu kaçırmak, kötü yerde hero call** (sv 10)
- Karar: daha kötü eller call ediyorsa bahis yap; pasif rakibin büyük bahsine "belki blöftür" diye call etme.
- Alıştırma (seçmeli): "River'da station'a karşı top pair iyi kicker'la check edip showdown'da kazandın. Hangisi doğru değerlendirme?" (A) İyi oynadım, kazandım (B) Daha kötü eller call edeceği için value bet kaçırdım ✓ (C) Fark etmez.

**t17-d5 · Sık hata: balonda yanlış stack rolü** (sv 10)
- Karar: büyük stack olarak balonda pasif kalma; orta stack olarak hafif call etme.
- Alıştırma (seçmeli): "Balonda 70 BB ile chip liderisin. Son bir saattir yalnızca premium ellerle oynuyorsun. Hangisi doğru?" (A) Doğru, lider risk almamalı (B) Orta stack'lerin sıkışmasından yararlanmıyorsun; açılışlarını genişletmelisin ✓.

**t17-d6 · Sık hata: min-cash'e oynamak** (sv 10)
- Karar: paraya girmek hedef değil, ara basamaktır; para patlayana kadar her şeyi fold edip kısa stack'le paraya girmek çoğu zaman pahalıdır.
- Alıştırma (seçmeli): "Paraya 15 kişi var, 18 BB'n var. BTN'den herkes fold etti, A♥9♣. Paraya girmek için fold etmeyi düşünüyorsun. Hangisi doğru?" (A) Fold; paraya girmek öncelik (B) All-in ya da açılış; para uzak ve stack'in eriyor ✓.

**t17-d7 · El gözden geçirme süreci** (sv 10)
- Karar: eli sonuca göre değil, her karar noktasında "aralıklar, kova, boyut, rakip, ödül yapısı" sırasıyla incele ve tek bir öğrenme notu çıkar.
- İçerik: adımlar · yaygın hatalar (yalnızca river'a bakmak, rakibin elini bilerek geriye doğru düşünmek) · not alma.
- Alıştırma (sıralama): "El gözden geçirme adımlarını sırala: preflop aralıklar ve stack'ler · flop'ta kendi kovan ve rakibin aralığı · boyut ve alternatif hamleler · rakip tipi ve ödül yapısı · tek cümlelik öğrenme notu".

**t17-d8 · Sonuç odaklı düşünme ve varyans** (sv 10)
- Karar: kararın kalitesini sonuçtan ayır; doğru karar kısa vadede çok kez kaybedebilir.
- İçerik: tek elden ders çıkarmamak · "kötü yenilgi" sonrası strateji değiştirmemek · sorumlu oyun: kayıp kovalamak yok.
- Alıştırma (doğru/yanlış): "Bir all-in'i kaybetmen, kararının kötü olduğunu gösterir." Doğru cevap: Yanlış.

**t17-d9 · Tilt ve uzun turnuvada odak** (sv 10)
- Karar: tilt belirtilerini (aceleyle karar, intikam call'u, sıkılıp el oynamak) tanı; mola ver, oturumu sınırla.
- İçerik: uzun turnuvada yorgunluk ve dikkat · B-oyunun işaretleri · sorumlu oyun metinlerine bağlantı (mevcut sayfa).
- Alıştırma (seçmeli): "Üç saattir oynuyorsun ve son iki büyük potu kaybettin; bir sonraki elde 'artık sırası geldi' diye zayıf bir elle call etmek istiyorsun. En doğru adım?" (A) Call etmek (B) Bir mola vermek ve kararı aceleyle vermemek ✓ (C) Daha büyük potlar oynamak.

**t17-d10 · Çalışma planı** (sv 10)
- Karar: düzenli küçük çalışma (haftada birkaç el gözden geçirme, bir konu, kısa tekrar) büyük ama seyrek çalışmadan daha etkilidir.
- İçerik: hatalarım ve tekrar bölümünü kullanmak · bir haftada tek konu · ilerlemeyi karar kalitesiyle ölçmek (para değil).
- Alıştırma (seçmeli): "Hangisi daha etkili bir çalışma düzenidir?" (A) Ayda bir uzun oturum (B) Haftada üç kez 20 dakika: bir konu, birkaç el gözden geçirme, tekrar ✓.

**t17-d11 · Canlı ve online turnuva farkları** (sv 10, Kapı P eki)
- Karar: aynı çerçeveyi kullan, ayarı masaya göre yap. Canlıda (gözlem): açılışlar daha büyük, çok oyunculu pot daha sık, 3-bet ve river blöfü daha az; bu yüzden value'yu büyüt, blöf c-bet'ini azalt, büyük river aksiyonuna daha çok inan. Online'da aralıklar daha geniş ve agresiflik fazla; sömürü yerine varsayılana yakın oyna. İki ortamda da stack BB ile ölçülür.
- İçerik: saatte el sayısı ve blind yapısı (canlıda daha az el, aynı seviyede daha az karar) · tell'ler ikincildir, aksiyon ve boyut önce gelir · ante yapısı farkları (canlıda ante bazen geç başlar; ante yokken aralıklar daralır).
- Alıştırma (seçmeli): "Canlı turnuvada masadaki oyuncular flop'ta sık çok oyunculu gidiyor ve c-bet'e çok call ediyor. Online'daki 'kuru board'da aralığının çoğuyla küçük c-bet' alışkanlığını nasıl ayarlarsın?" (A) Aynen sürdürürüm (B) Blöf c-bet'lerini azaltır, value bahislerini büyütürüm ✓ (C) Hiç c-bet yapmam. `dogrulamaGerekli: true`.

### 2.6 Kontrol, tekrar ve seviye testleri

- Her ünitede kontrol (`-k`, 12 alıştırma, karışık) ve tekrar (`-r`, 8 alıştırma). İleri ünitelerin kontrolünde en az 6 karar senaryosu.
- Seviye testleri (`-t`, 20 alıştırma): t4-t "Turnuva seviye 3-4 testi" (kalır), t6-t "Turnuva seviye 5 testi" (adı değişir), t8-t "Turnuva seviye 6 testi", t10-t "Turnuva seviye 7 testi", t12-t "Turnuva seviye 8 testi", t14-t "Turnuva seviye 9 testi", t17-t "Turnuva bitirme testi". Yeni testler birleştirme adımında, bütün ileri içerik yazıldıktan sonra yazılır (bölüm 5).
- t5-m ve t6-m (masada karar) aynen kalır.

---

## 3. Seviye eşlemesi

### 3.1 Bugünkü mekanizma (kod okundu)

- Seviye pist başına 1–10 (`Durum.seviye`, `src/lib/ogren/ilerleme.ts`). Başlangıç ünitesi: pist sırasında seviyesi ≥ N olan **ilk** ünite (`baslangicSirasi`). Ondan önceki bitmemiş dersler "Seviyenle geçildi" görünür, açılır ama tamam sayılmaz (`yerlestir`, `gecildiSiniri`). Seviye değişince hiçbir kayıt silinmez.
- Seviye grup adları iki piste ortaktır (`SEVIYE_GRUBU`): 1–2 "Yeni başlıyorum", 3–4 "Temelleri biliyorum", 5–6 "Düzenli oynuyorum", 7–8 "Deneyimliyim", 9–10 "İleri seviye". `Kurulum.tsx` her seviyenin altında o seviyedeki ünite adlarını gösterir.
- Kısa test (`kisaTestBantlari`): içeriği olan seviyeler sıralanır, ikişer atlanır, son seviye eklenir, en fazla 4 bant; her bantta [bant, sonraki bant) seviyeli ünitelerden 2 seçmeli/doğru-yanlış soru. Bir yanlışta test durur ve öneri o bandın seviyesidir.

### 3.2 Yeni pistte seviye → başlangıç

| Seçilen seviye | Başlangıç ünitesi | Kim için |
|---|---|---|
| 1 | o1 Kartlar ve eller | Hiç bilmeyen |
| 2 | o3 Pozisyon | Kuralları bilen |
| 3 | o4 Başlangıç elleri | Cash oynamış, turnuvaya yeni |
| 4 | t4 Orta stack | Turnuva oynamaya başlamış |
| 5 | t5 Push/fold | Birkaç aydır oynayan, kısa stack'te kararsız |
| **6** | **t7 Preflop ileri** | **1–2 yıl düzenli turnuva oynayan, "iyiyim" diyen** |
| 7 | t9 Board okuma | Preflop'u güçlü, postflop'a odaklanmak isteyen |
| 8 | t11 Turn ve river | |
| 9 | t13 Oyuncu tipleri | |
| 10 | t15 Final masası | |

**Karar: "1–2 yıl oynuyorum / iyiyim" = seviye 6.** Gerekçe: skill'in tarifi (pozisyonları, turnuva/cash farkını, temel push/fold'u bilir) t1–t6'nın tamamını kapsar. Seviye 7 önerilmez, çünkü 2 yıllık oyuncunun en çok chip kaybettiği yer (flat/reshove/squeeze, BvB) t7–t8'dedir ve bu üniteler postflop bilgisi gerektirmeden hızlı kazanç verir. t5-m ve t6-m (masada karar) isteğe bağlı bir öz denetim olarak önerilebilir; zorunlu değil.

Grup adları değişmez: seviye 6 zaten "Düzenli oynuyorum" grubundadır ve bu, 1–2 yıllık oyuncunun kendini tarifiyle örtüşür. Seviye seçim ekranında ünite adları ("Preflop ileri: stack derinliğine göre · Blind'e karşı blind") kullanıcıya neyle karşılaşacağını zaten söyler.

Mevcut kullanıcı etkisi: turnuvada seviyesini 6 seçmiş kullanıcının başlangıcı t6'dan t7'ye kayar (t6 artık seviye 5); seviye 7–10 seçmiş olanlar bugün "hazırlanıyor" uyarısıyla t6'ya düşüyordu, yeni ünite dolunca kendiliğinden ileri kayarlar. Kayıt göçü gerekmez.

### 3.3 Önerilen küçük kod ve metin değişiklikleri (Adım 0)

1. **`seviyeOku` hatası.** "2 yıldır oynuyorum" yazan kullanıcı bugün **seviye 2** alır (metindeki ilk sayı alınıyor). Öneri: sayıdan önce süre kalıbına bak: `(\d+)\s*(yıl|sene)` → 6; `(\d+)\s*ay` → 3. Ayrıca `iyi` (iyiyim, iyi oynuyorum) → 6; kelime başında aranır ve olumsuzluk ("iyi değilim", "pek iyi değil") 6 vermez (Kapı P). Bu kurallar iki pistte de makul (cash'te 6 = "Flop: board ve c-bet"). Test: "2 yıldır oynuyorum" → 6, "6 aydır" → 3, "5" → 5, "iyiyim" → 6, "iyi değilim" → 6 değil.
2. **Yazı alanı ipucu.** `placeholder` metni: "ör. “6”, “2 yıldır oynuyorum” ya da “orta seviyedeyim”". Hata ipucu: "1 ile 10 arasında bir sayı, kaç yıldır oynadığın ya da “yeni, temel, orta, deneyimli, ileri” yaz." Yalnızca metin; yerleşim değişmez (değişmez 9 için Onay Ajanı'na beklenen fark olarak bildirilir).
3. **Kısa test tavanı.** Turnuva içeriği 7–10'a dolunca bugünkü kural bantları 1, 3, 5, 7 yapar ve 5. bandı geçen kullanıcı t7–t8'i atlayıp seviye 7'den başlar. Öneri: `KISA_TEST_TAVAN: Record<PistKimlik, number | null> = { cash: null, turnuva: 6 }`; bant seçiminde tavanın üstündeki seviyeler atılır, tavan son bant olur. Turnuva bantları **1, 3, 5, 6** kalır (bugünkü davranışla aynı). Gerekçe: 8 soruluk test kimseyi ileri bölümün başından öteye yerleştirmemeli; daha ileri başlamak isteyen seviyeyi elle seçer.
4. **(İsteğe bağlı) Son bantta soru sorma.** Bugün son bandın soruları sonucu değiştirmez (geçse de kalsa da öneri o banttır); iki pistte de 2 boş soru sorulur. Öneri: son banda gelindiğinde soru sorulmadan öneri verilir. Test süresi kısalır; davranış aynı kalır.

---

## 4. İçerik kuralları

### 4.1 Doğrulayıcının kuralları (`src/lib/mufredat/dogrula.ts`, özet)

- Ders (`tur: "ders"`): anlatım 2–4 paragraf; **8–12 alıştırma**; **en az 3 farklı tip**; zorluk (1–5) ders içinde azalmaz. Kontrol ve test en az 8 (hedef 12 ve 20). Terimler `src/data/glossary.ts`'te olmalı.
- Tipler: `secmeli`, `dogruYanlis`, `eslestirme` (≥3 [sol, sağ] çifti), `siralama` (≥3 öğe, doğru sırada yazılır), `sayi` (`tolerans` zorunlu, `birim`), `range` (el adları listesi), `spot`.
- `secmeli` ve `spot`: `dogru` seçenek sırası; `kabulEdilebilir` doğru cevapla aynı olamaz. Her alıştırmada `neden`, `yanilgi`, `dogrulamaGerekli` (true/false) zorunlu.
- `spot`: ya `spotKimlik` (mevcut spot) ya `spot` (yeni tanım), ikisi birden değil; `kartlar` taşımaz; `rakipAraligi` ve soru/seçenek metninde hero eli dışında somut el (A♠K♦ gibi iki kart) bulunamaz.
- Görünen metinde iç ders kodu ("t9-d3", "t9'da"), "sitenin", "Range aracı", dosya yolu yasak (`yasakKaliplar`). Önceki derse atıf ders adıyla yapılır: "“Squeeze” dersinde".
- Ondalık virgül (2,2 BB); kart simgeleri ♠♥♦♣; spot verisinde kısa yazım (`AhKd`).

### 4.2 Senaryo sorusu nasıl yazılır

Şablon:

> "Turnuva, BB ante, {stack} BB efektif. {Aksiyon özeti}. {Koltuk}'sın/'desin, {el}. Hamlen?"

- **Bağlam önce:** stack, ante, kim açtı, boyut, kim call etti, board ve flop aksiyonu. Rakip tipi önemliyse bir sıfatla ("sık 3-bet yapan", "pasif") ve gerekirse `rakipAraligi`'nda sade sözle.
- **Seçenekler gerçek oyuncu seçenekleridir**, boyut sınıfı olarak: "Check", "Potun üçte biri", "Yarım pot", "Potun üçte ikisi", "Pot", "Potun 1,25 katı", "Call", "3-bet 5,5 BB", "All-in", "Fold". 2–4 seçenek. Seçenekler birbirinden açıkça ayrı sınıflar olmalı; "potun %31'i / %33'ü" gibi ince ayrım yasak.
- **Karışık strateji:** ikinci iyi seçenek `kabulEdilebilir` olur (doğru sayılmaz, hata da sayılmaz). Üç seçeneğin üçü de savunulabiliyorsa soru yazılmaz.
- **`neden`:** 2–3 cümle: kural + bu spotta neden geçerli. Hesap gerekiyorsa tek cümle ("potta 5,9 BB var, küçük bahis ucuza çok fold alır").
- **`yanilgi`:** gerçek bir oyuncu hatasından, birinci tekil düşünce olarak: "Elim yok, check edeyim" / "AJ güçlü, küçük 3-bet yapıp bakarım".
- **Rakibin eli hiçbir yerde yok** (soru, seçenek, `rakipAraligi`, `neden` dahil). El bittikten sonra açılan eller yalnızca showdown analizi sorularında ve `kartlar.eller` ile.
- **Zorluk:** 1 kural tanıma, 2 kuralı tek değişkenle uygulama, 3 iki etkenin dengesi (board + rakip), 4 istisna, 5 sömürü ya da ICM ile birleşik karar.
- **Tip karışımı (ileri ders, 10–12 alıştırma):** 4–6 `spot`/senaryolu `secmeli`, 1–2 `dogruYanlis` (kural ve istisnası), 1 `eslestirme` ya da `siralama`, 1–2 kavram `secmeli`. `range` yalnızca `ranges.json`'daki açılış ve push aralıkları için (reshove, 3-bet, flat aralıkları betikle denetlenemez; `range` tipinde sorulmaz). `sayi` yalnızca pratik sayılar için ve en fazla 2.

### 4.3 Spot masası: `spot` alanı

Spot alıştırması masayı `src/lib/ogren/alistirma.ts` → `spotEl` ile çizer; pot, call miktarı ve aksiyon özeti `replay()` ile derlemede hesaplanır (`src/lib/poker/replay.ts`).

```json
{
  "kimlik": "a5", "tip": "spot", "zorluk": 3,
  "soru": "Turnuva, BB ante, 35 BB efektif. BTN 2,2 BB açtın, BB call etti. Flop K♠7♦2♣, BB check. Hamlen?",
  "secenekler": ["Check", "Potun üçte biri", "Potun dörtte üçü"],
  "dogru": 1,
  "neden": "…", "yanilgi": "…", "dogrulamaGerekli": false,
  "spot": {
    "oyun": "turnuva", "oyuncuSayisi": 6, "stackBB": 35, "heroPoz": "BTN", "heroEl": "6s5s", "ante": 1,
    "aksiyonlar": ["BTN r2.2", "SB f", "BB c", "F Ks7d2c", "BB x"],
    "rakipAraligi": "BB'nin BTN açılışına call aralığı: geniş; çiftler, as'lı ve suited eller ağırlıklı. Flop'ta check etti."
  }
}
```

Kurallar:

- Koltuklar yalnızca `UTG, HJ, CO, BTN, SB, BB`. `oyuncuSayisi` 2–6 çizilir (doğrulayıcı 9'a izin verir ama masa 6 koltuktur); 6'dan azsa erken koltuklar masadan düşer. Heads-up: `oyuncuSayisi: 2` (SB = buton). 8–9 kişilik masaya özgü koltuk (UTG+1, LJ) gerekiyorsa soru `secmeli` olarak metinle yazılır.
- `aksiyonlar` replay biçimindedir: `"CO r2.2"` raise toplam, `"BB c"` call, `"SB l"` limp, `"BB x"` check, `"BTN b1.9"` bet, `"SB a"` all-in, `"F Ks7d2c"` flop, `"T 2h"` turn, `"R 5c"` river. Preflop'ta geçmeyen oyuncu fold etmiş sayılır. Dizi **kahramanın sırasıyla bitmelidir** (masa özeti "Sıra sende." ile biter; testte denetlenir).
- `ante: 1` BB ante'dir (pota 1 BB). `stackBB` bugün **bütün oyunculara** uygulanır; farklı stack'ler (kapsama, ICM, kısa stack all-in'i) çizilemez. Adım 0'da `SpotTanimi`'ne isteğe bağlı `stacklar?: Partial<Record<koltuk, number>>` eklenir ve `spotEl` bunu `replay`'in mevcut `stacks` girdisine geçirir (`Hand` tipinde ve masada zaten var; görsel değişiklik yok). Eklenmezse farklı stack'li senaryolar `secmeli` yazılır.
- `heroEl` dört karakter (`6s5s`); board kartları ve el çakışmaz. `rakipAraligi` arayüzde "Rakip aralığı (varsayım):" ile gösterilir; sade Türkçe, somut el yok, yüzde yazılacaksa yalnızca `ranges.json`'dan gelen yaklaşık değer.
- Mevcut spota bağlanmak (`spotKimlik`: `t01`–`t26`, drills.json'daki `p6/p10/p15-…` push ve `s6/s10/s15-…` call spotları): seçenekler ve cevap spotla **birebir** aynı olmalıdır (testte denetlenir). Preflop kısa stack kararlarında betikli spotlar önceliklidir. `hands.ts` ve `drills.json`'a yazar grupları yeni spot **eklemez** (dosya çakışması); yeni spot = satır içi `spot` alanı.
- hands.ts'teki ICM spotları (t14–t22) kullanılmadan önce cevapları bu tasarımla yeniden denetlenir; uyuşmazlık varsa satır içi spot yazılır, eski spot değiştirilmez.

### 4.4 Sayılar: "yaygın başlangıç noktası" kuralı

- Bahis boyutu, sıklık ve aralık genişliği **yaklaşıklık diliyle** ve **yuvarlak değer ya da aralık** olarak verilir: "potun üçte biri civarı", "2–2,3 BB", "açılışın yaklaşık 2,5–3 katı", "çok sık", "aralığının büyük kısmıyla".
- Yasak: kesin sıklık ("%73 c-bet"), ondalıklı boyut kesinliği, "solver şunu yapar", isim verilmiş ya da uydurulmuş kaynak, "her zaman / asla" ile verilen sömürü.
- Bir sayının neden doğru olduğu tek cümlelik aritmetikle gösterilebilir (4.2); aritmetik içeren her cümle betikle ya da elle adım adım yeniden hesaplanır ve ünite raporuna yazılır.
- Alıştırmanın doğru cevabı bir sayının kesinliğine dayanmaz; seçenekler boyut sınıflarıdır.
- Popülasyon iddiaları ("düşük limitte river'da az blöf") **gözlem** olarak yazılır ve `dogrulamaGerekli: true` taşır.

### 4.5 `dogrulamaGerekli` politikası

- `false`: genel kabul görmüş, yönü tartışmasız karar (ıslak board'da set ile hızlı oyna; showdown değeri olmayan el blöf adayıdır; betikle doğrulanan push/fold; bilet garantisinde satellite fold).
- `true`: karışık strateji, rakibe ya da ödül yapısına bağlı karar, popülasyon gözlemi, belirli bir boyut önerisi (3-bet boyutu gibi), ICM yönündeki her sınırda karar.
- Bir derste `true` oranı yüksekse (yarıdan fazla) ders "tek karar" ilkesinden sapmış olabilir; yazar kuralı daha net bir spota taşır.

### 4.6 `denetle.mts` ile ne denetlenir, ne denetlenemez

Denetlenir (betik, `denetim` alanıyla):
- Board sınıfı ve özellikleri: `boardDoku`, `boardSec`, `boardDokuEsleme` (kuru, ıslak, çiftli, monoton; floş ve kent çekişi). Yalnızca betiğin sınıflarıyla; "orta bağlantılı" gibi stratejik aile adları betik sınıfı değildir.
- El gücü ve nut: `kategori`, `enIyiBes`, `nuts`, `nutsKategori`, `kazanan` (kova sorularında elin per/iki per/set olduğunu doğrulamak için).
- Blocker sayımı: `blokerKombo` (ör. "A♠ elindeyken rakibin nut floş kombinasyonu kalır mı").
- Kısa stack preflop: `push`, `pushAraligi`, `pushKosul`, `pushEsleme`, `pushSirasi`, `pushKapsar`, `callShove`, `acilis`, `acilisAraligi`, `equitySirasi`, `equityEnIyi` (sayı göstermeden sıralama).
- Pratik sayılar: `bolum`, `efektif`, `antePot`, `bolge`.
- Testlerde ayrıca: spot masası özeti (her spot "Preflop" ile başlar, "Sıra sende." ile biter, yalnızca görünen kartlar), spot bağlarının seçenek/cevap eşliği, yasak kalıplar, rakip eli sızıntısı, aynı kartın iki kez kullanılması.

Denetlenemez (insan ya da ikinci uzman ajan denetler):
- Postflop strateji (c-bet, boyut, barrel, check-raise, river kararı), sömürü ayarları, ICM yönleri, PKO kararları, 3-bet/4-bet aralıkları, reshove ve flat aralıkları. Bunlar için her ünite raporunda "denetlenmeyen iddialar" listesi ve ikinci uzmanın örneklem denetimi (her derste en az 2 alıştırma) zorunludur.
- ICM sayıları: betikte ICM hesaplayıcısı yok; ICM alıştırmaları yalnızca yön sorar ("daralır / genişler"), sayı sormaz.

### 4.7 ONAY-AJANI.md değişmez 8 için önerilen açıklama

Değişmez metni değiştirilmez. Kapı P'de kabul edildi ve `docs/ekip/ONAY-AJANI.md`'ye 8a olarak eklendi (eklenen metinde 5. koşul var: popülasyon gözlemi alıştırmada her zaman "doğrulama gerekli" işaretlidir). Önerilen ilk metin:

> **8a. Strateji varsayılanları.** Bahis boyutu, sıklık ve aralık genişliği gibi strateji varsayılanları, şu koşulların hepsi sağlandığında uydurma sayı sayılmaz: (1) metinde "yaygın başlangıç noktası", "civarı", "genellikle" gibi yaklaşıklık diliyle ve yuvarlak değer ya da aralık olarak verilir; (2) kesin sıklık, solver çıktısı ya da kaynak iddiası taşımaz; (3) genel kabul görmüş bir ilkeye dayanır, dayanmıyorsa ya da karar rakibe, ödül yapısına veya popülasyon gözlemine bağlıysa "doğrulama gerekli" işaretlidir; (4) alıştırmanın doğru cevabı bu sayının kesinliğine dayanmaz (seçenekler açıkça ayrı boyut sınıflarıdır). İçinde aritmetik olan her cümle yine adım adım ve betikle ya da elle yeniden hesaplanır.

### 4.8 Sözlük eklemeleri (Adım 0'da tek seferde)

Ders terimleri sözlükte olmalıdır ve `glossary.ts` paylaşılan dosyadır; yazar grupları düzenlemez. Eklenecekler (kategori `strateji` ya da `turnuva`): Maniac · Balina (whale) · Eğlence oyuncusu (fish) · Reg (düzenli oyuncu) · Kova (bucketing) · Aralık bahsi (range bet) · Delayed c-bet · Tavanlı aralık (capped range) · Reshove (Resteal'in eş adı olarak `aliases`) · Flat call (Cold call'un eş adı) · BvB (blind'e karşı blind) · PKO (progressive knockout) · Ladder (basamak atlamak) · Min-cash · Turbo / hyper · VPIP / PFR · Popülasyon eğilimi · Kalın value · Sonuç odaklı düşünme. Tanımlar 1–2 cümle, Türkçe, sayı içermez.

---

## 5. Uygulama planı

### 5.1 Adım 0 · Harita, kod, sözlük (tek ajan, sıralı, diğer her şeyden önce)

Dosyalar: `scripts/mufredat/iskelet.py`, `scripts/mufredat/icerik/t1.json`, `t2.json` (silinir), `t6.json`, `src/lib/mufredat/dogrula.ts`, `src/lib/mufredat/tipler.ts`, `src/lib/ogren/alistirma.ts`, `src/lib/ogren/ilerleme.ts`, `src/app/ogren/Kurulum.tsx`, `src/data/glossary.ts`, testler (`src/lib/ogren/seviye.test.ts`, `ilerleme.test.ts`, gerekirse `src/lib/mufredat/*.test.ts`), üretilen `src/data/mufredat.json` ve `docs/mufredat/01-iskelet.md`, `docs/ekip/KARARLAR.md` (taslak karar).

1. `iskelet.py`: turnuva ünitelerini bu belgenin 2.1 ve 2.4–2.5 bölümlerine göre yaz: başlık, seviye, renk (yalnızca mevcut `RENK` anahtarları: t7–t8 `preflop`, t9–t11 `postflop`, t12–t13 `ileri`, t14–t15 `icm`, t16 `turnuva`, t17 `ileri`), özet, ders başlıkları, kazanım (= dersin "Karar" satırı, kısaltılmış), önkoşullar, seviye testleri. `PIST["turnuva"]` sırası 2.1'deki gibi. Ders silinen ya da araya eklenen ünitelerde (t1, t6) **her ders açık kimlik taşır** (tuple'ın 4. öğesi), böylece sıralı numaralandırma kaymaz.
2. Emekli kimlikler: `EMEKLI = {"t1-d4", "t2-d1", "t2-d2", "t2-d3", "t2-d4", "t2-d5", "t2-k", "t2-r", "t2-t", "t6-d1"}` ve ünite `t2`. Betik, haritada ya da içerik dosyasında bu kimliklerden biri görünürse hata verir. Bir test bunu sınar.
3. Mekanik içerik taşıma: t2-d3 → t1-d6, t2-d5 → t1-d7, t2-d4 → t1-d8 (alıştırmalar olduğu gibi, yalnızca anahtar değişir); t1-d4 ve t6-d1 içerikten çıkar; `t2.json` silinir. Önkoşul ve anlatım atıfları güncellenir (`grep` ile: "M oranı", "Ante ve BB ante", "Fiyat: gereken equity", "Stack'i ölçmek", "Blind seviyeleri"). `docs/mufredat/unite-t2.md` başına "emekli; içerik t1'e taşındı" notu.
4. `dogrula.ts`: pist ünite sınırı pist bazlı olur: turnuva **10–20**, cash 10–14 (Kapı P kararı, KARARLAR.md). Testi: turnuva 21 ünite → hata, cash 15 ünite → hata.
5. `tipler.ts` + `alistirma.ts`: `SpotTanimi.stacklar?` → `replay` `stacks` (4.3). Doğrulayıcı: değerler pozitif, anahtarlar geçerli koltuk. Bir test: farklı stack'li satır içi spotun masa özeti.
6. `ilerleme.ts`: `seviyeOku` süre kalıbı ve "iyi" (3.3/1), kısa test tavanı (3.3/3); isteğe bağlı son bant (3.3/4). `Kurulum.tsx`: yalnızca placeholder ve ipucu metni (3.3/2).
7. `glossary.ts`: 4.8'deki terimler.
8. Testleri yeni haritaya uyarlamak: `seviye.test.ts` (boş seviyeler artık 6–10; turnuva seviye 8 → t11), `ilerleme.test.ts` (t1-d3/a3 ve a6'ya bağlı sayı ve range testleri: yeniden yazılacak bir derse değil, değişmeyecek bir ortak üniteye ya da cash dersine bağlanır), kısa test bant testleri.
9. `python3 scripts/mufredat/iskelet.py`, `node scripts/mufredat/denetle.mts`, `npm test`, `npm run typecheck` yeşil; commit.

Kabul ölçütleri: turnuva pisti 20 ünite ve doğru sırada (132 turnuva dersi); t7–t17 dersleri "hazırlanıyor" olarak görünür; emekli kimlik testi kırmızıya düşürülebiliyor (negatif test); mevcut bir v2 kaydı (t2-d1 tamamlanmış örnek) yüklenince hata yok, ana ekran açılıyor; "2 yıldır oynuyorum" → seviye 6; turnuva kısa test bantları 1, 3, 5, 6.

### 5.2 Paralel yazar grupları (Adım 0'dan sonra, dosya çakışması yok)

Her grup yalnızca kendi `scripts/mufredat/icerik/t*.json` ve `docs/mufredat/unite-t*.md` dosyalarına yazar. Üretilen dosyalar (`src/data/mufredat.json`, `docs/mufredat/01-iskelet.md`), `glossary.ts`, `hands.ts`, `drills.json`, `iskelet.py` ve `docs/poker-uzman/ogrenilenler.md` **commit edilmez** (gerekirse yerelde üretilir, testten sonra geri alınır). Grubun öğrendikleri ünite raporunun sonundaki "Öğrenilenler" bölümüne yazılır; birleştirme adımı bunları günlüğe taşır. Sözlükte olmayan bir terim gerekiyorsa derste kullanılmaz, raporda istenir.

| Grup | Üniteler | Ders | Yük |
|---|---|---|---|
| **A · Temel revizyon** | t1, t3, t4, t5, t6 (+ k, r; t4-t, t6-t) | 30 | Çoğu düzenleme: hesap alıştırmalarını senaryoya çevirmek, 12 dersi yeniden yazmak |
| **B · Preflop ileri ve flop** | t7, t8, t9, t12 (+ k, r) | 32 | Preflop ağaçları, BvB, board ve c-bet, 3-bet potları (board kuralları aynı elde kalsın diye t9 ile t12 aynı grupta) |
| **C · Postflop ve sömürü** | t10, t11, t13 (+ k, r) | 34 | Kovalar, turn/river, oyuncu tipleri |
| **D · ICM, formatlar, gelişim** | t14, t15, t16, t17 (+ k, r) | 36 | ICM ve balon, final masası, PKO, sık hatalar |

Seviye testleri t8-t, t10-t, t12-t, t14-t, t17-t gruplar arası içerik istediği için birleştirme adımına bırakılır (iskelet durumundaki test dersi doğrulayıcıdan geçer).

**Ortak talimat (her yazar ajanına):**

> Önce `.claude/skills/poker-turnuva-uzmani/SKILL.md`'yi oku ve rolü üstlen; "Her çalışmaya başlarken" adımlarını uygula. Sonra `docs/poker-uzman/tasarim.md`'nin 2.3, 4. bölümünü ve sana verilen ünitelerin ders listesini oku. Her ders, listedeki tek kararı öğretir; başlık, kazanım ve sıra haritadaki gibidir (`iskelet.py`), değiştirme. Anlatım: kural → neden → ne zaman bozulur → masada örnek. Alıştırmalar 4.2'deki şablonla; hesap alıştırması yok; sayılar 4.4'teki dille. Listedeki örnek alıştırmayı kullan ya da aynı kararı öğreten daha iyisini yaz. Yalnızca kendi `icerik/t*.json` ve `docs/mufredat/unite-t*.md` dosyalarına yaz. Bitince: `python3 scripts/mufredat/iskelet.py && node scripts/mufredat/denetle.mts && npx vitest run` yerelde yeşil; üretilen dosyaları geri al; ünite raporunu (tip dağılımı, betikli alıştırmalar, denetlenmeyen strateji iddiaları, `dogrulamaGerekli: true` olanların gerekçesi, öğrenilenler) yaz; commit et, push etme.

**Gruba özel ek talimat:**

- **A:** 1.3'teki tabloya uy: KORU derste yalnızca listedeki alıştırmalar çıkar; yerlerine aynı kararı soran senaryo gelir; mevcut betikli spotlar ve range soruları korunur. YENİDEN YAZ derste alıştırma kimlikleri `b1`'den başlar. t1-d6/7/8 taşınmış içeriktir: hesap alıştırmalarını çıkar, kalan metni t1'in diline uydur. Ders başına 8–9 alıştırma yeter (temel bölüm kısa).
- **B:** t9'daki board aileleri ve boyut dili, t12 ve diğer grupların başvuracağı kanondur: t9-d1 anlatımında aileleri ve betik sınıflarıyla ilişkisini net yaz. Preflop spotlarında farklı stack'ler için `stacklar` alanını kullan. Reshove/flat/3-bet aralıklarını `range` tipinde sorma.
- **C:** Varsayılan postflop senaryosunu (2.5) kullan, board dilini t9'la aynı tut (t9 içeriği yazılmamışsa bu belgedeki aile adları kanondur). t13'te her tip dersi aynı dört soruyu (blöf, value boyutu, preflop aralık, savunma) cevaplasın; popülasyon iddiaları gözlem dilinde ve `dogrulamaGerekli: true`.
- **D:** ICM'de sayı yok, yalnızca yön. hands.ts'teki ICM spotlarını kullanmadan önce cevaplarını bu belgeyle karşılaştır. PKO'da bounty'yi chip'e çevirme yöntemi alıştırma konusu olmaz. t17'deki sık hatalar başka ünitelerin kurallarını tekrarlar; ders adıyla atıf ver ("“Squeeze” dersinde gördüğün gibi"), kod verme. Sorumlu oyun dili: kayıp kovalamak yok, para teşviki yok, mola ve oturum sınırı.

**Grup kabul ölçütleri:**

1. Doğrulayıcı ve denetleyici hatasız; `npx vitest run` yerelde yeşil.
2. Her ders 8–12 alıştırma, ≥3 tip, zorluk artan; ileri derslerde ≥4 karar senaryosu, `sayi` ≤2 ve yalnızca pratik.
3. Hesap alıştırması (gereken equity, başabaş fold, equity yüzdesi, M, SPR sayısı) sıfır; `grep -c '"tur": "gerekenEquity"'` vb. grubun dosyalarında 0.
4. Kesin sıklık, solver ya da kaynak iddiası yok; boyutlar 4.4 dilinde.
5. Rakip eli hiçbir metinde yok; iç ders kodu yok.
6. Ünite raporu yazıldı; ikinci bir uzman ajan (aynı skill, bağımsız) her dersten en az 2 alıştırmayı denetledi ve bulguları raporda.
7. Emekli kimlik ve eski alıştırma kimliği yeniden kullanılmadı (5.3).

#### Adım 0 sonrası yazar notu (2026-12-09)

Adım 0 tamamlandı (dal `claude/wizardly-meitner-ch8abk`). Harita `iskelet.py`'de, üretilen hâli `docs/mufredat/01-iskelet.md`'de: ders kimlikleri, başlıklar, kazanımlar ve önkoşullar oradan okunur. Yazar grupları başka bir hazırlık beklemeden başlayabilir.

**İçerik dosyaları ve `iskelet.py`'nin okuması.** `iskelet.py` `scripts/mufredat/icerik/*.json` dosyalarının hepsini ad sırasıyla okur; dosya adı ünite kimliğidir (`t9.json` → `t9`). Biçim: `{"t9-d1": {"anlatim": [...], "terimler": [...], "alistirmalar": [...]}, ...}`. Kurallar (betik ihlalde durur): her anahtar `<ünite>-` ile başlar ve haritada vardır (`t7-d1`…`t7-d9`, `t7-k`, `t7-r`; ders sayıları 2.4–2.5'teki gibi); yalnızca bu üç alan; aynı kimlik iki kez yok; emekli kimlik (`t1-d4`, `t2-*`, `t6-d1`, ünite `t2`) yok. Dosyada bulunan ders "dolu" olur ve tam doğrulamaya girer (anlatım 2–4 paragraf, 8–12 alıştırma, ≥3 tip, artan zorluk; kontrol/test ≥8); dosyada olmayan ders "hazırlanıyor" kalır. Yani dosya kısmi olabilir, ama içine yarım ders konmaz.

| Grup | Dosyalar | Durum |
|---|---|---|
| A | `t1.json`, `t3.json`, `t4.json`, `t5.json`, `t6.json` | Var. `t1.json`: d1, d2, d3, d5, d6, d7, d8, k, r (d6–d8 eski t2-d3/d5/d4 içeriği, alıştırmalar olduğu gibi). `t6.json`: d2–d6, k, r, t, m (d1 çıktı). Hesap alıştırmaları yerinde, A çıkarır. |
| B | `t7.json`, `t8.json`, `t9.json`, `t12.json` | Yok; grup oluşturur. |
| C | `t10.json`, `t11.json`, `t13.json` | Yok; grup oluşturur. |
| D | `t14.json`, `t15.json`, `t16.json`, `t17.json` | Yok; grup oluşturur. |

Seviye testleri (`t8-t`, `t10-t`, `t12-t`, `t14-t`, `t17-t`) birleştirme adımına kalır: yazar dosyasına koymaz. `docs/mufredat/unite-t*.md` raporları da grup oluşturur (B–D için yok; A için `unite-t1.md`, `unite-t3.md`… var, `unite-t2.md` emekli notlu).

**Hazır olan kod.** Pist sınırı turnuva 10–20 (`dogrula.ts`). Spot şemasında isteğe bağlı `stacklar: {"SB": 12}` (geçerli koltuk, pozitif sayı; masa ve özet buna göre çizilir; stack farkı kararı belirliyorsa soru metninde de yaz). Sözlükte 4.8 terimleri şu adlarla: "Maniac", "Balina (whale)", "Eğlence oyuncusu (fish)", "Reg (düzenli oyuncu)", "Kova (bucketing)", "Aralık bahsi (range bet)", "Delayed c-bet", "Tavanlı aralık (capped range)", "BvB (blind'e karşı blind)", "PKO (progressive knockout)", "Ladder (basamak atlamak)", "Min-cash", "Turbo / hyper", "VPIP / PFR", "Popülasyon eğilimi", "Kalın value", "Sonuç odaklı düşünme"; reshove ve flat call için `terimler`'e "Resteal" ve "Cold call" yazılır (eş ad). Turnuvaya özgü yerleştirme ve bant testleri ileri bölümü boş bir kopyada çalışır; ileri üniteler doldukça paylaşılan testler kırmızıya düşmez (t7'ye örnek bir dolu dersle denendi: 834 test yeşil). Kısa test bantları bugün 1, 3, 5; seviye 6 içeriği (t7 ya da t8) gelince kendiliğinden 1, 3, 5, 6 olur (tavan 6).

**Dikkat (dosya çakışması).** `scripts/mufredat/spotSec.mts` "Masada karar" setlerini (`c5-m`, `c8-m`, `t5-m`, `t6-m`) drills.json'dan, **herhangi bir derste kullanılmayan** spotlardan sabit tohumla seçer; dalga 4 testi bunun güncel olduğunu denetler. Bir ders drills.json spotuna (`r-…`, `o-…`, `p…-…`, `s…-…`) `spotKimlik` ile bağlanırsa aday listesi değişir ve `t5.json`/`t6.json` (A grubunun) ya da cash dosyaları yeniden üretilmek zorunda kalır. Bu yüzden B, C, D **drills.json spotlarına bağlanmaz**: satır içi `spot` yazar; kısa stack push kararlarında betikli denetim satır içi spotla da çalışır (`denetim: {"tur": "push", "stack": 15, "poz": "SB", "el": "K9o"}`; push listeleri 6, 10 ve 15 BB içindir; betik satır içi spotun koltuk/el/stack'ini denetimle karşılaştırmaz, eşlemeyi yazar yapar). `callShove` denetimi drills kimliği ister; gerekirse birleştirme adımına bırakılır. hands.ts kimliklerine (`t01`–`t26`, `c…`) bağlanmak serbesttir (spotSec onları kullanmaz). A grubu drills spotu eklerse `node scripts/mufredat/spotSec.mts` ile `t5-m`/`t6-m`'yi kendi dosyalarında yeniden üretir.

**A grubuna ayrıca.**
- Başlık ve kazanımlar yeni haritaya geçti, içerik eski: `t1-d3` (artık "Stack'i BB ile oku: blind, ante, seviye"; içerik hâlâ eski "Blind seviyeleri"; eski "Ante ve BB ante" dersinin özü buraya yazılacak, "BB ante" terimi şu an hiçbir derste yok), `t1-d5` "Ödül yapısı: para üst sıralarda", `t3-d3` "Açılış boyutu", `t3-d5` "BB savunması", `t6-d3` "Hangi el hangi aralığa karşı iyi". Ünite adları: "Turnuva temelleri", "Derin stack: açılış ve savunma", "Orta stack: 3-bet/fold ve resteal"; t6 seviye 5, `t6-t` "Turnuva seviye 5 testi".
- Mekanik atıf düzeltmeleri yapıldı (emekli/yeniden adlandırılan derslere "“…” dersi" atıfları ve "ICM temeli" ünitesi → "ICM pratikte ve balon"). Kalan içerik borçları: `t1-k` anlatımı "ünitenin beş dersinden" diyor (artık yedi); `t1-k`, `t1-r`, `t6-k`, `t6-r`, `t6-t` emekli derslerin (ante hesabı, gereken equity) sorularını taşıyabilir; t1-d6/7/8'in hesap soruları (ortalama stack yüzdesi vb.) yerinde.
- `t6-d1`'in iki all-in'e call spotu `s6-SB-33` ve `s10-BTN-J7o`'dur (2.4'te "A7o" yazıyor; doğrusu J7o). `spotSec.mts` bunları `AYRILMIS` kümesinde tutar, `t6-m` değişmesin diye; `t6-d4`'e yeni alıştırma kimliğiyle (ör. `a12`, `a13`) taşındığında küme olduğu gibi kalabilir.
- `t3-d1` önkoşulu `t1-k` + `o4-d4` (t2-k çıktı); `t4-d1` önkoşulu `t1-d3` + `t3-d2`.

**Her grup bitirirken** (5.2 ortak talimat): `python3 scripts/mufredat/iskelet.py && node scripts/mufredat/denetle.mts && npx vitest run` yerelde yeşil; üretilen `src/data/mufredat.json` ve `docs/mufredat/01-iskelet.md` commit edilmez (`git checkout -- src/data/mufredat.json docs/mufredat/01-iskelet.md`). Not: bu iki dosya commit edilmediği sürece grubun dalında `iskelet.py --kontrol` testi kırmızıdır; bu beklenen durumdur ve birleştirme adımında üretilir. Grup dalında yeşil test isteniyorsa üretilen dosyalar ayrı, en son commit'e konur ve birleştirmede yeniden üretilir (çakışma olursa üretilen dosyada `iskelet.py` yeniden çalıştırılır).

### 5.3 Kullanıcı ilerlemesinin korunması (`cheers:ogren:v2`)

Kod okundu (`src/lib/ogren/ilerleme.ts`, `depo.ts`, `DersEkrani.tsx`):

- **Ders kayıtları** `Durum.dersler[dersKimliği]` içindedir. `durumCoz` herhangi bir kimliği (≤ 40 karakter) kabul eder, müfredatla karşılaştırmaz: **emekli bir dersin kaydı silinmez**, indirilen dosyada kalır. Arayüzdeki bütün listeler (yol, ilerleme yüzdesi, tekrar, zayıf dersler) müfredattaki derslerden gezer; müfredatta olmayan kayıt görünmez ve hata vermez. Şema değişmediği için `SURUM` artmaz, geçiş yazılmaz.
- **Hata defteri** `{d, a, g}` kayıtlarıdır. `gecerliHatalar`, dersi ya da alıştırması artık olmayan kaydı yok sayar. Emekli dersler ve kaldırılan alıştırmalar sessizce düşer (60'lık sınırda en eski kayıt olarak zamanla çıkar).
- **Tekrar kutuları** ve `yanlis` listeleri de kimlikle tutulur; müfredatta olmayan kimlik yok sayılır.
- **Seviye** pist başına bir sayıdır; anlamı (hangi üniteden başlanacağı) haritadan hesaplanır, göç gerekmez (3.2).

Kurallar:

1. **Emekli kimlik asla yeniden kullanılmaz.** Yeni bir ders eski bir kimlikle yazılırsa, o kimliği eskiden tamamlamış kullanıcı yeni dersi okumadan "tamamlandı" görür ve hata defterindeki eski kayıtlar yeni sorulara bağlanır. Liste: `t1-d4, t2-d1, t2-d2, t2-d3, t2-d4, t2-d5, t2-k, t2-r, t2-t, t6-d1` ve ünite kimliği `t2`. `iskelet.py` denetler (5.1/2).
2. **YENİDEN YAZ dersi kimliğini korur** (konu aynı, "tamamlandı" anlamlı kalır), ama **alıştırma kimlikleri yenilenir** (`b1`, `b2`, …). Böylece eski hata kayıtları (ör. `t3-d4#a4`, eski başabaş sorusu) yeni ve ilgisiz bir soruya bağlanmaz, defterden düşer.
3. **KORU dersinde** çıkarılan alıştırmanın kimliği boş bırakılır; yerine gelen soru kullanılmamış yeni bir kimlik alır (ör. `a12`, `a13`). Kalan alıştırmaların kimliği değişmez.
4. **t7–t10'un bugünkü iskelet kimlikleri yeniden tanımlanabilir.** Bu dersler hiç içerik taşımadı: `dersDurumu` "yakinda" döner, `DersEkrani` `acilabilir` false olan dersi açmaz, `dersBaslat` çağrılmaz; bu kimliklerle kullanıcı kaydı oluşmuş olamaz. t8-t ve t10-t test kimlikleri de aynı nedenle kullanılabilir.
5. **TAŞI edilen derslerde** (t2-d3/4/5 → t1-d6/7/8) eski tamamlama kaydı yeni kimliğe taşınmaz. Karar: taşınmaz. Gerekçe: temel içerik, tek seferlik etki; okuma anında eş ad tablosu (`t1-d6 ← t2-d3`) eklemek `dersDurumu`, tekrar ve hata defterine dallanan bir kod yükü getirir, değişmez 2'nin "kayıt korunur" şartı kayıt silinmediği için zaten sağlanır.
6. Ünite başlığı değişen derslerde (`t1` "Turnuva temelleri", `t3`, `t4`) ders kimlikleri değişmez; kontrol dersinin başlığı ünite adından üretildiği için kendiliğinden güncellenir.

### 5.4 Birleştirme (Adım E, tek ajan)

1. Grupların dallarını birleştir (çakışma beklenmez), `iskelet.py` ile üret, `denetle.mts`, `npm test`, `npm run typecheck`, statik derleme.
2. Seviye testlerini yaz: t8-t (seviye 6), t10-t (7), t12-t (8), t14-t (9), t17-t (bitirme). Her biri 20 soru, ≥10 karar senaryosu, başka dersten birebir kopya yok.
3. Üniteler arası tutarlılık: board aile adları, boyut dili, "varsayılan senaryo", ders adıyla atıflar.
4. Bağımsız ikinci uzman: her üniteden örneklem; bulguları `ogrenilenler.md`'ye işle.
5. Onay Ajanı kapısı (Playwright: ana yol, seviye seçimi "2 yıldır oynuyorum" → Seviye 6 · Preflop ileri, bir ileri ders baştan sona, spot masası, axe 0, görsel regresyonda yalnızca Kurulum ipucu metni beklenen fark).

---

## 6. Açık sorular: Kapı P kararları (2026-12-09)

Onay Ajanı ve bağımsız ikinci uzman bu soruları kullanıcıya sormadan karara bağladı; kayıt `docs/ekip/KARARLAR.md`, "Kapı P".

1. **Pist ünite sınırı → KABUL, pist bazlı.** Turnuva pisti 10–20, cash pisti 10–14 kalır (`dogrula.ts` pist kimliğine göre sınır; testli). Gerekçe: ürün sahibinin 2026-12-09 tarihli yazılı isteği (profesyonel seviye kurs) iskelet brifindeki "14 ünite" sayısından yenidir (karar ilkesi 3); yeni ünite kimlikleri henüz hiçbir kullanıcı kaydında yok, geri alınabilir (ilke 4); cash pisti için koruma kalkmaz. 2.1'deki yedek plan (birleştirme) kullanılmaz.
2. **Kurulum metni → KABUL, koşullu beklenen fark.** Placeholder ve ipucu metni tasarım kararı değildir; değişmez 9 renk, yazı tipi, değişken ve yerleşimi korur. Koşul: 390x844 ve 1440x900'de görsel fark yalnızca o metin satırlarının pikselleridir; ipucu 390'da satır sayısını artırıyorsa (yerleşim kayar) metin kısaltılır, satır sayısı aynı kalır. Kapıda önce/sonra ekran görüntüsü kanıt olarak istenir.
3. **`stacklar` alanı → KABUL.** Yalnızca veri şemasına isteğe bağlı alan; `replay` `stacks` girdisini ve masa koltuk stack'ini zaten taşıyor, yeni görsel bileşen yok. Koşullar: (a) mevcut bütün spotların masa özeti ve ekran görüntüsü bayt/piksel aynı kalır (alan yoksa davranış değişmez); (b) doğrulayıcı geçersiz koltuk anahtarını ve pozitif olmayan değeri reddeder; (c) farklı stack'li bir satır içi spotun özeti testte; (d) stack farkı kahramanın kararını belirliyorsa soru metninde de yazılır (masaya bakmadan okunabilsin, ekran okuyucu dahil).
4. **Değişmez 8a → KABUL**, ONAY-AJANI.md'ye eklendi (4.7'deki metin + 5. koşul: popülasyon gözlemi her zaman "doğrulama gerekli"). Bu bir esnetme değil, "uydurma sayı"nın tanımıdır: yaklaşıklık diliyle verilen yaygın başlangıç boyutu uydurma kesinlik taşımaz; koşulları sağlamayan her sayı yine yasaktır.
5. **Popülasyon iddiaları → gözlem dili + `dogrulamaGerekli: true` yeterli; t13-d11 kalır**, şu koşullarla: (a) bağlam yazılır ("düşük ve orta limitli turnuvalarda yaygın gözlem"); (b) "her zaman / asla" yok; (c) bir popülasyon gözlemi bir alıştırmanın doğru cevabının tek dayanağıysa doğru cevap daha az riskli yöndür (ör. river check-raise'e fold) ve "rakip hakkında kanıt varsa güncelle" cümlesi `neden`de bulunur; (d) dayanağı zayıf iddia yazılmaz (ilk taslaktaki "küçük 3-bet'e değil büyük 3-bet'e fazla fold" çıkarıldı).
6. **ICM hesaplayıcısı → şimdi eklenmez.** ICM alıştırmaları yön sorar; belirli bir ödül yapısına bağlı call/fold kararı yazılırsa `dogrulamaGerekli: true` taşır ve ödül yapısı soru metninde sözle verilir ("basamaklar büyük"). Hesaplayıcı ileride yalnızca yazarın iç denetimi için eklenebilir (kullanıcıya sayı gösterilmez); eklendiğinde değişmez 8'in "betikle doğrulanır" şartına girer ve ayrı bir kapı gerektirmez, testli olması yeterlidir.
7. **Taşınan t2 derslerinin tamamlama kaydı → taşınmaz (5.3/5 KABUL).** Kayıt silinmez, değişmez 2 sağlanır; etkilenen dersler seviye 1 temel içeriktir ve seviyesi 2+ olan kullanıcıda "Seviyenle geçildi" görünür. Eş ad tablosu kod yükü (tekrar kutuları, hata defteri) faydasından büyük.

---

## 7. Denetim düzeltmeleri (Kapı P, bağımsız ikinci uzman, 2026-12-09)

Bu belgede doğrudan düzeltilen maddeler (eski metin bu bölümde özetlenmiştir; aynı hatalar `ogrenilenler.md`'ye ders olarak işlendi):

| # | Ders | Hata | Düzeltme |
|---|---|---|---|
| 1 | t3-d5 | Fiyat cümlesi yanlış: "potta zaten 3,5 BB varken 1,2 BB" (min-raise potu ile 2,2 BB açılışın call miktarı karışmış). | 2,2 BB açılışa karşı potta 4,7 BB, call 1,2 BB (2,2 + 0,5 + 1 + 1). Fold listesi koltuğa bağlandı (offsuit broadway'ler geç pozisyona karşı savunulur). |
| 2 | t4-d2 | "Pozisyon dışında call etme" BB'yi de kapsıyordu; BB savunması dersleriyle çelişki. | BB istisnası eklendi; kural esas olarak SB için. |
| 3 | t5-d2 | "Yalnızca ortalamanın üstündeki ellerle it" fazla dar ve kesin; ölü para yüzünden her şeyi call eden rakibe karşı da ortalamanın biraz altındaki eller itilebilir. | "Call edildiğinde de yeterli equity'si olan ellere daralt" (74o yine fold). |
| 4 | t7-d1, t7-d2 | "12 BB ve altında açılış yerine push" / "15 BB altı push/fold" fazla kesin; ante'li yapıda 12–20 BB'de min-raise ve open-jam birlikte kullanılır. | 12–20 BB karışık (güçlü eller min-raise, orta eller jam), 10–12 BB altı push/fold ağırlıklı. |
| 5 | t8-d3 | "10–20 BB'de SB'nin ana silahı all-in" eski bir genelleme; 15–20 BB'de limp de ana araçtır. | 10–15 BB all-in ağırlıklı; 15–20 BB limp (limp-jam dahil) ve all-in karışık. |
| 6 | t9-d4 | Örnek elde A♠K♣, 9♥8♥6♣ board'unda backdoor floş taşıyor (6♣); gerekçe "backdoor'u yok" diyordu. | El A♠K♦ yapıldı. |
| 7 | t9-d9 | OOP c-bet örneğinde A♣4♣ (nut backdoor floş) tek doğru "check" olarak verilmişti; küçük c-bet de standart bir seçenek. | Kabul edilebilir: potun üçte biri; `dogrulamaGerekli: true`. |
| 8 | t10-d6 | Check-raise boyutu tek kat ("üç katı"). | Küçük c-bet'e karşı 3–4 katı, büyük c-bet'e karşı daha küçük kat, düşük SPR'de all-in. |
| 9 | t11-d4 | Kural ve örnek çelişiyordu: "river'da kalan stack bir pot bahsi olsun" denip örnekte 28'lik pota 10 BB kalıyordu; "çoğu turnuva stack'inde üçte iki" uydurma genelleme. | Geometrik boyut: iki sokakta potun aynı oranı; potta 12, kalan 18 → yarım pot + yarım pot (aritmetik yazıldı). Alıştırmanın doğrusu "yarım pot civarı". |
| 10 | t11-d5 | Turn overbet örneği (T♠9♠4♦ → J♣, K♦Q♦) kararı temsil etmiyor: J, BB'nin flop'ta call ettiği 87 ve Q8 kent çekişlerini de tamamlar; BB'nin aralığı tavanlı değil. | K♠7♦2♣ → A♥, A♣K♦ ile değiştirildi (BB AK/AA'yı çoğunlukla 3-bet eder, tavanlı). |
| 11 | t12-d2 | Lineer/polar 3-bet ayrımı "kısa stack ve pasif rakip / derin ve sık açan" diye eksik kurulmuştu. | Esas ölçüt: flat seçeneği var mı (BB, derin BTN → polar; SB, kısa stack → lineer) ve rakip 3-bet'e çok mu call ediyor. |
| 12 | t12-d3 | 25–40 BB 4-bet all-in value aralığı "QQ+, AK" bu derinlikte fazla dar. | Yaygın başlangıç JJ+ ve AQ+; rakibe göre genişler/daralır. |
| 13 | t12-d7 | SPR yanlış ("kalan stack potun iki katı", 35 BB'de 3-bet potunda tutmaz); 99 ile c-bet'e all-in doğru gösterilmişti: bluff catcher'ı blöfe çevirir (AK/AQ fold eder, yalnızca daha iyiler call eder). | Sayılar yazıldı (pot 17,5, kalan 27); doğru: Call, kabul edilebilir: All-in. |
| 14 | t13-d8, t14-d3 | Senaryoda kahraman CO'da ama BTN'nin durumu yok; karar BTN'ye bağlı. | Kahraman BTN'ye alındı, "herkes sana kadar fold etti". |
| 15 | t13-d11 | "Küçük 3-bet'e değil büyük 3-bet'e fazla fold" dayanaksız ve ters de okunabilir. | "Açılışlar 3-bet'e, özellikle pozisyon dışında, fazla fold eder" (gözlem). |
| 16 | t14-d1 | "Risk primi en çok orta stack'te" bağlamsız. | Kapsayan büyük stack'le karşılaşan orta stack'te en çok, kapsayan stack için en az. |
| 17 | t3-d1 | BTN'de 55 ile call tek doğru ama arkada iki blind varken karışık karar; işaret yoktu. | `dogrulamaGerekli: true`. |
| 18 | t3-d3 | Canlı/çok call eden masa istisnası yoktu. | "Ne zaman bozulur" eklendi; ayrıntı yeni t7-d8'de. |

Eklenen dersler (8; eksik profesyonel konular): t7-d8 açılış boyutu ileri (ante'li yapı, canlı/online), t7-d9 BB savunma genişliği, t10-d9 c-bet'ine check-raise gelince, t10-d10 çok oyunculu pot, t10-d11 kısa stack postflop ve stop-and-go, t11-d12 river overbet'i ve overbet'e karşı, t16-d9 kendi geç kaydın ve yeniden giriş (sorumlu oyun dili), t17-d11 canlı ve online farkları. Yeni ders kimlikleri ünitenin sonuna eklenir; t7–t17 kimlikleri henüz kullanıcı kaydında olmadığından (5.3/4) sıra iskelette serbestçe düzenlenebilir.

Seviye değerlendirmesi: ileri bölüm (aralık/nut avantajı, kovalar, geometrik boyut, polarizasyon ve blocker'lı blöf, check-raise ve overbet, ICM rolleri, PKO kapsama, satellite) 1–2 yıllık düzenli oyuncunun tipik bilgisinin üstündedir. Temel bölüm deneyimli kullanıcı için atlanır (seviye 6 başlangıcı ve kısa test tavanı 6); 30 ders ve ders başına 8–9 alıştırma yeni başlayan için makul, kısaltma gerekmez. Bilinen örtüşmeler (t4-d3 ↔ t7-d3, t1-d7 ↔ t14-d1) bilinçlidir: temel ders kuralı, ileri ders ayarı öğretir; yazarlar ileri derste temel dersi tekrar etmez, ad ile atıf verir.

Yazarlara ek kural (bu denetimden): örnek elin her kartı board'la birlikte renk ve kent çekişi açısından kontrol edilir (backdoor dahil); `neden`deki her sayı yazılmadan önce toplanır; bir senaryodaki karar başka bir koltuğun aksiyonuna bağlıysa o koltuğun durumu metinde yazılır.
