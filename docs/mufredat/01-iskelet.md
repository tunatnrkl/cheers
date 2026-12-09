# Müfredat iskeleti

Bu dosya `scripts/mufredat/iskelet.py` tarafından `src/data/mufredat.json` ile birlikte üretilir; elle düzenlenmez. Ders içerikleri `scripts/mufredat/icerik/<unite>.json` dosyalarındadır.

**Toplam:** 29 ünite (4 ortak), 283 ders, hedef 2960 alıştırma.

**Dolu:** 129 ders, 1428 alıştırma.

## Cash pisti

6 kişilik masa, 100 BB, 2,5 BB açılış, rake yok sayılır. Hiç bilmeyenden ileri seviyeye.

13 ünite, 110 ders, yaklaşık 582 dakika.

| # | Ünite | Seviye | Dersler |
|---|---|---|---|
| 1 | Kartlar ve eller (ortak) | 1 | Deste ve kartlar; El sıralaması: yüksek karttan üçlüye; El sıralaması: kentten royal floşa; Beş kart kuralı ve kicker; Board'u okumak; Showdown: hangi el önde? + kontrol + tekrar |
| 2 | Masa ve el akışı (ortak) | 1 | Buton ve blind'ler; Aksiyonlar; Sokaklar: preflop'tan river'a; Showdown ve kazanan; Pot nasıl büyür + kontrol + tekrar + **seviye testi** |
| 3 | Pozisyon (ortak) | 2 | Koltuk adları; Pozisyonda ve pozisyonsuz; Son konuşmanın değeri; Erken, geç pozisyon ve blind'ler; BB cinsinden düşünmek + kontrol + tekrar |
| 4 | Başlangıç elleri (ortak) | 3 | El kategorileri; Range matrisini okumak; Domine edilme ve kicker sorunu; Sıkı ve agresif oyunun mantığı; Limp neden çoğunlukla zayıf + kontrol + tekrar + **seviye testi** |
| 5 | Açılış aralıkları | 3 | Açılış boyutu; UTG ve HJ açılışları; CO ve BTN açılışları; SB'den açılış; Sınırdaki eller; Rakibe göre küçük ayar + kontrol + tekrar |
| 6 | Blind savunması | 4 | Fiyat: gereken equity; BB savunması ve açanın pozisyonu; Equity realization; SB stratejisi; Çok oyunculu potta BB + kontrol + tekrar + **seviye testi** |
| 7 | 3-bet ve ötesi | 5 | 3-bet nedir, neden yapılır; Value 3-bet ve blöf 3-bet; Blokerler; 3-bet boyutları; 3-bet'e karşı oynamak; 4-bet ve 5-bet; Squeeze; Iso-raise + kontrol + tekrar |
| 8 | Postflop matematiği | 5 | Equity nedir; Outs saymak; Outs sayma: kartlarla; 2 ve 4 kuralı; Pot odds; Implied ve reverse implied odds; SPR + kontrol + tekrar + **seviye testi** |
| 9 | Flop: board ve c-bet | 6 | Board dokusu; Range avantajı ve nut avantajı; C-bet: ne zaman; C-bet boyutu; C-bet'e karşı savunma; Pozisyonun postflop değeri + kontrol + tekrar |
| 10 | Value ve blöf | 7 | Value bet; Value boyutlandırma; Blöf seçimi; Check-raise; Donk bet; Pot kontrolü + kontrol + tekrar |
| 11 | Turn ve 3-bet potları | 8 | Turn kartı kimi güçlendirdi; İkinci barrel ya da check; Turn'de check-raise ve probe bet; 3-bet potlarında düşük SPR; IP ve OOP planı + kontrol + tekrar + **seviye testi** |
| 12 | River | 9 | İnce value; Bluff catch; MDF ve alpha; Blokerlerle river kararı; Polarize ve birleşik aralık; Overbet fikri + kontrol + tekrar |
| 13 | İleri konular | 10 | Çok oyunculu potlar; El okuma süreci; Sömürücü sapmalar; Rakip eğilimleri; Tilt ve zihinsel oyun; Oyununu gözden geçirme + kontrol + tekrar + **seviye testi** |

## Turnuva pisti

Temelden başlar; stack derinliği, push/fold, ICM ve özel formatlara uzanır.

20 ünite, 204 ders, yaklaşık 1067 dakika.

| # | Ünite | Seviye | Dersler |
|---|---|---|---|
| 1 | Kartlar ve eller (ortak) | 1 | Deste ve kartlar; El sıralaması: yüksek karttan üçlüye; El sıralaması: kentten royal floşa; Beş kart kuralı ve kicker; Board'u okumak; Showdown: hangi el önde? + kontrol + tekrar |
| 2 | Masa ve el akışı (ortak) | 1 | Buton ve blind'ler; Aksiyonlar; Sokaklar: preflop'tan river'a; Showdown ve kazanan; Pot nasıl büyür + kontrol + tekrar + **seviye testi** |
| 3 | Turnuva temelleri | 1 | Turnuva ile cash farkı; Formatlar; Stack'i BB ile oku: blind, ante, seviye; Ödül yapısı: para üst sıralarda; Efektif stack ve kapsama; Chip'in değeri sabit değil; Aşamalar: erken, orta, geç ve balon + kontrol + tekrar |
| 4 | Pozisyon (ortak) | 2 | Koltuk adları; Pozisyonda ve pozisyonsuz; Son konuşmanın değeri; Erken, geç pozisyon ve blind'ler; BB cinsinden düşünmek + kontrol + tekrar |
| 5 | Başlangıç elleri (ortak) | 3 | El kategorileri; Range matrisini okumak; Domine edilme ve kicker sorunu; Sıkı ve agresif oyunun mantığı; Limp neden çoğunlukla zayıf + kontrol + tekrar + **seviye testi** |
| 6 | Derin stack: açılış ve savunma | 3 | Erken aşama planı; Turnuvada açılış aralıkları; Açılış boyutu; Ante'li potta çalma; BB savunması; 3-bet'e kısa giriş + kontrol + tekrar |
| 7 | Orta stack: 3-bet/fold ve resteal | 4 | Stack kısaldıkça ne değişir; 3-bet ya da fold; Resteal: 3-bet all-in; Açılışa call mı, all-in mi; Düşük SPR'de postflop + kontrol + tekrar + **seviye testi** |
| 8 | Push/fold | 5 | Neden all-in ya da fold; Fold equity; 10 BB: pozisyona göre push; 6 BB ve altı; 15 BB: push mu, açılış mı; SB'den BB'ye karşı; Nash mantığı + kontrol + tekrar |
| 9 | All-in'e call | 5 | Rakibin itme aralığı; Hangi el hangi aralığa karşı iyi; BB'den call; Arkanda oyuncu varken; Açılışına all-in gelirse + kontrol + tekrar + **seviye testi** |
| 10 | Preflop ileri: stack derinliğine göre | 6 | Stack derinliği haritası; Kısa stack'te açılış: arkandaki all-in'leri hesaba kat; Reshove (3-bet all-in) aralığı; Flat call: kim, nereden, ne zaman; Squeeze; Limp'e karşı izolasyon; BB'de kısa stack: call, rejam ya da fold; Açılış boyutu ileri: koltuk, stack ve masa; BB savunma genişliği: açanın koltuğu ve boyutu + kontrol + tekrar |
| 11 | Blind'e karşı blind | 6 | BvB neden farklı; Derin SB: raise mi, limp mi; Kısa SB: all-in, limp-jam; BB, SB limp'ine karşı; BB, SB raise'ine karşı; BvB postflop: limp potu + kontrol + tekrar + **seviye testi** |
| 12 | Board okuma, c-bet ve boyut | 7 | Board dokusu: altı aile; Aralık avantajı ve nut avantajı; Kuru, yüksek board: küçük ve sık c-bet; Orta bağlantılı board: daha az bahis, bahiste büyük; Düşük board; Çiftli board; Monoton board; Boyut seçiminin mantığı; Pozisyon dışında c-bet; Çok oyunculu potta c-bet + kontrol + tekrar |
| 13 | Flop sonrası plan: kovalar ve flop oyunları | 7 | Bucketing: dört kova; Pozisyonda kova planı; BB'den c-bet'e karşı savunma; Delayed c-bet; Probe bet; Flop check-raise; Donk bet neden nadir; Slow play mi, hızlı mı; C-bet'ine check-raise gelince; Çok oyunculu pot: flop sonrası; Kısa stack postflop (15–25 BB) + kontrol + tekrar + **seviye testi** |
| 14 | Turn ve river | 8 | Turn kartı sınıfları; İkinci barrel seçimi; Turn'de check-back ve pot kontrolü; Turn'de stack planı; Turn overbet; River'da polarizasyon; Blöf seçimi; Kalın ve ince value; Bluff catch: hangi elle, kime karşı; River check-raise'e karşı; Boyut ve value/blöf dengesi; River overbet ve overbet'e karşı + kontrol + tekrar |
| 15 | 3-bet potları ve 4-bet savaşları | 8 | Açtın, 3-bet geldi; 3-bet boyutu ve aralığın yapısı; 4-bet all-in ve 5-bet all-in; 3-bet blöf seçimi; Pozisyonda 3-bet potunda c-bet; Pozisyonsuz 3-bet potu; 3-bet'i call ettiğin pot ve stack'i koymak + kontrol + tekrar + **seviye testi** |
| 16 | Oyuncu tipleri ve sömürü | 9 | Tipi tanımak (HUD olmadan); Nit; TAG ve düzenli oyuncu (reg); LAG; Maniac; Calling station ve pasif oyuncu; Balina ve eğlence oyuncusu; Min-cash nit ve balon; Bounty avcısı; Geç kayıt kısa stack'i; Popülasyon eğilimleri + kontrol + tekrar |
| 17 | ICM pratikte ve balon | 9 | ICM'nin özü: risk primi; Kapsama: kime saldır, kimden kaç; Balonda büyük stack; Balonda orta stack; Balonda kısa stack; Para patladıktan sonra; ICM'de postflop; ICM'de 3-bet ve 4-bet + kontrol + tekrar + **seviye testi** |
| 18 | Final masası ve heads-up | 10 | Final masasına giden yol; Final masasında roller; Final masasında kısa stack ve basamak atlamak; Final masasında büyük stack; Kısa elli masa (3–6 kişi); Heads-up: ICM biter, aralıklar açılır; Heads-up push/fold; Heads-up postflop + kontrol + tekrar |
| 19 | PKO ve özel formatlar | 10 | Bounty mantığı; Bounty'yi kabaca chip'e çevirmek; Kapsıyorsan: call geniş; Kapsanıyorsan; PKO'da açılış ve izolasyon; PKO'da geç aşama ve final masası; Satellite: hedef bilet; Turbo ve hyper yapılar; Kendi geç kaydın ve yeniden giriş + kontrol + tekrar |
| 20 | Gelişim: sık hatalar, el analizi, zihinsel oyun | 10 | Sık hata: BB'yi fazla fold etmek; Sık hata: her board'a c-bet, turn'de otomatik vazgeçme; Sık hata: orta stack'te pozisyonsuz 3-bet'e call; Sık hata: river'da ince value'yu kaçırmak, kötü yerde hero call; Sık hata: balonda yanlış stack rolü; Sık hata: min-cash'e oynamak; El gözden geçirme süreci; Sonuç odaklı düşünme ve varyans; Tilt ve uzun turnuvada odak; Çalışma planı; Canlı ve online turnuva farkları + kontrol + tekrar + **seviye testi** |

