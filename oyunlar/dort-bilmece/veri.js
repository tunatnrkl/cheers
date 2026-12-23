// Dört oyunun içeriği. Denetim: node denetle.mjs

/* 1. KİM YAZDI? # grup adı | üyeler, altında yazan | mesaj */
const GRUPLAR = `
# Mutfak | Buzdolabı, Bulaşık Makinesi, Çöp Kutusu, Çaydanlık, Soğan, Tuzluk, Bıçak
Soğan | Beni doğrayan ağlıyor, sonra suçlu ben oluyorum.
Bulaşık Makinesi | İçimi yanlış diziyorlar, sonra "iyi yıkamıyor" diyorlar.
Çöp Kutusu | Herkesin artığını ben yutuyorum. Teşekkür yok, bir de "kokuyorsun" diyorlar.
Çaydanlık | Altım su, üstüm dem. Misafir gelince ilk beni ateşe atıyorlar.
Bıçak | Ben kimseyi kırmam. Keserim.
Tuzluk | Doktor yasaklayınca kötü ben oldum. Lezzet bendim, lezzet!
Buzdolabı | Işığım kapanıyor mu diye kapımı aralayıp bakan var. Görüyorum seni.
# Banyo | Ayna, Tartı, Sabun, Havlu, Diş Fırçası, Şampuan, Terlik
Ayna | Sabahları bana öyle bir bakıyor ki sanki suç bende.
Şampuan | Bittim sanıp içime su koydular. Üçüncü kez.
Havlu | Ben kuruttukça ıslanıyorum.
Tartı | Üstüme çıkıp bana küsüyor. Ben sadece gerçeği söyledim.
Sabun | Çalıştıkça küçülüyorum, kimse fark etmiyor.
Terlik | Annelerin elinde füzeye dönüşüyorum.
Diş Fırçası | Günde iki kez ağzının içindeyim, hâlâ samimi değiliz.
Ayna | Duştan sonra üstüme kalp çizdi, sonra sildi. İyi misin?
# Çantanın dibi | Anahtar, Şarj Aleti, Cüzdan, Islak Mendil, Kulaklık, Şemsiye, Gözlük
Kulaklık | Beni düzgünce koydu, beş dakikada düğüm oldum. Nasıl olduğunu ben de bilmiyorum.
Şemsiye | Güneşli günde beni gezdiriyor, yağmurlu günde evde unutuyor.
Cüzdan | Ayın biri şişmanım, ayın onu sıfır beden.
Şarj Aleti | Yüzde bire düşünce kıymetim biliniyor.
Islak Mendil | Paketten bir tane çekecekti, hepimiz geldik.
Anahtar | Beni bulmak için kapının önünde bütün hayatını yere döktü.
Gözlük | Beni arıyor. Burnunun üstündeyim.
Cüzdan | İçimde para yok ama on iki tane kahveci kartı var.
# Gökyüzü | Güneş, Ay, Bulut, Şimşek, Gökkuşağı, Rüzgâr, Yıldız
Bulut | Beni koyuna benzetiyorlar, ejderhaya benzetiyorlar. Ben su buharıyım.
Rüzgâr | Beni kimse göremez ama şemsiyeni ters çeviren bendim.
Ay | Işık benim değil, ödünç aldım. Ama romantik olan benim.
Yıldız | Kaydığımı görünce dilek tuttular. Ben düşüyorum burada!
Şimşek | Önce ben çakarım, gürültüsü sonra gelir.
Gökkuşağı | Yağmurla güneş barışınca fotoğrafa ben çıkarım.
Güneş | Bana doğrudan bakamıyorsunuz, bir de "bugün açmadı" diye söyleniyorsunuz.
Ay | Bazen yarım çıkıyorum, kimse "öbür yarın nerede" demiyor.
# Vücut | Beyin, Kalp, Mide, Dil, Göz, Kulak, Serçe Parmak
Mide | Toplantının en sessiz anında konuşmaya karar verdim.
Serçe Parmak | Karanlıkta sehpanın yerini bulmak için varım.
Beyin | Tam uyuyacaktı, ona on yıl önce rezil olduğu günü hatırlattım.
Dil | Kemiğim yok ama kırdığım çok.
Kulak | Birimizden giriyor, öbürümüzden çıkıyor. Koridor gibiyiz.
Kalp | Mantıklı olanı seçecektik, ben karıştım.
Göz | Soğan doğrandı, yine ben doldum.
Mide | Kelebek uçuyor sanıyorlar. Açım ben, aç!
# Salon | Kumanda, Koltuk, Halı, Elektrikli Süpürge, Klima, Perde, Priz
Elektrikli Süpürge | Ben ortaya çıkınca kedi yatağın altına kaçıyor.
Kumanda | Pilim bitince önce dövüyorlar, sonra düzeliyorum. Yanlış örnek oluyoruz.
Koltuk | Aradığınız kumanda bende. Yanında otuz beş kuruş ve bir de çorap var.
Priz | Dolabın arkasında kaldım. Beş yıldır insan görmedim.
Klima | Biri 18 diyor, öbürü 26. Bu evlilik benim yüzümden bitecek.
Perde | Komşuya bakarken beni hafifçe aralıyor. Suç ortağıyız.
Halı | Misafir gelirken tozu altıma süpürdünüz. Unutmadım.
# Ofis | Yazıcı, Toplantı, E-posta, Kahve Makinesi, Klavye, Döner Sandalye, Cuma
Kahve Makinesi | Asıl müdür benim. Sabah herkes önce bana uğruyor.
Yazıcı | Acil çıktı lazımdı, tam o an kâğıdı yedim. Korkuyu hissediyorum.
Toplantı | Bir saat sürdüm. İki cümlelik mesaj olabilirdim.
Klavye | Harflerimin arasında dünkü simidin yarısı yatıyor.
E-posta | "İyi çalışmalar" diye bitiyorum ama çok sinirliyim.
Döner Sandalye | Kimse bana normal oturmuyor, önce bir tur atıyorlar.
Cuma | Beni görünce herkes gülüyor. Pazartesi gücenmiş.
Yazıcı | Mavim bitti diye siyah beyaz basmıyorum. Prensip meselesi.
# Kahvaltı sofrası | Simit, Zeytin, Peynir, Bal, Yumurta, Çay, Ekmek
Simit | Ortam boş ama çevrem geniş.
Zeytin | Çekirdeğimi nereye koyacağını bilemedi, on dakika avucunda tuttu.
Yumurta | "Rafadan mı, katı mı?" diye herkese sordular. Bana soran yok.
Ekmek | Fırından eve gelene kadar ucumu yediler.
Bal | On bin işçi bir yıl çalıştı, sen beni beş saniyede yaladın.
Çay | "Ben artık kalkayım" dedi, beni bir daha doldurdular. Yine oturdu.
Peynir | Eskidikçe pahalanıyorum. Fareler de hayranım.
# Hayvanlar | Kedi, Köpek, Zürafa, Bukalemun, Horoz, Sivrisinek, Salyangoz
Kedi | Bardağı masadan ittim. Sebebi mi? Masadaydı.
Sivrisinek | Gece kulağına bir şey fısıldayacaktım, tokat yedim.
Köpek | Topu attı! Getirdim! Yine attı! Getirdim! Hayatımın en güzel günü!
Bukalemun | Ben de buradayım. Baştan beri.
Horoz | Alarmı ben icat ettim. Erteleme tuşum yok.
Zürafa | Boğazım ağrıyor. Bu iş bir ay sürer.
Salyangoz | Kira derdim yok, evi sırtımda taşıyorum.
Kedi | Mama kabımın dibi göründü. Açlıktan ölüyorum, ambulans çağırın.
# Telefonun içi | Alarm, Navigasyon, Ön Kamera, Otomatik Düzeltme, Güncelleme, Fener, Pil
Alarm | Beni kendisi kurdu, sabah bana bağırdı.
Navigasyon | "Sağa dön" dedim. Dönmedi. Sakinim, yeniden hesaplıyorum.
Ön Kamera | Yanlışlıkla açıldım. Gıdısını gördü. İkimiz de sustuk.
Fener | Yarım saattir cebinde yanıyorum, haberi yok.
Otomatik Düzeltme | "Canım" yazdı, "camım" yaptım. İlişki bitti.
Güncelleme | "Daha sonra hatırlat" dedi. Kırk üçüncü kez.
Pil | Yüzde yirmiden sonra kendimi tutamıyorum.
Alarm | "Beş dakika daha" dedi. Dört kere.
# Düğün | Gelinlik, Pasta, Halay, Nikâh Memuru, Zarf, Hoparlör, Topuklu Ayakkabı
Halay | Üç kişiyle başladık, şimdi garson da aramızda.
Hoparlör | Beni teyzelerin masasına çevirdiler. Kimse kimseyi duymuyor.
Pasta | Beni kılıçla kestiler. Alt katlarım maket, aramızda kalsın.
Topuklu Ayakkabı | Saat on: beni çıkarıp masanın altına attı.
Zarf | İçimde ne kadar olduğunu görünce kim olduğuma bir daha baktılar.
Nikâh Memuru | Aynı espriyi bugün altıncı kez yaptım, yine güldüler.
Gelinlik | Aylarca arandım, bir gece giyildim, ömür boyu dolaptayım.
Halay | Mendili kapan başa geçiyor, bırakan yok.
# Trafik | Kırmızı Işık, Korna, Park Yeri, Minibüs, Emniyet Kemeri, Kasis, Dikiz Aynası
Korna | Yeşil yandıktan 0,01 saniye sonra konuşurum.
Park Yeri | Beni uzaktan görüp sevindi. İçimden küçücük bir motosiklet çıktı.
Kırmızı Işık | Acelesi olanı hissediyorum. Tam o an yanıyorum.
Minibüs | Doldum mu? Dolmadım. Arkaya doğru ilerleyelim!
Emniyet Kemeri | Hızlı çekersen kilitlenirim. Kibar ol.
Kasis | Beni gözün görmediyse belin fark etmiştir.
Dikiz Aynası | Hep geride kalanlara bakıyorum. Duygusalım.
Kırmızı Işık | Gece üç, yol bomboş, bir o bir ben. Bakışıyoruz.
# Okul | Tahta, Silgi, Zil, Matematik, Sıra, Kopya Kâğıdı, Karne
Silgi | Başkalarının hatası yüzünden bittim.
Zil | Günde on kez öterim, sonuncusunda alkış kopar.
Sıra | Altımda 1998'den beri yaşayan bir sakız var.
Kopya Kâğıdı | Avucunda terledim. Hoca bu tarafa bakıyor, nefes alma.
Matematik | Yıllardır x'i arıyorsunuz. Bulunca ne yapacaksınız?
Karne | Eve giderken beni çantanın en dibine koydu.
Tahta | Yüzüme yaz, sil, yaz, sil. Bir gün de güzel bir şey çiz.
# Masal kahramanları | Pinokyo, Külkedisi, Nasreddin Hoca, Rapunzel, Uyuyan Güzel, Kırmızı Başlıklı Kız, Keloğlan
Pinokyo | Ben hiç yalan söylemem. Pardon, burnum kapıya çarptı.
Külkedisi | On ikiden önce çıkmam lazım, yoksa arabam sebze olacak.
Nasreddin Hoca | Ben ters binmedim, eşek ters duruyordu.
Rapunzel | Kuaförü yine iptal ettim, prens yukarı çıkacak.
Uyuyan Güzel | Beş dakika daha. Yüz yıl doldu mu?
Kırmızı Başlıklı Kız | Anneannemin dişleri hep bu kadar büyük müydü?
Keloğlan | Şampuan masrafım yok, padişahın kızına talibim.
Nasreddin Hoca | Göle maya çaldım, haber bekliyorum.
`.trim().split(/^# /m).filter(Boolean).map(g => {
  const [bas, ...m] = g.trim().split('\n'), [ad, u] = bas.split(' | ')
  return { ad, uye: u.split(', '), msj: m.map(x => x.split(' | ')) }
})

