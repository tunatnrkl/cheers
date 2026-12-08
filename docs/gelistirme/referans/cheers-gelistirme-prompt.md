# Cheers: Duolingo yolunu genişletme prompt'u

Bu prompt bir yapay zeka ajanına (Claude Code, Cursor vb.) olduğu gibi verilir. Ajanın görevi, Cheers'ı yalnızca Duolingo mantığındaki öğrenme yoluna indirmek ve bu yolu, mevcut tasarımı hiç bozmadan, yeni ve mantıklı özelliklerle büyütmektir. Prompt, ajanı önce derin düşünmeye, sonra kanıtla seçmeye, en son dikkatle uygulamaya zorlar.

---

## 0. Bağlam

- **Proje:** Cheers, Türkçe Texas Hold'em öğrenme uygulaması. Repo `tunatnrkl/cheers`. Next.js 16 (App Router) + React 19 + Tailwind 4 + TypeScript, vitest. GitHub Pages'e statik dışa aktarımla yayınlanır (basePath `/cheers`, sunucu yok).
- **Yeni ürün tanımı:** Uygulama artık **yalnızca** Duolingo mantığında bir poker öğrenme yoludur. Diğer her şey çıkarılır.
- **Referanslar** (önce bunları oku):
  - `docs/gelistirme/referans/cheers-iskelet.html`: davranış referansı olan walking skeleton.
  - `docs/gelistirme/referans/cheers-iskelet-prompt.md`: iskeletin şartnamesi ve silinecek/kalacak dosya listesi (bölüm 0.4).
  - `docs/ekip/ONAY-AJANI.md`, `docs/ekip/KARARLAR.md`: değişmezler ve önceki kararlar.
  - `docs/mufredat/`: müfredat yapısı, raporlar, içerik durumu.
- **Mevcut Duolingo kodu:** `src/app/ogren/`, `src/lib/ogren/`, `src/data/mufredat.json`, `scripts/mufredat/`, `src/lib/mufredat/`.

## 1. Mutlak kural: tasarım dokunulmazdır

Ürün sahibi mevcut tasarımı ve görselliği **tam istediği seviyede** buluyor. Bu yüzden:

1. `src/app/globals.css` içindeki tasarım değişkenleri (renkler, gölgeler, yarıçaplar) **değişmez**. Yeni renk, yeni font, yeni gölge dili, yeni yarıçap ölçeği yok.
2. Yazı tipleri (`src/app/fonts/`, Fraunces + Manrope), logo ve marka (`src/components/brand/`) **değişmez**.
3. Yeni her ekran ve bileşen **yalnızca mevcut bileşen kütüphanesiyle** kurulur: `src/components/ui/` (Buton, Hap, Kart, Rozet, İlerleme, Alan, Tablo, SayfaBasligi, Ikon) ve `src/app/ogren/ogren.css` içindeki yol, düğüm ve ders sınıfları. Eksik bir parça gerekirse önce mevcut parçalardan birleştirmeyi dene. Olmuyorsa yeni bileşeni mevcut değişkenlerle ve aynı görsel dille yaz, nedenini rapora ekle.
4. Mevcut ekranların yerleşimi, boşlukları, tipografi ölçeği ve animasyonları **değişmez**. Yeni özellik mevcut bir ekrana ekleniyorsa mevcut düzene oturur, onu itip bozmaz.
5. **Görsel regresyon kapısı:** Her değişiklikten önce ve sonra mevcut ekranların ekran görüntüsünü 390x844 ve 1440x900'de al (Playwright). Özellik eklenmeyen ekranlarda fark olmamalı. Fark varsa geri al.
6. Bu kurallardan birini esnetmeyi gerektiren fikir **uygulanmaz**; "tasarım kararı gerekiyor" diye rapora yazılır.

## 2. Değişmezler (hiçbir özellik bunları ihlal edemez)

