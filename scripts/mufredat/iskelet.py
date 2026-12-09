#!/usr/bin/env python3
"""Müfredatı üretir: src/data/mufredat.json ve docs/mufredat/01-iskelet.md.

Pist / ünite / ders haritası, önkoşullar ve kazanımlar bu dosyada tanımlıdır. Ders içerikleri
(anlatım, terimler, alıştırmalar) ünite başına ayrı dosyada durur:
scripts/mufredat/icerik/<unite>.json  ->  {"<ders kimliği>": {"anlatim": [...], "terimler": [...], "alistirmalar": [...]}}
İçeriği olan ders "dolu" olur. Çıktı yalnızca bu iki kaynaktan üretilir (eski mufredat.json okunmaz);
betik deterministiktir ve tekrar çalıştırılabilir.

Kullanım: python3 scripts/mufredat/iskelet.py           # dosyaları yazar
          python3 scripts/mufredat/iskelet.py --kontrol # yazmaz; çıktı güncel değilse 1 ile çıkar"""
import glob, json, os, sys

RENK = {"temel": "#F6EBD0", "preflop": "#E0A526", "matematik": "#5FB58A", "postflop": "#6FA8DC",
        "ileri": "#C58BD8", "turnuva": "#F0715A", "icm": "#E58A3C"}

# (kimlik, başlık, seviye, renk, özet, [(ders başlığı, kazanım, ek önkoşullar)], seviye_testi)
U = []
def unite(kid, baslik, seviye, renk, ozet, dersler, test=None):
    U.append(dict(kid=kid, baslik=baslik, seviye=seviye, renk=renk, ozet=ozet, dersler=dersler, test=test))

# ───────────── ORTAK TEMEL (her iki pistte) ─────────────
unite("o1", "Kartlar ve eller", 1, "temel", "Desteyi, on el sıralamasını ve beş kart kuralını öğren.", [
 ("Deste ve kartlar", "52 kartı, dört rengi ve sıra değerlerini (2'den A'ya) tanır; kart yazımını (A♠, Kh) okur.", []),
 ("El sıralaması: yüksek karttan üçlüye", "Yüksek kart, per, iki per ve üçlüyü ayırt eder ve sıralar.", []),
 ("El sıralaması: kentten royal floşa", "Kent, floş, full house, kare ve sıralı floşu ayırt eder; on elin tam sırasını bilir.", []),
 ("Beş kart kuralı ve kicker", "En iyi elin yedi karttan seçilen beş kart olduğunu ve kicker'ın eşitliği nasıl bozduğunu uygular.", []),
 ("Board'u okumak", "Verilen el ve board'da kendi en iyi beş kartını ve board'un izin verdiği en güçlü eli (nuts) bulur.", []),
 ("Showdown: hangi el önde?", "El bittiğinde açılan iki elin en iyi beşlisini bulur; kazananı, kicker'ın belirlediği eli ve bölünen potu ayırt eder.", ["o1-d4"]),
])
unite("o2", "Masa ve el akışı", 1, "temel", "Blind'ler, aksiyonlar, sokaklar, showdown ve pot hesabı.", [
 ("Buton ve blind'ler", "Dealer butonunu, küçük ve büyük blind'i ve blind'lerin neden zorunlu olduğunu açıklar.", []),
 ("Aksiyonlar", "Fold, check, call, bet ve raise'in ne zaman yapılabildiğini bilir; check ile call'u karıştırmaz.", []),
 ("Sokaklar: preflop'tan river'a", "Preflop, flop, turn ve river'da kaç kart açıldığını ve kimin önce konuştuğunu sıralar.", []),
 ("Showdown ve kazanan", "Showdown'da kazananı, beraberliği ve potun bölünmesini belirler.", ["o1-d4"]),
 ("Pot nasıl büyür", "Blind'ler ve bahislerden potu toplar; bir bahsi görmek için ödenecek miktarı hesaplar.", []),
], test="Temel testi: kartlar ve masa")
unite("o3", "Pozisyon", 2, "temel", "Koltuk adları ve son konuşmanın neden avantaj olduğu.", [
 ("Koltuk adları", "6 kişilik masada UTG, HJ, CO, BTN, SB ve BB'yi butona göre yerleştirir.", ["o2-k"]),
 ("Pozisyonda ve pozisyonsuz", "Postflop'ta kimin son konuştuğunu bulur; IP ve OOP terimlerini doğru kullanır.", ["o2-d3"]),
 ("Son konuşmanın değeri", "Son konuşanın bilgi ve pot kontrolü avantajını örnekle açıklar.", []),
 ("Erken, geç pozisyon ve blind'ler", "Arkada kalan oyuncu sayısının el seçimini neden sıkılaştırdığını açıklar.", []),
 ("BB cinsinden düşünmek", "Stack ve bahisleri BB'ye çevirir; iki oyuncu arasındaki efektif stack'i bulur.", ["o2-d5"]),
])
unite("o4", "Başlangıç elleri", 3, "preflop", "169 başlangıç eli, kategoriler ve domine edilme.", [
 ("El kategorileri", "Cepte çift, suited, offsuit, connector ve broadway ellerini tanır, yazımını (AKs, 76o) okur; kombinasyon sayar (çift 6, suited 4, offsuit 12; toplam 1326).", ["o3-k"]),
 ("Range matrisini okumak", "13x13 matriste bir elin yerini bulur; bir aralığın yaklaşık yüzdesini yorumlar.", []),
 ("Domine edilme ve kicker sorunu", "AJ'nin AK'ya karşı durumunu örnek alarak domine edilen elleri tanır.", ["o1-d4"]),
 ("Sıkı ve agresif oyunun mantığı", "Az el oynayıp oynadığını raise ile oynamanın gerekçelerini sayar.", ["o3-d4"]),
 ("Limp neden çoğunlukla zayıf", "İlk giren oyuncu için limp'in sakıncalarını açıklar; istisnaların varlığını bilir.", []),
], test="Temel testi: pozisyon ve başlangıç elleri")

