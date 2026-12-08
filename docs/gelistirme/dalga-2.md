# Dalga 2 · Kilitsiz yol ve seviye (S4, S6)

Tarih: 2026-12-08. Plan: [03-plan.md](03-plan.md) S4, S6. Kurallar: iskelet [`referans/cheers-iskelet.html`](referans/cheers-iskelet.html) §4 ve §12. Taban: Dalga 0+1 birleştirmesi (`c32e128`); görsel karşılaştırmada Dalga 1 "sonra" görüntüleri ([`ekran/dalga-1/sonra/`](ekran/dalga-1/sonra/)) ve canlı taban ([`ekran/once/`](ekran/once/)) kullanıldı.

Yayınlandığında kullanıcı şunları görür:

- Yolda kilit yok; her derse girilebiliyor.
- Yeni kullanıcı sırayla karşılama, pist, seviye ve günlük hedef adımlarından geçiyor.
- Seviyesini yazıyor ya da seçiyor; isterse en fazla 8 soruluk kısa testle seviyesini buluyor.
- Ana ekranda seviyesine uygun ders öneriliyor.
- Ders sonunda tek dokunuşla sıradaki derse geçiyor.
- Uzun çalışınca nazik bir mola notu görüyor.
- v1 kaydı olan kullanıcı ilerlemesini aynen görüyor. Kayıt yeni `cheers:ogren:v2` anahtarına geçiyor ve v1'e hiç yazılmıyor.

## 1. Yapılanlar

### S4 · Kilitsiz yol

- `dersDurumu` artık `"kilitli"` döndürmüyor ve tür listesinde de yok. Durumlar sırayla şöyle belirleniyor: `yakinda`, `usta`/`tamam`, `devam`, `gecildi` (S6), `acik`. `acilabilir`, "yakında" olmayan her ders için doğru.
- `DersEkrani` artık kilit engeli göstermiyor. Engel ekranı yalnızca "yakında" için kaldı (saat simgesiyle). `Simge.tsx`'teki kilit yolu silindi.
- Ünite sonu testi:
  - Adı "Ünite sonu testi".
  - `oturumUygula` testten sonra yalnızca testin kendi kaydını değiştiriyor; geçince yalnızca o kayıt `tamam` oluyor.
  - `yol.ts`'teki `testKapsami` silindi.
  - "Teste gir, ileri atla" ve "testle açıldı" metinleri derlemede yok.
- Önkoşul öneri satırı balonda şöyle görünüyor: "Bu ders “X” dersine dayanıyor; önce ona bakmak isteyebilirsin." Birden çok önkoşul varsa satır "onlara" diyor. BAŞLA birincil kalıyor.
- Eski kayıttaki `testle: true` dersler `tamam` kalıyor; balonda "testle geçildi" yazıyor.

### S6 · Seviye, yerleştirme, karşılama, sıradaki ders, mola

**Kayıt v2 (`src/lib/ogren/ilerleme.ts`, `depo.ts`)**

- Şema: plandaki alanlar (`kurulum`, `seviye`, `hata`, `tekrar`, `oturum`) ve buna ek olarak `oturum.son` (bkz. Kararlar).
- v1'den v2'ye geçiş saf bir fonksiyon (`v1denV2`):
  - `kurulum.tamam`, tamamlanmış ders varsa doğru.
  - `seviye` iki pist için de `null`.
  - `hata`, v1 `yanlis` listelerinden alınan en yeni 60 kayıt.
  - `tekrar`, tamam dersler için `kutu 0, vade = gün + 1`.
  - `oturum: null`.
- `depoYukle` öncelik sırası: geçerli v2, sonra v1'den geçiş, sonra boş durum. Bozuk v2 `:yedek` anahtarına kopyalanıyor ve v1'den yeniden geçiş deneniyor.
- `cheers:ogren:v1` yalnızca okunuyor (`getItem`). `pd-*` anahtarlarına hiç dokunulmuyor. Bunu vitest'te sahte depo ile bayt bayt doğruladım.

**Seviye ve yerleştirme**

