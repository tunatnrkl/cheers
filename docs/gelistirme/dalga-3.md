# Dalga 3 · Öğrenme döngüsü (S7, S8, S9, S14)

Tarih: 2026-12-09. Plan: [03-plan.md](03-plan.md) S7, S8, S9, S14. Davranış referansı: iskelet [`referans/cheers-iskelet.html`](referans/cheers-iskelet.html) (hata defteri, "Tekrar zamanı" kartı, klavye bölümü) ve §12/7–9, §12/15. Taban: Dalga 2 birleştirmesi (`8bcd667`); görsel karşılaştırma Dalga 2 "sonra" görüntülerine karşı.

Yayınlandığında kullanıcı şunları görür:

- Derste ilk denemede yanlış yaptığı sorular **Hatalarım** defterine giriyor. Ana ekranda "Hatalarım: N soru bekliyor" kartı çıkıyor; "Hatalarımı çöz" en fazla 10 soruluk bir oturum açıyor. İlk denemede doğru bilinen soru defterden düşüyor; defter boşalınca kart kayboluyor.
- Biten her ders 1 → 3 → 7 → 21 günlük aralıklarla **Tekrar zamanı** kartına geliyor. Kart vadesi gelmiş en fazla iki dersi, her birinin altında neden satırıyla gösteriyor ("Doğruluk %60; ustalık %80" ya da "3 gündür bakılmadı").
- Ders sorusunda, cevabı kontrol etmeden önce **Anlatıma bak** düğmesi dersin anlatımını alttaki panelde açıyor.
- **Klavye:** 1–9 seçeneği seçiyor (doğru/yanlışta 1 = Doğru, 2 = Yanlış), Enter kontrol ediyor ve devam ettiriyor, Esc cevaptan sonra çıkış onayını açıyor. Ders girişinde bunu anlatan bir satır var.

## 1. Yapılanlar

### S7 · Hatalarım

- `ilerleme.ts`:
  - `hataGuncelle`: oturumun ilk denemelerinde yanlış olan soruyu ekliyor (tekrarsız, gün kaydıyla). Anlatıma bakmadan doğru bilinen soruyu düşürüyor. Liste 60'ı aşınca en eski günün kaydı düşüyor. v1 geçişi listeyi yeniden eskiye sıralı yazdığı için sıradan bağımsız çalışıyor.
  - `gecerliHatalar`: müfredatta artık olmayan ders ya da alıştırma kimliğini yok sayıyor. Kart sayısı ve oturum bunu kullanıyor.
  - `hataOturumu`: defterden tohumla karıştırılmış en fazla 10 soru seçiyor.
  - `oturumUygula`, `mod: "hata"`: ders kayıtları, ustalık penceresi ve tekrar kutusu değişmiyor. XP her ilk doğru için 10, bitirme için 20. Seri ve günlük sayaç diğer oturumlar gibi işleniyor.
  - Defter yazımı ders, tekrar ve ünite sonu testi oturumlarının sonunda `oturumUygula` içinde yapılıyor. Çıkış onayıyla bırakılan oturum ("cevaplar kaydedilmez") deftere de yazılmıyor.
- `DersEkrani.tsx`:
  - `YENIDEN_EN_FAZLA = 1`. Yanlış soru ders sonunda bir kez yeniden soruluyor (S7/4).
  - Yeni `HataEkrani` var: sahte bir "tekrar" dersiyle (`_hata`) aynı oturum bileşenini kullanıyor. Defter boşsa "Defterinde bekleyen soru yok" engel ekranı çıkıyor.
  - Ders sonunda nötr satırlar var: "Yanlış yaptığın N soru Hatalarım'a eklendi; istediğin zaman yeniden çözebilirsin." Hatalarım oturumunun sonunda: "N soru Hatalarım'dan düştü. / Hatalarım'da M soru bekliyor." ya da "…bekleyen soru kalmadı."
- `OgrenYol.tsx`: `/ogren?mod=hata` Hatalarım oturumunu açıyor. `veri.ts`: `ogrenAdresi` artık `mod: "hata"` kabul ediyor.
- Kısa seviye testi deftere yazmıyor; zaten `oturumUygula` çağırmıyor.

### S8 · Tekrar zamanı (1–3–7)