## Dersler, kazanımlar ve önkoşullar

### o1 · Kartlar ve eller (seviye 1)

Desteyi, on el sıralamasını ve beş kart kuralını öğren.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `o1-d1` Deste ve kartlar (11 alıştırma) | ders | 52 kartı, dört rengi ve sıra değerlerini (2'den A'ya) tanır; kart yazımını (A♠, Kh) okur. | — |
| `o1-d2` El sıralaması: yüksek karttan üçlüye (10 alıştırma) | ders | Yüksek kart, per, iki per ve üçlüyü ayırt eder ve sıralar. | o1-d1 |
| `o1-d3` El sıralaması: kentten royal floşa (12 alıştırma) | ders | Kent, floş, full house, kare ve sıralı floşu ayırt eder; on elin tam sırasını bilir. | o1-d2 |
| `o1-d4` Beş kart kuralı ve kicker (11 alıştırma) | ders | En iyi elin yedi karttan seçilen beş kart olduğunu ve kicker'ın eşitliği nasıl bozduğunu uygular. | o1-d3 |
| `o1-d5` Board'u okumak (10 alıştırma) | ders | Verilen el ve board'da kendi en iyi beş kartını ve board'un izin verdiği en güçlü eli (nuts) bulur. | o1-d4 |
| `o1-d6` Showdown: hangi el önde? (11 alıştırma) | ders | El bittiğinde açılan iki elin en iyi beşlisini bulur; kazananı, kicker'ın belirlediği eli ve bölünen potu ayırt eder. | o1-d5, o1-d4 |
| `o1-k` Kontrol: Kartlar ve eller (12 alıştırma) | kontrol | "Kartlar ve eller" ünitesinin kazanımlarını karışık sorularda uygular. | o1-d6 |
| `o1-r` Tekrar: Kartlar ve eller (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | o1-k |

### o2 · Masa ve el akışı (seviye 1)

Blind'ler, aksiyonlar, sokaklar, showdown ve pot hesabı.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `o2-d1` Buton ve blind'ler (11 alıştırma) | ders | Dealer butonunu, küçük ve büyük blind'i ve blind'lerin neden zorunlu olduğunu açıklar. | o1-k |
| `o2-d2` Aksiyonlar (11 alıştırma) | ders | Fold, check, call, bet ve raise'in ne zaman yapılabildiğini bilir; check ile call'u karıştırmaz. | o2-d1 |
| `o2-d3` Sokaklar: preflop'tan river'a (11 alıştırma) | ders | Preflop, flop, turn ve river'da kaç kart açıldığını ve kimin önce konuştuğunu sıralar. | o2-d2 |
| `o2-d4` Showdown ve kazanan (11 alıştırma) | ders | Showdown'da kazananı, beraberliği ve potun bölünmesini belirler. | o2-d3, o1-d4 |
| `o2-d5` Pot nasıl büyür (11 alıştırma) | ders | Blind'ler ve bahislerden potu toplar; bir bahsi görmek için ödenecek miktarı hesaplar. | o2-d4 |
| `o2-k` Kontrol: Masa ve el akışı (12 alıştırma) | kontrol | "Masa ve el akışı" ünitesinin kazanımlarını karışık sorularda uygular. | o2-d5 |
| `o2-r` Tekrar: Masa ve el akışı (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | o2-k |
| `o2-t` Temel testi: kartlar ve masa (20 alıştırma) | test | ortak temel ünitelerin (“Kartlar ve eller” ünitesinden bu üniteye kadar) kazanımlarını karışık sorularda gösterir; geçilirse yalnızca bu ortak üniteler açılır; piste özgü üniteler kendi testleriyle açılır. | o2-k |

### o3 · Pozisyon (seviye 2)

Koltuk adları ve son konuşmanın neden avantaj olduğu.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `o3-d1` Koltuk adları (11 alıştırma) | ders | 6 kişilik masada UTG, HJ, CO, BTN, SB ve BB'yi butona göre yerleştirir. | o2-k |
| `o3-d2` Pozisyonda ve pozisyonsuz (11 alıştırma) | ders | Postflop'ta kimin son konuştuğunu bulur; IP ve OOP terimlerini doğru kullanır. | o3-d1, o2-d3 |
| `o3-d3` Son konuşmanın değeri (11 alıştırma) | ders | Son konuşanın bilgi ve pot kontrolü avantajını örnekle açıklar. | o3-d2 |
| `o3-d4` Erken, geç pozisyon ve blind'ler (11 alıştırma) | ders | Arkada kalan oyuncu sayısının el seçimini neden sıkılaştırdığını açıklar. | o3-d3 |
| `o3-d5` BB cinsinden düşünmek (11 alıştırma) | ders | Stack ve bahisleri BB'ye çevirir; iki oyuncu arasındaki efektif stack'i bulur. | o3-d4, o2-d5 |
| `o3-k` Kontrol: Pozisyon (12 alıştırma) | kontrol | "Pozisyon" ünitesinin kazanımlarını karışık sorularda uygular. | o3-d5 |
| `o3-r` Tekrar: Pozisyon (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | o3-k |

### o4 · Başlangıç elleri (seviye 3)

169 başlangıç eli, kategoriler ve domine edilme.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `o4-d1` El kategorileri (11 alıştırma) | ders | Cepte çift, suited, offsuit, connector ve broadway ellerini tanır, yazımını (AKs, 76o) okur; kombinasyon sayar (çift 6, suited 4, offsuit 12; toplam 1326). | o3-k |
| `o4-d2` Range matrisini okumak (11 alıştırma) | ders | 13x13 matriste bir elin yerini bulur; bir aralığın yaklaşık yüzdesini yorumlar. | o4-d1 |
| `o4-d3` Domine edilme ve kicker sorunu (11 alıştırma) | ders | AJ'nin AK'ya karşı durumunu örnek alarak domine edilen elleri tanır. | o4-d2, o1-d4 |
| `o4-d4` Sıkı ve agresif oyunun mantığı (11 alıştırma) | ders | Az el oynayıp oynadığını raise ile oynamanın gerekçelerini sayar. | o4-d3, o3-d4 |
| `o4-d5` Limp neden çoğunlukla zayıf (11 alıştırma) | ders | İlk giren oyuncu için limp'in sakıncalarını açıklar; istisnaların varlığını bilir. | o4-d4 |
| `o4-k` Kontrol: Başlangıç elleri (12 alıştırma) | kontrol | "Başlangıç elleri" ünitesinin kazanımlarını karışık sorularda uygular. | o4-d5 |
| `o4-r` Tekrar: Başlangıç elleri (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | o4-k |
| `o4-t` Temel testi: pozisyon ve başlangıç elleri (20 alıştırma) | test | ortak temel ünitelerin (“Kartlar ve eller” ünitesinden bu üniteye kadar) kazanımlarını karışık sorularda gösterir; geçilirse yalnızca bu ortak üniteler açılır; piste özgü üniteler kendi testleriyle açılır. | o4-k |

### c5 · Açılış aralıkları (seviye 3)

Herkes fold ettiğinde hangi pozisyondan hangi ellerle açılır.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c5-d1` Açılış boyutu (10 alıştırma) | ders | Varsayılan 2,5 BB açılışın gerekçesini ve boyutun eli ele vermemesi gerektiğini açıklar. | o4-k |
| `c5-d2` UTG ve HJ açılışları (11 alıştırma) | ders | Erken pozisyonların sıkı açılış aralığını matriste işaretler. | c5-d1, o4-d2 |
| `c5-d3` CO ve BTN açılışları (10 alıştırma) | ders | Geç pozisyonda aralığın neden genişlediğini açıklar ve örnek elleri sınıflar. | c5-d2 |
| `c5-d4` SB'den açılış (10 alıştırma) | ders | SB'nin pozisyonsuz kalacağını hesaba katarak açılış ya da fold kararını verir. | c5-d3 |
| `c5-d5` Sınırdaki eller (10 alıştırma) | ders | Aralığın kenarındaki ellerde kararın yakın olduğunu ve masaya göre değişebildiğini bilir. | c5-d4 |
| `c5-d6` Rakibe göre küçük ayar (10 alıştırma) | ders | Blind'lerdeki oyuncular sıkı ya da gevşekse açılışı hangi yönde ayarlayacağını söyler. | c5-d5 |
| `c5-k` Kontrol: Açılış aralıkları (12 alıştırma) | kontrol | "Açılış aralıkları" ünitesinin kazanımlarını karışık sorularda uygular. | c5-d6 |
| `c5-r` Tekrar: Açılış aralıkları (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c5-k |
| `c5-m` Masada karar: Açılış aralıkları (10 alıştırma) | tekrar | Ünitenin konusunda, cevabı daha önce doğrulanmış gerçek masa kararlarını çözer. | c5-k |

### c6 · Blind savunması (seviye 4)

Açılışa karşı BB ve SB'de fiyat, aralık ve equity realization.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c6-d1` Fiyat: gereken equity (10 alıştırma) | ders | Equity'yi potun uzun vadedeki payı olarak tanır; açılışa call için gereken equity'yi hesaplar (ödenecek / call sonrası pot). | c5-k, o2-d5 |
| `c6-d2` BB savunması ve açanın pozisyonu (10 alıştırma) | ders | Aynı fiyatta UTG'ye karşı dar, BTN'ye karşı geniş savunmanın nedenini açıklar. | c6-d1, c5-d3 |
| `c6-d3` Equity realization (10 alıştırma) | ders | Ham equity'nin tamamının neden kullanılamadığını; suited ve bağlantılı ellerin avantajını açıklar. | c6-d2 |
| `c6-d4` SB stratejisi (10 alıştırma) | ders | SB'de açılışa karşı call yerine çoğunlukla yeniden raise (3-bet) ya da fold oynamanın gerekçesini pozisyonsuzluk ve arkadaki BB ile açıklar. | c6-d3 |
| `c6-d5` Çok oyunculu potta BB (10 alıştırma) | ders | Açılış ve call sonrası iyi fiyatla hangi el tiplerinin savunulduğunu seçer. | c6-d4 |
| `c6-k` Kontrol: Blind savunması (12 alıştırma) | kontrol | "Blind savunması" ünitesinin kazanımlarını karışık sorularda uygular. | c6-d5 |
| `c6-r` Tekrar: Blind savunması (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c6-k |
| `c6-t` Seviye 4 testi (20 alıştırma) | test | bu pistte seviye 4 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | c6-k |

### c7 · 3-bet ve ötesi (seviye 5)

3-bet, 4-bet, 5-bet, squeeze, iso-raise ve blokerler.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c7-d1` 3-bet nedir, neden yapılır (11 alıştırma) | ders | 3-bet'in iki amacını ayırır: value ve fold equity. | c6-k, c5-d3, c6-d4 |
| `c7-d2` Value 3-bet ve blöf 3-bet (11 alıştırma) | ders | Güçlü ellerle value, uygun zayıf ellerle blöf 3-bet seçer; ortadaki elleri call'a ayırır; value ve blöf 3-bet'in birbirine oranının neden önemli olduğunu açıklar. | c7-d1 |
| `c7-d3` Blokerler (11 alıştırma) | ders | Elindeki bir asın rakibin AA ve AK kombinasyonlarını nasıl azalttığını sayar. | c7-d2, o4-d1 |
| `c7-d4` 3-bet boyutları (11 alıştırma) | ders | Pozisyonda ve pozisyonsuz 3-bet boyutunun neden farklı olduğunu açıklar. | c7-d3, o3-d2 |
| `c7-d5` 3-bet'e karşı oynamak (10 alıştırma) | ders | Açtığı ele 3-bet gelince call, 4-bet ve fold arasında seçim yapar. | c7-d4 |
| `c7-d6` 4-bet ve 5-bet (11 alıştırma) | ders | 100 BB'de 4-bet ve 5-bet all-in aralıklarının neden dar olduğunu açıklar. | c7-d5 |
| `c7-d7` Squeeze (11 alıştırma) | ders | Açılış ve call sonrası squeeze'in neden daha büyük boyut ve fazladan fold equity taşıdığını açıklar. | c7-d6 |
| `c7-d8` Iso-raise (11 alıştırma) | ders | Limp eden oyuncuyu izole etmenin amacını ve boyutunu belirler. | c7-d7, o4-d5 |
| `c7-k` Kontrol: 3-bet ve ötesi (12 alıştırma) | kontrol | "3-bet ve ötesi" ünitesinin kazanımlarını karışık sorularda uygular. | c7-d8 |
| `c7-r` Tekrar: 3-bet ve ötesi (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c7-k |

### c8 · Postflop matematiği (seviye 5)

Equity, outs, 2 ve 4 kuralı, pot odds, implied odds ve SPR.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c8-d1` Equity nedir (11 alıştırma) | ders | Equity kavramını derinleştirir: ele karşı ve aralığa karşı equity'yi ayırır; tipik karşılaşmaların yaklaşık equity'sini bilir. | c7-k, c6-d1 |
| `c8-d2` Outs saymak (11 alıştırma) | ders | Floş ve kent çekişlerinde outs sayar; çifte sayımı ve kirli outs'u ayıklar. | c8-d1, o1-d5 |
| `c8-d7` Outs sayma: kartlarla (11 alıştırma) | ders | Açık kartlara bakarak floş, kent ve üçlü çekişlerinde tamamlayan kartları tek tek sayar; görünen kartları ve ortak outs'u iki kez saymaz. | c8-d2 |
| `c8-d3` 2 ve 4 kuralı (11 alıştırma) | ders | Outs'tan yaklaşık yüzdeyi hesaplar; 4 kuralının yalnızca iki kart garantiyken geçerli olduğunu bilir. | c8-d7 |
| `c8-d4` Pot odds (11 alıştırma) | ders | Bir bahse call için gereken equity'yi hesaplar ve çekişin equity'siyle karşılaştırır. | c8-d3, c6-d1 |
| `c8-d5` Implied ve reverse implied odds (12 alıştırma) | ders | Sonradan kazanılacak ya da kaybedilecek chip'lerin kararı nasıl değiştirdiğini açıklar. | c8-d4 |
| `c8-d6` SPR (11 alıştırma) | ders | SPR'yi hesaplar; düşük ve yüksek SPR'de el gücü gereksiniminin nasıl değiştiğini açıklar. | c8-d5, o3-d5 |
| `c8-k` Kontrol: Postflop matematiği (12 alıştırma) | kontrol | "Postflop matematiği" ünitesinin kazanımlarını karışık sorularda uygular. | c8-d6 |
| `c8-r` Tekrar: Postflop matematiği (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c8-k |
| `c8-m` Masada karar: Postflop matematiği (10 alıştırma) | tekrar | Ünitenin konusunda, cevabı daha önce doğrulanmış gerçek masa kararlarını çözer. | c8-k |
| `c8-t` Seviye 5 testi (20 alıştırma) | test | bu pistte seviye 5 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | c8-k |

### c9 · Flop: board ve c-bet (seviye 6)

Board dokusu, range avantajı ve c-bet kararları.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c9-d1` Board dokusu (11 alıştırma) | ders | Kuru, ıslak, paired ve monotone board'ları tanır. | c8-k, o1-d5 |
| `c9-d2` Range avantajı ve nut avantajı (11 alıştırma) | ders | Verilen board'un açana mı savunana mı daha çok yaradığını değerlendirir. | c9-d1, c5-d3, c6-d2 |
| `c9-d3` C-bet: ne zaman (11 alıştırma) | ders | Range avantajı ve board dokusuna göre c-bet ya da check seçer. | c9-d2 |
| `c9-d4` C-bet boyutu (11 alıştırma) | ders | Kuru board'da küçük, ıslak board'da daha büyük boyutun gerekçesini açıklar. | c9-d3 |
| `c9-d5` C-bet'e karşı savunma (11 alıştırma) | ders | Fiyat ve el gücüne göre fold, call ya da raise seçer. | c9-d4, c8-d4 |
| `c9-d6` Pozisyonun postflop değeri (11 alıştırma) | ders | Aynı elin IP ve OOP oynanışındaki farkı açıklar. | c9-d5, o3-d3 |
| `c9-k` Kontrol: Flop: board ve c-bet (12 alıştırma) | kontrol | "Flop: board ve c-bet" ünitesinin kazanımlarını karışık sorularda uygular. | c9-d6 |
| `c9-r` Tekrar: Flop: board ve c-bet (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c9-k |

### c10 · Value ve blöf (seviye 7)

Value bet, boyut, blöf seçimi, check-raise, donk bet ve pot kontrolü.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c10-d1` Value bet (11 alıştırma) | ders | "Daha zayıf hangi eller görür?" sorusuyla value bet kararını verir. | c9-k |
| `c10-d2` Value boyutlandırma (11 alıştırma) | ders | Rakibin görecek aralığına göre boyut seçer. | c10-d1, c9-d4 |
| `c10-d3` Blöf seçimi (11 alıştırma) | ders | Yarı blöfü saf blöften ayırır; equity ve bloker taşıyan elleri blöf adayı seçer. | c10-d2, c8-d1, c7-d3 |
| `c10-d4` Check-raise (11 alıştırma) | ders | Value ve yarı blöf amaçlı check-raise adaylarını seçer. | c10-d3, c9-d5 |
| `c10-d5` Donk bet (11 alıştırma) | ders | Donk bet'i tanımlar; neden seyrek kullanıldığını ve hangi board'larda anlam kazandığını açıklar. | c10-d4, c9-d2 |
| `c10-d6` Pot kontrolü (11 alıştırma) | ders | Orta güçteki elle potu küçük tutmanın gerekçesini SPR ile ilişkilendirir. | c10-d5, c8-d6 |
| `c10-k` Kontrol: Value ve blöf (12 alıştırma) | kontrol | "Value ve blöf" ünitesinin kazanımlarını karışık sorularda uygular. | c10-d6 |
| `c10-r` Tekrar: Value ve blöf (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c10-k |

### c11 · Turn ve 3-bet potları (seviye 8)

Turn kararları, ikinci barrel ve düşük SPR'li 3-bet potları.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c11-d1` Turn kartı kimi güçlendirdi | ders | Turn kartının iki aralığa etkisini değerlendirir. | c10-k, c9-d2 |
| `c11-d2` İkinci barrel ya da check | ders | Turn'de bahse devam ya da check kararını equity ve fold equity ile gerekçelendirir. | c11-d1, c10-d3 |
| `c11-d3` Turn'de check-raise ve probe bet | ders | Flop check'lendikten sonra probe bet'i ve turn check-raise'i tanır. | c11-d2, c10-d4 |
| `c11-d4` 3-bet potlarında düşük SPR | ders | 3-bet potunda SPR'nin neden düşük olduğunu ve bunun el değerlerini nasıl değiştirdiğini açıklar. | c11-d3, c7-d5, c8-d6 |
| `c11-d5` IP ve OOP planı | ders | Aynı spotta pozisyona göre bahis ve check sıklığının yönünü belirler. | c11-d4, c9-d6 |
| `c11-k` Kontrol: Turn ve 3-bet potları | kontrol | "Turn ve 3-bet potları" ünitesinin kazanımlarını karışık sorularda uygular. | c11-d5 |
| `c11-r` Tekrar: Turn ve 3-bet potları | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c11-k |
| `c11-t` Seviye 6-8 testi | test | bu pistte seviye 8 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | c11-k |

### c12 · River (seviye 9)

İnce value, bluff catch, MDF, blokerler ve polarizasyon.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c12-d1` İnce value | ders | River'da orta güçteki elle küçük value bet fırsatını tanır. | c11-k, c10-d2 |
| `c12-d2` Bluff catch | ders | Yalnızca blöfleri yenen eli tanır; fiyatla rakibin blöf sıklığını karşılaştırır. | c12-d1, c8-d4 |
| `c12-d3` MDF ve alpha | ders | Bahis boyutundan MDF ve alpha'yı hesaplar; bunların teorik çıpa olduğunu, kural olmadığını bilir. | c12-d2 |
| `c12-d4` Blokerlerle river kararı | ders | Value kombinasyonlarını bloke eden ve blöfleri bloke etmeyen eli call adayı seçer. | c12-d3, c7-d3 |
| `c12-d5` Polarize ve birleşik aralık | ders | Polarize ve birleşik bahis aralıklarını ayırır; boyutla ilişkisini açıklar. | c12-d4 |
| `c12-d6` Overbet fikri | ders | Nut avantajı olan aralığın neden pottan büyük bahis yapabildiğini açıklar. | c12-d5, c9-d2 |
| `c12-k` Kontrol: River | kontrol | "River" ünitesinin kazanımlarını karışık sorularda uygular. | c12-d6 |
| `c12-r` Tekrar: River | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c12-k |

### c13 · İleri konular (seviye 10)

Çok oyunculu potlar, el okuma, sömürücü oyun ve zihinsel oyun.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `c13-d1` Çok oyunculu potlar | ders | Oyuncu sayısı arttıkça blöfün neden azaldığını ve value eşiğinin yükseldiğini açıklar. | c12-k |
| `c13-d2` El okuma süreci | ders | Rakip aralığını preflop'tan river'a aksiyonlarla adım adım daraltır. | c13-d1, c11-d1 |
| `c13-d3` Sömürücü sapmalar | ders | Dengeli stratejiden ne zaman ve hangi kanıtla sapılacağını açıklar. | c13-d2, c12-d3 |
| `c13-d4` Rakip eğilimleri | ders | Fazla fold eden ve fazla call eden rakibe karşı ayarı seçer. | c13-d3 |
| `c13-d5` Tilt ve zihinsel oyun | ders | Tilt belirtilerini tanır; mola ve oturum sınırı gibi önlemleri sayar. | c13-d4 |
| `c13-d6` Oyununu gözden geçirme | ders | Bir eli sonuçtan bağımsız, karar kalitesiyle değerlendirir. | c13-d5 |
| `c13-k` Kontrol: İleri konular | kontrol | "İleri konular" ünitesinin kazanımlarını karışık sorularda uygular. | c13-d6 |
| `c13-r` Tekrar: İleri konular | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | c13-k |
| `c13-t` Cash bitirme testi | test | bu pistte seviye 10 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | c13-k |

### t1 · Turnuva temelleri (seviye 1)

Turnuvayı cash'ten ayıran ne, stack nasıl ölçülür, ödül nereye gider, chip neden eşit değer taşımaz.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t1-d1` Turnuva ile cash farkı (11 alıştırma) | ders | Elenmenin kalıcı olduğunu ve blind'lerin arttığını; bu yüzden turnuvada hem chip toplamak hem hayatta kalmak gerektiğini açıklar. | o2-k |
| `t1-d2` Formatlar (11 alıştırma) | ders | Freezeout, re-entry, sit & go ve çok masalı turnuvayı ayırt eder; re-entry'de geç kayıt bitince oyunun freezeout'a döndüğünü bilir. | t1-d1 |
| `t1-d3` Stack'i BB ile oku: blind, ante, seviye (11 alıştırma) | ders | Kararları chip değil BB ile verir; BB ante'nin el başındaki potu 2,5 BB'ye çıkardığını ve çalmayı değerli yaptığını açıklar. | t1-d2, o2-d1, o2-d5 |
| `t1-d5` Ödül yapısı: para üst sıralarda (11 alıştırma) | ders | Ödül basamaklarının finale doğru büyüdüğünü bilir; min-cash için değil, üst sıralar için oynar. | t1-d3 |
| `t1-d6` Efektif stack ve kapsama (11 alıştırma) | ders | Bir elde riskteki miktarın küçük stack olduğunu; seni kapsayan rakibin turnuvanı bitirebildiğini, kapsadığının bitiremediğini açıklar. | t1-d5 |
| `t1-d7` Chip'in değeri sabit değil (11 alıştırma) | ders | Kaybedilen chip'in kazanılandan daha değerli olduğunu ve yazı-tura risklerin ödül yaklaştıkça kötüleştiğini açıklar. | t1-d6 |
| `t1-d8` Aşamalar: erken, orta, geç ve balon (11 alıştırma) | ders | Aşamayı ortalama stack'in BB değeri ve paraya uzaklıkla tanır; önceliğini aşamaya göre seçer. | t1-d7 |
| `t1-k` Kontrol: Turnuva temelleri (12 alıştırma) | kontrol | "Turnuva temelleri" ünitesinin kazanımlarını karışık sorularda uygular. | t1-d8 |
| `t1-r` Tekrar: Turnuva temelleri (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t1-k |

### t3 · Derin stack: açılış ve savunma (seviye 3)

40 BB ve üstü: erken aşama planı, açılış aralığı ve boyutu, ante'li potta çalma, BB savunması.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t3-d1` Erken aşama planı (11 alıştırma) | ders | Spekülatif elleri derin stack'te pozisyonda ve derin rakibe karşı oynar; kısa rakibe karşı oynamaz. | o4-k, t1-k, o4-d4 |
| `t3-d2` Turnuvada açılış aralıkları (11 alıştırma) | ders | Herkes fold ettiğinde koltuğa göre açılış aralığını seçer; geç pozisyonda aralığın genişlediğini açıklar. | t3-d1, o4-d2, o3-d4 |
| `t3-d3` Açılış boyutu (11 alıştırma) | ders | Aynı koltukta her elle aynı boyutta açar; boyutu el gücünün değil stack ve koltuğun değiştirdiğini açıklar. | t3-d2 |
| `t3-d4` Ante'li potta çalma (11 alıştırma) | ders | Ante varken geç pozisyondan geniş açar; genişliği blind'lerdeki oyunculara göre ayarlar. | t3-d3, t1-d3 |
| `t3-d5` BB savunması (11 alıştırma) | ders | BB ante'li potta geç pozisyonun küçük açılışına karşı geniş, erken pozisyona karşı dar savunur; domine olan offsuit elleri fold eder. | t3-d4 |
| `t3-d6` 3-bet'e kısa giriş (11 alıştırma) | ders | 3-bet'in iki amacını (value, fold equity) ayırır; derin stack'te value ve blöf 3-bet'ini ayırt eder. | t3-d5 |
| `t3-k` Kontrol: Derin stack: açılış ve savunma (12 alıştırma) | kontrol | "Derin stack: açılış ve savunma" ünitesinin kazanımlarını karışık sorularda uygular. | t3-d6 |
| `t3-r` Tekrar: Derin stack: açılış ve savunma (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t3-k |

### t4 · Orta stack: 3-bet/fold ve resteal (seviye 4)

20 ile 40 BB: spekülatif ellerin değer kaybı, 3-bet ya da fold, resteal ve düşük SPR.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t4-d1` Stack kısaldıkça ne değişir (11 alıştırma) | ders | 20–40 BB'de spekülatif ellerin değer kaybettiğini, yüksek kartların ve as'lı ellerin değer kazandığını açıklar. | t3-k, t1-d3, t3-d2 |
| `t4-d2` 3-bet ya da fold (11 alıştırma) | ders | 20–35 BB'de pozisyon dışında açılışa call yerine 3-bet ya da fold seçer; BB'nin istisna olduğunu bilir. | t4-d1, t3-d6 |
| `t4-d3` Resteal: 3-bet all-in (11 alıştırma) | ders | 15–25 BB'de geç pozisyon açılışına all-in adaylarını fold equity ve equity'ye göre seçer. | t4-d2 |
| `t4-d4` Açılışa call mı, all-in mi (11 alıştırma) | ders | Stack ve koltuğa göre call ile all-in'i karşılaştırır; 20 BB altında all-in'in doğal seçenek olduğunu bilir. | t4-d3 |
| `t4-d5` Düşük SPR'de postflop (11 alıştırma) | ders | Kalan stack potla aşağı yukarı aynıyken top pair ve güçlü draw ile stack'i koymaya hazır olduğunu göz kararıyla tanır. | t4-d4 |
| `t4-k` Kontrol: Orta stack: 3-bet/fold ve resteal (12 alıştırma) | kontrol | "Orta stack: 3-bet/fold ve resteal" ünitesinin kazanımlarını karışık sorularda uygular. | t4-d5 |
| `t4-r` Tekrar: Orta stack: 3-bet/fold ve resteal (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t4-k |
| `t4-t` Turnuva seviye 3-4 testi (20 alıştırma) | test | bu pistte seviye 4 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | t4-k |

### t5 · Push/fold (seviye 5)

Kısa stack: all-in ya da fold, pozisyona göre push aralıkları.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t5-d1` Neden all-in ya da fold (11 alıştırma) | ders | Kısa stack'te küçük açılışın sakıncalarını açıklar. | t4-k, t4-d1 |
| `t5-d2` Fold equity (11 alıştırma) | ders | Push aralığını arkada kalan oyuncu sayısına ve rakiplerin fold eğilimine göre genişletir ya da daraltır. | t5-d1 |
| `t5-d3` 10 BB: pozisyona göre push (11 alıştırma) | ders | 10 BB ile pozisyona göre push aralığının genişliğini sıralar ve örnek elleri sınıflar. | t5-d2, o4-d2 |
| `t5-d4` 6 BB ve altı (11 alıştırma) | ders | Çok kısa stack'te aralığın neden iyice genişlediğini açıklar. | t5-d3 |
| `t5-d5` 15 BB: push mu, açılış mı (11 alıştırma) | ders | 15 BB'de iki seçeneğin hangi ellerde öne çıktığını ayırır. | t5-d4 |
| `t5-d6` SB'den BB'ye karşı (11 alıştırma) | ders | Tek rakibe karşı push aralığının neden en geniş olduğunu açıklar. | t5-d5 |
| `t5-d7` Nash mantığı (11 alıştırma) | ders | Denge push/fold tablolarının varsayımlarını ve sınırlarını sayar: ödül yapısını hesaba katmaz (ayrıntısı ICM ünitesinde), rakibin de dengede oynadığını varsayar. | t5-d6 |
| `t5-k` Kontrol: Push/fold (12 alıştırma) | kontrol | "Push/fold" ünitesinin kazanımlarını karışık sorularda uygular. | t5-d7 |
| `t5-r` Tekrar: Push/fold (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t5-k |
| `t5-m` Masada karar: Push/fold (10 alıştırma) | tekrar | Ünitenin konusunda, cevabı daha önce doğrulanmış gerçek masa kararlarını çözer. | t5-k |

### t6 · All-in'e call (seviye 5)

Rakibin itme aralığı, hangi elin hangi aralığa karşı iyi olduğu, BB'den ve açılıştan sonra call.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t6-d2` Rakibin itme aralığı (11 alıştırma) | ders | Pozisyon ve stack'ten rakibin push aralığının genişliğini tahmin eder. | t5-k, t5-d3 |
| `t6-d3` Hangi el hangi aralığa karşı iyi (11 alıştırma) | ders | Geniş push aralığına karşı yüksek kartları ve çiftleri, dar aralığa karşı yalnızca orta-üst çiftleri ve güçlü as'ları call adayı seçer. | t6-d2 |
| `t6-d4` BB'den call (11 alıştırma) | ders | Fiyat iyileştikçe call aralığının genişlediğini bilerek BB'de call ya da fold kararı verir. | t6-d3, t3-d5 |
| `t6-d5` Arkanda oyuncu varken (11 alıştırma) | ders | Arkada konuşacak oyuncu varken call aralığının neden daraldığını açıklar. | t6-d4 |
| `t6-d6` Açılışına all-in gelirse (11 alıştırma) | ders | Açılış chip'ini batık maliyet sayar; kararı rakibin resteal aralığına ve elinin o aralığa karşı durumuna göre verir. | t6-d5, t4-d3 |
| `t6-k` Kontrol: All-in'e call (12 alıştırma) | kontrol | "All-in'e call" ünitesinin kazanımlarını karışık sorularda uygular. | t6-d6 |
| `t6-r` Tekrar: All-in'e call (8 alıştırma) | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t6-k |
| `t6-m` Masada karar: All-in'e call (10 alıştırma) | tekrar | Ünitenin konusunda, cevabı daha önce doğrulanmış gerçek masa kararlarını çözer. | t6-k |
| `t6-t` Turnuva seviye 5 testi (20 alıştırma) | test | bu pistte seviye 5 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | t6-k |

### t7 · Preflop ileri: stack derinliğine göre (seviye 6)

Aynı el 60, 30 ve 18 BB'de farklı oynanır: açılış, flat, 3-bet, reshove, squeeze, izolasyon.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t7-d1` Stack derinliği haritası | ders | Stack derinliğine göre hangi araçların (açılış, flat, 3-bet, reshove, open-jam, push/fold) kullanılabileceğini belirler. | t6-k, t4-d4, t5-d5 |
| `t7-d2` Kısa stack'te açılış: arkandaki all-in'leri hesaba kat | ders | 15–25 BB'de açarken arkadaki reshove yapabilecek stack'leri hesaba katar; min-raise ile open-jam arasında seçim yapar. | t7-d1 |
| `t7-d3` Reshove (3-bet all-in) aralığı | ders | 15–25 BB'de geç pozisyon açılışına all-in adaylarını açanın koltuğuna ve genişliğine göre seçer. | t7-d2, t4-d3 |
| `t7-d4` Flat call: kim, nereden, ne zaman | ders | Açılışa flat call'un en çok BB ve BTN'den yapıldığını; arkada squeeze riski varken 3-bet ya da fold seçmeyi uygular. | t7-d3 |
| `t7-d5` Squeeze | ders | Açılış ve call'dan sonra tavanlı aralığa karşı squeeze adaylarını ve stack'e göre boyutu seçer. | t7-d4 |
| `t7-d6` Limp'e karşı izolasyon | ders | Zayıf oyuncunun limp'ini pozisyondan, değerli ellerle ve büyük raise ile izole eder. | t7-d5 |
| `t7-d7` BB'de kısa stack: call, rejam ya da fold | ders | BB'de 12–20 BB ile geç pozisyon açılışına karşı rejam, call ve fold arasında seçim yapar. | t7-d6, t6-d4 |
| `t7-d8` Açılış boyutu ileri: koltuk, stack ve masa | ders | Açılış boyutunu el gücüne göre değil stack'e, koltuğa ve masanın call eğilimine göre, bütün aralık için ayarlar. | t7-d7, t3-d3 |
| `t7-d9` BB savunma genişliği: açanın koltuğu ve boyutu | ders | BB savunma genişliğini açanın koltuğuna ve açılış boyutuna göre ayarlar; suited ve bağlantılı elleri önce savunur. | t7-d8, t3-d5 |
| `t7-k` Kontrol: Preflop ileri: stack derinliğine göre | kontrol | "Preflop ileri: stack derinliğine göre" ünitesinin kazanımlarını karışık sorularda uygular. | t7-d9 |
| `t7-r` Tekrar: Preflop ileri: stack derinliğine göre | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t7-k |

### t8 · Blind'e karşı blind (seviye 6)

Herkes fold edince iki blind arasındaki savaş: SB'nin raise ya da limp planı, BB'nin cevabı, limp potları.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t8-d1` BvB neden farklı | ders | Herkes fold edince SB ve BB'nin neden çok geniş aralıklarla oynadığını açıklar. | t7-k |
| `t8-d2` Derin SB: raise mi, limp mi | ders | 30+ BB'de SB için raise ya da fold planı ile limp ağırlıklı planı ayırır ve seçtiğini tutarlı uygular. | t8-d1 |
| `t8-d3` Kısa SB: all-in, limp-jam | ders | 10–20 BB'de SB'de all-in ve limp-jam araçlarını stack'e göre seçer. | t8-d2, t5-d6 |
| `t8-d4` BB, SB limp'ine karşı | ders | SB limp ettiğinde BB'de büyük raise ile check arasında el gücüne ve SB'nin limp aralığına göre seçim yapar. | t8-d3 |
| `t8-d5` BB, SB raise'ine karşı | ders | SB'nin açılışına karşı BB'de geniş savunur; 3-bet ve rejam adaylarını seçer. | t8-d4 |
| `t8-d6` BvB postflop: limp potu | ders | Limp potunda BB olarak tavanlı aralığa karşı küçük bahisle pot alma fırsatını tanır. | t8-d5 |
| `t8-k` Kontrol: Blind'e karşı blind | kontrol | "Blind'e karşı blind" ünitesinin kazanımlarını karışık sorularda uygular. | t8-d6 |
| `t8-r` Tekrar: Blind'e karşı blind | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t8-k |
| `t8-t` Turnuva seviye 6 testi | test | bu pistte seviye 6 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | t8-k |

### t9 · Board okuma, c-bet ve boyut (seviye 7)

Önce board'u oku: kimin aralığına yarıyor, kimde nut'lar var. Sonra c-bet mi check mi, hangi boyutta.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t9-d1` Board dokusu: altı aile | ders | Flop'u board ailesine (as-yüksek kuru, papaz/kız-yüksek kuru, orta bağlantılı, düşük, çiftli, monoton) koyar. | t8-k, o1-d5 |
| `t9-d2` Aralık avantajı ve nut avantajı | ders | Board'un kimin aralığına yaradığını ve en güçlü elleri kimin daha çok tuttuğunu değerlendirir. | t9-d1 |
| `t9-d3` Kuru, yüksek board: küçük ve sık c-bet | ders | Kuru yüksek board'da pozisyonda açan olarak aralığın büyük kısmıyla küçük c-bet yapar. | t9-d2 |
| `t9-d4` Orta bağlantılı board: daha az bahis, bahiste büyük | ders | Savunanın aralığına yarayan bağlantılı board'da daha sık check eder, bahiste daha büyük boyut seçer. | t9-d3 |
| `t9-d5` Düşük board | ders | Düşük board'da overpair ve iyi draw'larla bahis yapar, çoğu overcard elini check eder. | t9-d4 |
| `t9-d6` Çiftli board | ders | Çiftli board'da çok sık ve çok küçük c-bet'in neden işlediğini açıklar. | t9-d5 |
| `t9-d7` Monoton board | ders | Monoton board'da c-bet'i seyrek ve küçük tutar; o rengin yüksek kartını taşıyan elleri önceliklendirir. | t9-d6 |
| `t9-d8` Boyut seçiminin mantığı | ders | Bahis boyutunu (küçük, orta, büyük, overbet) board'a ve hedefe göre seçer. | t9-d7 |
| `t9-d9` Pozisyon dışında c-bet | ders | Pozisyon dışında c-bet'i seyrekleştirir; check-call ve check-raise planıyla check eder. | t9-d8 |
| `t9-d10` Çok oyunculu potta c-bet | ders | İki ya da daha çok rakibe karşı c-bet'i değer ve equity ağırlıklı yapar; saf blöfü bırakır. | t9-d9 |
| `t9-k` Kontrol: Board okuma, c-bet ve boyut | kontrol | "Board okuma, c-bet ve boyut" ünitesinin kazanımlarını karışık sorularda uygular. | t9-d10 |
| `t9-r` Tekrar: Board okuma, c-bet ve boyut | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t9-k |

### t10 · Flop sonrası plan: kovalar ve flop oyunları (seviye 7)

Elini dört kovadan birine koy, planı kovaya göre seç; delayed c-bet, probe, check-raise, slow play.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t10-d1` Bucketing: dört kova | ders | Flop'ta her eli dört kovadan birine (güçlü value, zayıf value, draw, hava) koyar. | t9-k |
| `t10-d2` Pozisyonda kova planı | ders | Pozisyonda her kova için bahis, check-back ya da vazgeçme planını seçer. | t10-d1 |
| `t10-d3` BB'den c-bet'e karşı savunma | ders | Küçük c-bet'e karşı BB'de call, check-raise ve fold ellerini ayırır. | t10-d2, t7-d9 |
| `t10-d4` Delayed c-bet | ders | Flop'ta check-back yaptığı ve rakibin turn'de check ettiği potta turn'de bahis adaylarını seçer. | t10-d3 |
| `t10-d5` Probe bet | ders | Açan flop'ta check-back yaptığında BB olarak turn'de probe bet adaylarını seçer. | t10-d4 |
| `t10-d6` Flop check-raise | ders | BB'de flop check-raise'ini güçlü value ve güçlü draw ile yapar; boyutu c-bet'e ve stack'e göre seçer. | t10-d5 |
| `t10-d7` Donk bet neden nadir | ders | Savunan olarak flop'ta ilk bahsin neden çoğunlukla yapılmadığını ve istisnasını açıklar. | t10-d6 |
| `t10-d8` Slow play mi, hızlı mı | ders | Çok güçlü eli ıslak board'da hızlı oynar; slow play'i yalnızca kuru board'da ve agresif rakibe karşı düşünür. | t10-d7 |
| `t10-d9` C-bet'ine check-raise gelince | ders | C-bet'ine gelen check-raise'e karşı devam edecek ve fold edecek elleri stack'e göre ayırır. | t10-d8 |
| `t10-d10` Çok oyunculu pot: flop sonrası | ders | Çok oyunculu potta el değerlerinin düştüğünü bilir; blöfü ve ince value'yu bırakır. | t10-d9, t9-d10 |
| `t10-d11` Kısa stack postflop (15–25 BB) | ders | 15–25 BB'lik potlarda küçük c-bet, stack'i koyma ve stop-and-go kararlarını verir. | t10-d10 |
| `t10-k` Kontrol: Flop sonrası plan: kovalar ve flop oyunları | kontrol | "Flop sonrası plan: kovalar ve flop oyunları" ünitesinin kazanımlarını karışık sorularda uygular. | t10-d11 |
| `t10-r` Tekrar: Flop sonrası plan: kovalar ve flop oyunları | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t10-k |
| `t10-t` Turnuva seviye 7 testi | test | bu pistte seviye 7 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | t10-k |

### t11 · Turn ve river (seviye 8)

Turn kartı kime yaradı, barrel mı check mi; river'da polar ol, doğru eli blöfle, ince value'yu kaçırma.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t11-d1` Turn kartı sınıfları | ders | Turn kartını sınıflar (boş, overcard, draw tamamlayan, board eşleyen) ve hangi aralığa yaradığını değerlendirir. | t10-k |
| `t11-d2` İkinci barrel seçimi | ders | Turn'de ikinci bahsi equity, value ya da kartın aralığına yaramasına göre seçer; kötü turn'de havayla vazgeçer. | t11-d1 |
| `t11-d3` Turn'de check-back ve pot kontrolü | ders | Orta güçteki elle turn'de check-back yapıp showdown değerini korur. | t11-d2 |
| `t11-d4` Turn'de stack planı | ders | Büyük value eliyle turn boyutunu, iki sokakta potun aynı oranında bahisle stack'i bitirecek biçimde (geometrik) seçer. | t11-d3 |
| `t11-d5` Turn overbet | ders | Turn kartı nut'ları kendi aralığına verdiğinde ve rakip tavanlıyken overbet adaylarını seçer. | t11-d4 |
| `t11-d6` River'da polarizasyon | ders | River'da büyük bahis aralığını çok güçlü eller ve showdown değeri olmayan blöflerle kurar; orta elleri check eder. | t11-d5 |
| `t11-d7` Blöf seçimi | ders | River blöfünü showdown değeri olmayan ve doğru kartları bloke eden elle seçer. | t11-d6 |
| `t11-d8` Kalın ve ince value | ders | "Daha kötü hangi eller call eder?" sorusuyla river value bet'ini ve boyutunu seçer. | t11-d7 |
| `t11-d9` Bluff catch: hangi elle, kime karşı | ders | Büyük river bahsine call'u rakibin blöf yapabildiği yerde ve doğru elle yapar. | t11-d8 |
| `t11-d10` River check-raise'e karşı | ders | İnce value bahsine gelen river check-raise'e karşı tek per'le çoğu zaman fold eder. | t11-d9 |
| `t11-d11` Boyut ve value/blöf dengesi | ders | Bahis boyutu ile value ve blöf oranı arasındaki ilişkiyi açıklar; tanımadığı rakibe karşı blöfü azaltır. | t11-d10 |
| `t11-d12` River overbet ve overbet'e karşı | ders | Nut avantajı ve tavanlı rakip varken river overbet'i yapar; overbet'e karşı doğru bluff catcher'ı seçer. | t11-d11 |
| `t11-k` Kontrol: Turn ve river | kontrol | "Turn ve river" ünitesinin kazanımlarını karışık sorularda uygular. | t11-d12 |
| `t11-r` Tekrar: Turn ve river | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t11-k |

### t12 · 3-bet potları ve 4-bet savaşları (seviye 8)

3-bet'e karşı stack'e göre devam, 3-bet boyutu ve aralığın yapısı, 4-bet ve 5-bet all-in, düşük SPR'li 3-bet potları.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t12-d1` Açtın, 3-bet geldi | ders | Açılışına gelen 3-bet'e stack derinliğine ve pozisyona göre call, 4-bet all-in ya da fold ile cevap verir. | t11-k |
| `t12-d2` 3-bet boyutu ve aralığın yapısı | ders | 3-bet boyutunu pozisyona göre, aralığın lineer ya da polar yapısını flat seçeneğine ve rakibe göre seçer. | t12-d1 |
| `t12-d3` 4-bet all-in ve 5-bet all-in | ders | 25–40 BB'de 4-bet all-in ve 5-bet all-in için value ve blöf adaylarını rakibe göre seçer. | t12-d2 |
| `t12-d4` 3-bet blöf seçimi | ders | Blöf 3-bet'ini doğru rakibe karşı, blocker taşıyan ve oynanabilen ellerle yapar. | t12-d3 |
| `t12-d5` Pozisyonda 3-bet potunda c-bet | ders | Pozisyonda 3-bet potunda yüksek board'da küçük ve sık c-bet yapar; düşük SPR'de stack planını bilir. | t12-d4, t9-d3 |
| `t12-d6` Pozisyonsuz 3-bet potu | ders | Pozisyonsuz 3-bet potunda board'a göre check ile küçük c-bet arasında seçim yapar. | t12-d5 |
| `t12-d7` 3-bet'i call ettiğin pot ve stack'i koymak | ders | Düşük SPR'li 3-bet potunda overpair, top pair ve güçlü draw ile stack'i koyar. | t12-d6, t4-d5 |
| `t12-k` Kontrol: 3-bet potları ve 4-bet savaşları | kontrol | "3-bet potları ve 4-bet savaşları" ünitesinin kazanımlarını karışık sorularda uygular. | t12-d7 |
| `t12-r` Tekrar: 3-bet potları ve 4-bet savaşları | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t12-k |
| `t12-t` Turnuva seviye 8 testi | test | bu pistte seviye 8 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | t12-k |

### t13 · Oyuncu tipleri ve sömürü (seviye 9)

Rakibi tanı ve neyi değiştireceğini bil: blöf, value boyutu, 3-bet aralığı, savunma. Tanımadığın rakibe popülasyonu varsay.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t13-d1` Tipi tanımak (HUD olmadan) | ders | Rakibe birkaç kanıta (el sayısı, raise ya da call, boyutlar, showdown) göre tip etiketi koyar. | t12-k |
| `t13-d2` Nit | ders | Nit'e karşı blind çalmayı artırır, 3-bet'ine ve büyük bahsine inanır, ince value'yu azaltır. | t13-d1 |
| `t13-d3` TAG ve düzenli oyuncu (reg) | ders | Dengeye yakın oyuncuya karşı varsayılan stratejiyi oynar; sömürüyü küçük sızıntılarda arar. | t13-d2 |
| `t13-d4` LAG | ders | Geniş açan ve sık 3-bet yapana karşı rejam ve 4-bet all-in aralığını genişletir, bluff-catch'i genişletir. | t13-d3 |
| `t13-d5` Maniac | ders | Her şeyi bahisleyen oyuncuya karşı blöfü bırakır, value'yu büyütür, call down'ı genişletir. | t13-d4 |
| `t13-d6` Calling station ve pasif oyuncu | ders | Çok call eden oyuncuya blöf yapmaz, value'yu genişletir; pasif oyuncunun büyük aksiyonuna inanır. | t13-d5 |
| `t13-d7` Balina ve eğlence oyuncusu | ders | Çok el oynayan oyuncuyu pozisyonda izole eder, value bahisler, blöfü azaltır. | t13-d6, t7-d6 |
| `t13-d8` Min-cash nit ve balon | ders | Balonda fazla fold eden orta stack'lere baskı kurar; para patlayınca ayarı geri alır. | t13-d7 |
| `t13-d9` Bounty avcısı | ders | Seni kapsayan ve bounty için geniş call eden oyuncuya karşı blöf all-in'ini azaltır, value all-in'ini genişletir. | t13-d8 |
| `t13-d10` Geç kayıt kısa stack'i | ders | Geç kayıtla gelen kısa ve sabırsız stack'lerin all-in'ine karşı call aralığını genişletir. | t13-d9 |
| `t13-d11` Popülasyon eğilimleri | ders | Tanımadığı rakibe karşı popülasyonun yaygın sızıntılarını varsayar ve kanıt gelince günceller. | t13-d10 |
| `t13-k` Kontrol: Oyuncu tipleri ve sömürü | kontrol | "Oyuncu tipleri ve sömürü" ünitesinin kazanımlarını karışık sorularda uygular. | t13-d11 |
| `t13-r` Tekrar: Oyuncu tipleri ve sömürü | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t13-k |

### t14 · ICM pratikte ve balon (seviye 9)

Hesap yok: ICM'nin masadaki etkisi. Kim seni kapsıyor, kime saldırırsın, kimden kaçarsın, balonda her stack'in planı.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t14-d1` ICM'nin özü: risk primi | ders | Ödüle yakınken all-in'e call için daha güçlü el gerektiğini, all-in yapanın fold equity kazandığını açıklar. | t13-k, t1-d7 |
| `t14-d2` Kapsama: kime saldır, kimden kaç | ders | Seni kapsamayan stack'lere baskı kurar, seni kapsayan büyük stack'le gereksiz çatışmadan kaçınır. | t14-d1, t1-d6 |
| `t14-d3` Balonda büyük stack | ders | Büyük stack olarak balonda orta stack'lere sürekli baskı kurar. | t14-d2 |
| `t14-d4` Balonda orta stack | ders | Orta stack olarak büyük stack'in all-in'ine çok dar call eder. | t14-d3 |
| `t14-d5` Balonda kısa stack | ders | Kısa stack olarak balonda all-in aralığını diğer kısa stack'lere göre ayarlar. | t14-d4 |
| `t14-d6` Para patladıktan sonra | ders | Balon patlayınca kısa stack'lerin genişleyen all-in'ine karşı call aralığını genişletir. | t14-d5 |
| `t14-d7` ICM'de postflop | ders | ICM baskısındaki rakibe küçük bahisle baskı kurar; kendisi baskı altındayken büyük potu tek per'le şişirmez. | t14-d6 |
| `t14-d8` ICM'de 3-bet ve 4-bet | ders | Kapsayan stack'e karşı 3-bet blöfünü azaltır; balonda 4-bet all-in'e call aralığının daraldığını bilir. | t14-d7 |
| `t14-k` Kontrol: ICM pratikte ve balon | kontrol | "ICM pratikte ve balon" ünitesinin kazanımlarını karışık sorularda uygular. | t14-d8 |
| `t14-r` Tekrar: ICM pratikte ve balon | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t14-k |
| `t14-t` Turnuva seviye 9 testi | test | bu pistte seviye 9 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | t14-k |

### t15 · Final masası ve heads-up (seviye 10)

Son masalara giden yol, final masasında stack rolleri, kısa elli oyun ve heads-up.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t15-d1` Final masasına giden yol | ders | Son masalarda ödül basamaklarının büyüklüğüne göre chip toplama ile ICM arasında öncelik seçer. | t14-k |
| `t15-d2` Final masasında roller | ders | Final masasında her stack'in rolünü belirler ve agresifliğini baskı kurabilecek stack'in koltuğuna göre ayarlar. | t15-d1 |
| `t15-d3` Final masasında kısa stack ve basamak atlamak | ders | Daha kısa stack'ler varken all-in aralığını daraltır; en kısa kendisiyse fold equity'si varken all-in yapar. | t15-d2 |
| `t15-d4` Final masasında büyük stack | ders | Lider olarak orta stack'lere baskı kurar, kendisini kapsayan tek rakiple gereksiz büyük pot oynamaz. | t15-d3 |
| `t15-d5` Kısa elli masa (3–6 kişi) | ders | Masada kişi azaldıkça açılış aralıklarını genişletir. | t15-d4 |
| `t15-d6` Heads-up: ICM biter, aralıklar açılır | ders | İki kişi kaldığında ICM baskısının kalktığını ve aralıkların çok genişlediğini açıklar. | t15-d5 |
| `t15-d7` Heads-up push/fold | ders | Heads-up'ta kısa stack ile SB push ve BB call aralıklarının genişliğini bilir. | t15-d6 |
| `t15-d8` Heads-up postflop | ders | Heads-up'ta c-bet ve pot alma girişimlerinin sıklaştığını, el değerlerinin yükseldiğini uygular. | t15-d7 |
| `t15-k` Kontrol: Final masası ve heads-up | kontrol | "Final masası ve heads-up" ünitesinin kazanımlarını karışık sorularda uygular. | t15-d8 |
| `t15-r` Tekrar: Final masası ve heads-up | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t15-k |

### t16 · PKO ve özel formatlar (seviye 10)

Bounty kararları nasıl değiştirir, kapsayan ve kapsanan; satellite, hızlı yapılar ve geç kayıt.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t16-d1` Bounty mantığı | ders | Bounty'nin yalnızca rakibi kapsadığında kendi all-in kararına, kapsandığında rakibin call kararına değer eklediğini açıklar. | t15-k |
| `t16-d2` Bounty'yi kabaca chip'e çevirmek | ders | Bounty'yi kaba bir chip karşılığına çevirme fikrini ve bunun kesin eşik vermediğini açıklar. | t16-d1 |
| `t16-d3` Kapsıyorsan: call geniş | ders | Kısa stack'i kapsadığında ve bounty büyükken call aralığının genişlediği yönü belirler. | t16-d2 |
| `t16-d4` Kapsanıyorsan | ders | Kapsandığında daha geniş call edileceğini bilir; blöf all-in'ini azaltır, value all-in'ini korur. | t16-d3 |
| `t16-d5` PKO'da açılış ve izolasyon | ders | Büyük ödüllü kısa stack'i kapsadığında izolasyon raise'ini genişletir; arkadaki kapsayan oyuncuyu hesaba katar. | t16-d4 |
| `t16-d6` PKO'da geç aşama ve final masası | ders | Final masasına yaklaştıkça ICM'nin yeniden ağır bastığını ve marjinal bounty call'larının azaldığını açıklar. | t16-d5 |
| `t16-d7` Satellite: hedef bilet | ders | Bütün ödüllerin eşit olduğu yapıda bileti neredeyse garantilediğinde güçlü elleri de fold eder. | t16-d6, t14-d1 |
| `t16-d8` Turbo ve hyper yapılar | ders | Blind'lerin hızlı arttığı yapıda erken chip toplamanın değerini ve push/fold'a erken geçişi açıklar. | t16-d7 |
| `t16-d9` Kendi geç kaydın ve yeniden giriş | ders | Geç kayıtla kısa stack'le oturunca kısa stack araçlarıyla oynar; yeniden girişi yalnızca önceden belirlediği bütçe içinde düşünür. | t16-d8 |
| `t16-k` Kontrol: PKO ve özel formatlar | kontrol | "PKO ve özel formatlar" ünitesinin kazanımlarını karışık sorularda uygular. | t16-d9 |
| `t16-r` Tekrar: PKO ve özel formatlar | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t16-k |

### t17 · Gelişim: sık hatalar, el analizi, zihinsel oyun (seviye 10)

Deneyimli oyuncunun en pahalı hataları, elini sonuçtan bağımsız gözden geçirmek, uzun turnuvada odak.

| Ders | Tür | Kazanım | Önkoşul |
|---|---|---|---|
| `t17-d1` Sık hata: BB'yi fazla fold etmek | ders | BB ante'li potta geç pozisyonun küçük açılışına karşı suited ve bağlantılı elleri fold etmez. | t16-k |
| `t17-d2` Sık hata: her board'a c-bet, turn'de otomatik vazgeçme | ders | C-bet'i board'a, turn'de vazgeçmeyi turn kartına göre seçer. | t17-d1 |
| `t17-d3` Sık hata: orta stack'te pozisyonsuz 3-bet'e call | ders | 20–35 BB'de pozisyonsuz kaldığı 3-bet'e call yerine all-in ya da fold seçer. | t17-d2 |
| `t17-d4` Sık hata: river'da ince value'yu kaçırmak, kötü yerde hero call | ders | Daha kötü eller call ediyorsa bahis yapar; pasif rakibin büyük bahsine umutla call etmez. | t17-d3 |
| `t17-d5` Sık hata: balonda yanlış stack rolü | ders | Büyük stack olarak balonda pasif kalmaz; orta stack olarak hafif call etmez. | t17-d4 |
| `t17-d6` Sık hata: min-cash'e oynamak | ders | Paraya girmenin hedef değil ara basamak olduğunu bilir; her şeyi fold edip kısa stack'le paraya girmenin bedelini açıklar. | t17-d5 |
| `t17-d7` El gözden geçirme süreci | ders | Bir eli her karar noktasında aralık, kova, boyut, rakip ve ödül yapısı sırasıyla inceler ve tek bir öğrenme notu çıkarır. | t17-d6 |
| `t17-d8` Sonuç odaklı düşünme ve varyans | ders | Kararın kalitesini sonuçtan ayırır; doğru kararın kısa vadede kaybedebileceğini açıklar. | t17-d7 |
| `t17-d9` Tilt ve uzun turnuvada odak | ders | Tilt belirtilerini tanır; mola ve oturum sınırı gibi önlemleri uygular. | t17-d8 |
| `t17-d10` Çalışma planı | ders | Düzenli küçük çalışmanın seyrek büyük çalışmadan daha etkili olduğunu bilir ve kendine bir plan kurar. | t17-d9 |
| `t17-d11` Canlı ve online turnuva farkları | ders | Canlı ve online masalardaki yaygın farkları tanır ve ayarını masaya göre yapar. | t17-d10 |
| `t17-k` Kontrol: Gelişim: sık hatalar, el analizi, zihinsel oyun | kontrol | "Gelişim: sık hatalar, el analizi, zihinsel oyun" ünitesinin kazanımlarını karışık sorularda uygular. | t17-d11 |
| `t17-r` Tekrar: Gelişim: sık hatalar, el analizi, zihinsel oyun | tekrar | Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir. | t17-k |
| `t17-t` Turnuva bitirme testi | test | bu pistte seviye 10 ve altındaki ünitelerin kazanımlarını karışık sorularda gösterir; geçilirse bu pistte bu üniteye kadar olan dersler açılır. | t17-k |