- `seviyeOku` serbest metni seviyeye çeviriyor: "orta seviyedeyim" → 5, "7", "seviye 3" gibi.
- `seviyeden` ayrılma ekini üretiyor (iskelet §4 tablosu: 1'den, 2'den, 3'ten…).
- `baslangicSirasi` başlangıç ünitesini veriyor: seviyesi N veya üstü olan ilk ünite.
- `yerlestir` öneriyi buluyor:
  - Önce başlangıç ünitesinden ileri doğru, içeriği hazır ve tamam olmayan ilk zorunlu ders.
  - Yoksa en yakın önceki hazır ünitenin ilk dersi; bu durumda "hazırlanıyor" uyarısı çıkıyor.
  - O da yoksa pistin başı.
- Başlangıç ünitesinden önceki dersler `gecildi` durumunda:
  - Görünüm: soluk, kesikli çerçeve, `merdiven` simgesi, "Seviyenle geçildi" yazısı.
  - Bu dersler XP ve ilerleme yüzdesine girmiyor; BAŞLA ile açılıyorlar.

**Kısa test (`KisaTestEkrani`, `?adim=test&pist=`)**

- Bantlar: Cash 1/3/5/7, Turnuva 1/3/5/6.
- Her banttan 2 seçmeli ya da doğru/yanlış soru geliyor. Seçim tohumlu (mulberry32 + FNV).
- En fazla 8 soru soruluyor. Bant geçildikçe test ilerliyor, ilk yanlışta duruyor.
- Sonuç "Önerimiz: Seviye N". "Seviye N'den başla" seviyeyi kaydediyor; "Kendim seçeyim" seviye ekranına dönüyor.
- XP, hata defteri ve ders kaydı değişmiyor. Esc testi kapatıyor.

**Kurulum ekranları (yeni `src/app/ogren/Kurulum.tsx`)**

- Karşılama (CheersMark/TokusanIsaret kartı).
- Pist seçimi: Cash, Turnuva, ve devre dışı PLO kartı ("Yakında" `.tag`).
- Seviye ekranı:
  - Yazı alanı ve `aria-live` ipucu.
  - "Emin değilim: kısa testle bul (en fazla 8 soru)" bağlantısı.
  - `role="radiogroup"` içinde 10 `og-secenek` (grup adı ve ünite adları; hazır olmayanlar "(hazırlanıyor)").
  - Buton metni: "Seviye N'den başla · <başlangıç ünitesi>".
- Hedef adımı: 1/2/3 ders (Rahat, Düzenli, Yoğun), ardından "YOLA BAŞLA".
- Bu ekranlarda yalnızca mevcut sınıflar kullanıldı: `.card`, `.og-secenek`, `.field`, `.label`, `.tag`, `.btn*`, `.eyebrow`, `.h1`, `.lead`, `.link`.

**Ana ekran, harita, profil**

- Pist kartının "Sıradaki" satırı artık `yerlestir` önerisini gösteriyor. Öneri hazırlanmayan bir seviyeden geliyorsa kartta "Seviye N üniteleri hazırlanıyor; en yakın hazır dersten devam." yazıyor.
- Seviyesi seçilmemiş ve ilerlemesi olmayan pistin kartı seviye adımına götürüyor.
- Harita başlığı:
  - "Seviye seç" ya da "Seviyeyi değiştir" bağlantısı.
  - Hazırlanmayan seviyede "Seviye N üniteleri hazırlanıyor…" uyarısı.
- Profildeki her pist kutusunda "Seviye seç" ya da "Seviyeyi değiştir" bağlantısı var.

**Ders sonu**

- Birincil buton "SIRADAKİ: <önerilen>", ikincil "Yola dön".
- Öneri yoksa yalnızca "Yola dön" var ve o birincil.
- Mola notu "Biraz ara vermek iyi gelebilir." şu iki durumda çıkıyor: aynı oturumda 4. dersin sonunda, ya da oturum başlangıcından 25 dakika sonra.

**CSS**

- `ogren.css`'e yalnızca bir kural eklendi: `[data-durum="gecildi"] { border-style: dashed; }`. Bu kural "yakında"nın kesikli çerçeve dilini kullanıyor.
- Yeni renk, yazı tipi, gölge ya da yeni CSS dosyası yok.

## 2. Kararlar (plan ve iskelette açık olmayan noktalar)

1. **Öneriye testler ve tekrar dersleri girmiyor.** Aday yalnızca zorunlu ve içeriği hazır dersler ile kontrol dersleri. Seviyesi `null` olan kullanıcı için öneri, pistin ilk bitmemiş dersi; bu Dalga 1'deki "sıradaki" davranışının aynısı. Mevcut kullanıcının ekranı bu yüzden değişmiyor (`ogren-kayitli` %0,00).
2. **`oturum.son` alanı ve 30 dakikalık oturum aralığı.** Plandaki `oturum` şeması `{ gun, basla, ders }`. "Art arda" ifadesini ölçebilmek için son ders zamanını (`son`) ekledim. Yeni oturum şu durumlarda başlıyor: gün değişince, iki ders arasında 30 dakikadan fazla boşluk olunca, ya da saat `basla` değerinden geri gidince. Mola kuralı: `ders ≥ 4` ya da `şimdi − basla ≥ 25 dk`.
3. **"Değiştir" harita başlığında ve profilde.** Ana ekrandaki pist kartının tamamı haritaya giden bir bağlantı, bu yüzden içine ikinci bir bağlantı konamıyor (iç içe etkileşim, axe). Plandaki "seviye rozeti `.tag` + Değiştir" bu nedenle harita başlığına ("Seviye seç" / "Seviyeyi değiştir") ve profile taşındı. Kartın "Sıradaki" satırı seviyeye göre değişiyor.
4. **Önkoşul satırı süzülüyor.** Önkoşul "Seviyenle geçildi" durumundaysa öneri satırında gösterilmiyor; seviyesini söyleyen kullanıcıya temel dersleri önermemek için. Satır tamam ve usta derslerde de gösterilmiyor. Metindeki tırnaklar tipografik “ ”.
5. **PLO kartı yalnızca pist seçiminde** var, devre dışı ve "Yakında". Ana ekrana ve haritaya PLO eklenmedi.
6. **Bozuk kayıt notu yalnızca boş başlangıçta** gösteriliyor. v1'den başarılı geçiş olduysa kullanıcıya bir şey söylemeye gerek yok; yedek yine de `:yedek` anahtarına alınıyor.
7. **Sıfırla, v2'ye boş durum yazıyor** ve anahtarı silmiyor. Anahtar silinseydi bir sonraki açılışta v1 yeniden geçirilir ve sıfırlama geri alınmış olurdu. v1'e yine dokunulmuyor.
8. **`kurulumGerekli` kuralı:** `!kurulum.tamam` ve hiç tamam ders yok. Doğrudan bağlantıyla ders bitirmiş birini karşılamaya geri göndermemek için.
9. **Seviye seçilmiş ama hedef adımı bitmemişse** `/ogren/` hedef adımını açıyor. Kurulum yarıda kalınca baştan başlanmıyor.
10. **`gecildi` yalnızca harita bağlamında hesaplanıyor.** `dersDurumu` bu durumu yalnızca pist verilince ve o pistin seviyesi seçiliyse döndürüyor. Ders ekranı ve profil eskisi gibi çalışıyor.
11. **Derleme komutu:** `npm run build` (turbopack) bu çalışma kopyasında sembolik bağlı `node_modules`'ü çözemiyor. Statik derleme planın kendi komutuyla yapıldı: `STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npx next build --webpack`. Bu, koddan değil ortamdan kaynaklanan bir durum.
12. **v2 geri alınırsa v2 dönemindeki ilerleme kaybolur** (plan §Riskler). v1 hiç değişmediği için kullanıcı en fazla geçişten sonraki ilerlemesini kaybeder.

## 3. Kabul ölçütleri

Tarayıcı betiği: Playwright, statik derleme (`out/`, `/cheers` taban yolu), iki boyut (390x844, 1440x900). **166/166 ölçüm geçti.** Sonuç dökümü yalnızca yerelde; görüntüler [`ekran/dalga-2/`](ekran/dalga-2/) klasöründe.

| Ölçüt | Sonuç | Nasıl |
|---|---|---|
| S4/1 hiçbir ders kilitli değil, iskelet dersler `yakinda` | GEÇTİ | vitest (boş kayıtla 187 ders) + haritada `data-durum` kümesinde `kilitli` yok |
| S4/2 boş kayıtla `?ders=c9-d1` açılıyor, "kilitli" metni yok | GEÇTİ | tarayıcı; `out/` içinde "kilitli" geçmiyor (yalnızca "kilitlenmez") |
| S4/3 "Ünite sonu testi"; test yalnızca kendi kaydını değiştiriyor; "Teste gir, ileri atla" yok | GEÇTİ | vitest (`oturumUygula` geçme ve kalma) + tarayıcı (`o2-t`) |
| S4/4 önkoşul satırı, BAŞLA birincil | GEÇTİ | tarayıcı (`o1-d2` balonu) + vitest |
| S4/5 `testle: true` tamam kalıyor, "testle geçildi" | GEÇTİ | vitest + tarayıcı (v1 tohumunda `c5-d3`) |
| S6/1 karşılama, pist, seviye, hedef akışı; kayıtlı kullanıcı doğrudan ana ekranda | GEÇTİ | tarayıcı (tam akış + v1 kullanıcısı) |
| S6/2 radiogroup 10 seçenek, "(hazırlanıyor)", "orta seviyedeyim" → 5, "Seviye 5'ten başla · 3-bet ve ötesi", ayrılma ekleri | GEÇTİ | tarayıcı + vitest (10 seviye) |
| S6/3 Cash 5 → "3-bet nedir, neden yapılır"; Cash 9 → "Value bet" (c10-d1) + "Seviye 9 üniteleri hazırlanıyor"; Turnuva 8 → t6 ilk dersi ("Fiyat: gereken equity") | GEÇTİ | vitest + tarayıcı (ana ekran ve harita) |
| S6/4 geçildi: soluk, kesikli, merdiven, "Seviyenle geçildi"; ilerleme yüzdesine girmiyor; BAŞLA ile açılıyor | GEÇTİ | tarayıcı (Cash 5'te `o1-d1`, %0 tamamlandı) + vitest |
| S6/5 kısa test: en fazla 8 soru, yanlışta duruyor (2 soru → Seviye 1), hepsi doğru (8 soru → Seviye 7), kaydediyor, XP/hata/ders yok | GEÇTİ | tarayıcı + vitest (tohum, bant kuralı) |
| S6/6 "SIRADAKİ: <önerilen>" birincil + "Yola dön"; öneri yoksa yalnızca "Yola dön"; SIRADAKİ sonraki dersi açıyor | GEÇTİ | tarayıcı |
| S6/7 mola notu: art arda 4. derste (ilk üçte yok) ve oturum 26 dakikayken; iki buton aynı | GEÇTİ | tarayıcı + vitest (saat enjekteli) |
| S6/8 v1 kullanıcısı XP, seri ve tamam dersleri görüyor; ders bitirince v2'ye yazılıyor; `cheers:ogren:v1` ve `pd-cevaplar` bayt bayt aynı | GEÇTİ | tarayıcı + vitest (sahte depo) |
| Bozuk v2 → `:yedek`, v1'den geçiş, v1 aynı | GEÇTİ | tarayıcı + vitest (6 bozuk tür) |
| Sıfırla → v2 boş, v1 aynı, `/ogren/` karşılama | GEÇTİ | tarayıcı |
| Yenilemede seviye, hedef ve kurulum korunuyor | GEÇTİ | tarayıcı |
| Yalnızca klavyeyle kurulum (Tab, Enter, ok tuşları; Turnuva seviye 4) | GEÇTİ | tarayıcı |

## 4. Kapılar

| Kapı | Sonuç |
|---|---|
| `npx tsc --noEmit` | temiz |
| `npx vitest run` | **788/788**, 10 dosya (Dalga 1: 748/9). Yeni dosya `seviye.test.ts`; `ilerleme.test.ts`'teki kilit testleri ters çevrildi |
| Statik derleme (`STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npx next build --webpack`) | yeşil |
| `node scripts/baglanti-tara.mjs out` | 24 sayfa, 213 iç bağlantı, 0 hata |
| axe-core 4.10.3 (wcag2a/aa, wcag21a/aa), iki boyut | **0 ihlal**. Ölçülen ekranlar: karşılama, pist, seviye, hedef, ana ekran, harita + geçildi balonu, harita + önkoşul balonu, harita Cash 9, kısa test (giriş, soru, sonuç), ders sonu (sıradaki + mola), profil |
| Konsol hatası (iki boyut, bütün akış) | 0 |
| Yatay taşma | 0 |
| 44 px altı etkileşimli öğe (yeni ekranlar) | 0 |
| `scripts/mufredat/icerik/*.json`, `src/data/mufredat.json` | dokunulmadı |

## 5. Görsel regresyon

Yöntem Dalga 1'deki ile aynı: aynı betik ve tohum. Ölçülen değer, herhangi bir kanalda 16'dan büyük fark olan piksellerin oranı; karşılaştırma Dalga 1 "sonra" görüntülerine karşı yapıldı. Değişen ekranların "sonra" görüntüleri [`ekran/dalga-2/sonra/`](ekran/dalga-2/sonra/) klasöründe.

| Ekran | 390 | 1440 | Fark nerede | Değerlendirme |
|---|---|---|---|---|
| ders-giris, ders-soru-sayi, ders-geri-bildirim-yanlis, ders-cikis-onayi, ders-spot, ders-range, tekrar-giris | %0,00 | %0,00 | yok | aynı |
| ogren-kayitli (v1'den geçen kullanıcı) | %0,00 | %0,00 | yok | aynı (karar 1) |
| 404, gizlilik, sorumlu-oyun | %0,00 | %0,00 | yok | aynı |
| ders-sonu | %13,01 | %5,55 | alt buton alanı | beklenen (S6/6: SIRADAKİ + Yola dön) |
| ogren (boş kayıt) | %25,18 | %11,91 | içerik | beklenen (S6/1: karşılama) |
| ogren-cash, ogren-turnuva, ogren-balon-kilitli | %10,15–10,52 | %3,85–4,18 | düğümler, başlık bağlantısı, balon | beklenen (S4: kilit simgeleri ve kilit balonu kalktı; "Seviye seç") |
| ogren-cash-kayitli | %12,03 | %6,39 | düğümler, başlık | beklenen (S4: kilitler kalktı) |
| profil, profil-kayitli | %4,62 / %4,48 | %1,67 / %1,76 | pist kutuları | beklenen ("Seviye seç" bağlantısı) |

Canlı tabana ([`ekran/once/`](ekran/once/)) karşı `ogren-kayitli` farkı %0,97 / %0,70; bu, Dalga 1'deki farkla aynı.

Yeni ekranlar ([`ekran/dalga-2/`](ekran/dalga-2/), 390 ve 1440):

- `karsilama`, `kurulum-pist`, `kurulum-seviye`, `kurulum-hedef`
- `ana-seviye5`, `ana-cash9-turnuva8`
- `harita-gecildi-balon`, `harita-onkosul-balon`, `harita-cash9`
- `kisa-test-giris`, `kisa-test-soru`, `kisa-test-sonuc`
- `ders-sonu-siradaki-mola`
- `profil`

## 6. Bilinen sınırlar ve açık işler

- **Kısa testin soru havuzu küçük.** Her banttan 2 soru geliyor, yalnızca seçmeli ve doğru/yanlış tipinde ve yalnızca içeriği hazır derslerden. İçerik geldikçe havuz kendiliğinden büyüyecek.
- **Kısa testin önerebileceği en yüksek seviye bantlarla sınırlı** (Cash 1/3/5/7, Turnuva 1/3/5/6; plan ve iskelet böyle). Daha yüksek seviyeler yalnızca elle seçilebiliyor.
- **`DersEkrani` `mod="yerlestirme"`** ayrı bir mod olarak yazılmadı. Kısa test, aynı bileşenleri (`AlistirmaGirisi`, `GeriBildirim`) kullanan ayrı bir `KisaTestEkrani` bileşeni. Davranış plandaki gibi.
- **`hata` ve `tekrar` alanları** v1'den dolduruluyor (plan §S6 geçiş kuralları), ama arayüzde kullanılmıyor; S7 ve S8 için hazır.
- **Mola notu yalnızca ders sonunda** görünüyor (plan böyle). Ana ekranda gösterilmiyor.
- **Gerçek ekran okuyucuyla deneme yapılmadı.** Ölçümler axe ve DOM ile yapıldı. Radiogroup yerel `input type=radio` olduğu için ok tuşu davranışı tarayıcıdan geliyor.
- **Görsel karar gerektiren her şey** canlı sınıflarla çözüldü. Seviye rozeti `.tag` ana ekran kartına konmadı (karar 3); bunu tasarım onayı isteyen bir nokta olarak not ediyorum.

## 7. Commit'ler

- `ad66fd1` S4 kilitsiz yol, kayıt v2, seviye ve yerleştirme mantığı, kurulum ekranları (S6).
- `7b7669e` seviye, yerleştirme, kısa test, mola ve kayıt geçişi testleri.
- `ad4bbd0` ders bitirmiş kullanıcı karşılamaya itilmiyor (`kurulumGerekli`).
- (bu belge ile) rapor ve ekran görüntüleri.

Geri alma: S4 ile S6 aynı kod commit'inde (`ad66fd1`), çünkü v2 şeması ve `dersDurumu` iç içe. `git revert` ile üç commit birlikte geri alınmalı. v1 kaydı değişmediği için eski sürüm v1'den çalışmaya devam eder (karar 12).

## 8. Onay Ajanı

Kararı koordinatör, bağımsız Onay Ajanı ile verecek; bu belge yazılırken henüz bir karar yok.
