# Cheers: Poker öğrenme yolu, walking skeleton yapım prompt'u (sürüm 2)

Bu prompt, `cheers-iskelet.html` dosyasını (tek dosyalık, yerelde açılan walking skeleton) baştan üretmek ya da gerçek ürüne taşımak için yazıldı. Bir yapay zeka ajanına ya da geliştiriciye olduğu gibi verilebilir. Sürüm 1'in ayrıntılı incelemesinden çıkan eklemeler ve çıkarmalar bölüm 0'da.

---

## 0. İnceleme: sürüm 1'den sürüm 2'ye

Sürüm 1 iskelet ve prompt satır satır incelendi; müfredatın tamamı ve her pistte 10 seviyenin tamamı tek tek denendi.

### 0.1 Bulunan hatalar (düzeltildi)

| # | Sorun | Etkisi | Düzeltme |
|---|---|---|---|
| H1 | Cash'te seviye 8–10, Turnuva'da 7–10 seçilince başlangıç ünitesinin içeriği yok; öneri pistin **en başına** ("Deste ve kartlar") düşüyordu | İleri seviye kullanıcı en temel dersle karşılanıyordu | Öneri, başlangıçtan ileride hazır ders yoksa **en yakın önceki hazır ünitenin ilk dersine** düşer; ana ekranda "Seviye N üniteleri hazırlanıyor" uyarısı çıkar. Seviye seçiminde boş üniteler "(hazırlanıyor)" diye yazılır. |
| H2 | 48 metin alanı silinen özelliklere atıf yapıyordu: "sitenin Range aracındaki…", "sözlükteki…", "sitedeki spotlarda…" ve bir dosya yolu ("src/data/ranges.json") | Kullanıcı olmayan bir sayfaya yönlendiriliyordu | Derleme kuralı (bölüm 8.4): bu ifadeler "Cheers'ın yaklaşık çalışma aralıkları" diline çevrilir, dosya yolu silinir. |
| H3 | Metinlerde 61 iç ders kodu (o3-d4, c5-d4'te…) | Kullanıcıya anlamsız kodlar görünüyordu | Kod ders adına çevrilir, Türkçe hal eki korunur (sürüm 1'de düzeltildi, kural korundu). |
| H4 | Sorumlu oyun bilgisi yalnızca tek satırlık bir nottu; destek hattı ve uyarı işaretleri yoktu | Ürünün değişmezlerinden biri zayıflamıştı | Ayrı "Sorumlu oyun ve gizlilik" ekranı: ilkeler, uyarı işaretleri, YEDAM 115, 112, gizlilik notu. Her ekranın altından erişilir. |
| H5 | Gizlilik açıklaması yoktu | Hesap ve sunucu kalktığı hâlde kullanıcıya verinin nerede durduğu söylenmiyordu | "Hesap yok; veri yalnızca bu cihazda" notu (sorumlu oyun ekranında ve alt notta). |

### 0.2 Eklenenler (Duolingo mantığını tamamlayan, kapsam içi)

| # | Ekleme | Neden |
|---|---|---|
| E1 | **Kısa seviye testi** ("Emin değilim: kısa testle bul") | "Seviyeni söyle" akışında seviyesini bilmeyen kullanıcı için. En fazla 8 soru; iki soruyu bilirse bir üst banda geçer, bilemediği bantta durur ve o seviyeyi önerir. XP vermez, hiçbir şeyi kilitlemez. |
| E2 | **Günlük hedef adımı** (ilk kurulumda, seviyeden sonra) | Duolingo'nun temel alışkanlık aracı; sürüm 1'de yalnızca profilde vardı. |
| E3 | **Hatalarım** (hata defteri) | Yanlış cevaplanan sorular saklanır; ana ekrandan en fazla 10'luk tekrar oturumu. İlk denemede doğru bilinen soru listeden düşer. |
| E4 | **Tekrar zamanı** kartı | Ustalaşılmamış en zayıf ders, yoksa bir haftadan eski ders önerilir (basit aralıklı tekrar). |
| E5 | **Ders içi terimler** | Sözlük sayfası kalktı ama tanımlar kaybolmamalı: dersin anlatım ekranında o derste geçen terimler açılır kapanır tanımlarla (152 terim). |
| E6 | **Klavye kısayolları** | Derste 1–9 seçenek seçer, Enter kontrol eder ve devam eder, Esc dersten çıkar. |
| E7 | **Son 7 gün** çubuk grafiği (profilde) | İlerlemeyi görünür kılar; karşılaştırma ya da liderlik tablosu değildir. |
| E8 | **Prompt HTML içinde** | "Bu iskeletin prompt'u" bağlantısı her ekranın altında; prompt dosyası ayrıca açmaya gerek kalmadan okunur. |