- `ARALIK = [1, 3, 7, 21, 21]`: kutu k'deki dersin vadesi ARALIK[k] gün sonra. Kutu 4, 21 günde kalıyor.
- Kutu güncellemesi:
  - İlk tamamlamada ders ve ünite kontrolü kutu 0'a giriyor, vadesi ertesi gün.
  - Tekrar oturumunda doğruluk ustalık oranına ulaşırsa kutu bir artıyor ve vade bir sonraki aralığa kayıyor (`tekrarGuncelle`).
  - Doğruluk ustalık oranının altında kalırsa kutu 0'a dönüyor ve vade ertesi gün.
  - Ünite sonu testi ve tekrar düğümü kutuya girmiyor.
- `tekrarKaydi`: tekrar kaydı olmayan ama tamamlanmış dersi kutu 0 sayıyor; vadesi son görülme gününün ertesi günü. Dalga 2 döneminde bitirilen dersler böylece kaybolmuyor (bkz. Kararlar).
- `tekrarVadeleri` vadesi gelmiş en fazla iki dersi veriyor:
  - Sıralama: en zayıf olan önce, sonra vadesi en eski olan.
  - Neden satırı: "Doğruluk %X; ustalık %Y", "N gündür bakılmadı", "Dün çalışıldı; ilk tekrar zamanı" ya da "Tekrar zamanı geldi".
  - Metinde "gecikti" dili yok. Kartta kırmızı yok.
- `tekrarOner` kaldırıldı. `sonTekrar` alanı şemada duruyor ve yazılmaya devam ediyor ama karar için kullanılmıyor.
- Tekrar oturumunun soruları: önce o dersin defterdeki hataları, sonra son seferin yanlışları, sonra kalanlar. En fazla 6 soru (S8/4). Ders sonunda "Sonraki tekrar N gün sonra." satırı var.
- Ana ekran:
  - Eski tek "Bugünün tekrarı" kartının yerinde artık **tek bir sıra** var: "Tekrar zamanı" ve "Hatalarım".
  - İki kart da varsa pist kartlarıyla aynı ızgarada yan yana duruyorlar (`grid gap-4 md:grid-cols-2`). Yalnızca biri varsa o kart tam genişlikte.
  - Kartlar mevcut tekrar kartının işaretlemesini kullanıyor: `.card`, `size-12` simge kutusu, `font-bold` başlık, `text-muted` açıklama, `.btn-primary` / `.btn`.

### S9 · Anlatıma bak

- Soru gövdesinde, girişin altında bir düğme var: `btn btn-ghost`, 44 px, `aria-expanded` ve `aria-controls` ile, "bilgi" simgeli. Yalnızca cevap kontrol edilmeden önce görünüyor.
- Anlatım, **sorunun geldiği dersin** anlatımı. Tekrar ve Hatalarım oturumlarında soru başka bir dersten gelebiliyor.
- Düğme şu yerlerde yok: ünite kontrolü, ünite sonu testi, kısa seviye testi, anlatımı olmayan dersler.
- Panel geri bildirim kutusunun yerinde açılıyor (`.og-ders-alt` içinde, `og-giris` giriş animasyonu; `prefers-reduced-motion` mevcut kuralla kapalı).
  - Başlığı "Anlatım: <ders>". Açılınca odak başlığa gidiyor.
  - "Kapat" düğmesi ya da Esc paneli kapatıyor ve odak "Anlatıma bak" düğmesine dönüyor. Panel açıkken Esc çıkış onayını açmıyor.
- Paneli açmak cevabı ve seçimi değiştirmiyor.
- Kayıt etkisi:
  - Anlatıma bakılarak verilen doğru cevap XP alıyor (10).
  - Ustalık penceresine `"k"` olarak giriyor (`pencereSonucu`). Doğruluk yüzdesinin paydasına girmiyor ve tekrar kutusunu ilerletmiyor.
  - Hata defterinden düşürmüyor; dersin `yanlis` listesinden de düşürmüyor.
- Ders sonunda "N soruda anlatıma bakıldı." satırı var.

### S14 · Klavye kısayolları

