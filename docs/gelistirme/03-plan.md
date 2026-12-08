# 03 · Aşama C: seçim ve plan

Girdi: [01-inceleme](01-inceleme.md) (S1–S12, GD-1…GD-12), [02-fikirler](02-fikirler.md) (F01–F48, Ç01–Ç11).

Referans tasarım: canlı dal `origin/claude/charming-davinci-emhvz1` (`8bb0faf`). Görsel regresyon tabanı: [`ekran/once/`](ekran/once/). Bu planda ürün sahibine soru ya da karar maddesi yok. Tasarım kuralını esnetmeyi gerektiren fikirler aşağıda doğrudan elendi.

## 1. Puan tablosu

Puanlar 1–5 arası:

- **Ö:** öğrenmeye etkisi.
- **K:** kaç kullanıcıya dokunduğu.
- **G:** güven ya da kanıt düzeyi.
- **T:** tasarım uyumu, yani canlıdaki parçalarla ve mevcut yerleşimi bozmadan kurulabilirlik.
- **M:** maliyet, ters puanlı (5 = ucuz).

Toplam en fazla 25. Puanlar 01'deki kanıta dayanıyor; kullanıcı verisi yok, sayı uydurulmadı.

| # | Fikir | Ö | K | G | T | M | Top. |
|---|---|---|---|---|---|---|---|
| F01 | Seviye seçimi, kilitsiz yol, yerleştirme | 4 | 5 | 5 | 5 | 2 | 21 |
| F02 | Kısa seviye testi | 3 | 3 | 4 | 5 | 3 | 18 |
| F03 | Hatalarım | 5 | 5 | 5 | 5 | 4 | **24** |
| F04 | Zayıf ders nedeni ana ekranda | 3 | 3 | 5 | 5 | 5 | 21 |
| F05 | Ders içi terimler | 4 | 5 | 5 | 5 | 4 | **23** |
| F06 | Klavye kısayolları | 2 | 3 | 5 | 5 | 5 | 20 |
| F07 | Son 7 gün grafiği | 1 | 3 | 4 | 2 | 4 | 14 |
| F08 | İlk kurulumda hedef adımı | 1 | 4 | 4 | 5 | 4 | 18 |
| F09 | Ders sonu "Sıradaki" | 2 | 5 | 5 | 5 | 5 | 22 |
| F10 | Karşılama, pist seçimi, kök adres | 3 | 5 | 4 | 4 | 3 | 19 |
| F11 | PLO "Yakında" | 1 | 2 | 3 | 4 | 4 | 14 |
| F12 | Sorumlu oyun ve gizlilik tamamlama | 2 | 4 | 5 | 5 | 4 | 20 |
| F13 | Ünite özeti kartı | 3 | 4 | 4 | 5 | 4 | 20 |
| F14 | Yarım dersi sürdürme | 3 | 4 | 4 | 5 | 3 | 19 |
| F15 | PWA | 1 | 4 | 3 | 5 | 2 | 15 |
| F16 | Aralıklı tekrar 1–3–7 | 5 | 4 | 4 | 5 | 3 | 21 |
| F17 | Kayıt v2 ve eski veri | 1 | 5 | 5 | 5 | 3 | 19 |
| F18 | Mola notu | 1 | 3 | 4 | 5 | 4 | 17 |
| F19 | Spot masası metin özeti | 3 | 3 | 5 | 5 | 4 | 20 |
| F20 | Kalıcı ustalık, en iyi doğruluk | 2 | 4 | 4 | 5 | 5 | 20 |
| F21 | "Masada karar" spot setleri | 5 | 4 | 5 | 5 | 3 | **22** |
| F22 | Outs sayma | 4 | 3 | 5 | 5 | 3 | 20 |
| F23 | Hangi el önde | 4 | 3 | 5 | 5 | 3 | 20 |
| F24 | Pot odds hesap pratiği | 4 | 3 | 4 | 5 | 3 | 19 |
| F25 | Mini el | 4 | 3 | 1 | 4 | 1 | 13 |
| F26 | Karışık tekrar | 4 | 3 | 4 | 5 | 4 | 20 |
| F27 | "Anlatıma bak" ipucu | 4 | 4 | 4 | 5 | 4 | 21 |
| F28 | Hata türüne göre geri bildirim | 4 | 3 | 3 | 5 | 1 | 16 |
| F29 | Güven işareti | 3 | 3 | 3 | 2 | 4 | 15 |
| F30 | "Bugün ne öğrendin", hata özeti | 3 | 4 | 5 | 5 | 4 | 21 |
| F31 | Yazı boyutu ayarı | 1 | 2 | 4 | 1 | 4 | 12 |
| F32 | Yüksek kontrast | 1 | 2 | 4 | 1 | 4 | 12 |
| F33 | Haritada atlama + ünite daraltma | 1 | 2 | 5 | 2 | 4 | 14 |
| F34 | Sade anlatım modu | 3 | 3 | 3 | 5 | 4 | 18 |
| F35 | Range liste görünümü | 1 | 1 | 4 | 5 | 3 | 14 |
| F36 | "Ne öğretir, ne yapmaz" notu | 1 | 4 | 5 | 5 | 5 | 20 |
| F37 | Soru metninde terim tanımı | 3 | 4 | 3 | 4 | 2 | 16 |
| F38 | Kısa oturum | 2 | 3 | 3 | 5 | 4 | 17 |
| F39 | Anlatımda kart görseli | 3 | 3 | 3 | 5 | 2 | 16 |
| F40 | "Takıldım" yönlendirmesi | 3 | 3 | 4 | 5 | 4 | 19 |
| F41 | Yerel soru kalitesi ölçümü | 2 | 2 | 3 | 5 | 3 | 15 |
| F42 | İçerik durumu raporu | 2 | 1 | 5 | 5 | 4 | 17 |
| F43 | Hata bildirimi | 1 | 2 | 3 | 5 | 4 | 15 |
| F44 | Sorumlu oyun dersi | 3 | 4 | 3 | 5 | 2 | 17 |
| F45 | Oturum süresi farkındalığı | 1 | 3 | 3 | 5 | 4 | 16 |
| F46 | El geçmişi okuma | 4 | 2 | 5 | 5 | 2 | 18 |
| F47 | Board okuma: nuts | 3 | 2 | 5 | 5 | 3 | 18 |
| F48 | Ustalık haritası | 1 | 3 | 4 | 2 | 3 | 13 |
| Ç01 | Duolingo dışı sayfa ve kodun silinmesi | 3 | 5 | 5 | 5 | 3 | 21 |
| Ç02 | Menü, altbilgi, meta sadeleşmesi | 2 | 5 | 5 | 4 | 4 | 20 |
| Ç03 | Müfredat metin temizliği | 3 | 5 | 5 | 5 | 3 | 21 |
| Ç04 | Profil ve gizlilik sadeleşmesi | 2 | 4 | 5 | 5 | 4 | 20 |
| Ç05 | Kilitlerin kaldırılması | 4 | 5 | 5 | 5 | 3 | **22** |
| Ç06 | Canlıdan farklı görsel değişiklikleri geri döndürme | 1 | 5 | 5 | 5 | 4 | 20 |
| Ç07 | Yeniden sorma 2 → 1 | 3 | 4 | 4 | 5 | 5 | 21 |
| Ç08 | Pist kartındaki tekrar sayaç | 1 | 4 | 4 | 2 | 5 | 16 |
| Ç09 | Örnek müfredatı paketten çıkarma | 1 | 1 | 5 | 5 | 5 | 17 |
| Ç10 | Turnuva varsayım cümlesi | 1 | 2 | 2 | 5 | 2 | 12 |
| Ç11 | Bağımlılık ve yapılandırma temizliği | 1 | 1 | 5 | 5 | 5 | 17 |

