# Dalga 4 · Poker alıştırmaları (S11, S12, S13, S15)

Plan: [03-plan.md](03-plan.md) §5 (S11, S12, S13, S15). Taban: Dalga 3 (`33ba65b`). Yeni CSS dosyası, renk, font ya da gölge yok; ekranlar mevcut sınıflarla (`trainer`, `bg-t-bg`, `border-t-line`, `text-t-muted`, `og-secenek`) ve mevcut bileşenlerle (`PlayingCard`, `PokerTable`, ders ekranı) kuruldu. `cheers:ogren:v1` ve `pd-*` anahtarlarına yazılmadı; kullanıcı kaydının şeması değişmedi.

Her poker sayısı betikten gelir ve `scripts/mufredat/denetle.mts` ile bağımsız olarak yeniden hesaplanır: `node scripts/mufredat/denetle.mts` → "136 dolu ders, 1512 alıştırma; 870 tanesi betikle denetlendi", 0 hata. "Doğrulama gerekli" işaretli hiçbir spot ya da soru yeni setlere konmadı (`dogrulamaGerekli: false` hepsinde).

## 1. Yapılanlar

### S11 · Masada karar

- `scripts/mufredat/spotSec.mts` (yeni): ünite başına en fazla 10 spot seçer ve `icerik/<ünite>.json` dosyasına `<ünite>-m` düğümü yazar. Sabit tohum (`masada-karar-2026-12`), FNV sırası; aynı girdi aynı seçimi verir. `--kontrol` dosya yazmaz.
- Her aday, alıştırma olarak kurulup `alistirmaDenetle` ile çalıştırılır. Denetimden hatasız geçmeyen spot seçilmez.
- Düğümler: **c5-m, c8-m, t5-m, t6-m** (her biri 10 spot). `tur: "tekrar"`, `zorunlu: false`, `hedefAlistirma: 10`, `-r`'den sonra, `-t`'den önce.

| Ünite | Kaynak (drills.json) | Denetim | Aday | Uygun | Elenen |
|---|---|---|---|---|---|
| c5 | `r-…` açılış | `acilis` (ranges.json, "sınırda" hata) + spot bağı | 115 | 101 | derslerde kullanılıyor 14 |
| c8 | `o-…` pot odds | yeni `potOddsSpot` (nottaki aralık, tam sayım, ≥3,5 puan pay) | 70 | 30 | kullanılıyor 6, preflop tutarsız 13, aralığa duyarlı 21 |
| t5 | `p…-…` push | `push` + spot bağı | 211 | 193 | kullanılıyor 16, sınırda 2 |
| t6 | `s…-…` all-in'e call | `callShove` (3,5 puan pay, "rakibin aralığı belirliyor" = duyarlı) | 122 | 93 | kullanılıyor 13, duyarlı 16 |

- Yol haritasında düğüm adı "Masada karar" (`yol.masadaKararMi`), balon "Tekrar · isteğe bağlı". Giriş açıklaması: "Bu ünitenin konusunda gerçek masa kararları. Cevaplar, daha önce betikle doğrulanmış spotlardan gelir."

### S12 · Outs sayma: kartlarla (c8-d7)

- `scripts/mufredat/uret/outs.mts` (yeni, tohum `outs-2026-12`): 11 alıştırma (floş, OESD, gutshot, çift gutshot, combo draw, flop ve turn). Kalan kartlar tek tek değerlendiriciyle denenir.
- Kartlar soru metninde yazılmaz; yeni isteğe bağlı alan `kartlar: { el, board }` ile çizilir.
- Geri bildirimde tamamlayan kartların listesi var. `denetle.mts`'deki `outs` türü listeyi de denetler (`liste: true`): gerekçedeki liste hesaplanan outs ile birebir aynı olmalı.

### S13 · Showdown: hangi el önde? (o1-d6)