/* 2. LİMONA YANAŞTI: {yanlış|doğru} tek harf farklı */
const MANSET = `
Gelin arkasını dönüp {çileğini|çiçeğini} fırlattı
Meteoroloji uyardı: yarın {kaz|kar} yağacak
Garson masaya dört {çakal|çatal} koydu
Şoför son anda {trene|frene} bastı
Annem akşama yoğurtlu {manto|mantı} yaptı
Doğum gününde {hastayı|pastayı} hep birlikte kestik
Ambulans {pastayı|hastayı} acile yetiştirdi
Millî yüzücü {havuca|havuza} atladı
Yolcular bir saat {dudakta|durakta} bekledi
Penguenler {muzun|buzun} üstünde kaydı
Kelebek {kocasından|kozasından} çıkıp uçtu
Düğünde saatlerce {halat|halay} çekildi
Hırsız eve {balkandan|balkondan} girdi
Asansör iki {kaz|kat} arasında kaldı
Çocuk iğneyle {salonu|balonu} patlattı
Aşçı ağlayarak {doğan|soğan} doğradı
Vapur {iskelete|iskeleye} yanaştı
Martılara vapurdan {limit|simit} attık
Turistler sabah {mezeyi|müzeyi} gezdi
Marangoz ceviz ağacından {dolar|dolap} yaptı
Manav bir kilo {biraz|kiraz} tarttı
Sevgilisine kırmızı {kül|gül} verdi
Kedi bütün gün {kare|fare} kovaladı
Bebek bütün {manasını|mamasını} yedi
Tren {çaydan|raydan} çıktı, seferler durdu
Kral {tadını|tacını} oğluna devretti
Dişçi çürük {dizi|dişi} çekti
Gelin {duvarını|duvağını} açtı, salon ağladı
Golcü son dakikada {gölü|golü} attı
Korsanlar hazineyi ıssız {odaya|adaya} gömdü
Nine her sabah {tuşlara|kuşlara} yem veriyor
Piyanist {kuşlara|tuşlara} nazikçe bastı
Ev sahibi kiraya yüzde kırk {cam|zam} yaptı
Çaycı masaya iki {çam|çay} bıraktı
Anneannem bana yün {kazan|kazak} ördü
Kahvaltıda ekmeğe {dağ|yağ} sürdü
Aşçı çorbaya bir tutam {toz|tuz} attı
Belediye bozuk {kolları|yolları} asfaltladı
Öğrenci sabaha kadar {ters|ders} çalıştı
Bahçıvan beş yeni {filan|fidan} dikti
Öğrenciler {bayramı|bayrağı} göndere çekti
Ordu surları aşıp {laleyi|kaleyi} aldı
Çoban akşam {boyunları|koyunları} ağıla soktu
Mimar altmış katlı {bira|bina} çizdi
Şövalye {kılıfını|kılıcını} çekti, düşman kaçtı
Kaleci {tapu|topu} son anda tuttu
Kutup {arısı|ayısı} buzda avlanıyor
Kampçılar göl kenarına {çayır|çadır} kurdu
Çiftçi traktörle {tavlayı|tarlayı} sürdü
Dilek tutup {kumları|mumları} üfledi
Arkeologlar piramitte {tabur|tabut} buldu
Kasap yarım kilo {kayma|kıyma} çekti
Kuaför gelinin {maçını|saçını} topladı
Soyguncular bankadaki {masayı|kasayı} patlattı
Avukat üç yıllık {havayı|davayı} kazandı
Sınıf yeni {balkanını|başkanını} seçti
Büyücü {anasını|asasını} salladı, ortalık aydınlandı
Arıcı kovandan beş kilo {fal|bal} aldı
Hemşire koluma {iğde|iğne} yaptı
`.trim().split('\n').map(s => {
  const m = s.match(/^(.*?)\{(.+?)\|(.+?)\}(.*)$/), U = x => x.toLocaleUpperCase('tr')
  return { once: U(m[1]).trim(), yanlis: U(m[2]), dogru: U(m[3]), sonra: U(m[4]).trim() }
})