# ───────────── CASH ─────────────
unite("c5", "Açılış aralıkları", 3, "preflop", "Herkes fold ettiğinde hangi pozisyondan hangi ellerle açılır.", [
 ("Açılış boyutu", "Varsayılan 2,5 BB açılışın gerekçesini ve boyutun eli ele vermemesi gerektiğini açıklar.", []),
 ("UTG ve HJ açılışları", "Erken pozisyonların sıkı açılış aralığını matriste işaretler.", ["o4-d2"]),
 ("CO ve BTN açılışları", "Geç pozisyonda aralığın neden genişlediğini açıklar ve örnek elleri sınıflar.", []),
 ("SB'den açılış", "SB'nin pozisyonsuz kalacağını hesaba katarak açılış ya da fold kararını verir.", []),
 ("Sınırdaki eller", "Aralığın kenarındaki ellerde kararın yakın olduğunu ve masaya göre değişebildiğini bilir.", []),
 ("Rakibe göre küçük ayar", "Blind'lerdeki oyuncular sıkı ya da gevşekse açılışı hangi yönde ayarlayacağını söyler.", []),
])
unite("c6", "Blind savunması", 4, "preflop", "Açılışa karşı BB ve SB'de fiyat, aralık ve equity realization.", [
 ("Fiyat: gereken equity", "Equity'yi potun uzun vadedeki payı olarak tanır; açılışa call için gereken equity'yi hesaplar (ödenecek / call sonrası pot).", ["o2-d5"]),
 ("BB savunması ve açanın pozisyonu", "Aynı fiyatta UTG'ye karşı dar, BTN'ye karşı geniş savunmanın nedenini açıklar.", ["c5-d3"]),
 ("Equity realization", "Ham equity'nin tamamının neden kullanılamadığını; suited ve bağlantılı ellerin avantajını açıklar.", []),
 ("SB stratejisi", "SB'de açılışa karşı call yerine çoğunlukla yeniden raise (3-bet) ya da fold oynamanın gerekçesini pozisyonsuzluk ve arkadaki BB ile açıklar.", []),
 ("Çok oyunculu potta BB", "Açılış ve call sonrası iyi fiyatla hangi el tiplerinin savunulduğunu seçer.", []),
], test="Seviye 4 testi")
unite("c7", "3-bet ve ötesi", 5, "preflop", "3-bet, 4-bet, 5-bet, squeeze, iso-raise ve blokerler.", [
 ("3-bet nedir, neden yapılır", "3-bet'in iki amacını ayırır: value ve fold equity.", ["c5-d3", "c6-d4"]),
 ("Value 3-bet ve blöf 3-bet", "Güçlü ellerle value, uygun zayıf ellerle blöf 3-bet seçer; ortadaki elleri call'a ayırır; value ve blöf 3-bet'in birbirine oranının neden önemli olduğunu açıklar.", []),
 ("Blokerler", "Elindeki bir asın rakibin AA ve AK kombinasyonlarını nasıl azalttığını sayar.", ["o4-d1"]),
 ("3-bet boyutları", "Pozisyonda ve pozisyonsuz 3-bet boyutunun neden farklı olduğunu açıklar.", ["o3-d2"]),
 ("3-bet'e karşı oynamak", "Açtığı ele 3-bet gelince call, 4-bet ve fold arasında seçim yapar.", []),
 ("4-bet ve 5-bet", "100 BB'de 4-bet ve 5-bet all-in aralıklarının neden dar olduğunu açıklar.", []),
 ("Squeeze", "Açılış ve call sonrası squeeze'in neden daha büyük boyut ve fazladan fold equity taşıdığını açıklar.", []),
 ("Iso-raise", "Limp eden oyuncuyu izole etmenin amacını ve boyutunu belirler.", ["o4-d5"]),
])
unite("c8", "Postflop matematiği", 5, "matematik", "Equity, outs, 2 ve 4 kuralı, pot odds, implied odds ve SPR.", [
 ("Equity nedir", "Equity kavramını derinleştirir: ele karşı ve aralığa karşı equity'yi ayırır; tipik karşılaşmaların yaklaşık equity'sini bilir.", ["c6-d1"]),
 ("Outs saymak", "Floş ve kent çekişlerinde outs sayar; çifte sayımı ve kirli outs'u ayıklar.", ["o1-d5"]),
 ("Outs sayma: kartlarla", "Açık kartlara bakarak floş, kent ve üçlü çekişlerinde tamamlayan kartları tek tek sayar; görünen kartları ve ortak outs'u iki kez saymaz.", [], "c8-d7"),
 ("2 ve 4 kuralı", "Outs'tan yaklaşık yüzdeyi hesaplar; 4 kuralının yalnızca iki kart garantiyken geçerli olduğunu bilir.", []),
 ("Pot odds", "Bir bahse call için gereken equity'yi hesaplar ve çekişin equity'siyle karşılaştırır.", ["c6-d1"]),
 ("Implied ve reverse implied odds", "Sonradan kazanılacak ya da kaybedilecek chip'lerin kararı nasıl değiştirdiğini açıklar.", []),
 ("SPR", "SPR'yi hesaplar; düşük ve yüksek SPR'de el gücü gereksiniminin nasıl değiştiğini açıklar.", ["o3-d5"]),
], test="Seviye 5 testi")
unite("c9", "Flop: board ve c-bet", 6, "postflop", "Board dokusu, range avantajı ve c-bet kararları.", [
 ("Board dokusu", "Kuru, ıslak, paired ve monotone board'ları tanır.", ["o1-d5"]),
 ("Range avantajı ve nut avantajı", "Verilen board'un açana mı savunana mı daha çok yaradığını değerlendirir.", ["c5-d3", "c6-d2"]),
 ("C-bet: ne zaman", "Range avantajı ve board dokusuna göre c-bet ya da check seçer.", []),
 ("C-bet boyutu", "Kuru board'da küçük, ıslak board'da daha büyük boyutun gerekçesini açıklar.", []),
 ("C-bet'e karşı savunma", "Fiyat ve el gücüne göre fold, call ya da raise seçer.", ["c8-d4"]),
 ("Pozisyonun postflop değeri", "Aynı elin IP ve OOP oynanışındaki farkı açıklar.", ["o3-d3"]),
])
unite("c10", "Value ve blöf", 7, "postflop", "Value bet, boyut, blöf seçimi, check-raise, donk bet ve pot kontrolü.", [
 ("Value bet", "\"Daha zayıf hangi eller görür?\" sorusuyla value bet kararını verir.", []),
 ("Value boyutlandırma", "Rakibin görecek aralığına göre boyut seçer.", ["c9-d4"]),
 ("Blöf seçimi", "Yarı blöfü saf blöften ayırır; equity ve bloker taşıyan elleri blöf adayı seçer.", ["c8-d1", "c7-d3"]),
 ("Check-raise", "Value ve yarı blöf amaçlı check-raise adaylarını seçer.", ["c9-d5"]),
 ("Donk bet", "Donk bet'i tanımlar; neden seyrek kullanıldığını ve hangi board'larda anlam kazandığını açıklar.", ["c9-d2"]),
 ("Pot kontrolü", "Orta güçteki elle potu küçük tutmanın gerekçesini SPR ile ilişkilendirir.", ["c8-d6"]),
])
unite("c11", "Turn ve 3-bet potları", 8, "postflop", "Turn kararları, ikinci barrel ve düşük SPR'li 3-bet potları.", [
 ("Turn kartı kimi güçlendirdi", "Turn kartının iki aralığa etkisini değerlendirir.", ["c9-d2"]),
 ("İkinci barrel ya da check", "Turn'de bahse devam ya da check kararını equity ve fold equity ile gerekçelendirir.", ["c10-d3"]),
 ("Turn'de check-raise ve probe bet", "Flop check'lendikten sonra probe bet'i ve turn check-raise'i tanır.", ["c10-d4"]),
 ("3-bet potlarında düşük SPR", "3-bet potunda SPR'nin neden düşük olduğunu ve bunun el değerlerini nasıl değiştirdiğini açıklar.", ["c7-d5", "c8-d6"]),
 ("IP ve OOP planı", "Aynı spotta pozisyona göre bahis ve check sıklığının yönünü belirler.", ["c9-d6"]),
], test="Seviye 6-8 testi")
unite("c12", "River", 9, "ileri", "İnce value, bluff catch, MDF, blokerler ve polarizasyon.", [
 ("İnce value", "River'da orta güçteki elle küçük value bet fırsatını tanır.", ["c10-d2"]),
 ("Bluff catch", "Yalnızca blöfleri yenen eli tanır; fiyatla rakibin blöf sıklığını karşılaştırır.", ["c8-d4"]),
 ("MDF ve alpha", "Bahis boyutundan MDF ve alpha'yı hesaplar; bunların teorik çıpa olduğunu, kural olmadığını bilir.", []),
 ("Blokerlerle river kararı", "Value kombinasyonlarını bloke eden ve blöfleri bloke etmeyen eli call adayı seçer.", ["c7-d3"]),
 ("Polarize ve birleşik aralık", "Polarize ve birleşik bahis aralıklarını ayırır; boyutla ilişkisini açıklar.", []),
 ("Overbet fikri", "Nut avantajı olan aralığın neden pottan büyük bahis yapabildiğini açıklar.", ["c9-d2"]),
])
unite("c13", "İleri konular", 10, "ileri", "Çok oyunculu potlar, el okuma, sömürücü oyun ve zihinsel oyun.", [
 ("Çok oyunculu potlar", "Oyuncu sayısı arttıkça blöfün neden azaldığını ve value eşiğinin yükseldiğini açıklar.", []),
 ("El okuma süreci", "Rakip aralığını preflop'tan river'a aksiyonlarla adım adım daraltır.", ["c11-d1"]),
 ("Sömürücü sapmalar", "Dengeli stratejiden ne zaman ve hangi kanıtla sapılacağını açıklar.", ["c12-d3"]),
 ("Rakip eğilimleri", "Fazla fold eden ve fazla call eden rakibe karşı ayarı seçer.", []),
 ("Tilt ve zihinsel oyun", "Tilt belirtilerini tanır; mola ve oturum sınırı gibi önlemleri sayar.", []),
 ("Oyununu gözden geçirme", "Bir eli sonuçtan bağımsız, karar kalitesiyle değerlendirir.", []),
], test="Cash bitirme testi")

