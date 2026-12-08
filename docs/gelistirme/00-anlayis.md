# 00 · Görevi nasıl anladım

Kaynak: [`referans/cheers-gelistirme-prompt.md`](referans/cheers-gelistirme-prompt.md), bölüm 6 ("İlk mesajın"). Bu belge, Aşama A'ya başlamadan önce yazıldı.

## Prompt'un 10 maddelik özeti

1. **Ürün daralıyor.** Cheers artık yalnızca Duolingo mantığında bir poker öğrenme yolu. Alıştırma masası, range aracı, hesap makineleri, sözlük sayfası, blog, rehberler, yapay zeka, hesap ve sunucu çıkıyor. Kalan yol, yeni ve mantıklı özelliklerle büyüyecek.
2. **Tasarım dokunulmaz.** Renk, gölge ve yarıçap değişkenleri, yazı tipleri, logo, mevcut ekranların yerleşimi, boşlukları, tipografisi ve animasyonları değişmiyor. Yeni ekranlar yalnızca mevcut parçalarla kuruluyor. Kuralı esnetmeyi gerektiren fikir uygulanmıyor. Ürün sahibinin son talimatıyla bu fikirler karar maddesi olmadan doğrudan eleniyor.
3. **Görsel regresyon kapısı var.** Her değişiklikten önce ve sonra 390x844 ve 1440x900'de ekran görüntüsü alınıyor. Özellik eklenmeyen ekranda fark çıkarsa değişiklik geri alınıyor.
4. **Değişmezler ihlal edilemez.** 18+, gerçek para yok, sorumlu oyun ve YEDAM 115 erişilebilir. Rakibin eli el bitmeden görünmüyor. Uydurma sayı ya da solver sonucu yok. Can, rozet, liderlik tablosu, sandık, çarpan, rastgele ödül, geri sayım ve suçlayıcı seri dili yok. Kilit yok. Hesap ve sunucu yok. Türkçe, WCAG AA, 44 px, klavye, hareket azaltma. Statik GitHub Pages, çalışma anında harici istek yok.
5. **Sıra kesin: önce düşün, sonra seç, en son yap.** Kod ancak Aşama C'den sonra yazılıyor. Her aşamanın çıktısı `docs/gelistirme/` altına yazılıyor.
6. **Aşama A: kanıtlı inceleme.** Silme listesi repoyla karşılaştırılıyor. Korunması gereken değer, iskeletle mevcut Öğren arasındaki fark, beş kullanıcının yolculuğu ve içerik durumu dosya, satır ve ekran görüntüsüyle yazılıyor.
7. **Aşama B: geniş fikir üretimi.** Sekiz kategoride, her birinde en az 4 olmak üzere en az 40 fikir üretiliyor. İlk 20'den sonra dört bakış açısından (poker koçu, öğrenme bilimci, erişilebilirlik uzmanı, hiç poker bilmeyen) 5'er fikir daha geliyor. Ayrıca en az 8 çıkarma önerisi yazılıyor.
8. **Aşama C: puanla, ele, seç, planla, eleştir.** Fikirler beş ölçütle puanlanıyor. İhlal edenler eleniyor. Seçilen 12–15 özelliğin içinde en az 3 öğrenme bilimi, 3 poker alıştırma tipi, 2 erişilebilirlik ve 4 çıkarma var. Plan, kendi başına yayınlanabilen dalgalara bölünüyor. Her özelliğin test edilebilir kabul ölçütleri, veri geçişi ve geri alma yolu var.
9. **Aşama D: dalga dalga uygulama.** Her dalgada önce çıkarma, sonra ekleme yapılıyor. Mantık saf fonksiyonlarda yazılıp vitest ile test ediliyor. Kayıt sürümlü tutuluyor. Kapılar şunlar: tsc, vitest, müfredat betikleri, statik derleme, Playwright, axe ve klavye. Dalga, Onay Ajanı ONAY vermeden bitmiyor.
10. **Kanıt, dürüstlük ve azlık.** Sayı uydurulmuyor, poker cevabı betikle doğrulanıyor. Yarım kalan 30 özellik yerine bitmiş 12 özellik yapılıyor. "Bunu eklemeseydik kullanıcı neyi kaybederdi?" sorusuna tek cümleyle cevap verilemeyen özellik eklenmiyor. Çıkarma da ekleme kadar ciddiye alınıyor.

## Üç soru

### 1. Tasarımı bozmamak için hangi dosyalara asla dokunmayacağım?