- 18+; gerçek para, bahis teşviki, kazanç vaadi, kumar özendiren dil yok. Sorumlu oyun bilgisi ve YEDAM 115 erişilebilir kalır.
- Rakibin eli, el bitmeden hiçbir yerde görünmez.
- Poker içeriğinde uydurma sayı, uydurma solver sonucu yok. Aritmetik betikle doğrulanır, emin olunmayan "doğrulama gerekli" diye işaretlenir.
- Ödül sınırları: can/kalp, rozet koleksiyonu, liderlik tablosu, sandık, çarpan, rastgele ödül, geri sayım baskısı, suçlayıcı seri dili **yok**. Motivasyon; ilerleme, ustalık ve öğrenme üzerinden kurulur.
- Kilit yok: kullanıcı her bölümü çalışabilir. Seviye yalnızca başlangıç noktasını ve öneriyi belirler.
- Hesap yok, sunucu yok; veri tarayıcıda, sürümlü ve bozuk veriye dayanıklı tutulur. Eski kayıt anahtarları okunur, üzerine yazılmaz.
- Metinler Türkçe, ondalık virgül; WCAG AA, dokunma alanı ≥ 44 px, tam klavye, `prefers-reduced-motion`.
- Statik dışa aktarımla GitHub Pages'te çalışır; çalışma anında harici istek ya da CDN yok.

## 3. Çalışma yöntemi: önce düşün, sonra seç, en son yap

Kod yazmaya **ancak Aşama C'den sonra** başla. Her aşamanın çıktısı `docs/gelistirme/` altına yazılır.

### Aşama A: Derin inceleme (`01-inceleme.md`)

Şunları tek tek incele ve bulguları kanıtıyla (dosya, satır, ekran görüntüsü) yaz:

1. **Çıkarılacaklar:** İskelet prompt'unun 0.4 bölümündeki silme listesini repoyla karşılaştır. Listede olmayan ama Duolingo yoluna hizmet etmeyen her şeyi bul:
   - ölü kod ve kullanılmayan bileşenler;
   - artık bağlantısı olmayan sayfalar;
   - silinen özelliklere atıf yapan metinler (müfredat içi dahil);
   - menüdeki eski bağlantılar;
   - sitemap, robots, Open Graph metinleri;
   - README.
   Her biri için "sil / taşı / dönüştür" kararı ver.
2. **Korunacaklar:** Silinecek yerlerde bile korunması gereken değer var mı? Örnekler:
   - spot verisi ve masa görünümü, ders içi spot alıştırmalarında;
   - sözlük tanımları, ders içi terimlerde;
   - range matrisi, range alıştırmalarında;
   - el motoru, belki bir "mini el" alıştırma tipi olarak.
   Kaybolacak değeri listele.
3. **İskelet ile mevcut Öğren sayfası farkı:** İskelette olup `src/app/ogren`'de olmayanları çıkar ve madde madde yaz. Örnekler: seviye seçimi, kısa test, kilitsiz yol, hatalarım, tekrar zamanı, ders içi terimler, günlük hedef adımı, sorumlu oyun ekranı.
4. **Kullanıcı yolculuğu denetimi:** Beş farklı kullanıcıyı uçtan uca canlandır. Her birinde takıldığı, sıkıldığı ya da yanıldığı her noktayı yaz.
   - hiç bilmeyen yeni başlayan;
   - cash'te seviye 6 oyuncu;
   - turnuvacı, seviye 8;
   - üç gün ara veren düzenli kullanıcı;
   - yalnızca klavye ve ekran okuyucu kullanan kullanıcı.
5. **İçerik durumu:** Hangi ünitelerin dolu ve boş olduğunu; derslerin uzunluk, zorluk ve tip dağılımını; tekrarlanan soru kalıplarını; zayıf ve eksik konuları çıkar.

### Aşama B: Geniş fikir üretimi (`02-fikirler.md`)

**En az 40 özellik fikri** üret. Bunu yaparken:

- **Her kategoriden en az 4 fikir:**
  1. Öğrenme bilimi: aralıklı tekrar, karışık çalışma (interleaving), geri çağırma, ipucu kademeleri, hata türüne göre geri bildirim.
  2. Kişiselleştirme ve seviye: yerleştirme, uyarlanır zorluk, zayıf konu tespiti, kişisel tekrar planı.
  3. Poker'e özgü alıştırma tipleri: board okuma, outs sayma oyunu, pot odds hızlı hesap, aralık kurma, el geçmişi okuma, "hangi el önde" karşılaştırması, mini el (birkaç sokaklık karar zinciri).
  4. Motivasyon (ödül sınırları içinde): ustalık haritası, ünite özeti, kişisel en iyiler, haftalık özet, hedef ayarı, "bugün ne öğrendin" kartı.
  5. Akış ve kullanılabilirlik: ders içi kaldığın yerden devam, hızlı tekrar modu, oturum uzunluğu seçimi, çevrimdışı kullanım (PWA), ana ekrana ekleme.
  6. Erişilebilirlik ve kapsayıcılık: ekran okuyucu akışı, yüksek kontrast seçeneği (yalnızca mevcut değişkenlerle), yazı boyutu, kısa ve sade anlatım modu.
  7. İçerik ve müfredat araçları: içerik doğrulama, eksik ünite planı, soru kalitesi ölçümü (hangi soruyu herkes yanlış yapıyor; yerel veriyle).
  8. Güven ve sorumlu oyun: mola hatırlatması, oturum süresi farkındalığı, sorumlu oyun içeriğinin derse dönüşmesi.
