# 01 · Aşama A: derin inceleme

Tarih: 2026-12-08. Dal: `claude/wizardly-meitner-ch8abk`, `dffa6cf` üzerinden. Bu aşamada kod değiştirilmedi.

**Kanıt kaynakları**

- Kod okuması (dosya:satır).
- Statik derleme: `STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npx next build --webpack`, `src/app/api` geçici olarak taşındı. Derleme yeşil, 28 sayfa.
- Referans tasarım: **canlı dal** `origin/claude/charming-davinci-emhvz1` (`8bb0faf`, PR #9). Canlı siteye ağdan erişilemediği için (vekil sunucu 403) bu commit `git archive … | tar -x` ile çıkarıldı ve aynı yöntemle statik derlendi.
- Ekran görüntüleri:
  - [`ekran/once/`](ekran/once/): **karşılaştırma tabanı**, canlı dalın derlemesi. 30 ekran, 390x844 ve 1440x900, adlandırma `<ekran>-<genişlik>.png`. Görsel regresyon kapısı bundan sonra buna göre ölçülür.
  - [`ekran/dal/`](ekran/dal/): aynı ekranların bu daldaki (`dffa6cf`) hali, fark kanıtı için.
- Ölçümler (Playwright, iki boyutta): yatay taşma, konsol hatası, 44 px altındaki etkileşimli öğeler.
- Testler: `npx vitest run` 808/808 yeşil (16 dosya). `python3 scripts/mufredat/iskelet.py --kontrol` temiz. `node scripts/mufredat/denetle.mts`: "130 dolu ders, 1450 alıştırma; 806 tanesi betikle denetlendi."

## 0. Dalın durumu: canlıda henüz olmayan işler

Canlı site `8bb0faf`'ı yayınlıyor. Dalda bunun üstünde 11 commit var:

| İş | Commit | Durum | Not |
|---|---|---|---|
| Müfredat c9–c10 (Flop: board ve c-bet; Value ve blöf) | `d7cf167`, `8970b7c`, `87af611` | **Onay Ajanı: ONAY** (Kapı J, DÜZELT → düzeltildi) | Yayına hazır. |
| Müfredat t5–t6 (Push/fold; All-in'e call) | `85e62a0`, `ed90b2e`, `8f22054` | **Onay Ajanı'ndan geçmedi** | `KARARLAR.md`'de kapı kaydı yok. Öz denetim raporları `docs/mufredat/unite-t5.md` ve `unite-t6.md`'de. İçerik `src/data/mufredat.json`'a derlenmiş durumda, yani **şu an derlenen her sürümde görünür**. |
| Sayfa tasarımı ve erişilebilirlik: `src/components/ui` kütüphanesi, sayfaların ortak tasarım dili, koç çekmecesi, odak ve kutlama düzeltmeleri | `0e5a515` | Kapı **DÜZELT** ile kaldı | Açık maddeler: alıştırma ekranında koç açıkken spot notunun board'u örtmesi ve yatay ekran. İki madde de **silinecek alıştırma ekranında**. Ekran silinince konusuz kalırlar. Kütüphane ve sayfalara uygulanan dil canlıdan farklı; canlıya geri döndürülür (0.1). |
| Yazı tiplerinin küçültülmesi (266 KB → 95 KB, alt küme, `@fontsource` yerine yerel `woff2`) | `9400f28` | Aynı kapının parçası | Görsel fark ölçüldü (0.1). |
| Kayma düzeltmeleri (profil, öğren) | `090b2a8` | Aynı kapının parçası | |
| Referans belgeler (iskelet, prompt) | `dffa6cf` | Yalnızca belge | |

### 0.1 Canlı ile dal: görsel farklar → canlıya geri döndürülecek

Ürün sahibinin talimatı: referans tasarım canlı dal. Bu dalda canlıdan farklı olan her görsel değişiklik **geri döndürülür**. Bu bir karar maddesi değil, planın bir adımı (03-plan, Dalga 1, Ç06). Silinecek sayfalardaki farklar, sayfalarla birlikte gider.

Ölçüm yöntemi: aynı betik, aynı veri tohumu. 16'dan büyük renk farkı olan piksellerin oranı hesaplandı (`ekran/once` ile `ekran/dal`), yan yana görüntüler ayrıca kontrol edildi.

| Ekran | 390 | 1440 | Fark ve kaynağı | Yeni kapsamda |
|---|---|---|---|---|
| Ders ekranları (giriş, soru, geri bildirim, çıkış onayı, spot, range, tekrar, ders sonu) | %0,00–0,29 | %0,00–0,11 | Yok. Ders sonundaki küçük fark rastgele kalan cevaplardan geliyor. | kalır, değişmez |
| `/ogren?pist=…` (yol haritası) | %0,09–0,10 | %0,02–0,03 | Yalnızca içerik sayıları (0/53 → 0/67). Yol, düğüm, bant ve yazı tipi aynı. | kalır |
| `/ogren` (ana ekran) | %0,30 | %0,23 | **GD-1:** pist kartı başlığı canlıda `uppercase tracking-wide` (`CASH`), dalda `Cash` (`src/app/ogren/AnaEkran.tsx:248`). **GD-2:** "Kaynaklar" grup başlıkları canlıda `font-sans text-sm font-bold tracking-wide text-muted uppercase`, dalda `text-xl font-semibold` (`src/app/ogren/page.tsx:60`). **GD-3:** yükleme iskeleti `h-[60vh]` → `h-[100vh]` (`OgrenYol.tsx:23`, `page.tsx:46`). | GD-1 ve GD-3 geri döner. GD-2, Kaynaklar bölümüyle birlikte silinir. |
| `/profil` | %8,68 | %5,90 | **GD-4:** sayfa `src/components/ui` ile yeniden yazılmış. Ölçü kutuları canlıda amber tonlu zemin, dalda `.olcu` (`bg-surface-2`). Kart iç boşlukları ve başlık aralıkları büyümüş (`Profile.tsx`, `Learning.tsx`, `Growth.tsx`, `profil/page.tsx`). | Profil sadeleşir (Ç04). Kalan kısım canlıdaki işaretlemeden kurulur. |
| `/sorumlu-oyun` | %4,02 | %3,40 | **GD-5:** giriş paragrafının satır aralığı ve kart iç boşluğu farklı (`SayfaBasligi`, `Kart`). | canlı işaretlemeye döner |
| `/gizlilik` | %21,63 | %9,27 | **GD-6:** şablon notu kutusu canlıda zemin + çerçeve, dalda `.not-kutu` dolgu. Kart ve tablo aralıkları farklı (`Kart`, `Tablo`). | canlı işaretlemeye döner, metni sadeleşir |
| 404 | %10,89 | %3,29 | **GD-7:** dalda "404" üst etiketi, ev simgesi, üçüncü buton (`not-found.tsx`). | canlı işaretlemeye döner, bağlantılar yeni kapsama göre |
| Altbilgi (her sayfada) | 1–2 px | | **GD-8:** bağlantı aralığı `gap-x-4` → `gap-x-2` + `min-w-11 px-1.5 rounded-lg` (`layout.tsx:51, 61-66`). | canlı sınıflara döner |
| Üst menü (masaüstü) | | | **GD-9:** menü bağlantısına `min-w-11 justify-center` eklenmiş (`Nav.tsx:56`). Görünür fark yok, sınıf farkı var. | canlı sınıflara döner |
| Yazı tipleri (her sayfada) | ölçülen fark yok | | **GD-10:** `@fontsource-variable` (canlı) yerine alt kümelenmiş yerel `woff2` (`src/app/fonts/*`, `globals.css:1-38`, `layout.tsx:1-4`). Fraunces'ta SOFT=100 ve WONK=1 sabit. Öğren ekranlarında piksel farkı içerik dışında yok. Ama font dosyası ve özellikleri canlıdan farklı. | canlıdaki `@fontsource-variable` içe aktarmasına döner. `src/app/fonts/` ve `@font-face` blokları silinir. |
| `globals.css` | | | **GD-11:** dalda eklenen sınıflar (`.btn-sm`, `.btn-block`, `.btn-danger`, `.chip-sm`, `.rozet-*`, `.card-link`, `.card-flat`, `.not-kutu`, `.olcu`, `.ilerleme`, `.tablo`, `.sayfa-baslik`, `.metin`). Alıştırma masasına özgü eklemeler (`body:has([data-sayfa="alistirma"])`, koç çekmecesi `@container`, `.trainer .kt-*`) da bu dalda. | dosya canlıdaki haline döner (`git checkout 8bb0faf -- src/app/globals.css`). Alıştırma eklemeleri zaten silinecek ekrana ait. |
| `src/components/ui/*` | | | **GD-12:** canlıda yok. Yalnızca profil, gizlilik, sorumlu oyun, 404 ve silinecek sayfalar kullanıyor. Öğren hiç kullanmıyor. | silinir |
| `/`, `/range`, `/araclar`, `/sozluk`, `/blog`, `/cash`, `/turnuva`, `/yapay-zeka`, alıştırma koç ve kutlama düzeltmeleri | %4–20 | | Yeniden düzenleme ve renk sabitleri (`page.tsx:168`). | sayfalar silinir, farklar da gider |

**Sonuç.** Öğren ekranları canlıyla piksel düzeyinde aynı (GD-1 ve GD-3 hariç). Farklar profil, sorumlu oyun, gizlilik, 404 ve altbilgide toplanıyor. Bunların hepsi, canlı dalı taban alan görsel regresyon kapısıyla geri döndürülecek. Prompt'un 1.3 maddesi "yalnızca `src/components/ui` ile kur" diyor. Bu kütüphane canlıda olmadığı için **yeni ekranlar canlıdaki sınıflarla kurulur**: `globals.css` temel sınıfları (`.btn`, `.card`, `.chip`, `.tag`, `.eyebrow`, `.h1`, `.h2`, `.lead`) ve `ogren.css`.

### 0.2 Onay Ajanı'nın değişmezleriyle çelişki

`docs/ekip/ONAY-AJANI.md`, değişmez 1: "Sayfa adresleri aynı kalır: alıştırma, range, öğren, profil, araçlar, sözlük, blog, gizlilik, sorumlu oyun." Değişmez 2: "Mevcut spot verisi, … koç entegrasyonu, … sözlük korunur." Yeni prompt bu sayfaları ve koçu çıkarıyor. Her dalgada kapıda takılmamak için iki adım gerekiyor. Önce ürün sahibinin yeni prompt'u `KARARLAR.md`'ye "brif güncellemesi" olarak işlenmeli: değişmez 1'in yerine "silinen adresler yönlendirme sayfasıyla `/ogren`'e gider", değişmez 2'nin yerine "spot ve sözlük **verisi** korunur, sayfaları ve koç çıkar". Sonra `ONAY-AJANI.md` buna göre güncellenmeli. Bu adım plana Dalga 0 olarak konuldu.

## 1. Çıkarılacaklar

### 1.1 İskelet listesi (bölüm 0.4) ile repo

| İskelet satırı | Repoda | Karar | Kanıt ve not |
|---|---|---|---|
| `src/app/alistirma/` | var (13 dosya + `lib/`, 26 test) | **sil** | Yalnızca kendisi kullanıyor. |
| `src/components/masa/` | var (3 dosya) | **sil** | Yalnızca `alistirma` kullanıyor. |
| `src/components/PokerTable.tsx` | var | **korunur (listeden çıkar)** | `src/app/ogren/Alistirmalar.tsx:4` spot alıştırması için import ediyor. Silinirse 109 spot sorusu masasız kalır. |
| `src/components/ActionStrip.tsx` | var | **sil** | Yalnızca `src/app/page.tsx` (silinecek). |
| `src/lib/poker/engine/` | var (12 dosya, 39 test) | **sil** | Yalnızca alıştırma. `degerlendir.ts:16` PokerTable'a yalnızca yorumda atıf yapıyor. |
| `src/lib/client/rhythm.ts` (+ test) | var | **dönüştür** | Mantığı (25 dk / N el sonra engellemeyen ara kartı) Öğren'deki mola notuna taşınabilir (fikir F18). Dosya silinir. |
| `src/app/range/`, `src/app/araclar/` | var | **sil** | |
| `src/app/sozluk/`, `src/app/blog/`, `src/data/blog.ts`, `src/app/cash/`, `src/app/turnuva/`, `src/components/ModulePage.tsx`, `src/lib/glossaryLinker.ts` | var | **sil** | `src/data/blog.ts`'i `src/lib/poker/text.test.ts:4` de import ediyor. Test, blog metni kısmından arındırılır. |
| `src/app/yapay-zeka/`, `src/components/AiPanel.tsx`, `src/components/CoachChat.tsx`, `src/lib/server/ai.ts`, `src/app/api/ai/` | var | **sil, bir parça taşı** | `src/lib/poker/sizinti.test.ts:13`, `describeHand`'i `@/lib/server/ai`'den import ediyor. Rakip eli sızıntı testi (değişmez) bu fonksiyonla çalışıyor. `describeHand` spot görünümü yardımcısı olarak `src/lib/poker/` altına **taşınır**, test korunur. |
| `src/app/api/`, `src/lib/server/`, `db/`, `scripts/migrate.mjs`, `src/lib/client/store.ts` | var | **sil** | `store.ts`'in okuduğu `pd-cevaplar` ve `pd-kayitli` anahtarları **silinmez**. Yalnızca okunur ve indirilebilir kalır (bkz. 2). |
| `src/app/page.tsx`, `src/components/anasayfa/` | var | **dönüştür** | Kök adres öğrenme yolunu gösterir (yönlendirme ya da `OgrenYol`). `anasayfa/ogrenOzeti.ts`'teki "kaldığın yer" mantığı (+6 test) Öğren ana ekranındaki "Devam" kartına taşınabilir. `Cizimler.tsx` ve `spotlar.ts` silinir. |

### 1.2 Listede olmayan ama yola hizmet etmeyenler

**Ölü kod ve kullanılmayan bileşenler (silinenlerle birlikte ölecek olanlar)**

| Öğe | Kanıt | Karar |
|---|---|---|
| `src/components/RichText.tsx` | Yalnızca ModulePage, CoachChat, AiPanel, blog | sil |
| `src/data/topicNotes.ts` | Yalnızca `alistirma/OturumPanelleri.tsx` | sil |
| `src/lib/client/stats.ts` (+8 test), `src/app/profil/Growth.tsx` | Yalnızca profilin alıştırma istatistikleri | sil |
| `src/lib/client/env.ts` | Statik ya da sunucu ayrımı. Sunucu kalkınca anlamsız. | sil |
| `src/lib/poker/math.ts` (+11 test) | Yalnızca `araclar/Calculators.tsx` | **taşı**: `scripts/` altına, içerik üreticisi (pot odds, ICM) ve testleri için. |
| `src/components/brand/kutlama.ts` → `KUTLAMA_ESIKLERI`, `kutlamaEsigi` | Alıştırmadaki 5/10'luk seri kutlaması | dönüştür: `DersSonuIsareti` kalır, eşik mantığı silinir |
| `src/lib/ogren/ornek-mufredat.ts` (349 satır), `?ornek=1` | Geliştirme verisi, ama `src/lib/ogren/veri.ts:3` üzerinden üretim paketine giriyor | taşı: yalnızca testlerde kalsın |
| `globals.css` `.trainer` kuralları (53 seçici) | Çoğu alıştırma masasına ait. Öğren'deki `Spot` bileşeni de `.trainer` sarmalayıcısını kullanıyor (`Alistirmalar.tsx:418`). | **dokunma**: tasarım dosyası. Ölü kural görünümü etkilemez. |
| `package.json`: `@anthropic-ai/sdk`, `pg`, `@types/pg`, `server-only`, `zod`(?), `@fontsource-variable/*` | Sunucu ve yapay zeka kalkınca kullanılmaz. Fontsource artık yalnızca `font-kucult.py`'nin kaynağı. | sil (`zod` kullanımına bakılmalı; fontsource betik için `devDependencies`'e iner) |
| `next.config.ts`: `serverExternalPackages: ["pg"]`, sunuculu kipte güvenlik başlıkları | Sunucu yok | sadeleştir |
| `.github/workflows/pages.yml`: `rm -rf src/app/api` adımı | API silinince gereksiz | sil |
| `.env.example` | Veritabanı ve API anahtarı şablonu | sil |

**Artık bağlantısı olmayan ya da olmayacak sayfalar.** `/cash` ve `/turnuva` rehberleri yalnızca menüden ve Öğren'in "Kaynaklar" bölümünden açılıyor (`src/app/ogren/page.tsx:15-41`). `/yapay-zeka` statik sürümde "bu sürümde kapalı" diyen bir sayfa olarak duruyor ([`ekran/once/yapay-zeka-390.png`](ekran/once/yapay-zeka-390.png)).

**Silinen özelliklere atıf yapan metinler**

| Yer | Metin | Karar |
|---|---|---|
| `src/data/mufredat.json` (kaynağı `scripts/mufredat/icerik/*.json`) | 61 metin alanında iç ders kodu (`c5-d4'te`, `(o3-d4)`). 48 alanda "sitenin Range aracındaki", "Sitenin push aralıkları (src/data/ranges.json)", "sitenin yaklaşık çalışma aralıkları" (betikle sayıldı). | **dönüştür**: iskelet 8.4 kuralları kaynak dosyalara işlenir, test eklenir |
| `src/app/ogren/DersEkrani.tsx:320-331` | "Terimler (sözlükte, yeni sekmede)" → `/sozluk#…` | dönüştür: ders içi tanımlar (iskelet E5) |
| `src/app/ogren/page.tsx:9-13, 50-78` | Meta açıklama "Ayrıca rehberler, hesap makineleri, poker sözlüğü ve blog", "Kaynaklar: Masanın dışında çalış" bölümü | sil |
| `src/app/ogren/AnaEkran.tsx:168` | "Bir pist seç" girişi | dönüştür (yeni ana ekran) |
| `src/app/profil/Profile.tsx:167` | "Hesap açarsan tüm cihazlarında görürsün." Statik sürümde de görünüyor ([`ekran/once/profil-390.png`](ekran/once/profil-390.png)). | sil |
| `src/app/profil/Profile.tsx:305` | "Bu kurulumda hesap sistemi kapalı (veritabanı bağlı değil)." | sil |
| `src/app/profil/Profile.tsx:216, 239, 245-249, 319` | "İlk alıştırmanı yap", "Bu spotu masada çalış", `/yapay-zeka`, `/alistirma?el=` | sil |
| `src/app/sorumlu-oyun/page.tsx:62` | Blog yazısı bağlantısı "Tilt, varyans ve sorumlu oyun" | sil (yazının içeriği fikir F44'te derse dönüşebilir) |
| `src/app/gizlilik/page.tsx:14-19, 35-45, 65-79` | E-posta, şifre, Google, sunucudaki alıştırma cevapları, yapay zeka sağlayıcısı, "Profil sayfasından CSV ya da JSON" | dönüştür: "hesap yok, veri yalnızca bu cihazda" metni (iskelet H5). KVKK şablon notu kalır. |
| `src/app/not-found.tsx` | "Alıştırma masası", "Sözlük" butonları | dönüştür: "Öğrenme yoluna dön" |
| `src/app/opengraph-image.png` ve `.alt.txt` | "Poker kararlarını masada çalış. Türkçe Texas Hold'em alıştırma masası" | **korunur**: görsel bir marka varlığı ve metni görselin içinde. Görsel değiştirilmez. Yalnızca sayfa başlıkları ve `SITE_DESC` yeni kapsama göre yazılır. "Masada çalış" ifadesi, ders içi spot masası için de doğru kalıyor. |

**Menüdeki eski bağlantılar**

- `src/components/Nav.tsx:9-15`: Ana Sayfa, Alıştırma, Range, Öğren, Profil. `:17` LEARN listesi altı silinen yolu sayıyor.
- `src/components/Nav.tsx:64-66`: "Alıştırmaya başla" butonu.
- `src/app/layout.tsx:53-59`: altbilgide Sözlük, Blog, Hesap makineleri, Range matrisi bağlantıları.
- Karar: sadeleştir. Menü ve altbilgi yalnızca yolu, profili, sorumlu oyunu ve gizliliği gösterir. Alt menü 5 sütunlu bir ızgara (`Nav.tsx:75`, `grid-cols-5`). Öğeler azalınca aynı bileşen, aynı öğe stiliyle kalır; yalnızca sütun sayısı öğe sayısına eşitlenir (Öğren, Profil: `grid-cols-2`). Öğe tasarımı, ikon ve yazı değişmez. Bu, silme listesinin zorunlu sonucu.

**Sitemap, robots, Open Graph**

- `src/app/sitemap.ts:9`: 12 adres + 8 blog yazısı. Karar: kök, `/ogren`, `/profil`, `/sorumlu-oyun`, `/gizlilik`.
- `src/app/robots.ts:7`: `/api/` yasak. Karar: sadeleştir.
- `src/lib/site.ts:3-6` `SITE_DESC`: "örnek eller, alıştırmalar, öğrenme yolu, range matrisi, hesap makineleri ve hazır sorularla açıklama yapan koç". Karar: "Türkçe Texas Hold'em öğrenme yolu: kısa dersler, alıştırma ve tekrar."
- `src/app/layout.tsx:10`: başlık "Texas Hold'em alıştırma masası". Karar: dönüştür.

**README ve ekip belgeleri.** `README.md` bölüm 1 (klasör yapısı), 2 (sayfalar), 3 (yapay zeka), "Veritabanı şeması" ve Aşama 2–3 tabloları silinen özellikleri anlatıyor. Karar: README yeniden yazılır. `HAFIZA.md` ekip hafızası. Geçmişi anlattığı için silinmez, başına "kapsam değişti" notu eklenir.

## 2. Korunacak değer

| Kaynak (silinecek ya da sayfası kalkacak) | Kaybolacak değer | Nasıl korunur |
|---|---|---|
| **Spot verisi**: `src/data/hands.ts` (60 elle yazılmış) + `src/data/drills.json` (518 üretilmiş) | 577 spotun **cevabı testlerle sabitlenmiş** (`hands.test.ts`, `sizinti.test.ts`, `text.test.ts`). Derslerde yalnızca **83 benzersiz spot** kullanılıyor (109 soru, 26'sı tekrar). Yani **494 doğrulanmış karar** alıştırma masasıyla birlikte erişilemez olur. | Veri kalır. Spot alıştırma tipiyle ünitelere bağlanan "masada karar" setleri (F21). |
| **Masa görünümü**: PokerTable, Cards | Ders içi spot sorularının görseli | Kalır (1.1). |
| **Sözlük**: `src/data/glossary.ts` (174 terim; derslerde 152'si geçiyor) | Tanımlar `/sozluk` sayfasıyla birlikte ulaşılmaz olur. Ders girişindeki terimler bugün oraya bağlanıyor (`DersEkrani.tsx:326`). | Ders içi açılır kapanır tanımlar (iskelet E5, F05). |
| **Range matrisi**: `src/app/range/RangeTool.tsx` ve Öğren'deki `Range` girişi | Öğren'de zaten kendi 13x13 matrisi var (`Alistirmalar.tsx:355`, `role="grid"`, ok tuşlarıyla gezinme). Range aracının "pozisyona göre aralık" bilgisi `src/data/ranges.json`'da duruyor. | `ranges.json` kalır (içerik denetimi ve üretici kullanıyor). Range alıştırmaları 14 soruda kalıyor. Bu sayı `ranges.json`'dan üretilen sorularla artırılabilir (F21b). |
| **El motoru**: `src/lib/poker/engine/` | Çok sokaklı el oynatma. Rakip aksiyonları ve "tahmini" değerlendirme kural tabanlı, solver değil (Kapı A). | Motor silinir. "Mini el" fikri doğrulanabilir cevap üretemediği için elendi (F25). Değerlendirici (`evaluator.ts`) ve `replay.ts` kalır. Outs ve showdown alıştırmaları bunlarla kesin hesaplanır. |
| **Hesap makineleri**: `src/lib/poker/math.ts` | Pot odds, outs, SPR, ICM formülleri, 11 testle | `scripts/` altına taşınır. Sayısal soru üreticisinin doğrulayıcısı olur. |
| **Blog**: `tilt-ve-sorumlu-oyun` ve 7 yazı | Sorumlu oyun ve tilt anlatımı | Sorumlu oyun dersi fikri (F44), Onay Ajanı içerik kapısıyla. |
| **Rehberler**: `/cash`, `/turnuva` | Konuları müfredatta zaten var (o1–c10, t1–t6). | Ek değer yok. Sil. |
| **Oturum ritmi**: `rhythm.ts` | 25 dakikada bir engellemeyen ara kartı (sorumlu oyun) | Öğren'e mola notu olarak taşınabilir (F18). |
| **Alıştırma geçmişi**: `localStorage["pd-cevaplar"]`, `pd-kayitli` | Kullanıcının eski cevapları ve kaydettiği eller | Anahtarlar **silinmez ve üzerine yazılmaz**. Profilde "Eski alıştırma verini indir (JSON)" bağlantısı kalır (değişmez: veri kaybolmaz). |
| **Kaldığın yer mantığı**: `anasayfa/ogrenOzeti.ts` (+6 test) | Ana sayfadaki "kaldığın yer" | Yeni ana ekranın "Devam" kartında kullanılır. |

## 3. İskelet ile mevcut Öğren farkı

`src/app/ogren`, `src/lib/ogren` ve iskelet şartnamesi (bölüm 2–9) karşılaştırıldı.

| # | İskelette | Mevcut Öğren'de | Kanıt |
|---|---|---|---|
| 1 | **Kilitsiz yol.** "Hiçbir ders kilitli değil." Başlangıçtan öncekiler "Seviyenle geçildi". | **Kilit var.** Önkoşulu bitmemiş ders `kilitli`, adresle de girilemiyor. | `ilerleme.ts:236`, `DersEkrani.tsx:47-57` (Engel ekranı), [`ogren-balon-kilitli-390.png`](ekran/once/ogren-balon-kilitli-390.png) |
| 2 | **Seviye seçimi** (1–10, grup adları, yazı alanı, "(hazırlanıyor)") | Yok. "Seviye" yalnızca bulunulan ünitenin seviyesi olarak hesaplanıyor. | `ilerleme.ts:289-290` |
| 3 | **Yerleştirme kuralı** (başlangıç ünitesi, en yakın hazır ünite, "Seviye N üniteleri hazırlanıyor" uyarısı) | Yok. "Sıradaki" = ilk açık zorunlu ders. | `ilerleme.ts:287` |
| 4 | **Kısa seviye testi** (≤ 8 soru, bantlar, XP yok, kilit açmaz) | Yok. Onun yerine **seviye atlama testleri** var: 20 soru, geçince kapsamındaki dersler `tamam` + `testle` olur. Yalnızca kilitli düğümün balonundan bulunuyor ("Teste gir, ileri atla"). | `yol.ts:100-112`, `ilerleme.ts:442-454`, `YolHaritasi.tsx:318-321` |
| 5 | **Karşılama → pist seçimi → seviye → günlük hedef** | Yok. `/ogren` doğrudan iki pist kartı ve seri kartı gösteriyor. | [`ogren-390.png`](ekran/once/ogren-390.png) |
| 6 | **Günlük hedef**: Rahat 10 / Düzenli 30 / Yoğun 50 **XP**, ilk kurulumda bir adım | Hedef **ders sayısı** (1/2/3), ana ekranda düğme olarak duruyor | `AnaEkran.tsx:192-209`, `ilerleme.ts:491` |
| 7 | **Hatalarım** (global hata defteri, ≤ 60, 10'luk oturum, ilk denemede doğru bilinen düşer) | Yok. Ders başına `yanlis` listesi tutuluyor ve yalnızca tekrar oturumunda soru sırasını belirliyor. | `ilerleme.ts:42-43, 358-367` |
| 8 | **Tekrar zamanı** kartı | **Var** ("Bugünün tekrarı", günde bir öneri, 6 soru). Kural iskelettekine benziyor ama gün aralıkları sabit (≥ 1 gün zayıfsa, ≥ 7 gün). | `ilerleme.ts:318-331`, [`ogren-kayitli-1440.png`](ekran/once/ogren-kayitli-1440.png) |
| 9 | **Ders içi terimler** (açılır kapanır tanımlar) | `/sozluk`'e yeni sekmede bağlantı. Sayfa silinince kırık olur. Bağlantılar 34 px genişliğe kadar iniyor. | `DersEkrani.tsx:320-331`, ölçüm: `a:Renk 34x44` |
| 10 | **Klavye kısayolları**: 1–9 seçer, Enter kontrol ve devam, Esc çıkış | Yalnızca Esc ve form gönderimi (Enter). Radyo düğmelerinde ok tuşları tarayıcıdan geliyor. 1–9 yok. | `DersEkrani.tsx:124-133` |
| 11 | **Yeniden sorma**: yanlışlar ilk tur bitince **bir kez** | **İki kez** (`YENIDEN_EN_FAZLA = 2`). 11 soruluk ders 33 soruya kadar uzayabiliyor. | `DersEkrani.tsx:33, 148` |
| 12 | **Ders sonu**: "SIRADAKİ: <ders>" ve "Yola dön" | Tek buton: "DEVAM ET" haritaya döner. | `DersEkrani.tsx:469`, [`ders-sonu-390.png`](ekran/once/ders-sonu-390.png) |
| 13 | **XP**: ilk denemede doğru **ya da kabul** × 10 + 20 | Yalnızca doğru × 10 + 20. Kabul edilebilir cevap XP vermiyor. | `ilerleme.ts:396-398` |
| 14 | **Ustalık**: doğruluk ≥ oran; bir kez ustalaşan öyle kalır; en iyi doğruluk saklanır | Son N cevaplık kayan pencere: ustalık geri gidebilir; en iyi doğruluk yok | `ilerleme.ts:210-223` |
| 15 | **Son 7 gün** grafiği (profilde) | Yok | `src/app/profil/Learning.tsx` |
| 16 | **PLO** "Yakında" | Yok | |
| 17 | **Sorumlu oyun ve gizlilik ekranı** (ilkeler, uyarı işaretleri, YEDAM 115, 112, "hesap yok, veri bu cihazda") | `/sorumlu-oyun` var (115 bağlantısı `sorumlu-oyun/page.tsx:48`). `/gizlilik` hesap ve yapay zeka anlatıyor. "Veri yalnızca bu cihazda" notu Öğren girişinde tek cümle. | `gizlilik/page.tsx:14-19` |
| 18 | **İndir / sıfırla** | Var, üstüne **içe aktarma** da var | `Learning.tsx:26, 40, 104` |
| 19 | **Spot altında aksiyon özeti** (ekran okuyucu ve göz için) | Yok. Masada yalnızca koltuk, pot ve not var. PokerTable'da `role="img"` ya da metin özeti yok. | `PokerTable.tsx:82, 145`, [`ders-spot-390.png`](ekran/once/ders-spot-390.png) |

Mevcutta olup iskelette olmayanlar korunmalı: bozuk kayıt yedeği ve nötr not (`depo.ts:145-160`), sekmeler arası eşitleme (`depo.ts:173-176`), içe aktarma, "Yaklaşık bilgi" notu (`DersEkrani.tsx:244-252`), ünite bitince sakin "Şerefe!" (`DersEkrani.tsx:169-173`), Türkçe binlik sayı okuma (`d81bfc5`).

## 4. Kullanıcı yolculuğu denetimi

Her yolculuk derlenmiş sitede, ekran görüntüleri ve kodla birlikte izlendi.

### 4.1 Hiç bilmeyen yeni başlayan

1. `/` açılıyor. Büyük başlık "Poker kararlarını **masada** çalış." Birincil buton "Alıştırmaya başla". Öğrenme yolu ikincil bir yazı bağlantısı ([`anasayfa-390.png`](ekran/once/anasayfa-390.png)). **Yanılma:** acemi, hiçbir kuralı bilmeden 6 kişilik masaya ve "Call 3,7" kararına gönderiliyor.
2. Üstteki "Kaldığın yer" kartı ise "Kısa derslerle temelden başla" diyor. Aynı ekranda iki farklı başlangıç var.
3. `/ogren`: seri kartı ("Günlük seri: 0 gün"), hedef düğmeleri ve XP'den sonra iki pist kartı. **Takılma:** Cash ile Turnuva arasındaki farkı bilmiyor ve seçim yardımı yok. Aşağıda "Kaynaklar" (rehber, hesap makinesi, sözlük, blog) dikkat dağıtıyor.
4. Cash → yol haritası. İlk düğüm "Şu an · Açık", ikincisi kilitli. Kilitli düğüme dokununca balon ekranın altında açılıyor, kaydırmadan görünmüyor ([`ogren-balon-kilitli-390.png`](ekran/once/ogren-balon-kilitli-390.png)).
5. Ders girişi: 4–5 paragraf anlatım. "Terimler (sözlükte, yeni sekmede)" **yolculuğu bölüyor**: yeni sekmede sözlük açılıyor, ders ekranı ise tam ekran bir iletişim kutusu.
6. İlk soru: "Destede kaç kart var?" Yanlış cevaba açık ve iyi bir geri bildirim geliyor ([`ders-geri-bildirim-yanlis-390.png`](ekran/once/ders-geri-bildirim-yanlis-390.png)).
7. **Sıkılma:** yanlış soru iki kez daha soruluyor. 11 soruluk ders, çok yanlış yapan acemi için 30 soruyu geçebiliyor. Hiçbir ara durak yok.
8. Ders sonu: doğruluk %9 iken başlık "Ders tamam" ve bir sonraki ders açılıyor ([`ders-sonu-390.png`](ekran/once/ders-sonu-390.png)). **Yanılma:** "Bu dersi tekrar et" önerisi yok, hatalar listelenmiyor. "DEVAM ET" yola dönüyor, sıradaki derse değil.

### 4.2 Cash'te seviye 6 oyuncu

1. `/ogren` → Cash. Seviye seçimi yok. Pist kartı "Seviye 1" diyor.
2. Yol haritasında c9 "Flop: board ve c-bet" (seviye 6) **kilitli**. Önkoşul zinciri o1-d1'e kadar iniyor. **Takılma:** oyuncu bildiği 40+ dersi tek tek bitirmeden ilgili ünitesine giremiyor.
3. Çıkış yolu, seviye atlama testleri (o2-t, o4-t, c6-t, c8-t). "Teste gir, ileri atla" düğmesi ise **yalnızca kilitli bir düğümün balonunda** görünüyor (`YolHaritasi.tsx:318`). Keşfedilmesi zor.
4. c8-t'ye doğrudan girebilir (`ilerleme.ts:235`: testte önkoşul aranmaz). 20 soru, geçmek için ~%80. Geçerse o1–c8 bütün dersleri "testle açıldı · tamam" olur.
5. **Yanılma:** pist yüzdesi bir anda %60'ı geçiyor, oysa kullanıcı bu dersleri hiç görmedi. İskeletin "Seviyenle geçildi: tamamlanmış sayılmaz" kuralının tersi.
6. **Yanılma:** geçemezse yeniden c8-t'ye girmek ya da 40 dersi bitirmek zorunda kalıyor. Seviye 5'ten başlamanın yolu yok.
7. Ana sayfadaki "Kaldığın yer" o1-d1'i gösteriyor.

### 4.3 Turnuvacı, seviye 8

1. Turnuva pistinde seviye 7–10 üniteleri (t7 ICM temeli, t8 Balon ve final masası, t9 Özel formatlar, t10 Heads-up) **boş**. Dolu içerik t6 (seviye 6) ile bitiyor.
2. Haritada "İçerik hazırlanıyor" kutuları var. Oyuncu için yeni bir şey yok.
3. **Takılma:** en ilgili konusu ICM ve balon, iskelet halinde. Yalnızca başlıkları açılır kutuda görünüyor.
4. **Yanılma:** turnuva yolu o1, o2, t1, o3, t2, o4… diye ortak ünitelerle karışık ilerliyor (`mufredat.json` pistler). Pist kartı "Sıradaki: Turnuva ile cash farkı" diyor ([`ogren-kayitli-1440.png`](ekran/once/ogren-kayitli-1440.png)). Oyuncunun seviyesine dair bir sinyal yok.
5. t5–t6 (push/fold, all-in'e call) bu oyuncu için en değerli kısım. Ama **Onay Ajanı'ndan geçmedi**. Yayına girerse onaysız içerik görür.
6. İskeletteki kural, öneriyi "en yakın hazır ünitenin ilk dersi"ne (t6 "All-in'e call") düşürür ve "Seviye 8 üniteleri hazırlanıyor" der. Mevcut ürün bunu söylemiyor.

### 4.4 Üç gün ara veren düzenli kullanıcı

1. `/ogren`: "Günlük seri: 0 gün", "Bugün bir ders, seriyi yeniden başlatır." Dil nötr, değişmezle uyumlu.
2. "Bugünün tekrarı" kartı geliyor: en zayıf ya da 7 günden eski ders, 6 soru. İyi.
3. **Sıkılma ve takılma:** üç gün önce yarıda bıraktığı dersin cevapları kaydedilmemiş (çıkış onayı bunu söylüyor, `DersEkrani.tsx:216`). Ders baştan başlıyor (Kapı E notu).
4. Tekrar önerisi günde yalnızca **bir ders**. Hataları birden çok derse dağılmışsa göremiyor (`ilerleme.ts:319`).
5. Pist kartlarında "Bugün 0/2 · 0 gün" ve üstteki seri kartı aynı bilgiyi üç kez gösteriyor (`AnaEkran.tsx:180-215, 266-271`).
6. **Yanılma:** ustalık kayan pencereyle hesaplandığı için ustalaştığı ders, tekrarda iki yanlışla "tamam"a düşebiliyor (`ilerleme.ts:210-223`). Düğüm tacı kayboluyor. Bu kayıp vurgusu sayılabilir.

### 4.5 Yalnızca klavye ve ekran okuyucu kullanan kullanıcı

1. "İçeriğe geç" bağlantısı var. Öğren ana ekranında pist kartı bağlantısının erişilebilir adı çok uzun ("Cash pisti: yüzde 0 tamamlandı, 0/67 ders, seviye 1. Yol haritasını aç.", `AnaEkran.tsx:244`). Kabul edilebilir.
2. Yol haritası: 67 düğüm düğmesi sırayla sekme alıyor. **Takılma:** şu anki derse atlama bağlantısı yok. Ünite 5'e ulaşmak için ~35 Tab gerekiyor. Yapışkan ünite başlığı `aria-hidden` (doğru), ama ünite bantları `h2` olduğu için başlıkla gezinme çalışıyor.
3. Düğüm balonu `role="region"`, `aria-expanded` ile bağlı. Esc kapatıyor ve odağı düğüme döndürüyor (`YolHaritasi.tsx:232-250`). İyi. Balon odak almıyor. Ekran okuyucu kullanıcı "BAŞLA" düğmesine ulaşmak için Tab'a basması gerektiğini bilmiyor.
4. Ders ekranı `role="dialog" aria-modal`. Arka plan `inert`. Odak her soruda başlığa gidiyor, geri bildirim `aria-live` ile okunuyor (`DersEkrani.tsx:105-121, 230-232`). İyi.
5. **Takılma:** 1–9 kısayolu yok. Seçenekler radyo grubu (ok tuşları), eşleştirmede her terim ayrı düğme, range matrisinde ok tuşları var.
6. **Takılma:** spot sorusunda masa bir metin özeti vermiyor. Koltuklar `div`. Ekran okuyucu "BTN 100 D CO 100 …" gibi parçalar okuyor. "Kim ne yaptı" sırası yok (`PokerTable.tsx`).
7. Range matrisi hücreleri 390 px'te 26x26 (ölçüm, 169 öğe). WCAG 2.2 AA (24 px) karşılanıyor, prompt'un 44 px hedefi karşılanmıyor (iskelet istisnası).
8. Ders girişindeki terim bağlantıları 34 px genişlikte.
9. Hareket azaltma: `globals.css:@media (prefers-reduced-motion)` ve `DersEkrani` yol kaydırması buna uyuyor (`YolHaritasi.tsx:74`).

**Ölçüm özeti (iki boyutta, bütün ekranlar):** yatay taşma 0. Konsol hatası 0. Tek istisna, yerel sunucunun 404 yanıtı (beklenen). Öğren ekranlarında 44 px altı öğe: yalnızca range hücreleri ve terim bağlantıları.

## 5. İçerik durumu

Kaynak: `src/data/mufredat.json`, betikle sayıldı.

### 5.1 Ünite doluluğu

| Pist | Dolu üniteler | Boş üniteler (yalnızca iskelet) |
|---|---|---|
| Ortak | o1 Kartlar ve eller (sv1), o2 Masa ve el akışı (sv1), o3 Pozisyon (sv2), o4 Başlangıç elleri (sv3) | — |
| Cash | c5 Açılış aralıkları (sv3), c6 Blind savunması (sv4), c7 3-bet ve ötesi (sv5), c8 Postflop matematiği (sv5), c9 Flop: board ve c-bet (sv6), **c10 Value ve blöf (sv7)** | c11 Turn ve 3-bet potları (sv8), c12 River (sv9), c13 İleri konular (sv10): 25 ders |
| Turnuva | t1 Turnuva nedir (sv1), t2 Stack'i ölçmek (sv2), t3 Derin stack (sv3), t4 Orta stack (sv4), **t5 Push/fold (sv5)**, **t6 All-in'e call (sv6)** | t7 ICM temeli (sv7), t8 Balon ve final masası (sv8), t9 Özel formatlar (sv9), t10 Heads-up (sv10): 32 ders |

- Toplam 187 ders: 130'u dolu, 57'si iskelet. 1450 alıştırma. Yolda görünen ders sayısı Cash'te 67 ve Turnuva'da 64 (zorunlu ve dolu olanlar).
- Seviye kapsaması: Cash'te seviye 8–10, Turnuva'da seviye 7–10 boş. Bu, iskeletteki H1 hatasının kaynağı.
- **t5–t6 (203 alıştırma) Onay Ajanı'ndan geçmedi.** c9–c10 onaylı.

### 5.2 Uzunluk, zorluk, tip

- **Ders uzunluğu:** normal dersler 10–12 alıştırma (91 ders, medyan 11). Kontrol 12, tekrar 8, seviye testi 20. Tahmini süre: 91 derste 5 dk, 16'sında 4, 16'sında 6, testlerde 10 dk. Yeniden sorma (×2) bu süreleri yanlış sayısına göre uzatıyor.
- **Zorluk** (1–5): 209 / 313 / 405 / 325 / 198. Dengeli. Ama sıra zorluğa göre değil, yazıldığı sırada.
- **Tip dağılımı:**

  | Tip | Adet | Oran |
  |---|---|---|
  | secmeli | 507 | %35 |
  | sayi | 421 | %29 |
  | dogruYanlis | 316 | %22 |
  | spot | 109 | %7,5 |
  | eslestirme | 57 | %4 |
  | siralama | 26 | %2 |
  | range | 14 | %1 |

  - **Doğru/yanlış %22.** Şansla %50 bilinen bir tip. Öğrenme sinyali zayıf.
  - **Range yalnızca 14 soru.** Aralık düşüncesi müfredatın merkezinde olduğu halde.
  - **Spot %7,5.** Postflop kararları (c9–c10) için 20 spot sorusu var.
- **Betikli denetim:** 806/1450 alıştırma betikle doğrulanıyor. 15 alıştırma "doğrulama gerekli".

### 5.3 Tekrarlanan soru kalıpları

En sık soru başlangıçları:

| Kalıp | Adet | Yer |
|---|---|---|
| "BB ante 1 …" | 115 | turnuva |
| "CO 2,5 BB …" | 23 | |
| "BTN 2,5 BB …" | 22 | |
| "UTG 2,5 BB …" | 15 | |
| "Bu müfredatın çalışma …" | 9 | |
| "Eşleştir." | 9 | |
| "Terimi tanımıyla eşleştir." | 4 | |

Turnuva sorularının büyük kısmı aynı varsayım cümlesiyle açılıyor. Doğru bir şeffaflık, ama okuma yükü getiriyor. Varsayım, ders girişinde bir kez ve soruda kısa bir "BB ante 1" etiketiyle verilebilir. Bu bir içerik sadeleştirme fikri (Ç-fikirleri).

### 5.4 Zayıf ve eksik konular

- **Boş üniteler:** turn ve river oyunu (c11–c12), ICM ve balon (t7–t8). Raporlarda `docs/mufredat/02-bosluk-raporu.md` ayrıca şunları sayıyor:
  - equity realization sözlükte yok;
  - donk bet ve river value boyutu için spot yok;
  - turnuvaya özgü açılış aralığı yok (`ranges.json` yalnızca cash açılış ve 6/10/15 BB push).
- **Sorumlu oyun** müfredatta bir ders olarak yok. Yalnızca ayrı bir sayfa.
- **Metin temizliği gerekiyor** (1.2): 61 iç kod, 48 silinen özellik atfı.
- **Paket boyutu:** müfredat istemci paketinde. `/ogren`'in yüklediği JavaScript ~1,9 MB, en büyük parça 840 KB (gzip 180 KB). Telefonda ilk açılış ve çevrimdışı kullanım için önemli.

## 6. Özet: Aşama B'ye taşınan sorunlar

| Kod | Sorun | Kanıt |
|---|---|---|
| S1 | Kilitli yol, seviye yok. Deneyimli oyuncu 40 dersi geçmeden konusuna giremiyor. | 3.1–3.4, 4.2 |
| S2 | Ana sayfa ve menü acemiyi alıştırma masasına gönderiyor. Silinecek sayfalara 20+ bağlantı var. | 1.2, 4.1 |
| S3 | Hatalar görünmüyor. Yanlışlar iki kez yeniden soruluyor, ders sonunda özet yok, düşük doğrulukta da "Ders tamam" deniyor. | 3.7, 3.11, 4.1 |
| S4 | Tekrar günde tek ders, aralıkları kalibre değil, ustalık geri gidebiliyor. | 3.8, 3.14, 4.4 |
| S5 | Sözlük sayfası silinince ders terimleri kırık kalır. | 3.9 |
| S6 | 494 doğrulanmış spot kullanılmıyor. Spot, range ve hesap soruları az, doğru/yanlış çok. | 2, 5.2 |
| S7 | Klavye kısayolu yok, spot masasının metin özeti yok, haritada atlama yok. | 4.5 |
| S8 | İçerik metinleri silinen özelliklere ve iç kodlara atıf yapıyor. | 1.2 |
| S9 | Yarıda kalan ders kaybediliyor. Ders sonu sıradaki derse götürmüyor. | 3.12, 4.4 |
| S10 | Turnuva 7+ ve Cash 8+ boş. Kullanıcıya söylenmiyor. t5–t6 onaysız. | 4.3, 5.1 |
| S11 | Profil ve gizlilik, statik sürümde de var olmayan hesap ve yapay zekayı anlatıyor. | 1.2 |
| S12 | Dalın görünümü canlıdan ayrışmış (GD-1…GD-12): canlıya geri döndürülmeli. Onay Ajanı'nın değişmezleri yeni kapsamla çelişiyor. | 0.1, 0.2 |