/* 3. BURNUNUN DİBİNDE: cevap, onu anlatan cümlenin içinde kelime sınırını aşarak saklı */
const SAKLI = `
SİLGİ|Yanlışı sil, gitsin.
KALP|Göğsümde kal, pıt pıt at.
TARAK|Saçta rakibi yok.
ÜZÜM|Salkım salkım, yüzü mor.
GİTAR|Altı telli sevgi tarifi.
KEDİ|Miyavlaya miyavlaya yemek edinir.
MUZ|Maymun sever. Soyulur mu? Zevkle!
DONDURMA|Don, durma, erimeden yala!
SAÇ|Kelde yoksa çare peruk.
KAR|Her yer bembeyaz olacak artık.
UÇAK|Bulutlara uç, akşama Londra'dasın.
GÜNEŞ|Her gün eşit ısıtır.
BAKLAVA|Kat kat dilime bak, lava gibi şerbet.
AYI|Kış uykusunda üç ay ısındı.
PARA|Hep aranır, hiç yetmez.
AYNA|Karşısına geçen sorar: "Ay, nasılım?"
KİTAP|Öyle güzel ki tapılır, sayfa sayfa.
YILAN|Her yıl ansızın deri değiştirir.
SABUN|Elini yıkarsa bununla yıkar.
SÜT|İnekten gelir, sürüsü tarlada.
ELMA|Newton'un kafasına düşen güzel madde.
DENİZ|Üzerinden iz bırakmadan gemiler geçer.
MUM|Pastada üflenir mi? Olur mu? Muhakkak!
ASLAN|Asla ne yapacağını sormaz, orman onundur.
KOYUN|Çobanla koşarak oyun oynar.
ATEŞ|Kibritle başlar, oduna teşekkür eder.
ÇAY|İnce belliden bir parça yudumla.
TUZ|Çorba tatsız olmuştu, zerresi yetti.
AĞAÇ|Dallarıyla ağ açar, gölge verir.
KURT|Sofrayı kur, topla sürüyü, uluyalım!
MAKAS|Kumaşı kırpma kasap işi değil.
TREN|Raylarda giden alamet, rengi kara.
DİŞ|Ağrıdı, dolgu istedi şimdi.
RÜYA|Uykuda kurulan köprü, yastıkta biter.
LİMON|Sarı ve ekşi, hali monoton değil.
KAPI|Zili çalarsın, arkası başka, pırıl pırıl.
YATAK|Uzan üstüne, bir rüya takılsın gözüne.
BALIK|Denizin balı kılçıklı olur.
PASTA|Mumları üfle, herkese pas, tabağı kap.
TİLKİ|Kurnazlık bir sanat, ilki ondadır.
KAŞIK|Her öğün çorbaya dalacak aşık.
ALTIN|Kuyumcudan al, tın diye ses versin.
KALEM|Kale muhafızı gibi cepte durur, yazar.
ARABA|Mola verdik ara, bagaj dolu, yola devam.
BAL|Kavanozdaki bu çaba lezzetli, sağ olsun arılar.
KELEBEK|İskele beklesin, o çiçekten çiçeğe konar.
GEMİ|Limana dönen simge, mideni bulandırır.
KUŞ|Kanatlanınca korku şarkıya döner.
HALI|Yere serilir, bu hal ısıtır evi.
ÇİÇEK|Bahçedeki renkli elçi, çeker arıyı.
KEMAN|Dört teli var, kem anları güzelleştirir.
FİL|Hortumuyla keyfi lıkır lıkır.
BİBER|Acısı seninle tabi beraber gezer.
İĞNE|Çiğ nedir bilmez, ipliği alır diker.
SİMİT|Susamlı, hepsi miting alanında satılır.
LOKUM|Pudra şekerli kilo, kum torbası gibi çöker.
HOROZ|Güneş doğarken öten hor ozan.
KAHVE|Fincanda kah velveleli, kah sakin.
MASAL|Çocuğa anlatma salonda, yatakta anlat.
BULUT|Gökte yağmuru bul, utandır.
`.trim().split('\n').map(s => s.split('|'))