### 0.3 Bilinçli olarak eklenmeyenler

- **Can/kalp, rozet, liderlik tablosu, sandık, çarpan, bildirim:** ürünün ödül sınırları gereği.
- **Kilit:** kullanıcı "diğer bölümler de çalışılabilsin" dedi; seviye testi ve kontroller hiçbir şeyi açıp kapamaz.
- **PLO içeriği:** "Yakında" olarak kalır; sahte ders yazılmaz.
- **Ayrı ilerleme (ortak ünitelerde):** o1–o4 iki pistte aynı derslerdir; bir pistte bitirilen ders öbüründe de bitmiş görünür. Pistler yine ayrı çalışma yerleridir: ayrı yol, ayrı seviye, ayrı öneri, ayrı ilerleme yüzdesi.

### 0.4 Gerçek üründen çıkarılacaklar (repo dosya düzeyinde)

Bu liste iskelette uygulanmaz; gerçek ürüne taşıma adımında (bölüm 13) kullanılır.

| Sil | Repo yolu |
|---|---|
| Alıştırma masası ve el motoru | `src/app/alistirma/`, `src/components/masa/`, `src/components/PokerTable.tsx`, `src/components/ActionStrip.tsx`, `src/lib/poker/engine/`, `src/lib/client/rhythm.ts` |
| Range aracı, hesap makineleri | `src/app/range/`, `src/app/araclar/` |
| Sözlük sayfası, blog, rehberler | `src/app/sozluk/`, `src/app/blog/`, `src/data/blog.ts`, `src/app/cash/`, `src/app/turnuva/`, `src/components/ModulePage.tsx`, `src/lib/glossaryLinker.ts` |
| Yapay zeka koçu | `src/app/yapay-zeka/`, `src/components/AiPanel.tsx`, `src/components/CoachChat.tsx`, `src/lib/server/ai.ts`, `src/app/api/ai/` |
| Hesap, API, veritabanı | `src/app/api/`, `src/lib/server/`, `db/`, `scripts/migrate.mjs`, `src/lib/client/store.ts` (sunucu kısmı) |
| Tanıtım ana sayfası | `src/app/page.tsx` ve `src/components/anasayfa/` (yerine öğrenme yolu gelir) |

| Kalır | Repo yolu |
|---|---|
| Müfredat ve doğrulama | `src/data/mufredat.json`, `scripts/mufredat/`, `src/lib/mufredat/` |
| Öğrenme yolu | `src/app/ogren/`, `src/lib/ogren/` (iskeletteki davranışa göre güncellenir) |
| Spot verisi (yalnızca görüntü için) | `src/data/hands.ts`, `src/data/drills.json`, `src/lib/poker/replay.ts`, `src/lib/poker/cards.ts` |
| Sözlük verisi (ders içi tanımlar için) | `src/data/glossary.ts` |
| Sorumlu oyun, gizlilik, marka | `src/app/sorumlu-oyun/`, `src/app/gizlilik/` (hesap ve yapay zeka bölümleri çıkarılarak), `src/components/brand/`, `src/app/fonts/` |

---

## 1. Rol ve görev

Sen bir ürün tasarımcısı ve front-end mühendisisin. "Cheers" adlı Türkçe poker çalışma uygulamasını **yalnızca Duolingo mantığında bir öğrenme yolu** olarak yeniden tanımlıyoruz. Görevin, bu yeni ürünün **walking skeleton**'ını kurmak: uçtan uca çalışan, ince ama gerçek bir sürüm. Kullanıcı bir pist seçer, seviyesini söyler ya da kısa testle bulur, o seviyeden başlar, ders bitirir, hatalarını tekrar eder, ilerlemesi kaydedilir. Bütün bunlar tek bir HTML dosyasında, internet bağlantısı olmadan çalışır.