# ───────────── TURNUVA ─────────────
# Harita: docs/poker-uzman/tasarim.md 2.1, 2.4–2.5 (Kapı P, 2026-12-09). Kazanım = dersin "Karar" satırı, kısaltılmış.
# Ders silinen ya da kimliği taşınan ünitelerde (t1, t6) her ders açık kimlik taşır; emekli kimlikler EMEKLI'de.
unite("t1", "Turnuva temelleri", 1, "turnuva", "Turnuvayı cash'ten ayıran ne, stack nasıl ölçülür, ödül nereye gider, chip neden eşit değer taşımaz.", [
 ("Turnuva ile cash farkı", "Elenmenin kalıcı olduğunu ve blind'lerin arttığını; bu yüzden turnuvada hem chip toplamak hem hayatta kalmak gerektiğini açıklar.", [], "t1-d1"),
 ("Formatlar", "Freezeout, re-entry, sit & go ve çok masalı turnuvayı ayırt eder; re-entry'de geç kayıt bitince oyunun freezeout'a döndüğünü bilir.", [], "t1-d2"),
 ("Stack'i BB ile oku: blind, ante, seviye", "Kararları chip değil BB ile verir; BB ante'nin el başındaki potu 2,5 BB'ye çıkardığını ve çalmayı değerli yaptığını açıklar.", ["o2-d1", "o2-d5"], "t1-d3"),
 ("Ödül yapısı: para üst sıralarda", "Ödül basamaklarının finale doğru büyüdüğünü bilir; min-cash için değil, üst sıralar için oynar.", [], "t1-d5"),
 ("Efektif stack ve kapsama", "Bir elde riskteki miktarın küçük stack olduğunu; seni kapsayan rakibin turnuvanı bitirebildiğini, kapsadığının bitiremediğini açıklar.", [], "t1-d6"),
 ("Chip'in değeri sabit değil", "Kaybedilen chip'in kazanılandan daha değerli olduğunu ve yazı-tura risklerin ödül yaklaştıkça kötüleştiğini açıklar.", [], "t1-d7"),
 ("Aşamalar: erken, orta, geç ve balon", "Aşamayı ortalama stack'in BB değeri ve paraya uzaklıkla tanır; önceliğini aşamaya göre seçer.", [], "t1-d8"),
])
unite("t3", "Derin stack: açılış ve savunma", 3, "turnuva", "40 BB ve üstü: erken aşama planı, açılış aralığı ve boyutu, ante'li potta çalma, BB savunması.", [
 ("Erken aşama planı", "Spekülatif elleri derin stack'te pozisyonda ve derin rakibe karşı oynar; kısa rakibe karşı oynamaz.", ["t1-k", "o4-d4"]),
 ("Turnuvada açılış aralıkları", "Herkes fold ettiğinde koltuğa göre açılış aralığını seçer; geç pozisyonda aralığın genişlediğini açıklar.", ["o4-d2", "o3-d4"]),
 ("Açılış boyutu", "Aynı koltukta her elle aynı boyutta açar; boyutu el gücünün değil stack ve koltuğun değiştirdiğini açıklar.", []),
 ("Ante'li potta çalma", "Ante varken geç pozisyondan geniş açar; genişliği blind'lerdeki oyunculara göre ayarlar.", ["t1-d3"]),
 ("BB savunması", "BB ante'li potta geç pozisyonun küçük açılışına karşı geniş, erken pozisyona karşı dar savunur; domine olan offsuit elleri fold eder.", []),
 ("3-bet'e kısa giriş", "3-bet'in iki amacını (value, fold equity) ayırır; derin stack'te value ve blöf 3-bet'ini ayırt eder.", []),
])
unite("t4", "Orta stack: 3-bet/fold ve resteal", 4, "turnuva", "20 ile 40 BB: spekülatif ellerin değer kaybı, 3-bet ya da fold, resteal ve düşük SPR.", [
 ("Stack kısaldıkça ne değişir", "20–40 BB'de spekülatif ellerin değer kaybettiğini, yüksek kartların ve as'lı ellerin değer kazandığını açıklar.", ["t1-d3", "t3-d2"]),
 ("3-bet ya da fold", "20–35 BB'de pozisyon dışında açılışa call yerine 3-bet ya da fold seçer; BB'nin istisna olduğunu bilir.", ["t3-d6"]),
 ("Resteal: 3-bet all-in", "15–25 BB'de geç pozisyon açılışına all-in adaylarını fold equity ve equity'ye göre seçer.", []),
 ("Açılışa call mı, all-in mi", "Stack ve koltuğa göre call ile all-in'i karşılaştırır; 20 BB altında all-in'in doğal seçenek olduğunu bilir.", []),
 ("Düşük SPR'de postflop", "Kalan stack potla aşağı yukarı aynıyken top pair ve güçlü draw ile stack'i koymaya hazır olduğunu göz kararıyla tanır.", []),
], test="Turnuva seviye 3-4 testi")
unite("t5", "Push/fold", 5, "turnuva", "Kısa stack: all-in ya da fold, pozisyona göre push aralıkları.", [
 ("Neden all-in ya da fold", "Kısa stack'te küçük açılışın sakıncalarını açıklar.", ["t4-d1"]),
 ("Fold equity", "Push aralığını arkada kalan oyuncu sayısına ve rakiplerin fold eğilimine göre genişletir ya da daraltır.", []),
 ("10 BB: pozisyona göre push", "10 BB ile pozisyona göre push aralığının genişliğini sıralar ve örnek elleri sınıflar.", ["o4-d2"]),
 ("6 BB ve altı", "Çok kısa stack'te aralığın neden iyice genişlediğini açıklar.", []),
 ("15 BB: push mu, açılış mı", "15 BB'de iki seçeneğin hangi ellerde öne çıktığını ayırır.", []),
 ("SB'den BB'ye karşı", "Tek rakibe karşı push aralığının neden en geniş olduğunu açıklar.", []),
 ("Nash mantığı", "Denge push/fold tablolarının varsayımlarını ve sınırlarını sayar: ödül yapısını hesaba katmaz (ayrıntısı ICM ünitesinde), rakibin de dengede oynadığını varsayar.", []),
])
unite("t6", "All-in'e call", 5, "turnuva", "Rakibin itme aralığı, hangi elin hangi aralığa karşı iyi olduğu, BB'den ve açılıştan sonra call.", [
 ("Rakibin itme aralığı", "Pozisyon ve stack'ten rakibin push aralığının genişliğini tahmin eder.", ["t5-d3"], "t6-d2"),
 ("Hangi el hangi aralığa karşı iyi", "Geniş push aralığına karşı yüksek kartları ve çiftleri, dar aralığa karşı yalnızca orta-üst çiftleri ve güçlü as'ları call adayı seçer.", [], "t6-d3"),
 ("BB'den call", "Fiyat iyileştikçe call aralığının genişlediğini bilerek BB'de call ya da fold kararı verir.", ["t3-d5"], "t6-d4"),
 ("Arkanda oyuncu varken", "Arkada konuşacak oyuncu varken call aralığının neden daraldığını açıklar.", [], "t6-d5"),
 ("Açılışına all-in gelirse", "Açılış chip'ini batık maliyet sayar; kararı rakibin resteal aralığına ve elinin o aralığa karşı durumuna göre verir.", ["t4-d3"], "t6-d6"),
], test="Turnuva seviye 5 testi")