- **Her fikir için:** tek cümlelik tanım, hangi kullanıcı sorununu çözdüğü (Aşama A'dan kanıt), kullanıcı akışı, hangi mevcut bileşenlerle kurulacağı, değişmezlerle uyumu ve riskleri.
- **Kendini zorla:** İlk 20 fikir yazıldıktan sonra dur ve "en bariz olanları yazdım; bir poker koçu, bir öğrenme bilimci, bir erişilebilirlik uzmanı ve hiç poker bilmeyen biri neyi isterdi?" diye dört ayrı bakış açısından en az 5'er fikir daha üret.
- **Çıkarma fikirleri:** En az 8 "kaldır, sadeleştir ya da birleştir" önerisi yaz (mevcut özellik, ekran, adım, metin). Eklemek kadar çıkarmak da değer üretir.

### Aşama C: Seçim ve plan (`03-plan.md`)

1. **Puanla:** Her fikri 1–5 arasında beş ölçütle puanla:
   - öğrenmeye etkisi;
   - kaç kullanıcıya dokunduğu;
   - güven ya da kanıt düzeyi;
   - tasarım uyumu (mevcut bileşenlerle kurulabilirlik);
   - maliyet (ters puan).
   Tabloyu yaz.
2. **Ele:** Değişmez ya da tasarım kuralı ihlal edenler elenir; nedenini yaz.
3. **Seç:** En yüksek puanlı **12–15 özelliği** seç. Seçimde şunlar zorunlu:
   - en az 3 öğrenme bilimi, en az 3 poker'e özgü alıştırma tipi, en az 2 erişilebilirlik özelliği;
   - en az 4 çıkarma ve sadeleştirme.
4. **Planla:** Seçilenleri bağımlılık sırasına koy ve dalgalara böl. Her dalga kendi başına yayınlanabilir olmalı. Her özellik için:
   - kullanıcı hikâyesi;
   - kabul ölçütleri (test edilebilir, en az 4 madde);
   - etkilenen dosyalar;
   - veri şeması değişikliği ve geçiş;
   - test planı;
   - geri alma yolu.
5. **Kendi planını eleştir:** "Bu plan tasarımı bozar mı? Kullanıcıyı ödül döngüsüne iter mi? Statik sitede çalışır mı? İçerik ekibine yük bindirir mi?" sorularına dürüst cevap ver ve planı buna göre düzelt.

### Aşama D: Uygulama (dalga dalga)

Her dalga için:

1. **Önce çıkarma:** Planın silme adımları. Silinen adresler için yönlendirme kararını uygula. Kırık bağlantı kalmadığını tara.
2. **Sonra ekleme:** Yalnızca mevcut bileşenler ve değişkenlerle. Mantık saf fonksiyonlarda olur ve vitest ile test edilir (saat enjekte edilebilir). Arayüz ince kalır.
3. **Kayıt:** Yeni alanlar sürümlü anahtarda tutulur. Eski kayıttan geçiş testi yazılır. Bozuk veriyle çökme olmaz.
4. **Kapılar** (hepsi yeşil olmadan dalga bitmez):
   - `npx tsc --noEmit`, `npx vitest run`;
   - müfredat betikleri (`python3 scripts/mufredat/iskelet.py --kontrol`, `node scripts/mufredat/denetle.mts`);
   - statik derleme;
   - Playwright: her yeni özelliğin kabul ölçütleri; 390x844 ve 1440x900'de konsol hatası 0, yatay taşma 0; görsel regresyon (bölüm 1.5);
   - erişilebilirlik: axe ihlali 0, klavyeyle tam akış.
5. **Onay:** Dalga sonunda `docs/ekip/ONAY-AJANI.md`'deki Onay Ajanı'nı bağımsız bir ajan olarak çalıştır. ONAY gelmeden sonraki dalgaya geçme. Kararı `docs/ekip/KARARLAR.md`'ye yaz.

## 4. Özel düşünme talimatları

- **Kanıt iste:** Her öneri bir gözleme dayanmalı (Aşama A'dan dosya, satır, ekran ya da kullanıcı yolculuğu adımı). "Güzel olur" gerekçe değildir.
- **Sayı uydurma:** Kullanıcı verisi yok. "Kullanıcıların %X'i" gibi iddia kurma. Etkiyi mantıkla gerekçelendir; ölçüm gerekiyorsa yerel, anonim ve cihazda kalan bir ölçüm öner.
- **Poker doğruluğu:** Yeni alıştırma tipi ya da içerik öneriyorsan doğru cevabın nasıl hesaplanacağını ve betikle nasıl doğrulanacağını yaz. Solver olmadan kesin strateji iddiası kurma.
- **Az ama derin:** Seçilen 12–15 özelliğin her biri bitmiş, test edilmiş ve cilalı olmalı. Yarım kalmış 30 özellik yerine bitmiş 12 özellik.
- **Sadelik testi:** Her yeni özellik için "bunu eklemeseydik kullanıcı neyi kaybederdi?" sorusuna tek cümleyle cevap veremiyorsan ekleme.
- **Çıkarmayı ciddiye al:** Ürün yalnızca Duolingo yolu olacaksa menü, ana sayfa ve profil de buna göre sadeleşmeli; artık işe yaramayan her öğe ayrıca gerekçelendirilir.

## 5. Teslim

1. `docs/gelistirme/01-inceleme.md`, `02-fikirler.md`, `03-plan.md`.
2. Her dalga için `docs/gelistirme/dalga-N.md`. İçeriği:
   - yapılanlar;
   - kabul ölçütlerinin sonuçları;
   - önce/sonra ekran görüntüleri (`docs/gelistirme/ekran/`);
   - test çıktıları;
   - Onay Ajanı kararı.
3. **Son rapor** (`docs/gelistirme/ozet.md`):
   - eklenenler ve çıkarılanlar tablosu;
   - ertelenen fikirler ve nedenleri;
   - tasarım kararı gerektiren fikirler (uygulanmadı);
   - bilinen sınırlar;
   - sonraki önerilen dalga.
4. **Git kuralları:** Ürün sahibi açıkça izin vermedikçe commit, push ya da yayın yapma. İzin verilirse her dalga ayrı bir PR olur. PR açıklamasında yalnızca kullanıcıya görünen değişiklik, doğrulama ve Onay Ajanı kararı yer alır.

## 6. İlk mesajın

İşe başlamadan önce bu prompt'u kendi sözlerinle 10 maddede özetle ve şu üç soruya cevap ver:

1. Tasarımı bozmamak için hangi dosyalara **asla** dokunmayacaksın?
2. Hangi özellik kategorisinde en zayıf olmayı bekliyorsun, bunu nasıl telafi edeceksin?
3. Aşama A'da ilk bakacağın 5 dosya hangileri ve neden?

Sonra Aşama A ile başla.