- `scripts/mufredat/uret/showdown.mts` (yeni, tohum `showdown-2026-12`): 11 alıştırma. Board 5 kart; "Oyuncu A" ve "Oyuncu B" açık, hero yok; her soru "El bitti, kartlar açıldı." ile başlar.
- Kümede 2 bölünen pot (biri board'u oynamak, biri eşit beşli) ve 4 kicker kararı var.
- Geri bildirimde iki elin çeşidi ve en iyi beşlisi yazar.
- Denetim: `kazanan` (seçmeli ve doğru/yanlış), `kategori` (7 kart = board + soruda adı geçen oyuncunun eli) ve yeni `kapaliKullanim` ("en iyi beşlisinde kendi iki kartından kaç tanesini kullanıyor?"). Aynı değerde farklı beşliler farklı sayı veriyorsa soru belirsiz sayılır ve reddedilir.

### S15 · Spot masasının metin özeti

- `spotMetni.spotOzeti(h, r)`: yalnızca `replay()` çıktısından, kahramanın koltuğundan ve kendi kartlarından üretilir. Örnek: "Preflop: UTG, HJ ve CO fold etti; BTN 2,5 BB açtı. Sen SB'desin, kartların A♠ 5♠. Pot 4 BB, call için 2 BB. Sıra sende."
- Kurallar:
  - Art arda fold ve check edenler birleştirilir.
  - İlk preflop raise "açtı" olur, sonrakiler "X BB'ye raise etti".
  - Kahramanın kendi geçmiş eylemleri "sen … ettin" diye yazılır.
  - Ondalık virgül kullanılır. Koltuk ekleri: CO'dasın, öbürleri -desin.
- `PokerTable`'a isteğe bağlı `ozet` eklendi: masa kapsayıcısı `role="img"` olur ve `aria-label` özeti taşır. Orta alan ve koltuklar `aria-hidden`. Görünüm değişmedi.
- `Alistirmalar.tsx` `Spot`: özet satırı masanın altında, notun üstünde, `aria-hidden` olarak durur, çünkü aynı metin masanın etiketinde.

### Diğer

- `tipler.ts`: `AcikKartlar = { el?, board, eller? }`, `Alistirma.kartlar?`. `dogrula.ts` bu alanı doğrular:
  - board 3, 4 ya da 5 kart, el 2 kart;
  - `eller` yalnızca 5 kartlık board'la ve `el` olmadan;
  - spotta `kartlar` yok, tekrar eden kart yok.
- `denetle.mts`:
  - Çizilen kartlar denetimdeki kartlarla birebir aynı olmalı. Ekranda görülen, denetlenendir.
  - Görünürlük denetimi açık kartları kapsar.
  - Spot bağı: alıştırmanın denetimi `spotKimlik`'teki el, koltuk, stack ve cevapla aynı olmalı.
- `Alistirmalar.tsx` `KartPanel`: mevcut `trainer` paneli ve `PlayingCard md` kullanır. Panel `role="img"`, etiketi Türkçe kart adlarıyla yazılır ("Senin kartların: kupa 5, kupa 3. Board: …"). `Cards.tsx`'e `cardName` eklendi; `PlayingCard`'ın etiketiyle aynı kuralı kullanır.
- `DersEkrani.tsx`: soru alanı (`og-ders-govde`) `tabIndex=0`, `role="region"`, `aria-label="Soru"` aldı (iki satır). Neden: geri bildirimden sonra uzun soruda alanın içinde odaklanacak öğe kalmıyordu (axe `scrollable-region-focusable`). Ayrıca Masada karar giriş açıklaması eklendi (bir dal).
- `iskelet.py`: ders tanımına isteğe bağlı açık kimlik ve `-m` düğümü. `src/data/mufredat.json` ve `docs/mufredat/01-iskelet.md` yeniden üretildi.

## 2. Kararlar

1. **S11 kaynağı yalnızca drills.json'daki üretilmiş spotlar.** Bu spotların cevabı betikle yeniden hesaplanabiliyor. Elle yazılmış spotlar (`c…`, `t…`) kullanılmadı.
2. **c6, c7, c9, c10, t3, t4 ünitelerine düğüm eklenmedi.** drills.json'da bu ünitelerin konusuna uyan üretilmiş spot yok (aday 0). En az 8 spot kuralı (tekrar düğümü alt sınırı) için uydurma spot yazılmadı. Plan S11/1'deki "10 ünitenin her birinde" ölçütü bu yüzden 4/10 karşılandı (açık iş).
3. Eleme ölçütleri:
   - derslerde kullanılan spot;
   - "sınırda" el;
   - eşiğe 3,5 puandan yakın ya da aralığa duyarlı spot;
   - kahramanı BTN açılış aralığı dışındaki bir elle açmış gösteren pot odds spotu.
4. Spotların kendi `yanilgi` alanı yok. Bu yüzden ünite başına sayı içermeyen genel bir yanılgı metni yazıldı. Cevap ve gerekçe spotun kendi `correct` ve `reasoning` alanlarıdır.
5. **c8-d7 c8-d2'den sonra, o1-d6 o1'in sonunda.** c8-d7'nin kimliği açıkça verildi, mevcut kimlikler değişmedi. İkisi de normal (zorunlu) ders. Kayıtlı kullanıcının c8 ve o1 ünite yüzdesi bu yüzden düşebilir; ilerleme silinmez.
6. **Dersler karışık tipte.** `dogrula.ts` derste en az 3 alıştırma tipi istiyor. S12 yalnızca `sayi`, S13 yalnızca `secmeli` diyordu. Bu yüzden:
   - outs: `sayi` + `secmeli` + `dogruYanlis`;
   - showdown: `secmeli` + `dogruYanlis` + `sayi` (kapalı kart kullanımı).
   - Eşleştirme 3 çift istediği için iki oyuncuyla kullanılmadı.
7. **Kart metni panelde, soru metninde değil.** Ekran okuyucu metni panelin `aria-label`'ı. Kartlar sembol yerine Türkçe adla okunur, `PlayingCard`'daki gibi.
8. **S15'te masa tek bir görsel olarak okunur** (`role="img"` + özet). Görünen özet satırı `aria-hidden`, böylece bilgi iki kez okunmuyor.
9. **Showdown'da iki el açık.** Bu, "el bitmeden rakip eli gösterilmez" değişmezine uyar, çünkü el bitmiştir ve hero yoktur. Outs derslerinde rakip eli hiç yok. Onay Ajanı'nın ayrıca onaylaması gerekiyor (plan S13/2).

## 3. Kabul ölçütleri

Vitest (`src/lib/mufredat/dalga4.test.ts`, 15 test) ve Playwright (`kabul4.cjs`, statik derleme, 390x844 ve 1440x900): **88/88 ölçüm geçti** (iki boyutta 44'er).

| Ölçüt | Sonuç |
|---|---|
| S11/1 düğümler, isteğe bağlı tekrar, ≤10 spot | c5-m, c8-m, t5-m, t6-m: 10'ar spot. Diğer 6 ünite için §2/2 |
| S11/2 drills kimliği; derslerde kullanılmayan, sınırda olmayan, `acceptable` taşımayan spot | vitest: hepsi `HAND_BY_ID`'de, tekrarsız; denetimden 0 hata |
| S11/3 betik, sabit tohum, deterministik | vitest + `spotSec.mts --kontrol` |
| S11/4 cevap ve gerekçe spotun kendisi; sızıntı | vitest: `dogru = correct`, `neden = reasoning`; soruda yabancı kart yok |
| S11 Playwright: düğümü baştan sona çözmek | c5-m 10 soru, "Tekrar tamam"; t6-m yalnızca klavyeyle |
| S12/1–2 10–12 alıştırma, her cevap yeniden hesaplanıyor | 11 alıştırma; `outs` denetimi; üretici deterministik ve `--kontrol` |
| S12/3 kartlar `Cards` ile, metin karşılığı | panel etiketi "Senin kartların: …. Board: …" (Playwright) |
| S12/4 tamamlayan kart listesi; yanlışta "Tipik yanılgı" | Playwright (yanlış cevap) + vitest (liste = hesaplanan) |
| S12/5 rakip eli yok | vitest (`eller` yok, soruda kart yok) |
| S13/1–2 Oyuncu A/B, board 5, "El bitti" | vitest + Playwright her soruda |
| S13/3 ≥2 bölünen pot, ≥3 kicker kararı | 2 ve 4 (vitest) |
| S13/4 iki elin en iyi beşlisi ve çeşidi | Playwright + vitest |
| S13/5 390 px'te taşma yok | 0 px |
| S15/1 her spotta özet: aksiyonlar, koltuk, "Sıra sende" | vitest: 109+ HANDS ve müfredattaki bütün spotlar; Playwright: c5-m'nin 10 spotu ve c5-d2 |
| S15/2 masa `role="img"`, etiket = özet, koltuklar `aria-hidden` | Playwright |
| S15/3 rakip kartı yok | vitest (yalnızca hero ve board kartları) |
| S15/4 ondalık virgül, Türkçe ekler | vitest ("2,5 BB açtı", "8 BB'ye raise etti", "CO'dasın") |
| S15/5 görsel: yalnızca özet satırı eklendi | §5 |

## 4. Kapılar

| Kapı | Sonuç |
|---|---|
| `npx tsc --noEmit` | 0 hata |
| `npx vitest run` | 12 dosya, 827 test geçti |
| `STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npx next build --webpack` | geçti |
| `node scripts/baglanti-tara.mjs out` | 24 sayfa, 213 iç bağlantı, 0 hata |
| `python3 scripts/mufredat/iskelet.py --kontrol` | güncel (23 ünite, 193 ders; 136 dolu, 1512 alıştırma) |
| `node scripts/mufredat/denetle.mts` | 0 hata, 870 betikli alıştırma |
| `spotSec.mts`, `uret/outs.mts`, `uret/showdown.mts` `--kontrol` | güncel |
| axe-core (wcag2a/aa, 21a/aa), iki boyut, 9 ekran | **0 ihlal**. Not: spot ekranında fold etmiş koltuğun soluk metni (`opacity-45`, 3 düğüm) ayrı sayıldı. Bu, Dalga 1'de canlı tasarımdan geri alınan görünüm ve Dalga 4'te değişmedi. S15'ten sonra masa `role="img"` bir görsel; WCAG 1.4.3'ün "resmin parçası olan metin" istisnası. Onay Ajanı'na açık soru |
| Konsol hatası | 0 (iki boyut) |
| Yatay taşma / 44 px | 0 / 0 |
| Klavye | t6-m ve o1-d6 yalnızca klavyeyle bitti; o1-d6'daki `sayi` sorusu dahil |

Ekran görüntüleri: [`ekran/dalga-4/`](ekran/dalga-4/). Outs soru ve geri bildirim, showdown soru ve geri bildirim, harita (Masada karar), Masada karar giriş, spot ve sonu, sıradan ders spotu.

## 5. Görsel regresyon

Yöntem Dalga 3'teki gibi: aynı `ekran.cjs` betiği, aynı tohum, Dalga 3 "sonra" görüntülerine (60 görüntü) karşı. Ölçüt: herhangi bir kanalda 16'dan büyük fark olan piksellerin oranı.

| Ekran | Fark | Açıklama |
|---|---|---|
| ders-spot 390 / 1440 | %6,28 / %2,21 | Beklenen: masanın altına özet satırı eklendi (S15/5), seçenekler aşağı kaydı. Masa aynı. [`sonra/`](ekran/dalga-4/sonra/) |
| ogren-cash-kayitli 390 / 1440 | %4,08 / %1,29 | Beklenen: o1'e bir ders (o1-d6) eklendi; harita aynı kaydırma konumunda ~2 px aşağıda. Düğüm görünümü aynı |
| diğerleri | ≤ %0,27 | Ders ve soru sayıları (ör. "1/7", toplam ders sayısı) ve kenar yumuşatma |

## 6. Bilinen sınırlar ve açık işler

- **S11, 6 ünitede yok** (c6, c7, c9, c10, t3, t4): betikle doğrulanabilir üretilmiş spot yok. Bunun için bu ünitelerin konusunda yeni üretici spotlar gerekiyor; ayrı bir iş.
- Fold koltuğu kontrastı (§4): tasarım kararı olduğu için değiştirilmedi.
- Gerçek ekran okuyucuyla deneme yapılmadı. Ölçümler axe ve DOM ile yapıldı.
- S11/5 (Onay Ajanı içerik kapısı: her ünitenin eşlemesinden en az 3 spot okunur) ve S13/2 (showdown sunumunun değişmeze uygunluğu) Onay Ajanı'nda.

## 7. Commit'ler

- `9b49d01` S11–S13 üreticiler, denetimler ve içerik
- `06bf73b` açık kart paneli, spot metin özeti (S15), Masada karar etiketi, testler
- `249c295` soru alanı klavyeyle kaydırılabilir (axe)
- `5555e6b` bu belge ve ekran görüntüleri

## 8. Onay Ajanı

Kapı O: **ONAY**, yayın EVET (`docs/ekip/KARARLAR.md`, 2026-12-09). Onay Ajanı Kapı N'den açık kalan eşleştirme etiketini düzeltti (`69087b4`). Fold koltuğu kontrastı kayıtlı istisna olarak kabul edildi.