# İleri bölüm (seviye 6–10). İçerik yazar gruplarınca doldurulur (tasarim.md 5.2); o zamana kadar "hazırlanıyor".
unite("t7", "Preflop ileri: stack derinliğine göre", 6, "preflop", "Aynı el 60, 30 ve 18 BB'de farklı oynanır: açılış, flat, 3-bet, reshove, squeeze, izolasyon.", [
 ("Stack derinliği haritası", "Stack derinliğine göre hangi araçların (açılış, flat, 3-bet, reshove, open-jam, push/fold) kullanılabileceğini belirler.", ["t4-d4", "t5-d5"]),
 ("Kısa stack'te açılış: arkandaki all-in'leri hesaba kat", "15–25 BB'de açarken arkadaki reshove yapabilecek stack'leri hesaba katar; min-raise ile open-jam arasında seçim yapar.", []),
 ("Reshove (3-bet all-in) aralığı", "15–25 BB'de geç pozisyon açılışına all-in adaylarını açanın koltuğuna ve genişliğine göre seçer.", ["t4-d3"]),
 ("Flat call: kim, nereden, ne zaman", "Açılışa flat call'un en çok BB ve BTN'den yapıldığını; arkada squeeze riski varken 3-bet ya da fold seçmeyi uygular.", []),
 ("Squeeze", "Açılış ve call'dan sonra tavanlı aralığa karşı squeeze adaylarını ve stack'e göre boyutu seçer.", []),
 ("Limp'e karşı izolasyon", "Zayıf oyuncunun limp'ini pozisyondan, değerli ellerle ve büyük raise ile izole eder.", []),
 ("BB'de kısa stack: call, rejam ya da fold", "BB'de 12–20 BB ile geç pozisyon açılışına karşı rejam, call ve fold arasında seçim yapar.", ["t6-d4"]),
 ("Açılış boyutu ileri: koltuk, stack ve masa", "Açılış boyutunu el gücüne göre değil stack'e, koltuğa ve masanın call eğilimine göre, bütün aralık için ayarlar.", ["t3-d3"]),
 ("BB savunma genişliği: açanın koltuğu ve boyutu", "BB savunma genişliğini açanın koltuğuna ve açılış boyutuna göre ayarlar; suited ve bağlantılı elleri önce savunur.", ["t3-d5"]),
])
unite("t8", "Blind'e karşı blind", 6, "preflop", "Herkes fold edince iki blind arasındaki savaş: SB'nin raise ya da limp planı, BB'nin cevabı, limp potları.", [
 ("BvB neden farklı", "Herkes fold edince SB ve BB'nin neden çok geniş aralıklarla oynadığını açıklar.", []),
 ("Derin SB: raise mi, limp mi", "30+ BB'de SB için raise ya da fold planı ile limp ağırlıklı planı ayırır ve seçtiğini tutarlı uygular.", []),
 ("Kısa SB: all-in, limp-jam", "10–20 BB'de SB'de all-in ve limp-jam araçlarını stack'e göre seçer.", ["t5-d6"]),
 ("BB, SB limp'ine karşı", "SB limp ettiğinde BB'de büyük raise ile check arasında el gücüne ve SB'nin limp aralığına göre seçim yapar.", []),
 ("BB, SB raise'ine karşı", "SB'nin açılışına karşı BB'de geniş savunur; 3-bet ve rejam adaylarını seçer.", []),
 ("BvB postflop: limp potu", "Limp potunda BB olarak tavanlı aralığa karşı küçük bahisle pot alma fırsatını tanır.", []),
], test="Turnuva seviye 6 testi")
unite("t9", "Board okuma, c-bet ve boyut", 7, "postflop", "Önce board'u oku: kimin aralığına yarıyor, kimde nut'lar var. Sonra c-bet mi check mi, hangi boyutta.", [
 ("Board dokusu: altı aile", "Flop'u board ailesine (as-yüksek kuru, papaz/kız-yüksek kuru, orta bağlantılı, düşük, çiftli, monoton) koyar.", ["o1-d5"]),
 ("Aralık avantajı ve nut avantajı", "Board'un kimin aralığına yaradığını ve en güçlü elleri kimin daha çok tuttuğunu değerlendirir.", []),
 ("Kuru, yüksek board: küçük ve sık c-bet", "Kuru yüksek board'da pozisyonda açan olarak aralığın büyük kısmıyla küçük c-bet yapar.", []),
 ("Orta bağlantılı board: daha az bahis, bahiste büyük", "Savunanın aralığına yarayan bağlantılı board'da daha sık check eder, bahiste daha büyük boyut seçer.", []),
 ("Düşük board", "Düşük board'da overpair ve iyi draw'larla bahis yapar, çoğu overcard elini check eder.", []),
 ("Çiftli board", "Çiftli board'da çok sık ve çok küçük c-bet'in neden işlediğini açıklar.", []),
 ("Monoton board", "Monoton board'da c-bet'i seyrek ve küçük tutar; o rengin yüksek kartını taşıyan elleri önceliklendirir.", []),
 ("Boyut seçiminin mantığı", "Bahis boyutunu (küçük, orta, büyük, overbet) board'a ve hedefe göre seçer.", []),
 ("Pozisyon dışında c-bet", "Pozisyon dışında c-bet'i seyrekleştirir; check-call ve check-raise planıyla check eder.", []),
 ("Çok oyunculu potta c-bet", "İki ya da daha çok rakibe karşı c-bet'i değer ve equity ağırlıklı yapar; saf blöfü bırakır.", []),
])
unite("t10", "Flop sonrası plan: kovalar ve flop oyunları", 7, "postflop", "Elini dört kovadan birine koy, planı kovaya göre seç; delayed c-bet, probe, check-raise, slow play.", [
 ("Bucketing: dört kova", "Flop'ta her eli dört kovadan birine (güçlü value, zayıf value, draw, hava) koyar.", []),
 ("Pozisyonda kova planı", "Pozisyonda her kova için bahis, check-back ya da vazgeçme planını seçer.", []),
 ("BB'den c-bet'e karşı savunma", "Küçük c-bet'e karşı BB'de call, check-raise ve fold ellerini ayırır.", ["t7-d9"]),
 ("Delayed c-bet", "Flop'ta check-back yaptığı ve rakibin turn'de check ettiği potta turn'de bahis adaylarını seçer.", []),
 ("Probe bet", "Açan flop'ta check-back yaptığında BB olarak turn'de probe bet adaylarını seçer.", []),
 ("Flop check-raise", "BB'de flop check-raise'ini güçlü value ve güçlü draw ile yapar; boyutu c-bet'e ve stack'e göre seçer.", []),
 ("Donk bet neden nadir", "Savunan olarak flop'ta ilk bahsin neden çoğunlukla yapılmadığını ve istisnasını açıklar.", []),
 ("Slow play mi, hızlı mı", "Çok güçlü eli ıslak board'da hızlı oynar; slow play'i yalnızca kuru board'da ve agresif rakibe karşı düşünür.", []),
 ("C-bet'ine check-raise gelince", "C-bet'ine gelen check-raise'e karşı devam edecek ve fold edecek elleri stack'e göre ayırır.", []),
 ("Çok oyunculu pot: flop sonrası", "Çok oyunculu potta el değerlerinin düştüğünü bilir; blöfü ve ince value'yu bırakır.", ["t9-d10"]),
 ("Kısa stack postflop (15–25 BB)", "15–25 BB'lik potlarda küçük c-bet, stack'i koyma ve stop-and-go kararlarını verir.", []),
], test="Turnuva seviye 7 testi")
unite("t11", "Turn ve river", 8, "postflop", "Turn kartı kime yaradı, barrel mı check mi; river'da polar ol, doğru eli blöfle, ince value'yu kaçırma.", [
 ("Turn kartı sınıfları", "Turn kartını sınıflar (boş, overcard, draw tamamlayan, board eşleyen) ve hangi aralığa yaradığını değerlendirir.", []),
 ("İkinci barrel seçimi", "Turn'de ikinci bahsi equity, value ya da kartın aralığına yaramasına göre seçer; kötü turn'de havayla vazgeçer.", []),
 ("Turn'de check-back ve pot kontrolü", "Orta güçteki elle turn'de check-back yapıp showdown değerini korur.", []),
 ("Turn'de stack planı", "Büyük value eliyle turn boyutunu, iki sokakta potun aynı oranında bahisle stack'i bitirecek biçimde (geometrik) seçer.", []),
 ("Turn overbet", "Turn kartı nut'ları kendi aralığına verdiğinde ve rakip tavanlıyken overbet adaylarını seçer.", []),
 ("River'da polarizasyon", "River'da büyük bahis aralığını çok güçlü eller ve showdown değeri olmayan blöflerle kurar; orta elleri check eder.", []),
 ("Blöf seçimi", "River blöfünü showdown değeri olmayan ve doğru kartları bloke eden elle seçer.", []),
 ("Kalın ve ince value", "\"Daha kötü hangi eller call eder?\" sorusuyla river value bet'ini ve boyutunu seçer.", []),
 ("Bluff catch: hangi elle, kime karşı", "Büyük river bahsine call'u rakibin blöf yapabildiği yerde ve doğru elle yapar.", []),
 ("River check-raise'e karşı", "İnce value bahsine gelen river check-raise'e karşı tek per'le çoğu zaman fold eder.", []),
 ("Boyut ve value/blöf dengesi", "Bahis boyutu ile value ve blöf oranı arasındaki ilişkiyi açıklar; tanımadığı rakibe karşı blöfü azaltır.", []),
 ("River overbet ve overbet'e karşı", "Nut avantajı ve tavanlı rakip varken river overbet'i yapar; overbet'e karşı doğru bluff catcher'ı seçer.", []),
])
unite("t12", "3-bet potları ve 4-bet savaşları", 8, "ileri", "3-bet'e karşı stack'e göre devam, 3-bet boyutu ve aralığın yapısı, 4-bet ve 5-bet all-in, düşük SPR'li 3-bet potları.", [
 ("Açtın, 3-bet geldi", "Açılışına gelen 3-bet'e stack derinliğine ve pozisyona göre call, 4-bet all-in ya da fold ile cevap verir.", []),
 ("3-bet boyutu ve aralığın yapısı", "3-bet boyutunu pozisyona göre, aralığın lineer ya da polar yapısını flat seçeneğine ve rakibe göre seçer.", []),
 ("4-bet all-in ve 5-bet all-in", "25–40 BB'de 4-bet all-in ve 5-bet all-in için value ve blöf adaylarını rakibe göre seçer.", []),
 ("3-bet blöf seçimi", "Blöf 3-bet'ini doğru rakibe karşı, blocker taşıyan ve oynanabilen ellerle yapar.", []),
 ("Pozisyonda 3-bet potunda c-bet", "Pozisyonda 3-bet potunda yüksek board'da küçük ve sık c-bet yapar; düşük SPR'de stack planını bilir.", ["t9-d3"]),
 ("Pozisyonsuz 3-bet potu", "Pozisyonsuz 3-bet potunda board'a göre check ile küçük c-bet arasında seçim yapar.", []),
 ("3-bet'i call ettiğin pot ve stack'i koymak", "Düşük SPR'li 3-bet potunda overpair, top pair ve güçlü draw ile stack'i koyar.", ["t4-d5"]),
], test="Turnuva seviye 8 testi")
unite("t13", "Oyuncu tipleri ve sömürü", 9, "ileri", "Rakibi tanı ve neyi değiştireceğini bil: blöf, value boyutu, 3-bet aralığı, savunma. Tanımadığın rakibe popülasyonu varsay.", [
 ("Tipi tanımak (HUD olmadan)", "Rakibe birkaç kanıta (el sayısı, raise ya da call, boyutlar, showdown) göre tip etiketi koyar.", []),
 ("Nit", "Nit'e karşı blind çalmayı artırır, 3-bet'ine ve büyük bahsine inanır, ince value'yu azaltır.", []),
 ("TAG ve düzenli oyuncu (reg)", "Dengeye yakın oyuncuya karşı varsayılan stratejiyi oynar; sömürüyü küçük sızıntılarda arar.", []),
 ("LAG", "Geniş açan ve sık 3-bet yapana karşı rejam ve 4-bet all-in aralığını genişletir, bluff-catch'i genişletir.", []),
 ("Maniac", "Her şeyi bahisleyen oyuncuya karşı blöfü bırakır, value'yu büyütür, call down'ı genişletir.", []),
 ("Calling station ve pasif oyuncu", "Çok call eden oyuncuya blöf yapmaz, value'yu genişletir; pasif oyuncunun büyük aksiyonuna inanır.", []),
 ("Balina ve eğlence oyuncusu", "Çok el oynayan oyuncuyu pozisyonda izole eder, value bahisler, blöfü azaltır.", ["t7-d6"]),
 ("Min-cash nit ve balon", "Balonda fazla fold eden orta stack'lere baskı kurar; para patlayınca ayarı geri alır.", []),
 ("Bounty avcısı", "Seni kapsayan ve bounty için geniş call eden oyuncuya karşı blöf all-in'ini azaltır, value all-in'ini genişletir.", []),
 ("Geç kayıt kısa stack'i", "Geç kayıtla gelen kısa ve sabırsız stack'lerin all-in'ine karşı call aralığını genişletir.", []),
 ("Popülasyon eğilimleri", "Tanımadığı rakibe karşı popülasyonun yaygın sızıntılarını varsayar ve kanıt gelince günceller.", []),
])
unite("t14", "ICM pratikte ve balon", 9, "icm", "Hesap yok: ICM'nin masadaki etkisi. Kim seni kapsıyor, kime saldırırsın, kimden kaçarsın, balonda her stack'in planı.", [
 ("ICM'nin özü: risk primi", "Ödüle yakınken all-in'e call için daha güçlü el gerektiğini, all-in yapanın fold equity kazandığını açıklar.", ["t1-d7"]),
 ("Kapsama: kime saldır, kimden kaç", "Seni kapsamayan stack'lere baskı kurar, seni kapsayan büyük stack'le gereksiz çatışmadan kaçınır.", ["t1-d6"]),
 ("Balonda büyük stack", "Büyük stack olarak balonda orta stack'lere sürekli baskı kurar.", []),
 ("Balonda orta stack", "Orta stack olarak büyük stack'in all-in'ine çok dar call eder.", []),
 ("Balonda kısa stack", "Kısa stack olarak balonda all-in aralığını diğer kısa stack'lere göre ayarlar.", []),
 ("Para patladıktan sonra", "Balon patlayınca kısa stack'lerin genişleyen all-in'ine karşı call aralığını genişletir.", []),
 ("ICM'de postflop", "ICM baskısındaki rakibe küçük bahisle baskı kurar; kendisi baskı altındayken büyük potu tek per'le şişirmez.", []),
 ("ICM'de 3-bet ve 4-bet", "Kapsayan stack'e karşı 3-bet blöfünü azaltır; balonda 4-bet all-in'e call aralığının daraldığını bilir.", []),
], test="Turnuva seviye 9 testi")
unite("t15", "Final masası ve heads-up", 10, "icm", "Son masalara giden yol, final masasında stack rolleri, kısa elli oyun ve heads-up.", [
 ("Final masasına giden yol", "Son masalarda ödül basamaklarının büyüklüğüne göre chip toplama ile ICM arasında öncelik seçer.", []),
 ("Final masasında roller", "Final masasında her stack'in rolünü belirler ve agresifliğini baskı kurabilecek stack'in koltuğuna göre ayarlar.", []),
 ("Final masasında kısa stack ve basamak atlamak", "Daha kısa stack'ler varken all-in aralığını daraltır; en kısa kendisiyse fold equity'si varken all-in yapar.", []),
 ("Final masasında büyük stack", "Lider olarak orta stack'lere baskı kurar, kendisini kapsayan tek rakiple gereksiz büyük pot oynamaz.", []),
 ("Kısa elli masa (3–6 kişi)", "Masada kişi azaldıkça açılış aralıklarını genişletir.", []),
 ("Heads-up: ICM biter, aralıklar açılır", "İki kişi kaldığında ICM baskısının kalktığını ve aralıkların çok genişlediğini açıklar.", []),
 ("Heads-up push/fold", "Heads-up'ta kısa stack ile SB push ve BB call aralıklarının genişliğini bilir.", []),
 ("Heads-up postflop", "Heads-up'ta c-bet ve pot alma girişimlerinin sıklaştığını, el değerlerinin yükseldiğini uygular.", []),
])
unite("t16", "PKO ve özel formatlar", 10, "turnuva", "Bounty kararları nasıl değiştirir, kapsayan ve kapsanan; satellite, hızlı yapılar ve geç kayıt.", [
 ("Bounty mantığı", "Bounty'nin yalnızca rakibi kapsadığında kendi all-in kararına, kapsandığında rakibin call kararına değer eklediğini açıklar.", []),
 ("Bounty'yi kabaca chip'e çevirmek", "Bounty'yi kaba bir chip karşılığına çevirme fikrini ve bunun kesin eşik vermediğini açıklar.", []),
 ("Kapsıyorsan: call geniş", "Kısa stack'i kapsadığında ve bounty büyükken call aralığının genişlediği yönü belirler.", []),
 ("Kapsanıyorsan", "Kapsandığında daha geniş call edileceğini bilir; blöf all-in'ini azaltır, value all-in'ini korur.", []),
 ("PKO'da açılış ve izolasyon", "Büyük ödüllü kısa stack'i kapsadığında izolasyon raise'ini genişletir; arkadaki kapsayan oyuncuyu hesaba katar.", []),
 ("PKO'da geç aşama ve final masası", "Final masasına yaklaştıkça ICM'nin yeniden ağır bastığını ve marjinal bounty call'larının azaldığını açıklar.", []),
 ("Satellite: hedef bilet", "Bütün ödüllerin eşit olduğu yapıda bileti neredeyse garantilediğinde güçlü elleri de fold eder.", ["t14-d1"]),
 ("Turbo ve hyper yapılar", "Blind'lerin hızlı arttığı yapıda erken chip toplamanın değerini ve push/fold'a erken geçişi açıklar.", []),
 ("Kendi geç kaydın ve yeniden giriş", "Geç kayıtla kısa stack'le oturunca kısa stack araçlarıyla oynar; yeniden girişi yalnızca önceden belirlediği bütçe içinde düşünür.", []),
])
unite("t17", "Gelişim: sık hatalar, el analizi, zihinsel oyun", 10, "ileri", "Deneyimli oyuncunun en pahalı hataları, elini sonuçtan bağımsız gözden geçirmek, uzun turnuvada odak.", [
 ("Sık hata: BB'yi fazla fold etmek", "BB ante'li potta geç pozisyonun küçük açılışına karşı suited ve bağlantılı elleri fold etmez.", []),
 ("Sık hata: her board'a c-bet, turn'de otomatik vazgeçme", "C-bet'i board'a, turn'de vazgeçmeyi turn kartına göre seçer.", []),
 ("Sık hata: orta stack'te pozisyonsuz 3-bet'e call", "20–35 BB'de pozisyonsuz kaldığı 3-bet'e call yerine all-in ya da fold seçer.", []),
 ("Sık hata: river'da ince value'yu kaçırmak, kötü yerde hero call", "Daha kötü eller call ediyorsa bahis yapar; pasif rakibin büyük bahsine umutla call etmez.", []),
 ("Sık hata: balonda yanlış stack rolü", "Büyük stack olarak balonda pasif kalmaz; orta stack olarak hafif call etmez.", []),
 ("Sık hata: min-cash'e oynamak", "Paraya girmenin hedef değil ara basamak olduğunu bilir; her şeyi fold edip kısa stack'le paraya girmenin bedelini açıklar.", []),
 ("El gözden geçirme süreci", "Bir eli her karar noktasında aralık, kova, boyut, rakip ve ödül yapısı sırasıyla inceler ve tek bir öğrenme notu çıkarır.", []),
 ("Sonuç odaklı düşünme ve varyans", "Kararın kalitesini sonuçtan ayırır; doğru kararın kısa vadede kaybedebileceğini açıklar.", []),
 ("Tilt ve uzun turnuvada odak", "Tilt belirtilerini tanır; mola ve oturum sınırı gibi önlemleri uygular.", []),
 ("Çalışma planı", "Düzenli küçük çalışmanın seyrek büyük çalışmadan daha etkili olduğunu bilir ve kendine bir plan kurar.", []),
 ("Canlı ve online turnuva farkları", "Canlı ve online masalardaki yaygın farkları tanır ve ayarını masaya göre yapar.", []),
], test="Turnuva bitirme testi")