**Kesin kurallar**
- GitHub'a hiçbir şey yükleme; commit ya da push yapma. Repodaki dosyaları yalnızca **oku**.
- Çıktı tek bir `.html` dosyası. Tarayıcıda dosya olarak (`file://`) ya da Claude uygulamasının ön izlemesinde açılır.
- Harici istek yok: CDN, Google Fonts, API, analitik yok. Yazı tipleri ve veri dosyanın içine gömülür. Tek dış bağlantı `tel:115`.
- Bütün metinler Türkçe. Ş, Ğ, İ, ı, Ö, Ü, Ç doğru görünür. Ondalık ayırıcı virgüldür ("2,5 BB").
- Gerçek para, bahis teşviki, kazanç vaadi ve kumar özendiren dil yok. 18+ notu ve sorumlu oyun bağlantısı her ekranın altında durur.

## 2. Ekran haritası

```
Karşılama → Pist seçimi → Seviye seçimi ─┬→ (ilk kez) Günlük hedef → Ana ekran
                                          └→ Kısa seviye testi → Öneri → Günlük hedef → Ana ekran
Ana ekran ─┬→ Ders (anlatım + terimler → alıştırmalar → geri bildirim → yeniden sorulanlar) → Ders sonu
           ├→ Tekrar zamanı → Ders
           ├→ Hatalarım → Tekrar oturumu → Ders sonu
           ├→ Pist sekmeleri: Cash | Turnuva | PLO (Yakında)
           └→ Profil (son 7 gün, pistler, hedef, indir, sıfırla)
Her ekranın altı → Sorumlu oyun ve gizlilik · Bu iskeletin prompt'u
```

## 3. Pistler

| Pist | Durum | Açıklama |
|---|---|---|
| **Cash** | Açık | 6 kişilik masa, 100 BB, 2,5 BB açılış, rake yok sayılır. 13 ünite. |
| **Turnuva** | Açık | Temelden başlar; stack derinliği, push/fold, ICM ve özel formatlara uzanır. 14 ünite. |
| **PLO** | **Yakında** | Seçilemez. Sekmede ve pist seçiminde "Yakında" rozeti; kendi ekranında "PLO yolu hazırlanıyor" kartı ve planlanan konu başlıkları. Sahte içerik yok. |

Cash ve Turnuva ayrı çalışma yerleridir (bkz. 0.3). XP, seri, günlük hedef ve hata defteri ortaktır.

## 4. Seviye: "seviyeni söyle, oradan başla"

**Seviye seçimi** (her pist için ayrı; ilk girişte zorunlu, sonra ana ekrandaki "Değiştir"den ya da profilden):
- 1–10 seviye seçenekleri. Her birinde grup adı ve o pistte o seviyedeki ünite adları. Grup adları: 1–2 "Yeni başlıyorum", 3–4 "Temelleri biliyorum", 5–6 "Düzenli oynuyorum", 7–8 "Deneyimliyim", 9–10 "İleri seviye". İçeriği hazır olmayan ünite "(hazırlanıyor)" ekiyle yazılır.
- Yazı alanı: 1–10 arası bir sayı geçiyorsa o seçilir. Sayı yoksa anahtar kelimeye bakılır: "hiç/yeni/başla/acemi" → 1, "temel/kural" → 3, "orta/düzenli" → 5, "deneyim" → 7, "ileri/uzman/pro" → 9.
- "Emin değilim: kısa testle bul" düğmesi (bölüm 4.2).
- Ana buton: "Seviye 5'ten başla · 3-bet ve ötesi". Ayrılma eki: 1'den, 2'den, 3'ten, 4'ten, 5'ten, 6'dan, 7'den, 8'den, 9'dan, 10'dan.
- Ekranda: "Seçtiğin seviyeden önceki dersler kilitlenmez; istediğin zaman geri dönüp çalışabilirsin."

### 4.1 Yerleştirme kuralı (kesin)

