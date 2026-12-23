// Ham Hum bulmacaları. Satır: BÜTÜN|YUTAN|YUTULAN|bütünün bilmecesi
// Kural: YUTAN ortasından açılır, YUTULAN içine girer, BÜTÜN çıkar (DİZ + EN = D·EN·İZ).
// Denetim: node denetle.mjs
const BULMACALAR = `
KADIN|KIN|AD|Dünyanın yarısı, erkeğin öbür yarısı.
KİTAP|KAP|İT|Yaprağı var ağaç değil, sırtı var insan değil.
DENİZ|DİZ|EN|Dalgalanır bayrak değil, tuzludur turşu değil.
YALAN|YAN|AL|Bunu söyleyenin mumu yatsıda söner.
HAYAT|HAT|AY|Bir kere verilir. İadesi yok, garantisi hiç yok.
GELİR|GİR|EL|Ay başında uğrar, gideri görünce kaçar.
KOLAY|KOY|LA|Çocuk oyuncağı, çantada keklik.
POLİS|PİS|OL|Hırsızla saklambaç oynar, hep ebedir.
YEMEK|YEK|EM|Dumanı üstündeyken güzel, bulaşığı ayrı dert.
BEYAZ|BEZ|YA|Gelin onu giyer, kutup ayısı onunla saklanır.
SANAT|SAT|AN|Yedincisi sinemadır.
TEMEL|TEL|EM|Fıkrada Dursun'un arkadaşı, binada en alttaki.
DOLAR|DAR|OL|Yeşildir ama çimen değil, kuru vardır ama yaş değil.
DEĞER|DER|EĞ|Elindeyken bilinmez, gidince anlaşılır.
YAVAŞ|YAŞ|AV|Kaplumbağanın tek vitesi.
YAZAR|YAR|AZ|Kahramanını istediği satırda öldürür.
TEMİZ|TEZ|Mİ|Kirin düşmanı, banyodan yeni çıkmış hâlin.
GÜVEN|GÜN|VE|Bir kere kırılırsa yapıştırıcı tutmaz.
DERİN|DİN|ER|Boyunu geçen suya ne dersin?
AŞAĞI|AŞI|AĞ|Yer çekiminin en sevdiği yön.
YEMİN|YEN|Mİ|Mahkemede el kaldırılıp edilir.
KÖPEK|KEK|ÖP|Kuyruğuyla gülen dost.
HESAP|HAP|ES|Lokantada en son gelir, kimse afiyetle yemez.
BEYİN|BİN|EY|Kendi adını kendi koymuş organ.
ÇİÇEK|ÇEK|İÇ|Arıya lokanta, sevgiliye hediye.
ŞEKER|ŞER|EK|Bayramda kapı çaldırır, çayda kaybolur.
METAL|MAL|ET|Mıknatısın aşkı, rock müziğin ağır abisi.
MOTOR|MOR|OT|Kaputun altında beygirleriyle yaşar.
FİNAL|FAL|İN|Kupanın sahibini bulduğu maç.
YATAK|YAK|AT|Sabahları bırakması en zor eşya.
ÇEŞİT|ÇİT|EŞ|Açık büfede bolca bulunur, tür tür.
GÖNÜL|GÜL|ÖN|Ferman dinlemez.
BİLET|BET|İL|Kapıda gösterilir, içeride film başlar.
BAHAR|BAR|AH|Cemreler düşer, polenler coşar, sonra o gelir.
KAĞIT|KIT|AĞ|Taşı sarar, makasa yenilir.
TOKAT|TAT|OK|Hem kebabıyla ünlü şehir hem yanağa inen beş parmak.
SARAY|SAY|AR|Topkapı da böyledir, Dolmabahçe de.
DEMİR|DER|Mİ|Tavında dövülür, ıspanakta aranır.
KALEM|KEM|AL|Kılıçtan keskindir, ucu biterse açılır.
ŞARAP|ŞAP|AR|Yıllandıkça değerlenen üzüm.
SAHİL|SİL|AH|Denizin bittiği, şezlongun başladığı yer.
SALON|SON|AL|Eskiden misafire saklanan, çocuğa yasak oda.
TAVAN|TAN|AV|Uykun kaçınca en çok seyrettiğin yer.
KANAT|KAT|AN|Kuşta uçurur, mangalda uçuşur.
BESİN|BİN|ES|Protein, vitamin, karbonhidrat: hepsinin ortak adı.
KURUŞ|KUŞ|UR|Yüzü bir araya gelince bir lira eder.
MASAL|MAL|AS|Gökten üç elma düşünce biter.
TÖREN|TEN|ÖR|Nikâhta da olur mezuniyette de, konuşması hep uzundur.
TÜNEL|TEL|ÜN|Girince radyo susar, ucunda ışık aranır.
BOYUT|BUT|OY|Üçüncüsü için sinemada gözlük takılır.
SAĞIR|SIR|AĞ|Duymaz, uydurur.
YÜREK|YÜK|RE|Göğsünde davul çalan, yumruk kadar şey.
KAÇIŞ|KIŞ|AÇ|Hapishane filmlerinin büyük planı.
TAVIR|TIR|AV|Koyarsın ama masaya değil, takınırsın ama boynuna değil.
ROKET|RET|OK|Ondan geriye sayılır, sonra gökyüzü delinir.
ÇİZİM|ÇİM|İZ|Mimarın masasını kaplar, bina olmayı bekler.
SİNEK|SEK|İN|Küçüktür ama mide bulandırır.
FENER|FER|EN|Karanlıkta yol gösterir, Kadıköy'de maç yapar.
DURUŞ|DUŞ|UR|Omurgan bunu düzeltmeni bekliyor. Hadi, dikleş!
DAVUL|DUL|AV|Uzaktan sesi hoş gelir.
KAFES|KES|AF|Kuşun istemediği ev.
SURAT|SAT|UR|Asılır ama duvara değil, beş karış olur.
BARUT|BUT|AR|Ateşle yan yana durmaz.
SAKAL|SAL|AK|Aşağı tükürsen o, yukarı tükürsen bıyık.
ÇAKAL|ÇAL|AK|Kurdun küçük, kurnaz kuzeni.
BAYAT|BAT|AY|Dünkü ekmek, geçen yılki espri.
KASAP|KAP|AS|Koyun can derdinde, o et derdinde.
ÇATAL|ÇAL|AT|Dört dişi var, ısıramaz.
TİTİZ|TİZ|İT|Yamuk duran tablo onun uykusunu kaçırır.
BİLEK|BEK|İL|Güreşi yapılır, saati takılır.
TELAŞ|TAŞ|EL|Geç kalanın kahvaltısı.
SERAP|SAP|ER|Çölde susayana su gösterir, hep yalandır.
HALAT|HAT|AL|Gemiyi iskeleye bağlar, iki takımı birbirine düşürür.
KOVAN|KAN|OV|On binlerce işçi, tek kraliçe.
ÇÖREK|ÇEK|ÖR|Otu baharatçıda, kendisi fırında.
BÖREK|BEK|ÖR|Suyu da olur sigarası da, ikisi de yenir.
BAVUL|BUL|AV|Kapansın diye üstüne oturulur.
HARAÇ|HAÇ|AR|Mafyanın kapı kapı topladığı.
YAKUT|YUT|AK|Yüzükteki kırmızı zenginlik.
PETEK|PEK|ET|Altıgen dairelerden bal apartmanı.
ÇEYİZ|ÇİZ|EY|Sandıkta yıllarca düğünü bekler.
ŞÖLEN|ŞEN|ÖL|Karnın da gözün de bayram eder.
KAYIŞ|KIŞ|AY|Pantolonun emniyet kemeri.
KAVAL|KAL|AV|Çoban üfler, koyun dinler.
SAYAÇ|SAÇ|AY|Sen ışığı açınca o koşmaya başlar.
YUTAN|YAN|UT|Şu an ağzının içinde olduğun yaratık ne yapan bir yaratık?
BATAK|BAK|AT|Dört kişi ihale açar, hiçbiri müteahhit değildir.
TALAŞ|TAŞ|AL|Testerenin kar yağışı.
BAŞAK|BAK|AŞ|Tarlada altın sarısı, gökyüzünde bir burç.
GİZEM|GEM|İZ|Dedektifi yatağından kaldıran şey.
HÜNER|HER|ÜN|Marifetin öbür adı, ustanın elinde olur.
KALAY|KAY|AL|Bakır tencerenin parlak astarı.
TARAK|TAK|AR|Dişleri var, saçtan başka şey yemez.
DALIŞ|DIŞ|AL|Tüple çıkılan balık ziyareti.
KALAS|KAS|AL|Kalın tahtaya da denir, kaba adama da.
TEZEK|TEK|EZ|İnekten çıkar, sobada yanar.
SAZAN|SAN|AZ|Göl balığıdır, her oltaya gelene de denir.
YETER|YER|ET|Bardak taşınca ağızdan çıkan tek kelime.
KARTAL|KAL|ART|Beşiktaşlının kuşu.
ADALET|ADET|AL|Gözleri bağlı, elinde terazi.
MESELE|MELE|ES|Hamlet'e göre olmak ya da olmamaktır.
ASFALT|AST|FAL|Yağmurda kokar, yazın yumuşar, üstünden herkes geçer.
HARİTA|HARA|İT|Şehirleri var evi yok, denizleri var suyu yok.
KASABA|KABA|AS|Köyden büyük, şehirden küçük.
YASTIK|YIK|AST|Her gece başını dinler, kimseye anlatmaz.
GALERİ|GERİ|AL|Tablo da satılır burada, ikinci el araba da.
PİYADE|PİDE|YA|Satrançta sekiz tane, savaşta en önde.
KÖRFEZ|KEZ|ÖRF|İzmir'in de var, Basra'nın da.
BALİNA|BİNA|AL|Dev gibidir, denizde yaşar, balık değildir.
YARASA|YASA|AR|Baş aşağı uyur, kulağıyla görür.
PATLAK|PLAK|AT|Lastiğin yolda bırakan hâli.
KARATE|KARE|AT|Kuşağın rengi kimden korkulacağını söyler.
MAKİNE|MİNE|AK|Çamaşırı da yıkar, kahveyi de yapar.
PAROLA|PARA|OL|Unutursan giremezsin. En az bir büyük harf ister.
GÖÇEBE|GEBE|ÖÇ|Çadırını toplar, mevsimin peşinden gider.
UMUTLU|ULU|MUT|Yarının daha güzel olacağına inanan.
İPOTEK|İPEK|OT|Borç bitene kadar banka evine böyle sarılır.
YORGAN|YAN|ORG|Ayağını ona göre uzat.
MİNARE|MİNE|AR|Onu çalan kılıfını hazırlar.
MEŞALE|MEŞE|AL|Olimpiyatlarda elden ele koşar, sönmez.
NETİCE|NİCE|ET|Sebebin çocuğu, işin sonu.
DANTEL|DEL|ANT|Anneannenin televizyonunun üstündeki sanat.
HANTAL|HAL|ANT|Ağır, kocaman, kapıdan zor geçer.
KANTAR|KAR|ANT|Topuzu kaçınca ayar bozulur.
KANTİN|KİN|ANT|Teneffüste kuyruğu hiç bitmeyen dükkân.
KOBALT|KOT|BAL|Mavisiyle ünlü, pillerin gözdesi bir metal.
SİPAHİ|SAHİ|İP|Osmanlı ordusunun atlısı.
HALTER|HER|ALT|Naim'e Cep Herkülü dedirten spor.
KOMEDİ|KEDİ|OM|Dramın gülen kardeşi.
BAŞKAN|BAN|AŞK|Seçimle gelir, koltuğu sever.
TRAFİK|TİK|RAF|Herkes şikâyet eder, kimse parçası olduğunu söylemez.
SİNEMA|SİMA|NE|Işıklar söner, mısır patlar.
PARLAK|PLAK|AR|Yıldız da böyle olur, iyi fikir de.
KAMERA|KAMA|ER|Tek gözüyle herkesi gülümsetir.
HAVALE|HALE|AV|Para yola çıkar ama otobüse binmez.
KAŞKOL|KOL|AŞK|Kışın boyna, maçta havaya.
ŞALTER|ŞER|ALT|İnince bütün ev karanlık.
KOKART|KOT|KAR|Subay şapkasının alnındaki rozet.
KEMENT|KENT|EM|Kovboyun havada çevirdiği halka.
PASTİL|PİL|AST|Boğazın ağrıyınca ağzında eriyen.
FİLETO|FİLO|ET|Balığın kılçıksız hâli.
MATİNE|MİNE|AT|Sinemanın gündüz seansı.
ÇARİÇE|ÇARE|İÇ|Büyük Katerina'nın mesleği.
TURUNÇ|TUNÇ|UR|Portakalın acı akrabası, reçeli tatlı.
HASTANE|HANE|AST|En çok "geçmiş olsun" denen bina.
CESARET|CESET|AR|Korkmana rağmen adım atman.
BAŞKENT|BENT|AŞK|Ankara 1923'te oldu, İstanbul hâlâ atlatamadı.
MANZARA|MANA|ZAR|Emlakçının fiyatı ikiye katlama sebebi.
MAKARNA|MANA|KAR|Öğrenci evinin millî yemeği.
SADAKAT|SAKAT|AD|Köpeğin insana öğrettiği erdem.
MADALYA|MAYA|DAL|Boyna takılır, kürsüde ısırılır.
FANTEZİ|FANİ|TEZ|Ejderhalı, büyücülü kitapların rafı.
BAKTERİ|BAKİ|TER|Gözle görülmez, yoğurdu o yapar.
TASARIM|TARIM|AS|Bir sandalyeyi beş kat pahalı yapan şey.
YASEMİN|YEMİN|AS|Geceleri kokan beyaz çiçek.
DENEYİM|DEYİM|EN|İş ilanlarının yeni mezundan istediği imkânsız.
PALAVRA|PARA|LAV|Sıkılır ama limon değil, atılır ama taş değil.
MERCİMEK|MERCEK|İM|Çorbanın kırmızısı, köftenin etsizi.
PORTAKAL|PORTAL|AK|Soyarsın, polis gelmez.
ELEKTRONİK|ELEKTRİK|ON|Müziği dans ettirir, sigarası şarj ister.
MİKROFON|MİKRON|OF|"Ses, bir iki, deneme" kime söylenir?
KALABALIK|KABALIK|AL|Sabah sekizde metrobüs.
KOZMETİK|KOZMİK|ET|Ruj, rimel, fondöten: hepsi bu reyonda.
DİREKSİYON|DİKSİYON|RE|Ehliyet sınavında sıkı sıkı tutulan.
BATAKLIK|BALIK|TAK|Çırpındıkça içine çeker.
TERMİNAL|TERMAL|İN|Otobüsün yattığı, yolcunun kalktığı yer.
BİLİŞİM|BİLİM|İŞ|"Kapatıp açtınız mı?" diyenlerin sektörü.
SOLUNUM|SUNUM|OL|Farkında olmadan yapıyordun. Şimdi fark ettin.
EŞİTLİK|EŞLİK|İT|Terazinin düz durduğu an.
İLETİŞİM|İLETİM|İŞ|Güvercinle başladı, telefonla çığırından çıktı.
KARTPOSTAL|KARTAL|POST|Tatilden gelen, arkası pullu selam.
MAREŞAL|MARAL|EŞ|Askerlikte çıkılabilecek son basamak.
KAYALIK|KAYIK|AL|Gemilerin korkulu rüyası, martıların balkonu.
GÖRÜNÜŞ|GÖRÜŞ|ÜN|Aldatır derler, kitabı kapağıyla yargılatır.
POLİSLİK|PİSLİK|OL|Komşu kavgası büyüyünce gelinen hâl.
KURABİYE|KURYE|ABİ|İnternet siteleri kabul etmeni ister, tabaktakini kabul etmesi daha kolay.
BİRİNCİLİK|BİRLİK|İNCİ|Kürsünün en yüksek basamağı.
KOKARCA|KOCA|KAR|Kimse ona sarılmak istemez, parfümü kendinden.
DÖNEMEÇ|DEMEÇ|ÖN|Yolun fikrini değiştirdiği yer.
KARYOLA|KARA|YOL|Yatağın iskeleti.
BACANAK|BACAK|AN|İki kız kardeşin kocaları birbirinin nesidir?
KARALTI|KARI|ALT|Gece perdede beliren, "kim o?" dedirten şey.
HAVADİS|HADİS|AV|Dedelerin son dakika haberi.
KALPAZAN|KAZAN|ALP|Parayı evde basar, bankaya uğramaz.
BONFİLE|BONE|FİL|Kasabın en nazlı, en pahalı parçası.
YAKARIŞ|YARIŞ|AK|Elleri göğe açtıran derin istek.
`.trim().split('\n').map(s => { const [w, h, p, c] = s.split('|'); return { w, h, p, c } })