- Karar saf bir fonksiyonda (`src/lib/ogren/kisayol.ts`, `kisayolKarari`); vitest ile sınanıyor. Dinleyici (`useKisayollar`) ders ve kısa test iletişim kutusu açıkken kuruluyor, kapanınca kalkıyor. Harita ve ana ekranda rakamlar hiçbir şey yapmıyor.
- **1–9:** formdaki n'inci seçeneği (`fieldset input[type=radio]`) seçiyor ve odağı ona taşıyor. Seçmeli, spot ve doğru/yanlış sorularında geçerli; doğru/yanlışta 1 = Doğru, 2 = Yanlış.
- **Enter:**
  - Ana düğmeye (`data-ana`: BAŞLA, KONTROL ET, DEVAM/DERSİ BİTİR) basıyor.
  - Odak bir düğmede, bağlantıda, `summary` öğesinde ya da matris hücresindeyse tarayıcının kendi Enter davranışı geçerli. Eşleştirme, sıralama ve range bu yüzden bozulmuyor.
  - Odak yazı alanındaysa Enter formu gönderiyor (KONTROL ET).
- **Yazı alanı:** odak yazı alanındayken rakamlar yalnızca alana yazılıyor.
- **Esc:** cevaptan sonra çıkış onayını açıyor, yeniden basınca kapatıyor (mevcut davranış). Onay açıkken rakam ve Enter kısayolları susuyor.
- Ctrl, Cmd ve Alt ile basılan tuşlara dokunulmuyor.
- Ders girişinde şu satır var: "Klavye: 1–9 seç, Enter kontrol ve devam, Esc çık."

### Diğer

- `gizlilik/page.tsx`: cihazda tutulan veriler tablosuna "yanlış yaptığın sorular, tekrar zamanları" eklendi. Yalnızca metin değişti; bu veriler v2 kaydında zaten Dalga 2'den beri tutuluyor.
- Yeni CSS dosyası, renk, yazı tipi ya da gölge yok. `globals.css` ve `ogren.css` bu dalgada değişmedi (`git diff 8bcd667 -- '*.css'` boş).
- `scripts/mufredat/icerik/*.json` ve `src/data/mufredat.json` dosyalarına dokunulmadı. `cheers:ogren:v1` ve `pd-*` anahtarlarına yazılmıyor; depo katmanı değişmedi.

## 2. Kararlar (plan ve iskelette açık olmayan noktalar)

1. **Kutu ve aralık eşlemesi.** Plan "kutu 0..4, aralıklar 1 → 3 → 7 → 21" diyor. Kutu k'nin aralığını ARALIK[k] olarak tanımladım: kutu 0 için 1 gün, 1 için 3, 2 için 7, 3 için 21. En üst kutu olan 4 de 21 günde kalıyor; 21 günün ötesine çıkan bir aralık plana eklemedim.
2. **Kaydı olmayan tamam ders kutu 0 sayılıyor.** Dalga 2 ders bitirince `tekrar` alanına yazmıyordu. Bu dönemde bitirilen dersler `tekrarKaydi` ile, v1 geçişindeki kuralla tekrara giriyor: kutu 0, vade son görülme + 1 gün. Kayda ilk tekrar oturumunda yazılıyor.
3. **Vadesi gelmiş dersi haritadan yeniden çalışmak tekrar sayılıyor.** Aynı doğruluk kuralı geçerli. Vadesi gelmemiş dersi yeniden çalışmak kutuyu değiştirmiyor. Böylece kullanıcının hangi düğmeden girdiği tekrar planını bozmuyor.
4. **Hata defterinden düşme kuralı her oturumda aynı:** ilk denemede, anlatıma bakmadan verilen doğru cevap soruyu düşürüyor; ders, tekrar ve Hatalarım oturumlarının hepsinde. İskelet yalnızca Hatalarım oturumunda düşürüyordu. Ama tekrar oturumu defterdeki soruları önce sorduğu için (S8/4) orada doğru bilinen sorunun defterde kalması tutarsız olurdu.
5. **Hatalarım oturumu seriye ve günlük sayaca sayılıyor**, tıpkı aralıklı tekrar gibi. Ders kaydına girmiyor (S7/3).
6. **Ünite sonu testindeki yanlışlar deftere giriyor.** İskelette de yalnızca kısa seviye testi hariç. Plan S7/6 yalnızca kısa testi ve "Anlatıma bak" sonrası doğruları dışarıda tutuyor.
7. **Ders sonunda Enter ve rakam kısayolu yok.** S14/2 Enter'ı "kontrol ve devam" için tanımlıyor. Ders sonundaki birincil düğme "SIRADAKİ". Enter'ı ona bağlamak "bir ders daha" zincirini hızlandırırdı (plan §6, ödül döngüsü), bu yüzden bağlamadım. Odak düğmedeyse Enter yine tarayıcının kendi davranışıyla çalışıyor.
8. **Kısayollar kısa seviye testinde de çalışıyor.** Aynı iletişim kutusu ve aynı bileşenler; tutarlılık için.
9. **Anlatım paneli ve KONTROL ET aynı kaydırma alanında.** Bu alan mevcut geri bildirim alanı (`max-h-[46dvh] overflow-y-auto`). Uzun anlatımda düğme kaydırınca görünüyor; panel kapanınca düğme yerinde. Paneli ya da düğmeyi alandan çıkarmak yerleşim değişikliği olurdu (tasarım kararı), bu yüzden mevcut alanı kullandım.
10. **Kartlarda başlık `<p className="font-bold">`.** Canlıdaki tekrar kartı böyle. `<h2>` kullanınca küresel `h2` kuralı Fraunces yazı tipini zorluyordu (utility katmanının önünde), bu da görünümü değiştirirdi. Bölümlerin erişilebilir adı `aria-label` ile verildi; Hatalarım'da sayı da adın içinde (S7/5).
11. **Ana ekranda ders sonu satırları ve kart metinleri nötr.** "bekliyor", "eklendi", "düştü" kullanıldı. "kaçırdın", "kaybettin", "gecikti" yok; kırmızı yok (Playwright ile denetlendi).
12. **Hatalarım simgesi `hedef`.** Mevcut `Simge` kümesinden seçildi; `carpi` olumsuz bir çağrışım yapacağı için kullanılmadı. Kutu `bg-surface-2 text-muted`, yani nötr; tekrar kartının vurgulu kutusundan ayrı.