# Emekli kimlikler (tasarim.md 5.3/1): bir daha hiçbir derste ya da içerik dosyasında kullanılmaz. Eski
# kullanıcı kayıtları bu kimlikleri taşıyabilir; yeniden kullanılırsa eski "tamamlandı" ve hata kayıtları
# ilgisiz bir derse bağlanır.
EMEKLI = {"t1-d4", "t2-d1", "t2-d2", "t2-d3", "t2-d4", "t2-d5", "t2-k", "t2-r", "t2-t", "t6-d1"}
EMEKLI_UNITE = {"t2"}

PIST = {
 "cash": dict(baslik="Cash", aciklama="6 kişilik masa, 100 BB, 2,5 BB açılış, rake yok sayılır. Hiç bilmeyenden ileri seviyeye.",
              uniteler=["o1","o2","o3","o4","c5","c6","c7","c8","c9","c10","c11","c12","c13"]),
 "turnuva": dict(baslik="Turnuva", aciklama="Temelden başlar; stack derinliği, push/fold, ICM ve özel formatlara uzanır.",
                 uniteler=["o1","o2","t1","o3","o4","t3","t4","t5","t6","t7","t8","t9","t10","t11","t12","t13","t14","t15","t16","t17"]),
}
USTALIK = {"ders": dict(son=10, oran=0.8), "kontrol": dict(son=12, oran=0.8), "test": dict(son=20, oran=0.85), "tekrar": dict(son=8, oran=0.75)}
SURE = {"ders": 5, "kontrol": 6, "test": 10, "tekrar": 4, "masa": 6}
HEDEF = {"ders": 10, "kontrol": 12, "test": 20, "tekrar": 8, "masa": 10}