// Küçük kelimelerin ipuçları. Birden fazlası varsa oyun değiştirerek sorar.
const IPUCU = Object.fromEntries(`
AD|Herkesin bir tane var, en çok başkaları kullanır|Kimlikte soyadından önce yazan
İT|Kapıda yazar: "Çekme!"|Sokak köpeğinin kabası
EN|Boyun kardeşi|Rekorların ilk kelimesi
AL|Bayrağın rengi|"Buyur, senin olsun" demenin kısası|Kırmızının eskisi|"Sat" diyen borsacının tersi
AY|Gecenin lambası|Yılda on iki tane|Astronotun zıpladığı yer
EL|Beş parmaklı alet|Tokalaşınca sıkılır
LA|Orkestranın akort notası
OL|"Sağ" deyip teşekkür ederken arkasından gelir|Mevlana: "Ya göründüğün gibi …"|"Adam …!"
EM|Pipetle yapılacak iş|Bebeğe biberon verirken söylenir
YA|"… şimdi … hiç"|"… sabır!"
AN|Göz açıp kapayana kadar geçer|Fotoğrafın dondurduğu şey
EĞ|Demir çubuğu bük
AV|Aslanın akşam yemeği|Tüfekle, köpekle, sabırla yapılır|Ormanda sezonu açılan iş
AZ|Çoğun tersi|"… ve öz"
Mİ|Re'den sonraki nota|Soru sordurur, hep ayrı yazılır
VE|İki kelimenin arasını bulan bağlaç
ER|Rütbesiz asker|Yiğit kişi
AĞ|Örümceğin evi|Balıkçının tuzağı|Kablosuz da olur, şifresi sorulur
ÖP|Bayramda büyüklerin elini ne yap?
ES|Müzikte susma işareti|Rüzgâra verilen emir
EY|"… Türk gençliği!"|Şairin sevgiliye seslenişi
İÇ|Dışın tersi|Soğumadan çayını …
EK|Kelimenin kuyruğu
ET|Vejetaryenin tabağında olmaz|Mangalın yıldızı|Kıymanın ilk hâli
OT|Eşeğin salatası|Bahçede istemeden biten
İN|Ayının evi|Durağa gelince otobüsten …
AT|Satrançta L çizen|Jokeyin iş arkadaşı|Çöpü ne yap?
EŞ|Tek kalan çorabın aradığı|Nikâh masasında yanına oturan
ÖN|Arkanın tersi|Sınıfta çalışkanların sırası
İL|Türkiye'de 81 tane|Plaka kodu olan yer
AH|Pişmanın iç çekişi|Mazlumunki yerde kalmaz
OK|Eros'un cephanesi|Yayın yolcusu
AR|Utanma duygusu|Yüz metrekarelik arazi ölçüsü|"Namus" kelimesinin yol arkadaşı
UR|Doktorun "aldıralım" dediği şişlik|Sümerlerin ünlü şehri
AS|İskambilde en değerli kart|Islak çamaşırı ipe ne yap?
ÖR|Şişleri, yünü al ve kazağı …|Saça da yapılır duvara da
ÜN|Şöhretin kısası|Magazincinin peşinden koştuğu
OY|Sandığa atılan|18'ine basınca kazandığın hak
RE|Do ile mi arasında oturur
AÇ|Karnı zil çalan
İZ|Dedektifin büyüteçle aradığı|Çamurda yürüyenin geride bıraktığı
AK|Sütten çıkmış kaşığın rengi|Karanın karşıtı|Yumurtanın sarı olmayan yeri
AF|Mahkûmun beklediği müjde
OV|Dibi tutan tencereyi ne yap?
ÖL|Filmde figürana verilen son emir
UT|Sanat müziğinin armut karınlı sazı
AŞ|Sıcak yemeğin eski adı
EZ|Püre için haşlanmış patatesi ne yap?
ART|Çoğal, fazlalaş
AST|Üstün emrindeki|Rütbece küçük olan
FAL|Kahve fincanından çıkan gelecek|Falcının baktığı değil, "çıktı" dediği
ÖRF|Geleneğin yazısız kuralı
ÖÇ|Monte Kristo Kontu'nun aldığı
MUT|Mersin'in kayısısıyla ünlü ilçesi
ORG|Düğün salonunun tuşlu orkestrası
ANT|İçilir ama bardakla değil|Eskiden her sabah okul bahçesinde okunurdu|Bozulmaması gereken söz
BAL|Kavanozdaki arı emeği
İP|Cambazın yolu
ALT|Ranzada küçük kardeşe düşen kat|Klavyede F4'ün suç ortağı
OM|Elektrikte direnç birimi
AŞK|Gözü kördür|Mecnun'u çöle düşüren|Midede kelebek uçuran
RAF|Süpermarkette ürünün oturduğu yer
NE|Dilin en kısa sorusu
KAR|Okulu tatil eden beyaz|Eriyip giden kış misafiri
ZAR|Tavlada kaderin küp hâli
DAL|Kuşun konduğu ağaç kolu
TER|Sporcunun tişörtündeki ıslak harita
TEZ|Doktorayı bir türlü bitirtmeyen metin|Çabuk olan, ivedi
LAV|Yanardağın çorbası
İM|İşaret. Tarayıcıda "yer …i"
ON|İki elin parmakları
OF|Trabzon'un ilçesi, bıkanın nidası
TAK|Zafer kemeri|Lambaya ampulü ne yap?
İŞ|Pazartesi sendromunun sebebi|Maaşın karşılığı
POST|Koyunun sırtındaki, Instagram'daki
ABİ|"… müsait bir yerde inecek var"
İNCİ|İstiridyenin sırrı
YOL|Gidenin önünde uzanan
ALP|Destanlardaki Türk yiğidi
FİL|Hortumu var, itfaiyeci değil
KIN|Kılıcın pijaması
KAP|Tencere, tabak, kâse: hepsi
DİZ|Bacağın menteşesi
YAN|Yengecin yürüdüğü taraf|Sağ da olur sol da
HAT|Telefonda "meşgul" olan|Güzel yazı sanatı
GİR|"Tak tak" sesine cevap
KOY|Teknelerin demirlediği kuytu
PİS|Yıkanmamış
YEK|Tavlada bir
BEZ|Toz alanın silahı
SAT|Alıcı bulunca ne yap?|Satıcıya emir
TEL|Gitarda altı tane|Cambazın üstünde yürüdüğü metal
DAR|Bayramdan sonra pantolonun hâli
DER|"Söyler"in kısası|Atalar ne eder? "Damlaya damlaya göl olur" …
YAŞ|Her doğum günü bir artar
YAR|Türkülerdeki sevgili
GÜN|Yirmi dört saat
DİN|İnançların ortak adı
AŞI|Kolundan girip seni koruyan
YEN|Japon'un cüzdanındaki
KEK|Altın gününün kabaran tatlısı
HAP|Bir bardak suyla yutulan reçete
BİN|Dokuz yüz doksan dokuzun komşusu
ÇEK|Kapıda yazar: "İtme!"|İmzalı banka yaprağı
ŞER|Hayrın karşıtı
MAL|Mülkün ikizi
MOR|Patlıcanın rengi
YAK|Kibriti çöpe değil fitile götür ve …
ÇİT|Uyumak için sayılan koyunun atladığı
GÜL|Dikenli aşk ilanı
BET|Çirkin (ses için)|"… bereket kalmadı"
BAR|Erzurum'un halk oyunu
KIT|Bolun tersi
TAT|Tuzsuz çorbada eksik olan
SAY|Uykun yoksa koyunları ne yap?
KEM|Nazar değdiren göz
ŞAP|Parkenin altına dökülen beton
SİL|Tahtadaki tebeşiri ne yap?
SON|Film bitince ekrana gelen kelime
TAN|Güneşten hemen önce ağaran
KAT|Asansörde numarasına bastığın
KUŞ|Kanatlı muhbir: "Bana bir … söyledi"
TEN|Güneşte bronzlaşan
BUT|Tavuğun uğruna kavga edilen parçası
SIR|Tutulur ama elle değil
YÜK|Hamalın sırtındaki
KIŞ|Mevsimlerin en üşüyeni
TIR|Şoförünün içinde uyuduğu dev araç
RET|Başvurunun istenmeyen cevabı
ÇİM|Futbolcunun halısı
SEK|Tek ayak üstünde zıpla
FER|Gözün ışığı, dizin dermanı
DUŞ|Herkesin şarkıcı olduğu kabin
DUL|Eşini kaybedenin medeni hâli
KES|Yönetmenin sahneyi bitiren bağırışı
SAL|Kütükten yapılma tekne
ÇAL|Kapıyı da kemanı da ne yap?
BAT|Titanik'e verilmemesi gereken emir
TİZ|Pesin tersi, ince ses
BEK|Futbolda defans oyuncusu
TAŞ|Böbrekte de bulunur yüzükte de
SAP|Süpürgenin tutulan yeri
KAN|Grupları var, konser vermez
BUL|Saklambaçta ebenin görevi, emir hâlinde
HAÇ|Kilisenin tepesindeki işaret
YUT|Çiğnedin, şimdi ne yap?
PEK|Çok. "… güzel, … âlâ"
ÇİZ|Ressama verilen emir
ŞEN|Kahkahası bol olan
KAL|"Gitme!"
SAÇ|Kelin özlemi
BAK|"Gözlerimin içine …"
GEM|Atın ağzındaki fren
HER|"… şey", "… yer", "… zaman"
KAY|Buzun üstünde ne yap?
DIŞ|İçin tersi
KAS|Spor salonunda şişirilen
TEK|Çift değil, yalnız
SAN|Unvan. "Adı …ı belli"
YER|Göğün karşıtı
ADET|"Üç … yumurta, lütfen"
MELE|Koyuna "konuş" demek
HARA|Yarış atlarının yetiştiği çiftlik
KABA|Nazik olmayan
YIK|Yapmanın tersi, duvara karşı
GERİ|Viteste R'nin yönü
PİDE|Ramazanda kuyruğa sokan ekmek
KEZ|Defanın eş anlamlısı
BİNA|Apartman da bu, okul da
YASA|Meclisten çıkar, herkesi bağlar
PLAK|İğneyle çalınan müzik
KARE|Dört kenarı da eşit
MİNE|Dişin en sert katmanı|Dişçinin "aşınmış" dediği
PARA|Mutluluk getirmezmiş, herkes peşinde
GEBE|Dokuz ay bekleyen
ULU|Yaşlı çınarın sıfatı, yüce
İPEK|Böceğin dokuduğu kumaş
MEŞE|Palamudun ağacı
NİCE|"… yıllara!"
DEL|Matkaba verilen emir
HAL|Sebzenin toptancı çarşısı
KİN|Devenin unutmadığı
KOT|Blucinin kumaşı
SAHİ|"Gerçekten mi?"nin kısası
KEDİ|Dokuz canlı ev sahibi
BAN|Ekmeği yemeğin suyuna ne yap?
TİK|İkisi mavi olunca "okudu ama yazmadı"
SİMA|Tanıdık gelen yüz
KAMA|Kısa ve sivri bıçak
HALE|Meleğin başındaki ışık halkası
KOL|Gömlekte iki tane
KENT|Şehrin öbür adı
PİL|Bitince kumandanın sırtına vurdurur
FİLO|Gemi sürüsü
ÇARE|Derdin aradığı
TUNÇ|Olimpiyatta üçüncünün metali
HANE|Ev. Sayının basamağı da olur
CESET|Polisiyenin ilk sayfasında bulunan
BENT|Suyun önüne çekilen set
MANA|Anlam
SAKAT|Maçı yarıda bırakan oyuncunun hâli
MAYA|Hamuru kabartan
FANİ|Ölümlü, geçici
BAKİ|Kalıcı olan, bir de divan şairi
TARIM|Çiftçinin sektörü
YEMİN|"Vallahi" diyenin ettiği
DEYİM|"Etekleri zil çalmak" bir …
MERCEK|Büyütecin camı
PORTAL|Bilim kurguda başka boyuta açılan kapı
ELEKTRİK|Kesilince mum aranır
MİKRON|Milimetrenin binde biri
KABALIK|Nezaketin tersi
KOZMİK|Evrenle ilgili
DİKSİYON|Spikerin düzgün konuşma dersi
BALIK|Kavağa çıkarsa mucize olur
TERMAL|Kaplıca suyunun sıfatı
BİLİM|Einstein'ın işi
SUNUM|Slaytla yapılan anlatım
EŞLİK|Şarkıya ikinci sesle … edilir
İLETİM|Bakır telin görevi: akımı taşımak
KARTAL|Zirvelerin yırtıcısı
MARAL|Dişi geyik
KAYIK|Kürekle giden küçük tekne
GÖRÜŞ|Fikir. Sisli havada da azalır
PİSLİK|Halının altına süpürülen
KURYE|Kapına paket getiren
BİRLİK|Kuvveti doğuran
KOCA|Damadın evlenince aldığı unvan
DEMEÇ|Politikacının basına verdiği
KARA|Gemiciyi "göründü!" diye bağırtan
BACAK|Masada dört, örümcekte sekiz
KARI|Kocanın eşi
HADİS|Peygamber sözü
KAZAN|Nasreddin Hoca'nın doğurttuğu
BONE|Havuzda saça takılan
YARIŞ|Tavşanla kaplumbağanın meşhur kapışması
`.trim().split('\n').map(s => { const [k, ...v] = s.split('|'); return [k, v] }))

if (typeof module !== 'undefined') module.exports = { BULMACALAR, IPUCU }