## 3. Kabul ölçütleri

Tarayıcı betiği: Playwright, statik derleme (`out/`, `/cheers` taban yolu), 390x844 ve 1440x900. **136/136 ölçüm geçti** (390: 68, 1440: 68; konteyner yeniden başladığı için 1440 ayrıca, aynı betikle koşuldu). Ekran görüntüleri [`ekran/dalga-3/`](ekran/dalga-3/) klasöründe.

| Ölçüt | Sonuç | Nasıl |
|---|---|---|
| S7/1 ilk turda yanlış → defter (o1-d1/a1, bugün); tekrarsız; sınır 60, en eski düşer; "Hatalarım: 1 soru bekliyor" | GEÇTİ | tarayıcı + vitest (sınır ve sıra bağımsızlığı) |
| S7/2 Hatalarım en fazla 10 soru; ilk denemede doğru düşer; defter boşalınca kart kayboluyor | GEÇTİ | tarayıcı (iskelet §12/8) + vitest (10'dan fazla kayıtla) |
| S7/3 Hatalarım ders kayıtlarını, tekrar kutusunu değiştirmiyor; XP 10 × ilk doğru + 20 | GEÇTİ | tarayıcı (XP +30, kayıtlar aynı) + vitest |
| S7/4 yanlış soru en fazla bir kez yeniden soruluyor | GEÇTİ | tarayıcı (11 soruluk derste 12 soru; ilk soru 2 kez) |
| S7/5 kart metni nötr, kırmızı yok, erişilebilir adda sayı | GEÇTİ | tarayıcı |
| S7/6 kısa testteki yanlış ve anlatıma bakılarak verilen doğru defteri değiştirmiyor | GEÇTİ | tarayıcı + vitest |
| S7 müfredatta olmayan kimlik sayılmıyor ve sorulmuyor | GEÇTİ | tarayıcı ("2 soru bekliyor", 3 kayıttan) + vitest |
| S8/1 tamam → kutu 0, vade yarın; başarılı tekrar kutu +1 (1 → 3 → 7 → 21); başarısız kutu 0, ertesi gün | GEÇTİ | tarayıcı (kutu 1, +3 gün; "Sonraki tekrar 3 gün sonra.") + vitest (saat enjekteli, ay, yıl ve yaz saati geçişi) |
| S8/2 kart en fazla 2 ders, neden satırıyla | GEÇTİ | tarayıcı + vitest |
| S8/3 vadesi gelen yoksa kart yok; "gecikti" ve kırmızı yok | GEÇTİ | tarayıcı (saat taklidi: bugün yok, +2 günde var) + vitest |
| S8/4 tekrar oturumu önce defterdeki hatayı soruyor, en fazla 6 soru | GEÇTİ | tarayıcı (ilk soru o1-d1/a5) + vitest |
| S8/5 üç gün ara veren kullanıcı en zayıf iki dersi görüyor | GEÇTİ | tarayıcı ("Deste ve kartlar · Doğruluk %60; ustalık %80", ikinci "3 gündür bakılmadı") + vitest |
| S9/1 düğme `.btn-ghost`, ≥ 44 px; kontrolden sonra yok; kontrol, ünite sonu testi (`o2-t`) ve kısa testte yok | GEÇTİ | tarayıcı |
| S9/2 panel dersin anlatımını gösteriyor; Esc ve "Kapat" kapatıyor, odak düğmeye dönüyor; Esc panelde çıkış onayı açmıyor | GEÇTİ | tarayıcı |
| S9/3 XP alıyor, pencerede `"k"`, defterden düşürmüyor | GEÇTİ | vitest |
| S9/4 ders sonunda "1 soruda anlatıma bakıldı." | GEÇTİ | tarayıcı |
| S9/5 panel cevabı sıfırlamıyor | GEÇTİ | tarayıcı (yazılan değer ve etkin KONTROL ET) |
| S14/1 1–9 doğru seçeneği seçiyor; 1 = Doğru, 2 = Yanlış | GEÇTİ | tarayıcı (o1-d1'in bütün seçmeli ve doğru/yanlış soruları) + vitest |
| S14/2 Enter girişte başlatıyor, kontrol ediyor, devam ettiriyor; Esc cevaptan sonra onay açıyor | GEÇTİ | tarayıcı + vitest |
| S14/3 yazı alanında rakam yalnızca alana yazılıyor | GEÇTİ | tarayıcı + vitest |
| S14/4 haritada rakam ve Enter bir şey yapmıyor; onay açıkken kısayollar susuyor | GEÇTİ | tarayıcı + vitest |
| S14/5 girişte "Klavye: 1–9 seç, Enter kontrol ve devam, Esc çık." | GEÇTİ | tarayıcı |
| S14 o1-d1 yalnızca klavyeyle bitiyor (eşleştirme ve sıralama dahil, Tab + Enter) | GEÇTİ | tarayıcı |
| Plan §6 risk 2: iki kart tek sırada (masaüstü 2 sütun, mobil 1) | GEÇTİ | tarayıcı |

## 4. Kapılar

| Kapı | Sonuç |
|---|---|
| `npx tsc --noEmit` | temiz |
| `npx vitest run` | **811/811**, 11 dosya (Dalga 2: 788/10). Yeni dosya `dalga3.test.ts` (23 test); `ilerleme.test.ts`'teki `tekrarOner` testleri `tekrarVadeleri`'ne çevrildi |
| Statik derleme (`STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npx next build --webpack`) | yeşil |
| `node scripts/baglanti-tara.mjs out` | 24 sayfa, 213 iç bağlantı, 0 hata |
| axe-core 4.10.3 (wcag2a/aa, wcag21a/aa), iki boyut | **0 ihlal**. Ölçülen ekranlar: anlatım paneli, ders sonu (ipucu ve defter satırı), ana ekran + Hatalarım, ana ekran + Tekrar zamanı + Hatalarım, Hatalarım giriş ve sonu, tekrar sonu |
| Konsol hatası (iki boyut, bütün akış) | 0 (görsel regresyon gezintisinde yalnızca `/olmayan-sayfa/` için beklenen 404 isteği var; Dalga 2'de de vardı) |
| Yatay taşma | 0 |
| 44 px altı etkileşimli öğe (yeni ekranlar) | 0 |

## 5. Görsel regresyon

Yöntem Dalga 1 ve 2'dekiyle aynı: aynı betik (`ekran.cjs`), aynı tohum. Ölçüt: herhangi bir kanalda 16'dan büyük fark olan piksellerin oranı. Karşılaştırma Dalga 2 "sonra" görüntülerine karşı yapıldı (60 görüntü). Fark olan ekranların "sonra" görüntüleri [`ekran/dalga-3/sonra/`](ekran/dalga-3/sonra/) klasöründe; diğerleri %0,00.

| Ekran | 390 | 1440 | Fark nerede | Değerlendirme |
|---|---|---|---|---|
| ders-giris, tekrar-giris | %0,00 / %0,39 | %0,10 / %0,10 | girişin altındaki tek satır | beklenen (S14/5 klavye notu) |
| ders-soru-sayi, ders-spot, ders-range | %0,18–0,22 | %0,00–0,06 | girişin altında "Anlatıma bak" düğmesi | beklenen (S9/1) |
| ders-sonu | %1,39 | %0,43 | özet satırları | beklenen (S7: "Yanlış yaptığın N soru Hatalarım'a eklendi") |
| ogren-kayitli (v1'den gelen kullanıcı) | %7,93 | %7,16 | "Bugünün tekrarı" kartının yeri | beklenen (S8: "Tekrar zamanı" kartı, iki ders ve neden satırları) |
| gizlilik | %0,16 | %2,51 | veri tablosunun ilk satırı | beklenen (metin: hata defteri ve tekrar zamanları) |
| ogren-cash-kayitli | %18,36 | %0,00 | harita kaydırma konumu (yaklaşık 130 px) | ölçüm zamanlaması. `YolHaritasi.tsx` bu dalgada değişmedi. Aynı ekran ilk çekimde 1440'ta %6,38, ikinci çekimde %0,00 çıktı. Kaydırma 1,1 sn'de 5052 px, 3,3 sn'de 5065 px; görüntü kaydırma animasyonu bitmeden alınıyor. İçerik aynı |
| diğer 46 görüntü | %0,00 | %0,00 | yok | aynı |

Yeni ekranlar ([`ekran/dalga-3/`](ekran/dalga-3/), 390 ve 1440):

- `anlatim-panel`
- `ders-sonu-ipucu-hata`
- `ana-hatalarim`
- `ana-tekrar-hatalarim`
- `hatalarim-giris`, `hatalarim-soru`, `hatalarim-sonu`
- `tekrar-sonu`
- `klavye-geri-bildirim`

## 6. Bilinen sınırlar ve açık işler

- **Gerçek ekran okuyucuyla deneme yapılmadı.** Ölçümler axe ve DOM ile yapıldı. Panelin açılınca odağı başlığına taşıması ve `aria-expanded` bilgisi ekran okuyucuda denenmedi.
- **Klavye yolu.** Eşleştirme, sıralama ve range'de kısayol yok; bu alıştırmalar Tab ve Enter ile çalışıyor (plan böyle istiyor). Eşleştirmede her terim ve tanım için Tab ile dolaşmak gerekiyor.
- **Uzun anlatımda** KONTROL ET düğmesi kaydırma alanının altında kalıyor (karar 9). Düğmeyi sabitlemek bir yerleşim kararı; tasarım onayı isteyen nokta olarak not ediyorum.
- **Mobil kullanıcı da klavye notunu görüyor.** 400 % yakınlaştırmada klavye kullanan biri dar görünümde de not görsün diye satırı gizlemedim.
- **Kısa testin kısayolları** var, ama kısa testte "Anlatıma bak" bilinçli olarak yok (S9/1).
- **`sonTekrar`** artık karar için kullanılmıyor ama yazılmaya devam ediyor. Bir sonraki şema sürümünde kaldırılabilir.
- **Geri alma:** `git revert` ile bu dalganın commit'leri geri alınabilir. Kayıt şeması değişmedi (v2): `hata` ve `tekrar` alanları Dalga 2'de tanımlıydı. Dalga 2 kodu bu alanları okuyup yazmadan taşıyor, yani geri almada veri kaybı yok.

## 7. Commit'ler

- `a2a9789` (ara) hata defteri ve 1–3–7 mantığı, ders ekranı iskeleti
- `6e5d15d` Hatalarım ve Tekrar zamanı kartları, `?mod=hata`, Anlatıma bak paneli, klavye kısayolları
- `7874f83` kısayol kararı saf fonksiyonda; dalga 3 testleri
- `91fc837` kart başlıkları canlı karttaki gibi; gizlilik metni
- (bu belge ile) rapor ve ekran görüntüleri

## 8. Onay Ajanı

Kararı koordinatör, bağımsız Onay Ajanı ile verecek. Bu belge yazılırken henüz bir karar yok.