ICERIK_ALANLARI = ("anlatim", "terimler", "alistirmalar")

def icerik_oku(klasor):
    """icerik/*.json dosyalarını okur; ders kimliği -> içerik. Bilinmeyen alan ya da tekrar eden kimlik hatadır."""
    icerik = {}
    for yol in sorted(glob.glob(os.path.join(klasor, "*.json"))):
        with open(yol, encoding="utf-8") as f:
            veri = json.load(f)
        unite = os.path.splitext(os.path.basename(yol))[0]
        for kim, d in veri.items():
            if not kim.startswith(unite + "-"):
                raise SystemExit(f"{yol}: {kim} bu ünitenin dersi değil")
            if kim in icerik:
                raise SystemExit(f"{yol}: {kim} iki kez tanımlı")
            fazla = set(d) - set(ICERIK_ALANLARI)
            if fazla or "alistirmalar" not in d:
                raise SystemExit(f"{yol}: {kim} alanları {sorted(ICERIK_ALANLARI)} olmalı (fazla: {sorted(fazla)})")
            icerik[kim] = d
    return icerik

def emekli_denetle(uniteler, icerik):
    """Emekli ünite ve ders kimlikleri haritada ya da içerik dosyasında görünürse hata verir (tasarim.md 5.3/1).
    `uniteler`: [(ünite kimliği, [ders kimlikleri])]; `icerik`: içerik dosyalarındaki ders kimlikleri."""
    hatalar = []
    for uk, dersler in uniteler:
        if uk in EMEKLI_UNITE:
            hatalar.append(f"emekli ünite kimliği haritada: {uk}")
        hatalar += [f"emekli ders kimliği haritada: {d}" for d in dersler if d in EMEKLI]
    for kim in sorted(icerik):
        if kim in EMEKLI or kim.split("-")[0] in EMEKLI_UNITE:
            hatalar.append(f"emekli ders kimliği içerik dosyasında: {kim}")
    if hatalar:
        raise SystemExit("emekli kimlik yeniden kullanılamaz:\n  " + "\n  ".join(hatalar))