1. `başlangıçÜnitesi` = pistin ünite sırasında seviyesi **≥ N** olan ilk ünite. Yoksa son ünite.
2. `önerilenDers`: içeriği olan, tamamlanmamış ve türü "tekrar" olmayan ilk ders. Arama sırası:
   - başlangıç ünitesinden ileri;
   - yoksa başlangıçtan geriye doğru **en yakın hazır ünite**, o ünitenin **ilk** uygun dersi (son dersi ya da kontrolü değil);
   - yoksa pistin başından.
   - Hiçbiri yoksa `null` ("Hazır derslerin hepsini bitirdin").
3. Başlangıç ünitesinin içeriği yoksa ana ekranda uyarı: "Seviye N üniteleri hazırlanıyor. Şimdilik en yakın hazır dersten devam ediyorsun; yeni üniteler eklenince öneri kendiliğinden ileri kayar."
4. **Hiçbir ders kilitli değil.** Başlangıçtan önceki dersler "Seviyenle geçildi" durumundadır: tamamlanmış sayılmaz, XP vermez, ilerleme yüzdesine girmez, açılıp çalışılabilir.
5. Seviye değiştirmek tamamlanan dersleri silmez.

### 4.2 Kısa seviye testi

- **Bantlar:** pistte içeriği olan seviyeler sıralanır, ikişer atlanarak bant seçilir, son seviye her zaman banttır, en fazla 4 bant. Bugün Cash: 1, 3, 5, 7; Turnuva: 1, 3, 5, 6.
- **Sorular:** her bant için o banttan bir sonraki banda kadar olan ünitelerin "ders" ve "kontrol" derslerinden rastgele 2 soru; yalnızca seçmeli ve doğru/yanlış. En fazla 8 soru.
- **Kural:**
  - İki soru da doğruysa sonraki banda geçilir.
  - Bir yanlış varsa test durur; öneri o bandın seviyesidir.
  - Son bant da geçilirse öneri son bandın seviyesidir.
- **Geri bildirim:** sorular normal ders gibi geri bildirim gösterir.
- **Sonuç ekranı:** "Önerimiz: Seviye N", doğru sayısı, başlangıç ünitesi, "Seviye N'den başla" ve "Kendim seçeyim".
- Test XP vermez, hata defterine yazmaz, hiçbir dersi açmaz ya da kapatmaz.

### 4.3 Düğüm durumları (öncelik sırasıyla; simge + yazı, renk tek başına anlam taşımaz)

| Durum | Ne zaman | Görünüm |
|---|---|---|
| Hazırlanıyor | Dersin alıştırması yok | Kesikli çerçeve, saat; açılmaz |
| Ustalaştın | Bitti ve doğruluk ≥ ustalık oranı | Altın, taç |
| Tamamlandı | Bitti | Yeşil, tik |
| Şu anki ders | Önerilen ders | Amber, nabız |
| Seviyenle geçildi | Başlangıç ünitesinden önce | Soluk, kesikli çerçeve, atla simgesi |
| Açık | Diğerleri | Koyu yeşil, yıldız (test: kupa, tekrar: liste) |

## 5. Ekranlar

1. **Karşılama:** logo, "Poker kararlarını adım adım öğren.", "BAŞLA".
2. **Pist seçimi:** Cash, Turnuva, PLO (Yakında, devre dışı).
3. **Seviye seçimi:** bölüm 4.
4. **Günlük hedef** (yalnızca ilk kurulumda): Rahat 10 / Düzenli 30 / Yoğun 50 XP. Seçince ana ekrana geçer.
5. **Ana ekran:**
   - Üst çubuk: logo (ana ekrana döner), seri, bugünkü XP / hedef, profil.
   - Pist sekmeleri.
   - "Devam" kartı:
     - seviye rozeti, başlangıç ünitesi ve "Değiştir";
     - önerilen ders, ünite, tür, süre;
     - pist ilerleme çubuğu;
     - gerekiyorsa "hazırlanıyor" uyarısı;
     - "DEVAM ET".
   - Varsa yan yana iki kart:
     - **Tekrar zamanı:** ders adı ve nedeni;
     - **Hatalarım:** bekleyen soru sayısı.
   - Yol haritası: renkli ünite bandı ve zikzak ders düğümleri.
   - Düğüme dokununca alttan balon: durum, ünite ve tür, ders adı, en fazla 3 kazanım, alıştırma sayısı ve süre, en iyi doğruluk, "BAŞLA" ya da "TEKRAR ÇALIŞ", "Kapat". Esc kapatır.