## 2. Eleme

Bunlar puanına bakılmadan elendi. Tasarım kuralına takılanlar ürün sahibine sorulmadan, doğrudan elendi.

| Fikir | Neden elendi |
|---|---|
| **F25 Mini el** | Değişmez: "uydurma solver sonucu yok". Her sokağın doğru kararı aralık ve strateji varsayımına bağlı ve betikle kesinleştirilemiyor. Kapı A'da motorun kararları zaten "tahmini" etiketliydi. |
| **F31 Yazı boyutu** | Tasarım kuralı 1.4: tipografi ölçeği ve yerleşim değişir. Tarayıcı yakınlaştırması aynı ihtiyacı karşılıyor. |
| **F32 Yüksek kontrast** | Tasarım kuralı 1.1: mevcut renk değişkenleri ikinci bir temada yeniden eşleniyor, yani yeni bir renk dili oluşuyor. Kontrast AA zaten sağlanıyor (Kapı E). |
| **F07 Son 7 gün grafiği** | Tasarım kuralı 1.3: canlıda grafik parçası yok. Yeni bir görsel dil (dikey çubuk grafik) gerekir. |
| **F48 Ustalık haritası** | Tasarım kuralı 1.3: küçültülmüş düğüm ızgarası yeni bir görsel parça. Bilgi zaten yol haritasında var. |
| **F29 Güven işareti** | Tasarım kuralı 1.4: mevcut ders ekranının düzenine her soruda yeni bir kontrol ekliyor. |
| **F33'ün "ünite daraltma" kısmı** | Tasarım kuralı 1.4: yol haritasının görünümünü değiştiriyor. "Şu anki derse atla" bağlantısı tek başına kalabilir, ama puanı (≈ 15) seçim eşiğinin altında. Ertelendi. |
| **Ç08 Pist kartındaki sayaç** | Tasarım kuralı 1.4: pist kartının üç kutulu düzeni değişiyor. Bilgi tekrarı küçük bir sorun. |
| **Ç10 Turnuva varsayım cümlesi** | Bağlam kaybı: hata defteri ve karışık tekrarda soru tek başına okunur, varsayım soruda kalmalı. |

## 3. Seçim: 15 özellik

En yüksek puanlılardan başlandı. Aynı kullanıcı akışına dokunan ve birbirinden bağımsız yayınlanamayan fikirler tek özellikte birleştirildi (köşeli parantez). Zorunlu oranlar sağlandı.