def build(icerik):
    uniteler = []
    for u in U:
        k = u["kid"]; dersler = []
        def ekle(d):
            dersler.append(d)
        onceki = None
        sayac = 0
        for tanim in u["dersler"]:
            # (başlık, kazanım, ek önkoşullar[, kimlik]): sonradan araya eklenen ders, mevcut kimlikler (ve
            # kullanıcı kayıtları) kaymasın diye kendi kimliğini taşır; diğerleri sırayla numaralanır.
            baslik, kazanim, ek = tanim[:3]
            if len(tanim) > 3:
                kim = tanim[3]
            else:
                sayac += 1
                kim = f"{k}-d{sayac}"
            # Ünitenin ilk dersi için ünite arası önkoşul aşağıda pist sırasından eklenir.
            onk = ([onceki] if onceki else []) + [e for e in ek if e != onceki]
            ekle(dict(kimlik=kim, baslik=baslik, tur="ders", onkosul=onk, kazanimlar=[kazanim], sureDk=SURE["ders"],
                      anlatim=[], terimler=[], ustalik=USTALIK["ders"], hedefAlistirma=HEDEF["ders"], durum="iskelet", alistirmalar=[]))
            onceki = kim
        ekle(dict(kimlik=f"{k}-k", baslik=f"Kontrol: {u['baslik']}", tur="kontrol", onkosul=[onceki],
                  kazanimlar=[f"\"{u['baslik']}\" ünitesinin kazanımlarını karışık sorularda uygular."], sureDk=SURE["kontrol"],
                  anlatim=[], terimler=[], ustalik=USTALIK["kontrol"], hedefAlistirma=HEDEF["kontrol"], durum="iskelet", alistirmalar=[]))
        ekle(dict(kimlik=f"{k}-r", baslik=f"Tekrar: {u['baslik']}", tur="tekrar", onkosul=[f"{k}-k"], zorunlu=False,
                  kazanimlar=["Ünitede zayıf kalan kazanımları yeniden çalışır; sorular geçmiş hatalardan seçilir."], sureDk=SURE["tekrar"],
                  anlatim=[], terimler=[], ustalik=USTALIK["tekrar"], hedefAlistirma=HEDEF["tekrar"], durum="iskelet", alistirmalar=[]))
        # "Masada karar" (S11): derslerde kullanılmayan, betikle doğrulanmış spotlar. Yalnızca içerik dosyasında
        # "<ünite>-m" varsa (scripts/mufredat/spotSec.mts yazar) eklenir; isteğe bağlı tekrar düğümüdür.
        if f"{k}-m" in icerik:
            ekle(dict(kimlik=f"{k}-m", baslik=f"Masada karar: {u['baslik']}", tur="tekrar", onkosul=[f"{k}-k"], zorunlu=False,
                      kazanimlar=["Ünitenin konusunda, cevabı daha önce doğrulanmış gerçek masa kararlarını çözer."], sureDk=SURE["masa"],
                      anlatim=[], terimler=[], ustalik=USTALIK["tekrar"], hedefAlistirma=HEDEF["masa"], durum="iskelet", alistirmalar=[]))
        if u["test"]:
            ortak = k.startswith("o")
            kapsam = ("ortak temel ünitelerin (“Kartlar ve eller” ünitesinden bu üniteye kadar)" if ortak else f"bu pistte seviye {u['seviye']} ve altındaki ünitelerin")
            acar = ("yalnızca bu ortak üniteler açılır; piste özgü üniteler kendi testleriyle açılır" if ortak else "bu pistte bu üniteye kadar olan dersler açılır")
            ekle(dict(kimlik=f"{k}-t", baslik=u["test"], tur="test", onkosul=[f"{k}-k"], seviyeAtlar=u["seviye"], kapsam=("ortak" if ortak else "pist"),
                      kazanimlar=[f"{kapsam} kazanımlarını karışık sorularda gösterir; geçilirse {acar}."],
                      sureDk=SURE["test"], anlatim=[], terimler=[], ustalik=USTALIK["test"], hedefAlistirma=HEDEF["test"], durum="iskelet", alistirmalar=[]))
        uniteler.append(dict(kimlik=k, baslik=u["baslik"], seviye=u["seviye"], renk=RENK[u["renk"]], ozet=u["ozet"], dersler=dersler))
    # Ünite arası önkoşul: bir ünitenin ilk dersi, onu içeren HER pistte kendinden önceki ünitenin kontrolünü ister.
    by = {u["kimlik"]: u for u in uniteler}
    for p in PIST.values():
        for a, b in zip(p["uniteler"], p["uniteler"][1:]):
            ilk = by[b]["dersler"][0]
            # Ortak ünite iki pistte farklı öncüle sahipse, yalnızca ortak öncüller zorunlu tutulur.
            ilk.setdefault("_aday", []).append(f"{a}-k")
    for u in uniteler:
        ilk = u["dersler"][0]; aday = ilk.pop("_aday", [])
        pistSayisi = sum(u["kimlik"] in p["uniteler"] for p in PIST.values())
        ortak = [a for a in dict.fromkeys(aday) if aday.count(a) == pistSayisi]
        ilk["onkosul"] = ortak + [o for o in ilk["onkosul"] if o not in ortak]
    emekli_denetle([(u["kimlik"], [d["kimlik"] for d in u["dersler"]]) for u in uniteler], icerik)
    # İçerik birleştirme: içeriği olan ders "dolu" olur.
    tum = {d["kimlik"]: d for u in uniteler for d in u["dersler"]}
    for kim in sorted(icerik):
        if kim not in tum:
            raise SystemExit(f"içerik dosyasında bilinmeyen ders: {kim}")
        d = tum[kim]
        for alan in ICERIK_ALANLARI:
            d[alan] = icerik[kim].get(alan, [])
        d["durum"] = "dolu"
    return dict(surum=1, dil="tr",
                varsayimlar=dict(cash="6-max, 100 BB, 2,5 BB açılış, rake yok sayılır.", turnuva="Aksi yazılmadıkça BB ante 1 BB; ICM yalnızca ICM ünitelerinde hesaba katılır."),
                pistler=[dict(kimlik=k, **v) for k, v in PIST.items()], uniteler=uniteler)