6. **Ders:**
   - Üstte kapat düğmesi ve ilerleme çubuğu.
   - Anlatım ekranı: paragraflar (yoksa kazanımlar) ve **"Bu derste geçen terimler"** (açılır kapanır tanımlar).
   - Alıştırmalar tek tek gelir. Alttaki sabit düğme cevap yokken pasif "KONTROL ET", cevaptan sonra geri bildirim ve "DEVAM".
   - Geri bildirim kutusu:
     - sonuç: ✓ Doğru / ≈ Kabul edilebilir / ✕ Yanlış;
     - doğru değilse önerilen cevap;
     - "neden" açıklaması;
     - yanlışsa "Sık yapılan hata";
     - doğrulama gerekliyse "bilgi yaklaşıktır" notu.
   - Yanlışlar ilk tur bitince bir kez "Yeniden soruluyor" rozetiyle tekrar gelir.
   - Çıkışta sayfa içi onay kutusu (`window.confirm` yok; ön izlemede engellenebilir).
7. **Ders sonu:** tokuşma animasyonu, "Şerefe!" (ünite bittiyse "Şerefe! Ünite tamam."), XP, doğruluk, seri, hedefe kalan XP. Butonlar "SIRADAKİ: <ders>" ve "Yola dön".
8. **Hatalarım oturumu:** hata defterinden rastgele en fazla 10 soru; ders gibi akar. İlk denemede doğru bilinenler defterden düşer. Ders kaydını değiştirmez.
9. **PLO:** "PLO yolu hazırlanıyor" kartı ve planlanan başlıklar.
10. **Profil:**
    - toplam XP, seri, hedef;
    - **son 7 günün XP çubukları**;
    - pist başına seviye ve ilerleme, "Seviyeyi değiştir" ya da "Bu yolu başlat";
    - PLO "Yakında";
    - günlük hedef seçimi;
    - "İlerlemeyi indir (JSON)" ve onaylı "İlerlemeyi sıfırla".
11. **Sorumlu oyun ve gizlilik:** 18+ açıklaması; ilkeler (6 madde); uyarı işaretleri (6 madde); YEDAM ve "115'i ara" (`tel:115`); "Acil durumda 112"; gizlilik notu; "Geri dön".
12. **Prompt:** bu dosyanın içeriği HTML içinde okunur (başlık, liste, tablo ve kod biçimleriyle).

## 6. Alıştırma tipleri

| Tip | Veri | Girdi | Değerlendirme | "Önerilen" metni |
|---|---|---|---|---|
| `secmeli` | `s`, `d` sıra, `k` kabul edilebilir sıralar | A, B, C… düğmeleri; klavyede 1–9 | `d` doğru, `k` kabul, değilse yanlış | `s[d]` |
| `dogruYanlis` | `d`: true/false | "Doğru" / "Yanlış" | Eşitlik | "Doğru" / "Yanlış" |
| `sayi` | `d`, `tol`, `b` birim | Sayı alanı; Enter kontrol eder | Türkçe sayı okunur; \|girdi − d\| ≤ tol | `d` virgüllü + birim |
| `eslestirme` | `s`: [sol, sağ] | Sağ sütun karışık; önce sol sonra sağ; eşler aynı renk; tekrar dokununca bozulur | Her solun eşi aynı sağ metin | "sol → sağ" listesi |
| `siralama` | `s`: doğru sıra | Karışık liste (asla başlangıçta doğru değil), ↑ ↓ | Birebir sıra | "a → b → c" |
| `range` | `d` el adları, `s` seçilebilir evren (boşsa 169) | 13x13 matris; evren dışı pasif | Küme eşitliği | El listesi; eksikler kırmızı çerçeve |
| `spot` | `sp`, `s`, `d`, `k` | Masa + seçenekler | `secmeli` gibi | `s[d]` |