/* 4. ÇİFTE KAVRULMUŞ: aynı kelimenin iki ayrı anlamı */
const CIFT = `
GÜL|Dikenli çiçek|Fıkrayı duyunca ne yap?
AT|Kovboyun bindiği|Çöpü ne yap?
ÇAY|İnce belli bardakta gelir|Irmaktan küçük akarsu
DİL|Türkçe de bir tanesi|Ağzın içinde, kemiksiz
YAZ|Tatil mevsimi|Kalemi al, ne yap?
KIR|Piknik yapılan yer|Omlet için yumurtayı ne yap?
KUR|Doların günlük değeri|Alarmı ne yap?
OCAK|Yılın ilk ayı|Tencerenin altındaki
EKMEK|Fırından alınan|Tohumu toprağa koymak
PAZAR|Haftanın son günü|Tezgâhta domates satılan yer
KAZ|Kümesin uzun boyunlusu|Toprağı kürekle ne yap?
BEN|Yanaktaki koyu nokta|Sen değil
KARA|Gemicinin görünce sevindiği|Simsiyah
SAÇ|Berberin kestiği|Tohumu etrafa ne yap?
BAĞ|Üzüm yetişen yer|Ayakkabıda çözülen
DAL|Kuşun konduğu yer|Tüpü tak, suya ne yap?
DOLU|Boş değil|Gökten yağan buz
SOL|Sağın karşısı|Fa ile la arasındaki nota
SIRA|Sınıfta oturulan|Bankada beklenen
BİN|Sıfırı üç tane olan sayı|Otobüse ne yap?
KOY|Teknelerin demirlediği kuytu|Tabağı masaya ne yap?
AY|Geceleri parlayan|Otuz günlük süre
YAŞ|Doğum gününde artan|Kurunun tersi
KOL|Gömlekte iki tane|Kapıyı açarken tutulan
YAKA|Kravatın takıldığı yer|Boğaz'ın iki kıyısından biri
ÇEK|Bankada bozdurulan yaprak|Kapıda yazar: "İtme!"
KUPA|Şampiyonun kaldırdığı|Kahvenin kulplu bardağı
MAKAS|Kumaş kesen|Yanağa yapılan sevgi sıkması
FARE|Kedinin kovaladığı|Bilgisayarda tıklanan
TOP|Kalecinin tuttuğu|Surları döven eski silah
TEL|Gitarda altı tane|Elektriği taşıyan
HAT|Metroda M2 gibi|Güzel yazı sanatı
KASA|Markette ödeme yeri|Hırsızın şifresini aradığı
ASMA|Üzümün bitkisi|Boğaz köprülerinin türü
GEÇ|Erkenin tersi|Yeşil yandı, karşıya ne yap?
AÇ|Karnı zil çalan|Kapı çaldı, ne yap?
İÇ|Dışın tersi|Suyu ne yap?
BURUN|Kokuyu alan|Denize uzanan kara parçası
GÖZ|Gözlüğün arkasındaki çift|Dolabın çekmece bölmesi
DİŞ|Her gece fırçalanan|Sarımsağın bir parçası
BAŞ|Şapkanın yeri|Sonun tersi
AYAK|Çorabın içindeki|Masanın yere basan parçası
KANAT|Kuşu uçuran|Mangalda acılı tavuk
KUŞAK|Karatecinin belindeki|Aynı yıllarda doğanlar
YAPRAK|Sonbaharda dökülen|Defterden koparılan
KÖK|Ağacın toprak altı|Dokuzunki üçtür
DALGA|Sörfçünün beklediği|Alay ederken geçilen
KURT|Dolunayda uluyan|Elmanın içinden çıkan
BALIK|Oltaya gelen|Mart başı doğanın burcu
TERAZİ|Manavın tarttığı|Ekim başı doğanın burcu
KOVA|Kumdan kale yapmaya yarar|Şubat başı doğanın burcu
KABAK|Külkedisi'nin arabası|Tatlısı cevizli sebze
KAŞ|Gözün üstünde, kalkar iner|Antalya'nın dalış ilçesi
ORDU|Askerlerin tamamı|Karadeniz'in fındık şehri
BATMAN|Pelerinli yarasa adam|Güneydoğu'nun petrol şehri
UŞAK|Köşkte hizmet eden|Halısıyla ünlü şehir
AĞRI|İlaç içince geçen|Türkiye'nin en yüksek dağı
TOKAT|Yanağa inen beş parmak|Kebabıyla ünlü şehir
SİNEK|Çorbaya düşen, vızıldar|İskambilde siyah yonca
PİLOT|Uçağı süren|Dizinin deneme bölümü
KAPTAN|Gemiyi yöneten|Takımın pazıbentlisi
KALE|Surlarla çevrili|Golün girdiği yer
PERDE|Camı örten|Tiyatro oyununun bölümü
KOLTUK|Üstünde dizi izlenen|Siyasetçinin bırakmadığı
HESAP|Garsondan istenen|Sosyal medyada açılan
BULUT|Yağmuru getiren|Fotoğrafların yedeklendiği yer
AĞ|Örümceğin ördüğü|Kablosuzu şifre ister
VİRÜS|Grip yapan|Bilgisayara bulaşan
HİKÂYE|Kısa anlatı, başı sonu var|24 saatte silinen paylaşım
KÖPRÜ|İki yakayı bağlayan|Dişçinin boşluğa yaptığı
FİŞ|Prize takılan|Kasiyerin eline verdiği
PUL|Zarfa yapıştırılan|Balığın üstündeki parlak zırh
TAŞ|Makası yener, kâğıda yenilir|Böbrekte sancı yapan
KAYMAK|Ekmek kadayıfının beyaz dostu|Karda kızakla yapılan
BASMA|Çiçekli pamuklu kumaş|"Çimlere …!"
KAZAN|Dev tencere|Kaybetme!
KUYRUK|Köpeğin sevinince salladığı|Fırının önünde uzayan
BOĞAZ|Üşütünce ağrıyan|İstanbul'u ikiye bölen
KOÇ|Kıvrık boynuzlu|Basketçileri çalıştıran
YILDIZ|Geceleri göz kırpan|Çok ünlü oyuncu
SAKIZ|Çiğnenip şişirilen|Çeşme'nin karşısındaki ada
KUMRU|Güvercinin narin kuzeni|İzmir'in sucuklu sandviçi
`.trim().split('\n').map(s => s.split('|'))

if (typeof module !== 'undefined') module.exports = { GRUPLAR, MANSET, SAKLI, CIFT }