| # | Özellik | Kaynak fikirler | Puan | Tür |
|---|---|---|---|---|
| S1 | Duolingo dışı yüzeylerin silinmesi | Ç01 [+ Ç02, Ç11] | 21 | çıkarma |
| S2 | Müfredat metin temizliği | Ç03 | 21 | çıkarma |
| S3 | Profil ve gizlilik sadeleşmesi | Ç04 [+ F12, F17'nin indirme kısmı] | 20 | çıkarma |
| S4 | Kilitsiz yol | Ç05 [+ F40'ın öneri satırı] | 22 | çıkarma |
| S5 | Canlı görünüme dönüş | Ç06 | 20 | çıkarma (talimat) |
| S6 | Seviye, yerleştirme, karşılama ve sıradaki ders | F01 [+ F02, F10, F09, F36, F17'nin şema kısmı, F18] | 21 | kişiselleştirme |
| S7 | Hatalarım | F03 [+ Ç07] | 24 | öğrenme bilimi |
| S8 | Tekrar zamanı (1–3–7) | F16 [+ F04] | 21 | öğrenme bilimi |
| S9 | "Anlatıma bak" ipucu | F27 | 21 | öğrenme bilimi |
| S10 | Ders içi terimler | F05 | 23 | akış (sözlük değerini korur) |
| S11 | Masada karar: spot setleri | F21 | 22 | poker alıştırması |
| S12 | Outs sayma | F22 | 20 | poker alıştırması |
| S13 | Hangi el önde | F23 | 20 | poker alıştırması |
| S14 | Klavye kısayolları | F06 | 20 | erişilebilirlik |
| S15 | Spot masasının metin özeti | F19 | 20 | erişilebilirlik |

**Zorunlu oranlar**

| Koşul | Gereken | Seçilen |
|---|---|---|
| Öğrenme bilimi | ≥ 3 | 3: S7, S8, S9 |
| Poker alıştırma tipi | ≥ 3 | 3: S11, S12, S13 |
| Erişilebilirlik | ≥ 2 | 2: S14, S15 |
| Çıkarma ve sadeleştirme | ≥ 4 | 5: S1–S5 |

**Sadelik testi** ("eklemeseydik kullanıcı neyi kaybederdi?")

| Özellik | Kaybedilecek olan |
|---|---|
| S6 | Deneyimli oyuncu kendi seviyesinden başlayamazdı. |
| S7 | Yanlış yaptığı soruları bir daha göremezdi. |
| S8 | Unutmaya başladığı dersi zamanında tekrar edemezdi. |
| S9 | Takıldığında tahmin etmekten başka yolu olmazdı. |
| S10 | Sözlük silinince terim tanımlarını kaybederdi. |
| S11 | 494 doğrulanmış kararı hiç göremezdi. |
| S12 | Outs'u kart görerek sayma pratiği yapamazdı. |
| S13 | Kicker ve bölünen pot karışıklığını kesin cevapla çalışamazdı. |
| S14 | Klavyeyle her soruda Tab'la dolaşmak zorunda kalırdı. |
| S15 | Ekran okuyucuyla spot sorusunu anlayamazdı. |

**Ertelenenler (puanı yüksek ama seçilmeyenler)**

| Fikir | Puan | Neden ertelendi |
|---|---|---|
| F30 "Bugün ne öğrendin" | 21 | S7 ders sonunda defter sayısını gösteriyor. Hata listesi S7 oturumuyla örtüşüyor. |
| F13 Ünite özeti | 20 | |
| F20 Kalıcı ustalık | 20 | Şema değişikliği S8'den sonra daha temiz yapılır. |
| F26 Karışık tekrar | 20 | S8'e bir seçenek olarak sonraki dalgada eklenebilir. |
| F14 Yarım ders | 19 | |
| F24 Pot odds pratiği | 19 | 4. poker tipi. İçerik kapısı yükü (bkz. 6). |
| F44 Sorumlu oyun dersi | 17 | Yeni içerik, ayrı içerik kapısı gerekir. |
| F15 PWA | 15 | Önbellek riski. Ayrı bir dalga işi. |

## 4. Dalgalar

Bağımlılık sırası şöyle:

- Dalga 0 kararları kayda geçirir.
- Dalga 1 silme ve canlıya dönüşle tabanı temizler.
- Dalga 2 kilitleri seviyeyle değiştirir.
- Dalga 3 öğrenme döngüsünü kurar.
- Dalga 4 yeni alıştırma tiplerini ekler.

Her dalga kendi başına yayınlanabilir.

| Dalga | İçerik | Yayınlandığında kullanıcı ne görür |
|---|---|---|
| **0 · Hazırlık** (kod yok) | 0.1–0.4 (aşağıda) | Değişiklik yok |
| **1 · Sadeleşme** | S5, S1, S2, S10, S3 | Yalnızca öğrenme yolu, profil, sorumlu oyun ve gizlilik. Canlıyla aynı görünüm. Eski adresler yola yönlendiriyor. Terimler ders içinde. |
| **2 · Kilitsiz yol** | S4, S6 | Karşılama, pist, seviye ya da kısa test, kilitsiz harita, ders sonunda "Sıradaki" ve mola notu. Kayıt v2. |
| **3 · Öğrenme döngüsü** | S7, S8, S9, S14 | Hatalarım, kalibre tekrar, "Anlatıma bak", klavye kısayolları |
| **4 · Poker alıştırmaları** | S11, S12, S13, S15 | Masada karar setleri, outs sayma, showdown karşılaştırması, spot metin özeti |

### Dalga 0 · Hazırlık (kod değişmez)

- **0.1 Brif güncellemesi.** Ürün sahibinin yeni prompt'u `KARARLAR.md`'ye "brif güncellemesi" olarak işlenir. `ONAY-AJANI.md`'deki değişmez 1 ("sayfa adresleri aynı kalır") ve 2 ("koç entegrasyonu korunur") yeni kapsama göre yazılır:
  - silinen adresler statik yönlendirme sayfasıyla `/ogren`'e gider;
  - spot ve sözlük **verisi** korunur, sayfaları ve koç çıkar.
  
  Onay Ajanı bu güncellemeyi bağımsız bir ajan olarak onaylar. Gerekçe: 01 §0.2.
- **0.2 Yayın öncesi t5–t6 içerik kapısı.** t5–t6 (203 alıştırma) Onay Ajanı'ndan geçer: "Kapı K". `docs/mufredat/unite-t5.md` ve `unite-t6.md`, betikli soruların yeniden hesabı ve kesinlik dili denetlenir. **Kapı K ONAY almadan hiçbir dalga yayınlanmaz**, çünkü t5–t6 zaten `mufredat.json`'da ve her derlemede görünür.
  - DÜZELT gelirse düzeltilir.
  - Düzeltme bir dalgadan uzun sürerse t5–t6 dersleri `durum: "iskelet"` yapılarak yayından geçici olarak çekilir (içerik kaybolmaz).
- **0.3 Açık tasarım kapısının kapanışı.** `0e5a515` kapısının DÜZELT maddeleri (koç açıkken spot notunun board'u örtmesi, yatay ekran) alıştırma ekranında. Ekran S1 ile silindiği için konusuz kalır. Tasarım dili S5 ile canlıya döner. Kayıt `KARARLAR.md`'ye yazılır.
- **0.4 Görsel taban.** `git archive origin/claude/charming-davinci-emhvz1 | tar -x -C <scratch>` → aynı statik derleme → `docs/gelistirme/ekran/once/` (bu aşamada alındı). Her dalganın "sonra" görüntüsü bu tabana göre ölçülür. Ölçüt: 16'dan büyük renk farkı olan piksel oranı. Özellik eklenmeyen ekranda %0,5'in üstündeki fark, satır satır açıklanmadıkça kapıyı kırmızı yapar.

### Her dalganın kapıları (prompt §3 D.4)

1. `npx tsc --noEmit` ve `npx vitest run`.
2. `python3 scripts/mufredat/iskelet.py --kontrol` ve `node scripts/mufredat/denetle.mts`.
3. Statik derleme (`STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npx next build --webpack`) ve `out/` üzerinde "harici istek yok" taraması.
4. Playwright, 390x844 ve 1440x900'de:
   - her özelliğin kabul ölçütleri;
   - konsol hatası 0;
   - yatay taşma 0;
   - görsel regresyon `ekran/once`'ye karşı.
5. Erişilebilirlik:
   - `axe-core` (geliştirme bağımlılığı olarak eklenir, yalnızca test) ihlali 0;
   - dalganın akışı yalnızca klavyeyle baştan sona.
6. Sızıntı testi: rakip eli el bitmeden yok.
7. Onay Ajanı, bağımsız ajan olarak: ONAY gelmeden sonraki dalgaya geçilmez. Karar `KARARLAR.md`'ye.

---

## 5. Özellikler

Her özellik için sırayla:

- **Hikâye:** kullanıcı hikâyesi.
- **Kabul ölçütleri:** her biri Playwright ya da vitest ile sınanabilir.
- **Dosyalar:** etkilenen dosyalar.
- **Şema:** veri şeması değişikliği ve geçiş.
- **Test.**
- **Geri alma.**

### S5 · Canlı görünüme dönüş (Dalga 1, ilk adım)

- **Hikâye:** Ürün sahibi olarak sitenin GitHub'daki canlı tasarımla birebir aynı görünmesini istiyorum. Onayladığım görünüm bu.
- **Kabul ölçütleri:**
  1. `src/app/globals.css`, `8bb0faf`'taki haliyle bayt bayt aynı.
  2. `src/app/layout.tsx` fontları yeniden `@fontsource-variable/fraunces/full.css` ve `@fontsource-variable/manrope` ile yüklüyor. `src/app/fonts/` yok.
  3. `src/components/ui/` yok. `grep -r "components/ui" src` boş.
  4. Profil, sorumlu oyun, gizlilik, 404 ve altbilgi canlıdaki işaretlemeyle çiziliyor (`git diff 8bb0faf --` bu dosyalarda yalnızca S1, S3 ve S2'nin metin ve bağlantı değişikliklerini gösteriyor).
  5. Görsel regresyon: `ogren`, `ogren-cash`, `ogren-turnuva`, bütün ders ekranları ve `sorumlu-oyun` için `ekran/once`'ye karşı fark ≤ %0,5. Tek istisna içerik sayıları (c9–c10, t5–t6).
  6. Pist kartı başlığı büyük harf (`CASH`), yükleme iskeleti `60vh`.
- **Dosyalar:**
  - `src/app/globals.css`, `src/app/layout.tsx`, `src/app/fonts/*` (sil), `src/components/ui/*` (sil);
  - `src/app/profil/*`, `src/app/sorumlu-oyun/page.tsx`, `src/app/gizlilik/page.tsx`, `src/app/not-found.tsx`;
  - `src/components/Nav.tsx`;
  - `src/app/ogren/AnaEkran.tsx:248`, `OgrenYol.tsx`, `src/app/ogren/page.tsx`;
  - `package.json` (`@fontsource-variable/*` bağımlılıklarda kalır).
- **Şema:** yok.
- **Test:** Playwright görsel karşılaştırması (tabana karşı). Ders ekranlarında fark 0.
- **Geri alma:** tek commit. `git revert`.

### S1 · Duolingo dışı yüzeylerin silinmesi (Dalga 1)

- **Hikâye:** Poker öğrenmek isteyen biri olarak açtığım her ekranın öğrenme yoluna hizmet etmesini istiyorum. Beni alıştırma masasına ya da kapalı bir yapay zeka sayfasına göndermesin.
- **Kabul ölçütleri:**
  1. 01 §1.1 ve §1.2'deki "sil" satırları repoda yok. `PokerTable.tsx` ve `Cards.tsx` var.
  2. `/alistirma/`, `/range/`, `/araclar/`, `/sozluk/`, `/blog/`, `/blog/<8 yazı>/`, `/cash/`, `/turnuva/`, `/yapay-zeka/` adresleri statik derlemede, görünür "Öğrenme yoluna git" bağlantısı olan ve `/ogren/`'e yönlendiren bir sayfa üretiyor (JavaScript kapalıyken de meta refresh ile). `/` aynı şekilde `/ogren/`'e gidiyor.
  3. Derlenmiş `out/` içinde `href` olarak silinen bir adres yok (yönlendirme sayfalarının kendisi hariç). Kırık bağlantı taraması 0.
  4. Menü yalnızca "Öğren" ve "Profil" (+ tema). Altbilgi yalnızca 18+ metni, "Sorumlu oyun" ve "Gizlilik ve KVKK". Öğren'de "Kaynaklar" bölümü yok.
  5. `sitemap.xml` yalnızca `/`, `/ogren`, `/sorumlu-oyun`, `/gizlilik`. `robots.txt`'te `/api/` yok. Sayfa başlığı ve `SITE_DESC`'te "alıştırma masası", "range", "hesap makinesi", "koç", "yapay zeka" geçmiyor.
  6. Rakip eli sızıntı testi `describeHand`'in yeni yerinden (`src/lib/poker/spotMetni.ts`) çalışıyor ve yeşil. `text.test.ts` blog kısmı olmadan yeşil.
  7. `package.json`'da `pg`, `@anthropic-ai/sdk`, `server-only`, `@types/pg` yok. İş akışında `rm -rf src/app/api` yok.
- **Dosyalar:**
  - 01 §1.1–1.2'deki liste;
  - `src/components/Nav.tsx`, `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/site.ts`, `src/app/page.tsx`;
  - yeni `src/app/<eski-adres>/page.tsx` yönlendirme sayfaları (tek ortak `Yonlendir` bileşeni, canlıdaki `.card` + `.btn-primary`);
  - `next.config.ts`, `.github/workflows/pages.yml`, `README.md`, `HAFIZA.md` (başına kapsam notu).
- **Şema:** yok. `pd-*` anahtarlarına dokunulmaz.
- **Test:**
  - vitest: sızıntı ve metin testleri taşınır.
  - Yeni test: `out/` HTML'lerinde silinen yollara `href` taraması (derleme sonrası betik).
  - Playwright: 9 eski adres → `/ogren/`.
- **Geri alma:** silme commit'i tek başına geri alınabilir. Yönlendirme sayfaları ayrı commit.

### S2 · Müfredat metin temizliği (Dalga 1)

- **Hikâye:** Öğrenci olarak ders metinlerinde anlamadığım kodlar (`c5-d4'te`) ya da artık olmayan bir "Range aracı" görmek istemiyorum.
- **Kabul ölçütleri:**
  1. `mufredat.json`'daki bütün görünen metinlerde `\b[oct]\d{1,2}-(d\d+|k|t|r)\b` eşleşmesi 0.
  2. "Range aracı", "sitenin", "Sitenin", "sitedeki", "sözlükteki", "src/" eşleşmesi 0.
  3. İç kodun yerine geçen ders adları doğru hal ekiyle yazılmış: iskelet 8.4 tablosu. Ek dönüşümleri birim testli.
  4. Düzeltmeler kaynak dosyalarda (`scripts/mufredat/icerik/*.json`). `iskelet.py` yeniden üretince `mufredat.json` aynı çıkıyor. `--kontrol` temiz.
  5. Betikli denetim sayısı değişmiyor (806). Hiçbir alıştırmanın `dogru` alanı değişmiyor (önce/sonra karşılaştırma testi).
- **Dosyalar:** `scripts/mufredat/icerik/*.json`, `scripts/mufredat/temizle.mts` (yeni, tek seferlik dönüştürücü), `src/lib/mufredat/dogrula.ts` (yasak kalıp denetimi), `src/data/mufredat.json`.
- **Şema:** yok.
- **Test:** `dogrula.test.ts`'e yasak kalıp testi. `denetle.mts` yeşil. Onay Ajanı rastgele 30 değişikliği okur.
- **Geri alma:** içerik commit'i geri alınır. Arayüz etkilenmez.

### S10 · Ders içi terimler (Dalga 1, S1 ile aynı yayında)

- **Hikâye:** Ders başında yeni bir terimle karşılaştığımda tanımını dersten çıkmadan okumak istiyorum.
- **Kabul ölçütleri:**
  1. Ders girişinde "Bu derste geçen terimler" başlığı altında her terim bir `<details>`. Kapalı başlıyor, `summary` ≥ 44 px yüksek ve ≥ 44 px geniş.
  2. Açılınca tanım `glossary.ts`'teki metin. Hiçbir bağlantı `/sozluk`'e gitmiyor ve yeni sekme açılmıyor.
  3. 152 terimin hepsi `glossary.ts`'te bulunuyor (vitest: dersin `terimler` alanındaki her ad sözlükte var).
  4. Klavye: Tab ile terime, Enter ya da Boşluk ile aç ve kapat. Ders iletişim kutusunun odak tuzağı bozulmuyor.
  5. Görsel: terim listesi kapalıyken ders girişi `ekran/once/ders-giris-*`'e göre yalnızca terim satırının bölgesinde farklı.
- **Dosyalar:** `src/app/ogren/DersEkrani.tsx` (`Giris`, satır 320–331), `src/app/ogren/ogren.css` (yalnızca ekleme, gerekirse).
- **Şema:** yok.
- **Test:** vitest (terim kapsamı). Playwright (aç, kapat, klavye, 44 px).
- **Geri alma:** bileşen değişikliği tek commit. Ama sözlük sayfası geri gelmeden geri alınırsa terimler kırık kalır. Bu yüzden S1 ile birlikte geri alınır.

### S3 · Profil ve gizlilik sadeleşmesi (Dalga 1)

- **Hikâye:** Hesabı olmayan bir kullanıcı olarak profilde yalnızca öğrenme ilerlememi görmek ve verimin nerede durduğunu doğru öğrenmek istiyorum.
- **Kabul ölçütleri:**
  1. Profilde hesap formu, "Çözülen soru", Gelişim kartı, Kaydedilen eller ve alıştırma CSV/JSON indirme yok. Öğrenme yolu kartı (pistler, seri, XP, zayıf dersler, dışa ve içe aktar, sıfırla) var. "Hesap açarsan…" ve "hesap sistemi kapalı" metinleri yok.
  2. `localStorage`'da `pd-cevaplar` ya da `pd-kayitli` varsa "Eski alıştırma verini indir (JSON)" bağlantısı görünüyor ve iki anahtarın içeriğini tek dosyada indiriyor. Yoksa bağlantı görünmüyor. Anahtarlar okunuyor, hiç yazılmıyor ve silinmiyor (Playwright: indirme sonrası değerler bayt bayt aynı).
  3. Gizlilik sayfasında "e-posta", "şifre", "Google", "yapay zeka" geçmiyor. "Hesap yok; ilerlemen yalnızca bu cihazda" bölümü ve KVKK şablon notu var.
  4. Sorumlu oyun sayfasında ilkeler, uyarı işaretleri, YEDAM ve `tel:115`, "Acil durumda 112" var. Blog bağlantısı yok.
  5. Profil, gizlilik ve sorumlu oyun canlıdaki işaretlemeyle çiziliyor (S5). Kalan kartlar `ekran/once/profil-*`'deki kartlarla aynı stilde.
- **Dosyalar:** `src/app/profil/Profile.tsx`, `Learning.tsx`, `Growth.tsx` (sil), `src/lib/client/stats.ts` (sil), `src/lib/client/eskiVeri.ts` (yeni, salt okuma), `src/app/gizlilik/page.tsx`, `src/app/sorumlu-oyun/page.tsx`.
- **Şema:** yok. Eski anahtarlar salt okunur.
- **Test:** vitest: `eskiVeri.ts` bozuk ve eksik veriyle çökmez, yalnızca `getItem` çağırır. Playwright: indirme ve anahtarların değişmediği.
- **Geri alma:** dosya bazında geri alınır. Veri etkilenmez.

### S4 · Kilitsiz yol (Dalga 2)

- **Hikâye:** Pokeri bir miktar bilen biri olarak, haritadaki herhangi bir derse önce 40 dersi bitirmeden girebilmek istiyorum.
- **Kabul ölçütleri:**
  1. `dersDurumu` hiçbir girişte `"kilitli"` döndürmüyor (vitest: boş kayıtla 187 dersin hepsi). Hazırlanan (iskelet) dersler `"yakinda"` olarak kalıyor.
  2. Boş kayıtla `/ogren/?ders=c9-d1` adresi dersi açıyor. Engel ekranı ve "kilitli" metni derlemede yok.
  3. Seviye testleri (`tur: "test"`) "Ünite sonu testi" adıyla açılıyor. Geçmek ya da kalmak hiçbir dersin `tamam` alanını değiştirmiyor (vitest: `oturumUygula` testten sonra yalnızca testin kendi kaydını değiştiriyor). "Teste gir, ileri atla" metni yok.
  4. Önkoşulu bitmemiş bir dersin balonunda bilgi satırı var: "Bu ders '<önkoşul>' dersine dayanıyor; önce ona bakmak isteyebilirsin." BAŞLA düğmesi yine de birincil.
  5. Eski kayıttaki `testle: true` dersler `tamam` kalıyor, balonda "testle geçildi" yazıyor (veri kaybı yok).
- **Dosyalar:** `src/lib/ogren/ilerleme.ts` (`dersDurumu`, `acilabilir`, `oturumUygula` test dalı, `DersDurumu` türü), `src/lib/ogren/yol.ts` (`testKapsami` silinir), `src/app/ogren/YolHaritasi.tsx`, `DersEkrani.tsx` (Engel), `Simge.tsx` (kilit simgesi kullanılmaz olur).
- **Şema:** yok (S6 ile aynı yayında v2'ye geçilir).
- **Test:** `ilerleme.test.ts`'teki kilit testleri ters çevrilir. Yeni testler: test geçme ya da kalma yan etkisizdir, önkoşul öneri metni.
- **Geri alma:** kod commit'i. Kayıtta kilitle ilgili alan yok, veri etkilenmez.

### S6 · Seviye, yerleştirme, karşılama ve sıradaki ders (Dalga 2)

- **Hikâye:** Cash'te seviye 6 bir oyuncu olarak seviyemi söyleyip (ya da kısa testle bulup) o seviyeden başlamak ve her dersten sonra sıradakine tek dokunuşla geçmek istiyorum. Çok uzun çalışırsam bana nazikçe ara vermeyi hatırlatsın.
- **Kabul ölçütleri:**
  1. **Karşılama.** Boş kayıtla `/ogren/` sırayla karşılamayı ("Poker kararlarını adım adım öğren.", "Gerçek parayla oynatmaz · 18+", BAŞLA), pist seçimini (Cash, Turnuva), seviye ekranını ve hedef adımını (1/2/3 ders) gösteriyor. Kayıtlı kullanıcı doğrudan ana ekrana geliyor.
  2. **Seviye ekranı** (`role="radiogroup"`):
     - 10 seçenek, grup adları ve içeriği olmayan ünitelerde "(hazırlanıyor)";
     - yazı alanına "orta seviyedeyim" yazınca seviye 5 seçiliyor;
     - buton "Seviye 5'ten başla · 3-bet ve ötesi";
     - ayrılma ekleri iskelet §4'teki tabloyla aynı (vitest, 10 seviye).
  3. **Yerleştirme** (vitest, iskelet §12/4–5):
     - Cash seviye 5'te önerilen ders "3-bet nedir, neden yapılır";
     - Cash seviye 9'da öneri "Deste ve kartlar" değil, en yakın hazır ünitenin ilk dersi, ve "Seviye 9 üniteleri hazırlanıyor" uyarısı görünüyor;
     - Turnuva seviye 8'de öneri "All-in'e call" ünitesinin ilk dersi.
  4. **Seviyenle geçildi.** Başlangıç ünitesinden önceki dersler bu durumda: soluk, kesikli çerçeve, `merdiven` simgesi ve "Seviyenle geçildi" yazısı. XP ve ilerleme yüzdesine girmiyorlar, BAŞLA ile açılıyorlar.
  5. **Kısa test:**
     - en fazla 8 soru;
     - bilinen bantta ilerliyor, yanlışta duruyor;
     - "Önerimiz: Seviye N" diyor;
     - "Seviye N'den başla" kaydediyor;
     - XP vermiyor, hata defterine yazmıyor (vitest: tohumlu soru seçimi, bant kuralı).
  6. **Ders sonu.** Birincil buton "SIRADAKİ: <önerilen ders>", ikincil "Yola dön". Önerilen ders yoksa yalnızca "Yola dön".
  7. **Mola notu.** Aynı gün art arda 4. dersin sonunda ya da ilk oturum başlangıcından 25 dakika sonra ders sonu ekranında "Biraz ara vermek iyi gelebilir." satırı. İki buton aynı kalıyor (vitest: saat enjekteli kural).
  8. **Kayıt geçişi.** v1 kaydı olan kullanıcı ilk açılışta ilerlemesini aynen görüyor (XP, seri, tamam dersler). `cheers:ogren:v1` değeri bayt bayt değişmiyor.
- **Dosyalar:**
  - `src/lib/ogren/ilerleme.ts` (şema v2, `yerlestir()`, `seviyeOku()`, `kisaTestBantlari()`, `molaGerekli()`);
  - `src/lib/ogren/depo.ts` (v2 anahtarı, v1'den okuma);
  - yeni `src/app/ogren/Kurulum.tsx` (karşılama, pist, seviye, hedef; canlıdaki `.card`, `og-secenek`, `.chip`, `.btn-primary`, CheersMark);
  - `AnaEkran.tsx` ("Devam" kartı: seviye rozeti `.tag`, "Değiştir");
  - `YolHaritasi.tsx` (yeni durum);
  - `DersEkrani.tsx` (`mod="yerlestirme"`, ders sonu butonları);
  - `ogren.css` (yalnızca ekleme: `[data-durum="gecildi"]`, "yakinda" kesikli çerçeve diliyle);
  - `src/app/profil/Learning.tsx` ("Seviyeyi değiştir").
- **Şema** (anahtar `cheers:ogren:v2`):
  ```
  { surum: 2, xp, hedef, seri, bugun,
    dersler: { [ders]: { basla?, tamam?, testle?, son?, sonuclar, yanlis, tur } },
    kurulum: { tamam: boolean },
    seviye: { cash: number|null, turnuva: number|null },
    hata: [{ d, a, g }],                       // S7; bu dalgada boş
    tekrar: { [ders]: { kutu: 0..4, vade } },  // S8; bu dalgada boş
    oturum: { gun, basla, ders }                // mola notu için
  }
  ```
  - **Geçiş:** v2 yoksa v1 okunur.
    - `dersler`, `xp`, `seri`, `bugun`, `hedef` aynen alınır.
    - Herhangi bir ders tamamsa `kurulum.tamam = true` olur.
    - `seviye` null kalır. Null seviyede başlangıç ünitesi ilk ünite olur, yani eski davranış.
    - `hata`: v1 `yanlis` listelerinden, en yeni 60.
    - `tekrar`: tamam dersler `kutu 0`, vadesi `son + 1 gün`.
  - v1'e asla yazılmaz.
  - Bozuk v2: `:yedek` anahtarına kopyalanır, v1'den yeniden geçiş denenir, olmazsa boş başlanır ve nötr not gösterilir (mevcut `depo.ts` deseni).
- **Test:**
  - vitest: geçiş (6 bozuk kayıt türü, v1 değişmezliği), yerleştirme (iskelet §12/3–5, 12), kısa test bantları (Cash 1, 3, 5, 7; Turnuva 1, 3, 5, 6), ayrılma ekleri, mola kuralı.
  - Playwright: kurulum akışı, "orta seviyedeyim", Cash 9 uyarısı, yenilemede korunma (iskelet §12/11), yalnızca klavyeyle kurulum.
- **Geri alma:** kod geri alınınca uygulama v1 anahtarını yeniden okur. v1 değişmediği için ilerleme kaybolmaz. v2 döneminde kazanılan ilerleme kaybolur, bu dalga notunda yazılır.

### S7 · Hatalarım (Dalga 3)

- **Hikâye:** Öğrenci olarak yanlış yaptığım soruları bir defterde görmek ve birkaç gün sonra tekrar çözmek istiyorum. Aynı derste aynı soruyu üç kez görmek istemiyorum.
- **Kabul ölçütleri:**
  1. Bir derste ilk turda yanlış cevaplanan soru `hata` listesine giriyor: tekrarsız, en fazla 60, en eskisi düşüyor. Ana ekranda "Hatalarım: 1 soru bekliyor" kartı var.
  2. "Hatalarım" oturumu defterden en fazla 10 soru soruyor. İlk denemede doğru bilinen soru defterden çıkıyor. Defter boşalınca kart kayboluyor (iskelet §12/8).
  3. Oturum ders kayıtlarını değiştirmiyor (`tamam`, ustalık, tekrar kutusu aynı). Bitirme XP'si veriyor, ilk doğrular 10 XP.
  4. Ders içinde yanlış soru en fazla **bir** kez yeniden soruluyor (`YENIDEN_EN_FAZLA = 1`).
  5. Kart metni nötr: "bekliyor". "Kaçırdın" ya da "kaybettin" yok. Kartın erişilebilir adında sayı var.
  6. Kısa seviye testi ve "Anlatıma bak" sonrası doğru cevaplar defteri değiştirmiyor.
- **Dosyalar:** `ilerleme.ts` (`hataEkle`, `hataOturumu`, `oturumUygula`), `AnaEkran.tsx` (iki kartlık sıra: Tekrar zamanı + Hatalarım; mevcut `.card` düzeni, `md:grid-cols-2`), `DersEkrani.tsx` (`mod="hata"`), `OgrenYol.tsx` (adres `?mod=hata`).
- **Şema:** `hata: [{ d: dersKimlik, a: alistirmaKimlik, g: "YYYY-MM-DD" }]` (v2'de tanımlı, boş başlar). Kimliği artık müfredatta olmayan kayıt okunurken atılır.
- **Test:** vitest: ekleme, sınır 60, çıkarma, kimlik doğrulama, XP. Playwright: iskelet §12/7–8 akışı.
- **Geri alma:** `hata` alanı v2'de isteğe bağlı. Kod geri alınınca yok sayılır.

### S8 · Tekrar zamanı, 1–3–7 (Dalga 3)

- **Hikâye:** Düzenli çalışan biri olarak unutmaya başladığım dersleri zamanında ve neden önerildiklerini bilerek tekrar etmek istiyorum.
- **Kabul ölçütleri:**
  1. Tamamlanan her ders kutu 0'a, vadesi ertesi güne giriyor. Tekrar oturumunda doğruluk ≥ ustalık oranıysa kutu +1 (aralıklar 1 → 3 → 7 → 21 gün), değilse kutu 0 ve vade ertesi gün (vitest, saat enjekteli).
  2. Ana ekrandaki "Tekrar zamanı" kartı vadesi gelmiş en fazla 2 dersi gösteriyor, her birinin altında bir neden satırı var ("Doğruluk %50; ustalık %80" ya da "7 gündür bakılmadı").
  3. Vadesi gelen ders yoksa kart görünmüyor. Vadesi geçmiş ders için "gecikti" ya da kırmızı renk yok.
  4. Tekrar oturumu önce o dersin defterdeki hatalarını, sonra kalan soruları soruyor (en fazla 6).
  5. Üç gün ara veren kullanıcı (saat +3 gün) en zayıf iki dersi görüyor (§4.4 senaryosu).
- **Dosyalar:** `ilerleme.ts` (`tekrarOner` → `tekrarVadeleri`, `tekrarGuncelle`), `AnaEkran.tsx` (mevcut tekrar kartı).
- **Şema:** `tekrar: { [ders]: { kutu, vade } }`. v1'den geçişte tamam dersler kutu 0 ile oluşturulur. `sonTekrar` alanı okunur ama artık kullanılmaz.
- **Test:** vitest, gün sınırı ve yaz saati (yerel gün anahtarı) dahil. Playwright, saat taklidiyle.
- **Geri alma:** alan isteğe bağlı. Eski `tekrarOner` geri gelir.

### S9 · "Anlatıma bak" ipucu (Dalga 3)

- **Hikâye:** Takıldığım bir soruda tahmin etmek yerine dersin anlatımına dönüp bakmak istiyorum.
- **Kabul ölçütleri:**
  1. Ders sorusunda, cevap kontrol edilmeden önce "Anlatıma bak" düğmesi (`.btn-ghost`, ≥ 44 px) var. Kontrol, yerleştirme ve ünite sonu testlerinde yok.
  2. Basınca dersin `anlatim` paragrafları alttaki panelde açılıyor (geri bildirim kutusunun yerinde). Esc ya da "Kapat" ile kapanıyor ve odak düğmeye dönüyor.
  3. Anlatım açıldıktan sonra verilen doğru cevap XP alıyor, ama ustalık penceresine `"k"` olarak giriyor. Hata defterinden düşürmüyor (vitest).
  4. Ders sonu özetinde "1 soruda anlatıma bakıldı" satırı var (nötr).
  5. Paneli açmak cevabı ve seçimi sıfırlamıyor.
- **Dosyalar:** `DersEkrani.tsx` (`GeriBildirim` alanı), `ilerleme.ts` (`OturumCevabi.ipucu`).
- **Şema:** yok. Sonuç mevcut `"k"` değeriyle tutulur.
- **Test:** vitest (ustalık etkisi). Playwright (aç, kapat, odak, testlerde yokluk).
- **Geri alma:** yalnızca arayüz ve cevap bayrağı.

### S14 · Klavye kısayolları (Dalga 3)

- **Hikâye:** Yalnızca klavye kullanan biri olarak soruları rakam ve Enter ile cevaplayıp ilerlemek istiyorum.
- **Kabul ölçütleri:**
  1. Seçmeli ve spot sorularında 1–9 ilgili seçeneği seçiyor. Doğru/yanlışta 1 = Doğru, 2 = Yanlış.
  2. Enter cevap varken kontrol ediyor, geri bildirimden sonra "Devam" ediyor. Esc çıkış onayını açıyor (iskelet §12/15).
  3. Odak bir `input`, `textarea` ya da sayı alanındayken rakam tuşları yalnızca alana yazıyor.
  4. Kısayollar yalnızca ders iletişim kutusu açıkken çalışıyor. Harita ve ana ekranda rakam tuşları hiçbir şey yapmıyor.
  5. Ders girişinde bir satırlık "Klavye: 1–9 seç, Enter kontrol ve devam, Esc çık" notu var.
- **Dosyalar:** `DersEkrani.tsx` (tuş dinleyicisi), `Alistirmalar.tsx` (seçim çağrıları).
- **Şema:** yok.
- **Test:** Playwright: o1-d1'i yalnızca klavyeyle bitirmek (eşleştirme ve sıralama dahil). Yazı alanında "5" yazınca seçim değişmiyor.
- **Geri alma:** tek dinleyici.

### S11 · Masada karar: spot setleri (Dalga 4)

- **Hikâye:** Cash ya da turnuva oyuncusu olarak ünitenin konusunda daha fazla gerçek masa kararı çözmek istiyorum. Bu kararların cevabı daha önce doğrulanmış olsun.
- **Kabul ölçütleri:**
  1. c5, c6, c7, c8, c9, c10, t3, t4, t5, t6 ünitelerinin her birinin sonunda bir "Masada karar" düğümü var (`tur: "tekrar"`, isteğe bağlı, en fazla 10 spot).
  2. Seçilen spotların hepsi `hands.ts` / `drills.json` kimlikleri. Hiçbiri derslerde zaten kullanılan 83 spottan değil, "sınırda" (B-1) değil, `acceptable` taşımıyor (vitest).
  3. Spot ile ünite eşlemesi betikle (`scripts/mufredat/spotSec.mts`) konu etiketine göre ve sabit tohumla yapılıyor. Aynı girdi aynı seçimi veriyor.
  4. Doğru cevap, spotun mevcut `correct` alanı. Yeni sayı ya da yeni gerekçe yok. Sızıntı testi yeni düğümleri kapsıyor.
  5. Onay Ajanı içerik kapısı: her ünitenin eşlemesinden en az 3 spot okunur, konuya uygunluk onaylanır.
- **Dosyalar:** `scripts/mufredat/spotSec.mts` (yeni), `scripts/mufredat/icerik/*.json` (yeni düğümler), `src/data/mufredat.json`, `src/lib/mufredat/denetle.test.ts`.
- **Şema:** yok (yeni ders kimlikleri, ilerleme mevcut yapıda).
- **Test:** vitest (eşleme kuralları, tekrar yok, sızıntı). `denetle.mts`. Playwright: bir düğümü baştan sona çözmek.
- **Geri alma:** içerik commit'i. Kullanıcı kaydında bu derslerin kaydı kalır ama müfredatta olmayan kimlik yok sayılır (S7'deki kimlik denetimi).

### S12 · Outs sayma (Dalga 4)

- **Hikâye:** Çekiş elim olduğunda tamamlayan kartları kartları görerek saymayı ve hesabımı kontrol etmeyi öğrenmek istiyorum.
- **Kabul ölçütleri:**
  1. c8 "Postflop matematiği" ünitesine bir "Outs sayma" dersi geliyor: 10–12 alıştırma, alıştırma tipi `sayi`, yeni isteğe bağlı alan `kartlar: { el, board }`.
  2. Soru hedef kategoriyi açıkça söylüyor ("Floşa tamamlayan kaç kart var?"). Doğru cevap, üreticinin kalan kartları tek tek değerlendiriciyle denemesinden geliyor. `denetle.mts`'teki `outs` türü her soruyu bağımsız olarak yeniden hesaplıyor (vitest).
  3. Kartlar `Cards` bileşeniyle çiziliyor. Ekran okuyucu için metin karşılığı var ("Elin: A♥ K♥. Board: Q♥ 7♥ 2♣").
  4. Geri bildirimde tamamlayan kartların listesi var. Yanlışta "Tipik yanılgı" (örneğin board'daki kartları iki kez saymak).
  5. Rakip eli soruda, seçenekte ve geri bildirimde geçmiyor (sızıntı testi).
- **Dosyalar:** `scripts/mufredat/uret/outs.mts` (yeni, tohumlu), `scripts/mufredat/icerik/c8.json`, `src/lib/mufredat/tipler.ts` (`kartlar?`), `src/app/ogren/Alistirmalar.tsx` (`Sayi` girişinin üstünde kartlar), `scripts/mufredat/denetle.mts`.
- **Şema:** müfredat tipine isteğe bağlı bir alan. Kullanıcı kaydı değişmez.
- **Test:** vitest (üretici deterministik, her soru yeniden hesapla eşleşir). Playwright (görünüm 390/1440, taşma 0).
- **Geri alma:** ders iskelete çekilir ya da kaldırılır. `kartlar` alanı isteğe bağlı olduğu için arayüz etkilenmez.

### S13 · Hangi el önde (Dalga 4)

- **Hikâye:** Yeni başlayan biri olarak showdown'da hangi elin kazandığını, kicker'ı ve bölünen potu kesin cevaplarla çalışmak istiyorum.
- **Kabul ölçütleri:**
  1. o1 "Kartlar ve eller" ünitesine bir "Showdown: hangi el önde?" dersi geliyor: 10–12 alıştırma, `secmeli` (Oyuncu A / Oyuncu B / Bölünür).
  2. Board 5 kart (el bitmiş). İki el "Oyuncu A" ve "Oyuncu B" diye sunuluyor, hero yok. Soru metni "el bitti, kartlar açıldı" diyor. Onay Ajanı bu sunumun "rakip eli el bitmeden görünmez" değişmezine uyduğunu kapıda ayrıca onaylıyor.
  3. Doğru cevap ve her elin en iyi beşlisi değerlendiriciyle hesaplanıyor (`denetle.mts` `kazanan` türü). Kümede en az 2 bölünen pot ve en az 3 kicker kararı var.
  4. Geri bildirimde iki elin en iyi beşlisi ve kategori adı yazıyor.
  5. Kartlar `Cards` ile çiziliyor ve metin karşılıkları var. 390 px'te yatay taşma yok.
- **Dosyalar:** `scripts/mufredat/uret/showdown.mts` (yeni), `scripts/mufredat/icerik/o1.json`, `tipler.ts` (`kartlar.eller?`), `Alistirmalar.tsx`.
- **Şema:** müfredat tipine isteğe bağlı bir alan.
- **Test:** vitest (her sorunun kazananı yeniden hesaplanır, bölünen pot sayısı). Playwright.
- **Geri alma:** S12 gibi.

### S15 · Spot masasının metin özeti (Dalga 4)

- **Hikâye:** Ekran okuyucu kullanan biri olarak spot sorusunda kimin ne yaptığını sırayla duymak istiyorum. Gören biri olarak da aksiyonları tek satırda okuyabilmek istiyorum.
- **Kabul ölçütleri:**
  1. Her spot sorusunda masanın altında, spot notunun üstünde bir özet satırı var: sokak sokak aksiyonlar, hero'nun pozisyonu ve "sıra sende". Metin `replay()` çıktısından üretiliyor (vitest, 109 + S11 spotları).
  2. Masa kapsayıcısı `role="img"` ve özetle aynı `aria-label`'ı taşıyor. Koltuk metinleri ekran okuyucudan gizli (`aria-hidden`), bilgi tekrarlanmıyor.
  3. Özet ve etiket hiçbir spotta rakip kartı içermiyor (sızıntı testine eklenir).
  4. Ondalık virgül ve Türkçe ekler doğru ("CO 2,5 BB açtı", "BTN'den"). `trSuffix` kuralları uygulanıyor.
  5. Görsel: spot ekranında yalnızca özet satırı ekleniyor. Masa ve seçenekler `ekran/once/ders-spot-*`'e göre yalnızca aşağı kayıyor.
- **Dosyalar:** `src/lib/poker/spotMetni.ts` (S1'de taşınan `describeHand` ile birlikte), `src/app/ogren/Alistirmalar.tsx` (`Spot`), `src/components/PokerTable.tsx` (yalnızca `aria-hidden` öznitelikleri, görünüm değişmez).
- **Şema:** yok.
- **Test:** vitest (metin, sızıntı, ekler). Playwright ve axe (spot ekranı).
- **Geri alma:** tek bileşen.

---

## 6. Kendi planımın eleştirisi

### Bu plan tasarımı bozar mı?

- **Risk 1.** S5 font alt kümesini geri alıyor. Görsel olarak doğru, çünkü taban canlı. Ama sayfa ağırlığı ~170 KB artıyor (01 §0.1, GD-10). Bu talimatın doğrudan sonucu, plan bunu "bilinen sınır" olarak yazar. Görsel olarak aynı olduğu ölçülen alt kümeyi geri getirmek ancak yeni bir talimatla olur.
- **Risk 2.** Ana ekrana yeni kartlar giriyor: Hatalarım, iki satırlı Tekrar zamanı, Devam. Bunlar mevcut düzeni itebilir.
  - **Düzeltme:** Hatalarım ve Tekrar zamanı, mevcut tek "Bugünün tekrarı" kartının yerinde **tek bir sıra** (`md:grid-cols-2`, pist kartlarıyla aynı ızgara) olarak duruyor. Masaüstünde dikey yerleşim değişmiyor, mobilde bir kart ekleniyor.
  - "Devam" kartı ayrı bir kart değil. Mevcut pist kartının "Sıradaki" satırı (`AnaEkran.tsx:276-295`) seviye rozetiyle zenginleşiyor.
  - S6 kabul ölçütlerine bu eklendi: pist kartının kutu düzeni değişmez.
- **Risk 3.** Alt menünün sütun sayısı 5'ten 2'ye iniyor. Öğe stili aynı. Silme listesinin zorunlu sonucu. Görsel regresyon kapısında "beklenen fark" olarak açıklanır.
- **Risk 4.** Kurulum ekranları yeni. Yalnızca canlıdaki sınıflarla kuruluyor ve iskeletin ekran sırasını izliyor. Yeni renk, gölge ya da yarıçap kullanılmıyor (S6 dosya notu).

### Kullanıcıyı ödül döngüsüne iter mi?

- "Sıradaki" + seri + günlük hedef, "bir ders daha" zincirini hızlandırabilir.
  - **Düzeltme:** mola notu (F18) S6'ya kabul ölçütü olarak eklendi (S6/7).
  - Ders sonundaki iki buton eşit erişilebilir.
- Hatalarım sayısı bir "yapılacak sayaç" gibi baskı kurabilir. Metin nötr ("bekliyor"), renk nötr, kırmızı yok (S7/5).
- Tekrar zamanında "gecikti" dili yok (S8/3).
- Kısa test XP vermiyor. Ünite sonu testleri artık bir şey açmadığı için "geçme baskısı" azalıyor.
- Yeni bir sayaç, rozet ya da koleksiyon yok. F48 ve F07 elendi.

### Statik sitede çalışır mı?

- Bütün mantık istemcide, saf fonksiyonlarda. Kayıt `localStorage`'da. Yönlendirmeler meta refresh ve `location.replace` (sunucu gerekmiyor).
- `/ogren?…` sorgu parametreli adresler zaten statikte çalışıyor.
- Harici istek yok: fontlar `@fontsource` dosyalarıyla pakete giriyor, CDN yok.
- PWA (service worker) bilinçli olarak dışarıda.
- **Dikkat:** Dalga 4, `mufredat.json`'a ~150 alıştırma ekliyor (paket ~%10 büyür, 01 §5.4). Kabul edilebilir. Müfredatın bölünmesi sonraki dalga önerisi.

### İçerik ekibine yük bindirir mi?

Evet, dört içerik işi var:

| İş | Kapsam |
|---|---|
| t5–t6 kapısı | 203 alıştırma |
| S2 metin temizliği | 109 alan |
| S11 eşleme | ~100 spot |
| S12–S13 üreticileri | ~24 alıştırma |

**Düzeltmeler:**

- S2 kural tablosuyla betik yapıyor, insan yalnızca örneklem okuyor.
- S11, S12 ve S13'te yeni sayı ya da yeni strateji yazılmıyor. Cevaplar ya mevcut doğrulanmış veriden ya da kesin hesaptan geliyor. Onay Ajanı tek tek soruları değil, kuralı ve örneklemi denetliyor.
- Yeni anlatım yazımı gerektiren F44 (sorumlu oyun dersi) ve F28 (hata türü içeriği) bu plana alınmadı.
- t5–t6 kapısı zaten bekleyen bir iş, yeni yük değil.

### Diğer riskler

- **Kilitler kalkınca temelsiz başlama.** Önkoşul öneri satırı (S4/4) ve seviye yerleştirmesi bunu yumuşatıyor. F40'ın "art arda 3 yanlış" kısmı ertelendi.
- **v2 geri alınırsa v2 dönemindeki ilerleme kaybolur.** Kabul edildi ve dalga notunda yazılacak. v1 hiç değişmediği için kullanıcı en fazla geçişten sonraki ilerlemesini kaybeder.
- **Onay Ajanı'nın değişmezleriyle çelişki** kod yazılmadan çözülmeli (Dalga 0.1). Çözülmezse Dalga 1 kapıda DÜZELT alır.