**Türkçe sayı okuma:** boşluk ve % atılır. Hem nokta hem virgül varsa noktalar binliktir. Yalnızca nokta varsa ve gruplar üçer haneliyse ("20.000") binliktir. Virgül ondalıktır. "2.5" ondalıktır.

**Spot görünümü:** rakibin eli hiçbir koşulda yok.
- Oval masa, 6 koltuk; hero altta ortada ve hero kartları koltuğunun yanında.
- Her koltukta pozisyon, stack ya da "All-in" ve bahis fişi; fold edenler soluk; BTN'de "D".
- Ortada pot ve board.
- Altında oyun türü, stack, ante, "görmek için X BB", aksiyon özeti ve spot notu (rakip aralığı "Varsayım:" diliyle).
- Bu bilgiler derleme anında `replay()` ile hesaplanır; tarayıcıda poker motoru yoktur.

## 7. Puan, seri, hedef

- **XP:** 10 × (ilk denemede doğru ya da kabul) + 20. Yeniden sorulan soru XP vermez. Seviye testi XP vermez.
- **Doğruluk:** ilk denemede doğru ya da kabul / alıştırma sayısı.
- **Ustalık:** doğruluk ≥ dersin `ustalik.oran` değeri (varsayılan 0,8); bir kez ustalaşan ders ustalaşmış kalır; en iyi doğruluk saklanır.
- **Seri:** gün başına bir kez; dün ders bitirildiyse +1, bugün zaten bitirildiyse değişmez, değilse 1. Gün sınırı yerel saattir.
- **Günlük hedef:** 10 / 30 / 50 XP.
- **Son 7 gün:** gün başına toplam XP.
- **Hata defteri:** ilk turda yanlış cevaplanan soru `{ders, alıştırma sırası}` olarak eklenir (tekrarsız, en fazla 60, en eskisi düşer). Hatalarım oturumunda ilk denemede doğru bilinen düşer.
- **Tekrar zamanı:** pistte ustalaşılmamış en düşük doğruluklu ders; yoksa 7 günden eski en eski ders.
- **Yasak:** can/kalp, rozet, liderlik tablosu, sandık, çarpan, rastgele ödül, bildirim, geri sayım, suçlayıcı ya da kayıp vurgulayan dil. Seri metni: "Seri kopsa da hiçbir şey kaybolmaz; bugün bir ders seriyi yeniden başlatır."

## 8. Veri

### 8.1 Kaynak (salt okunur)

- `src/data/mufredat.json`: pistler, üniteler (`kimlik, baslik, seviye, renk, ozet, dersler`), dersler (`kimlik, baslik, tur, sureDk, kazanimlar, anlatim, terimler, ustalik, alistirmalar`).
- `src/data/glossary.ts`: derslerde geçen terimlerin tanımları.
- `src/data/hands.ts`, `src/data/drills.json`: spot alıştırmalarının bağlandığı spotlar.

### 8.2 Derleme (repo dışında, ör. scratchpad'de)

1. `mufredat.json` oku.
2. Spotlar için `replay()` ile koltuk stack ve bahislerini, potu, call miktarını, board'u ve aksiyon özetini hesapla.
3. Derslerde geçen terimlerin tanımlarını `glossary.ts`'ten al.
4. Kısa alan adlarıyla tek bir JSON üret:
   - Ünite: `k, b, s, r, o, d[]`.
   - Ders: `k, b, t, dk, te, kz, an, us, al[]`.
   - Alıştırma: `t, q, s, d, tol, b, k, v, n, y, sp`.
   - Spot: `ti, g, he, no, hp, st, ac, pot, tc, se, bd, an`.
   - Sözlük: `{terim: tanım}`.
5. Metin temizliği (bölüm 8.4).
6. JSON'u `<script type="application/json">` içine göm (`</` → `<\/`). Prompt'u da bir JS dizgesi olarak göm.
7. Yazı tiplerini base64 göm: Fraunces başlık, Manrope gövde; latin ve Türkçe alt kümeleri `unicode-range` ile ayrı.