- `src/app/globals.css` (canlıdaki haline döndürüldükten sonra) içindeki tasarım değişkenleri: `:root` ve `[data-theme]` blokları (renk, gölge, yarıçap) ile `.btn`, `.card`, `.chip`, `.tag`, `.eyebrow`, `.h1`, `.h2`, `.lead` gibi temel sınıflar. Bu dosyaya yalnızca, mevcut değişkenleri kullanan yeni sınıflar **eklenebilir**. Var olan kural silinmez ya da değiştirilmez. Alıştırma masası silinse bile `.trainer` kuralları yerinde kalır, çünkü Öğren'deki spot masası bu sınıfla çiziliyor (`src/app/ogren/Alistirmalar.tsx`, `Spot`).
- Yazı tipleri: canlıdaki `@fontsource-variable/fraunces` ve `manrope` içe aktarması (`layout.tsx`). Daldaki `src/app/fonts/*` alt kümesi canlıda yok, canlıya dönerken silinir. Ayrıca `src/components/brand/*` (CheersMark, Kutlama), `public/brand/*`, `src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/opengraph-image.png`.
- `src/app/ogren/ogren.css` içindeki mevcut kurallar: yol, düğüm, balon, ders ve alıştırma sınıfları. Bu dosyaya da yalnızca ekleme yapılabilir.
- `src/components/PokerTable.tsx` ve `src/components/Cards.tsx`'in görünümü. İskelet listesi PokerTable'ı silinecekler arasında sayıyor, ama Öğren'deki spot alıştırması onu kullanıyor. Bu yüzden dosya silinmez, olduğu gibi kalır.
- `src/app/layout.tsx` içindeki başlık ve altbilginin görsel iskeleti. Bağlantı listesi kısalabilir, sınıflar ve düzen değişmez.

Ek not: Referans tasarım, **canlı dal** `origin/claude/charming-davinci-emhvz1` (`8bb0faf`). Bu dalda canlıda olmayan bir görsel katman var: `src/components/ui` kütüphanesi, onu kullanan profil, gizlilik, sorumlu oyun ve 404 sayfaları, alt kümelenmiş fontlar, `globals.css` eklemeleri. Prompt bu kütüphaneyi "mevcut bileşen kütüphanesi" sayıyor, ama kütüphane canlıda yok. Bu yüzden canlıdan farklı her görsel değişiklik canlıya geri döndürülür (01-inceleme 0.1, 03-plan Ç06). Yeni ekranlar canlıda da var olan sınıflarla kurulur: globals.css temel sınıfları ve ogren.css. Görsel regresyon kapısının tabanı canlı dalın derlemesidir. Tasarım kuralını esnetmeyi gerektiren fikir ürün sahibine sorulmaz, doğrudan elenir.

### 2. En zayıf olmayı beklediğim kategori hangisi, nasıl telafi edeceğim?

**Poker'e özgü alıştırma tipleri.** Burada iki sınır var. Solver yok, el motoru da silinecekler arasında. Bu yüzden "doğru hamle" iddiası taşıyan yeni bir tip kolayca uydurma strateji üretebilir. Telafi yöntemim şu:

- Yalnızca cevabı **kesin hesaplanabilen** tipleri öneririm. Outs sayımı, iki elin showdown karşılaştırması ve pot odds gibi cevapları projenin değerlendiricisi (`src/lib/poker/evaluator.ts`) ya da `replay()` tam sayımla verir.
- Karar içeren soruları yalnızca **zaten doğrulanmış** spot havuzundan bağlarım. 577 spotun cevapları testlerle sabitlenmiş, ama derslerde yalnızca 83'ü kullanılıyor.
- Her yeni tipin üreticisi deterministik olur ve sonuçları testle sabitlenir. Onay Ajanı tek tek soruları değil üreticiyi ve örneklemi denetler.
- Çok sokaklı "mini el" gibi, doğrulanamayan karar zinciri gerektiren fikirleri baştan elerim.

İkinci zayıf alan erişilebilirlik ölçümü: ortamda axe kurulu değil ve gerçek ekran okuyucu yok. Bunu telafi etmek için klavye akışını Playwright ile uçtan uca sınarım, erişilebilir adları DOM'dan okurum ve kapıya axe'yi bir geliştirme bağımlılığı olarak eklemeyi plana koyarım.

### 3. Aşama A'da ilk bakacağım 5 dosya ve nedenleri

1. **`docs/gelistirme/referans/cheers-iskelet-prompt.md`, bölüm 0.4 ve 4–9.** Silme ve kalma listesi ile iskeletin davranış şartnamesi burada. Bu bölümler Aşama A'nın 1. ve 3. maddelerinin ölçütü.
2. **`src/lib/ogren/ilerleme.ts`.** Kilit, ustalık, seri, hedef, tekrar ve kayıt şeması burada. İskeletle en büyük fark (kilitli yol, seviye yokluğu) ve veri geçişinin çıkış noktası bu dosyada.
3. **`src/app/ogren/DersEkrani.tsx`.** Ders akışı, geri bildirim, yeniden sorma, ders sonu ve terimlerin `/sozluk` bağlantıları burada. Kullanıcı yolculuğundaki takılma noktalarının çoğu bu dosyada görünür.
4. **`src/data/mufredat.json`.** Hangi ünitelerin dolu olduğu, tip dağılımı, iç ders kodları ve silinen özelliklere atıflar burada (Aşama A, madde 1 ve 5).
5. **`docs/ekip/ONAY-AJANI.md`** (ve hemen ardından `KARARLAR.md`). Onay Ajanı'nın değişmezleri arasında "sayfa adresleri aynı kalır" ve "koç entegrasyonu korunur" var. Bunlar yeni kapsamla doğrudan çelişiyor. Bu çelişkiyi en başta görmek gerekiyor, yoksa her dalga kapıda takılır.