def rapor(m):
    by = {u["kimlik"]: u for u in m["uniteler"]}
    L = ["# Müfredat iskeleti", "", "Bu dosya `scripts/mufredat/iskelet.py` tarafından `src/data/mufredat.json` ile birlikte üretilir; elle düzenlenmez. Ders içerikleri `scripts/mufredat/icerik/<unite>.json` dosyalarındadır.", ""]
    n_ders = sum(len(u["dersler"]) for u in m["uniteler"]); n_al = sum(d["hedefAlistirma"] for u in m["uniteler"] for d in u["dersler"])
    dolu = [d for u in m["uniteler"] for d in u["dersler"] if d["durum"] == "dolu"]
    L += [f"**Toplam:** {len(m['uniteler'])} ünite ({sum(1 for u in m['uniteler'] if u['kimlik'].startswith('o'))} ortak), {n_ders} ders, hedef {n_al} alıştırma.", "",
          f"**Dolu:** {len(dolu)} ders, {sum(len(d['alistirmalar']) for d in dolu)} alıştırma.", ""]
    for p in m["pistler"]:
        us = [by[k] for k in p["uniteler"]]
        L += [f"## {p['baslik']} pisti", "", p["aciklama"], "",
              f"{len(us)} ünite, {sum(len(u['dersler']) for u in us)} ders, yaklaşık {sum(d['sureDk'] for u in us for d in u['dersler'])} dakika.", "",
              "| # | Ünite | Seviye | Dersler |", "|---|---|---|---|"]
        for i, u in enumerate(us, 1):
            ad = "; ".join(d["baslik"] for d in u["dersler"] if d["tur"] == "ders")
            ek = " + kontrol + tekrar" + (" + **seviye testi**" if any(d["tur"] == "test" for d in u["dersler"]) else "")
            L.append(f"| {i} | {u['baslik']}{' (ortak)' if u['kimlik'].startswith('o') else ''} | {u['seviye']} | {ad}{ek} |")
        L.append("")
    L += ["## Dersler, kazanımlar ve önkoşullar", ""]
    for u in m["uniteler"]:
        L += [f"### {u['kimlik']} · {u['baslik']} (seviye {u['seviye']})", "", u["ozet"], "", "| Ders | Tür | Kazanım | Önkoşul |", "|---|---|---|---|"]
        for d in u["dersler"]:
            durum = f" ({len(d['alistirmalar'])} alıştırma)" if d["durum"] == "dolu" else ""
            L.append(f"| `{d['kimlik']}` {d['baslik']}{durum} | {d['tur']} | {d['kazanimlar'][0]} | {', '.join(d['onkosul']) or '—'} |")
        L.append("")
    return "\n".join(L) + "\n"

def main(argv):
    kontrol = False
    for a in argv:
        if a == "--kontrol":
            kontrol = True
        else:
            # --help dahil tanınmayan her argümanda yardım yazılır ve HİÇBİR dosyaya dokunulmaz.
            print(__doc__)
            return 0 if a in ("-h", "--help") else 2
    burasi = os.path.dirname(os.path.abspath(__file__))
    kok = os.path.join(burasi, "..", "..")
    m = build(icerik_oku(os.path.join(burasi, "icerik")))
    hedefler = {os.path.join(kok, "src/data/mufredat.json"): json.dumps(m, ensure_ascii=False, indent=1) + "\n",
                os.path.join(kok, "docs/mufredat/01-iskelet.md"): rapor(m)}
    if kontrol:
        eski = [y for y, metin in hedefler.items() if not os.path.exists(y) or open(y, encoding="utf-8").read() != metin]
        for y in eski: print("güncel değil:", os.path.relpath(y, kok))
        return 1 if eski else 0
    for y, metin in hedefler.items():
        with open(y, "w", encoding="utf-8") as f: f.write(metin)
    dolu = [d for u in m["uniteler"] for d in u["dersler"] if d["durum"] == "dolu"]
    print(len(m["uniteler"]), "ünite,", sum(len(u["dersler"]) for u in m["uniteler"]), "ders;",
          len(dolu), "dolu ders,", sum(len(d["alistirmalar"]) for d in dolu), "alıştırma")
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