### 8.3 İçerik durumu (iskeletin yapıldığı an)

- Dolu üniteler: o1–o4, c5–c10, t1–t6. Toplam 130 ders, 1.450 alıştırma, 83 spot, 152 terim.
- Boş üniteler: c11–c13, t7–t10. Yolda görünürler; dersleri "Hazırlanıyor" durumundadır.

### 8.4 Metin temizliği kuralları

| Kaynak metin | İskelette |
|---|---|
| `c5-d4'te`, `(o3-d4)` gibi iç ders kodları | `“Ders adı” dersinde`, `(“Ders adı” dersi)`. Ekler: -de/-te → dersinde, -e/-a/-ye/-ya → dersine, -den/-ten → dersinden, -i/-ı/-u/-ü → dersini |
| `sitenin Range aracındaki yaklaşık çalışma aralıkları` | `Cheers'ın yaklaşık çalışma aralıkları` |
| `(src/data/ranges.json)` | silinir |
| `sözlükteki push/fold sınırının` | `push/fold tanımındaki sınırın` |
| `sitedeki spotlarda` | `derslerdeki spotlarda` |
| `sitenin`, `Sitenin` | `Cheers'ın` |

Gerçek üründe bu düzeltmeler kaynak içerik dosyalarına (`scripts/mufredat/icerik/*.json`) işlenir; iskelette derleme anında uygulanır.

## 9. Kayıt

- Anahtar: `localStorage["cheers-iskelet:v1"]`.
- Şema:
  ```
  { v:1, pist, seviye:{cash, turnuva},
    ders:{ [dersKimliği]: {durum:"tamam"|"usta", en, t} },
    xp, seri, sonGun, gun:{tarih, xp}, gunler:{ [tarih]: xp },
    hedef, hedefSecildi, hata:[{d, i}] }
  ```
- Okuma ve yazma `try/catch` içinde yapılır. Sürüm ya da tür uyuşmazsa boş kayıtla başlanır; eksik yeni alanlar varsayılanla doldurulur.
- localStorage erişilemezse bellekte çalışılır.

## 10. Tasarım

- **Renkler:** `--bg #0b0e0d`, `--surface #141a17`, `--surface-2 #1b221e`, `--line #2a332e`, `--ink #f3ede0`, `--muted #a8a291`, `--accent #e0a526`, `--accent-text #f0bc4c`, `--foam #f6ebd0`, `--danger #f0715a`, `--ok #5fd497`, `--felt #0f3b2b`. Ünite bandı ünitenin kendi rengini kullanır.
- **Yazı:** Fraunces başlık, Manrope gövde. Bölüm etiketleri Fraunces italik ve amber. Sayılarda eşit genişlikli rakam.
- **Yerleşim:** mobil öncelikli, en fazla 540 px, masaüstünde ortalı. Ders ekranında birincil buton altta sabit.
- **Logo:** iki bira bardağı tokuşuyor; ders sonunda bir kez tokuşma.
- Şablon alışkanlıklarından kaçın: büyük harfli etiket yığını, gradient yıkama, kayarak beliren bölümler.

## 11. Erişilebilirlik

- Gerçek `<button>`. Dokunma alanı ≥ 44 px (range matrisi istisna, ≥ 24 px). Odak halkası görünür.
- Ekran açılışında odak başlığa ya da soruya gider; eşleştirme, sıralama ve range'de yeniden çizimden sonra odak aynı düğmede kalır.
- Klavye: 1–9 seçenek, Enter kontrol ve devam, Esc çıkış.
- Rol ve davranışlar:
  - sekmeler `tablist`;
  - seviye ve hedef `radiogroup`;
  - balon ve onay `dialog` / `alertdialog`;
  - geri bildirim `aria-live`;
  - spot masası ve haftalık grafik `role="img"` ve açıklama.
- `prefers-reduced-motion` açıkken animasyonlar kapanır.

## 12. Kabul ölçütleri

Playwright ile 390x844 ve 1366x900'de sınanır. Hepsi sağlanmadan iskelet bitmiş sayılmaz.

1. Dosya `file://` ile açılır; konsol hatası yok; ağ isteği yok; yatay taşma yok.
2. Karşılama → pist seçimi; PLO devre dışı ve "Yakında".
3. Cash'te yazı alanına "orta seviyedeyim" yazılınca seviye 5; buton "Seviye 5'ten başla · 3-bet ve ötesi". İlk kurulumda günlük hedef adımı gelir.
4. Ana ekranda önerilen ders "3-bet nedir, neden yapılır"; önceki dersler "Seviyenle geçildi"; boş ünitelerin dersleri "Hazırlanıyor".
5. **Cash seviye 9 seçilince öneri "Deste ve kartlar" değildir**; en yakın hazır ünitenin ilk dersidir (bugün "Value ve blöf" ünitesinden "Value bet") ve "hazırlanıyor" uyarısı görünür. Turnuva seviye 8'de öneri "All-in'e call" ünitesinin ilk dersidir.
6. "Seviyenle geçildi" düğümü açılınca BAŞLA görünür ve ders açılır.
7. Ders anlatımla başlar ve terim tanımları açılır kapanır. Bilerek yanlış verilen soru "Yeniden soruluyor" diye tekrar gelir. "Şerefe!" ekranında XP = 10 × ilk doğru + 20.
8. O yanlış soru hata defterine girer; ana ekranda "Hatalarım: 1 soru bekliyor". Hatalarım oturumunda doğru bilinince defter boşalır ve kart kaybolur.
9. Doğruluğu ustalık oranının altında bitirilen ders "Tekrar zamanı" kartında görünür.
10. Kısa seviye testi:
    - en fazla 8 soru sorar;
    - bilinen bantlarda ilerler, bilinemeyen bantta durur;
    - "Önerimiz: Seviye N" der;
    - "Seviye N'den başla" seçilince o seviye kaydedilir.
11. Yenileme sonrası pist, seviye, XP, ders kaydı, hata defteri ve hedef korunur.
12. Turnuva sekmesine ilk geçişte seviye seçimi; seviye 1'de öneri "Deste ve kartlar". PLO sekmesi "hazırlanıyor" kartı.
13. Yedi alıştırma tipi doğru ve yanlış cevapta doğru geri bildirimi verir. Spotta rakip kartı yok.
14. Görünen hiçbir metinde iç ders kodu, "null", "Range aracı", "sitenin" ya da dosya yolu geçmez.
15. Klavyeyle bir soru 1–9 ve Enter ile cevaplanır; Esc çıkış onayını açar.
16. Profilde son 7 gün grafiği bugünkü XP'yi gösterir. Sıfırlama onaydan sonra karşılamaya döner.
17. Her ekranın altından "Sorumlu oyun ve gizlilik" ve "Bu iskeletin prompt'u" açılır; sorumlu oyun ekranında 115 bağlantısı vardır.

## 13. Kapsam dışı ve sonraki adımlar

**İskelette yok:**
- PLO içeriği ve boş ünitelerin içeriği.
- Hesap ve senkronizasyon, yapay zeka koçu, ses, bildirim.
- Gerçek aralıklı tekrar algoritması (iskeletteki "Tekrar zamanı" basit kurala dayanır).

**Sonraki adımlar:**
1. Boş üniteler (c11–c13, t7–t10): aynı Onay Ajanı denetimiyle yazılır. Bölüm 8.4'teki temizlik kaynak dosyalara işlenir.
2. Gerçek ürüne taşıma:
   - bölüm 0.4'teki dosyaları sil;
   - `/ogren`'i ana deneyim yap ve kökten yönlendir;
   - silinen adreslerin (`/alistirma`, `/range`, `/araclar`, `/sozluk`, `/blog`, `/cash`, `/turnuva`, `/yapay-zeka`) yönlendirmesine karar ver;
   - eski `pd-…` ve `cheers:ogren:v1` kayıtlarından aktarım yaz.
3. Aralıklı tekrarı kalibre et: hata defterindeki soruları 1, 3 ve 7 günlük aralıklarla sor.
4. PLO müfredatı: ayrı pist ve ayrı seviye ölçeği.
5. Çevrimdışı kullanım (PWA) ve ana ekrana ekleme.
