# Dalga 1 · Sadeleşme (S5, S1, S2, S10, S3)

Tarih: 2026-12-08. Plan: [03-plan.md](03-plan.md) §5. Taban: canlı dal `origin/claude/charming-davinci-emhvz1` (`8bb0faf`), görüntüleri [`ekran/once/`](ekran/once/).

Yayınlandığında kullanıcı ne görür: yalnızca öğrenme yolu, profil, sorumlu oyun ve gizlilik; canlıyla aynı görünüm; eski adresler yola yönlendiriyor; terim tanımları ders içinde açılıyor; ders metinlerinde iç kod ya da "sitenin Range aracı" yok.

## 1. Yapılanlar

### S1 · Duolingo dışı yüzeylerin silinmesi

- **Silinen:** `src/app/alistirma/` (masa, koç, 26 test), `src/app/range/`, `src/app/araclar/`, `src/app/sozluk/`, `src/app/blog/`, `src/app/cash/`, `src/app/turnuva/`, `src/app/yapay-zeka/`, `src/app/api/`, `src/lib/server/`, `src/lib/poker/engine/` (39 test), `src/components/masa/`, `ActionStrip`, `AiPanel`, `CoachChat`, `ModulePage`, `RichText`, `src/components/anasayfa/`, `src/data/blog.ts`, `src/data/topicNotes.ts`, `src/lib/glossaryLinker.ts`, `src/lib/client/{store,env,rhythm,stats}.ts` (+ testleri), `db/`, `scripts/migrate.mjs`, `.env.example`. Kutlama: alıştırmanın 5/10 seri kutlaması (`kutlama.ts`, `Kutlama`, `useSeriKutlamasi`) silindi; `TokusanIsaret` ve `DersSonuIsareti` kaldı.
- **Kalan:** `PokerTable.tsx`, `Cards.tsx` (ders içi spot), `hands.ts`, `drills.json`, `glossary.ts`, `ranges.json`, `evaluator.ts`, `replay.ts`.
- **Taşınan:** `describeHand` → `src/lib/poker/spotMetni.ts` (sızıntı testi buradan çalışıyor; "Sitenin önerdiği" yerine "Önerilen hamle"). `src/lib/poker/math.ts` → `scripts/math.ts` (testi `src/lib/poker/math.test.ts`'te kaldı). `text.test.ts` blog kısmı çıkarıldı.
- **Yönlendirme kararı:** `/`, `/alistirma/`, `/range/`, `/araclar/`, `/sozluk/`, `/blog/`, `/blog/<8 yazı>/`, `/cash/`, `/turnuva/`, `/yapay-zeka/` ortak `src/components/Yonlendir.tsx` ile statik sayfa üretir: `<meta http-equiv="refresh" content="0; url=../ogren/">` (göreli, basePath'ten bağımsız, JavaScript kapalıyken de), istemcide `router.replace("/ogren")`, görünür "Öğrenme yoluna git" (`.btn-primary`), `robots: noindex`. Görünüm canlıdaki 404 sayfasının işaretlemesiyle aynı (`.h1`, `.lead`, `.btn`).
- **Menü:** Öğren, Profil (+ tema). Masaüstündeki Ana Sayfa, Alıştırma, Range ve "Alıştırmaya başla" kalktı; alt menü `grid-cols-5` → `grid-cols-2` (öğe stili aynı). Logo `/ogren`'e gider. **Altbilgi:** 18+ metni, Sorumlu oyun, Gizlilik ve KVKK. **Öğren:** "Kaynaklar" bölümü silindi. `Main` artık tek genişlik.
- **Meta:** başlık "Cheers — Texas Hold'em öğrenme yolu", `SITE_DESC` "Türkçe Texas Hold'em öğrenme yolu: kısa dersler, alıştırma ve tekrar.", sitemap `/`, `/ogren`, `/sorumlu-oyun`, `/gizlilik`; robots yalnızca `/profil`'i dışlar.
- **Paket ve yapılandırma:** `pg`, `@anthropic-ai/sdk`, `server-only`, `zod`, `@types/pg` ve `db:migrate` çıktı; `axe-core` geliştirme bağımlılığı olarak eklendi (yalnızca test). `next.config.ts`'ten `serverExternalPackages` ve sunuculu kip başlıkları çıktı. İş akışında `rm -rf src/app/api` yok; derlemeden sonra `node scripts/baglanti-tara.mjs out` (yeni) çalışıyor.
- **Belgeler:** `README.md` yeni kapsama göre yeniden yazıldı; `HAFIZA.md` başına kapsam notu.

### S5 · Canlı görünüme dönüş

`8bb0faf`'tan geri alınan dosyalar: `globals.css` (bayt bayt aynı), `layout.tsx` (`@fontsource-variable` içe aktarması), `Nav.tsx`, `PokerTable.tsx` (fold koltuğu `opacity-45`), `profil/*`, `sorumlu-oyun/page.tsx`, `gizlilik/page.tsx`, `not-found.tsx`, `ogren/AnaEkran.tsx` (`CASH`), `OgrenYol.tsx` ve `ogren/page.tsx` (`60vh`). `src/components/ui/` ve `src/app/fonts/` silindi. Üstüne yalnızca S1 ve S3'ün metin ve bağlantı değişiklikleri işlendi.

### S2 · Müfredat metin temizliği

- `scripts/mufredat/temizle.mts` (yeni, testli): iç ders kodlarını ders adına (iskelet 8.4 ekleri: -de/-te → dersinde, -e/-a → dersine, -den/-ten → dersinden, -i/-ı → dersini; ayrıca -in → dersinin, -deki → dersindeki, çoğul "dersleri"), aynı kuralla ünite kodlarını ünite adına ("o4'te" → "“Başlangıç elleri” ünitesinde") çevirir. "(o1–o4)" gibi kod aralıkları silinir. Atıflar: "sitenin Range aracındaki" → "Cheers'ın", "(src/data/ranges.json)" silinir, "sözlükteki push/fold sınırının" → "push/fold tanımındaki sınırın", "sitedeki spotlarda" → "derslerdeki spotlarda", "Sitedeki pot odds spotlarında" → "Derslerdeki …", "Sitedeki aralıkları" → "Cheers'ın aralıklarını", "sitenin/Sitenin" → "Cheers'ın". Kimlik, `spotKimlik`, `denetim`, `terimler` alanlarına dokunmaz; kaynak dosyanın biçimini korumak için yalnızca değişen metin değerleri ham dosyada değiştirilir.
- Kaynak dosyalara işlendi (c5–c10, o3, t2–t4; 10 dosya), `iskelet.py` ile `mufredat.json` yeniden üretildi (76 satır).
- **t5.json ve t6.json'a dokunulmadı** (koordinatör notu: paralel iş kolu Onay Ajanı düzeltmeleriyle güncelliyor ve aynı temizliği uygulayacak). `temizle.mts` bu iki dosyayı `BEKLEYEN` listesiyle atlıyor; `dogrula.ts`'in yeni `yasakKaliplar()` denetimi testte t5–t6'yı geçici olarak hariç tutuyor.
- `src/lib/mufredat/dogrula.ts`: `yasakKaliplar(m, haric)` görünen metinde iç ders kodu ve atıf arar (testli).

### S10 · Ders içi terimler

`DersEkrani.tsx` `Giris`: "Terimler (sözlükte, yeni sekmede)" bağlantıları yerine "Bu derste geçen terimler" başlığı ve her terim için kapalı başlayan `<details>`; tanım `glossary.ts`'ten. Yalnızca canlıdaki sınıflar (`.link`, `font-sans text-sm font-bold`, `text-muted`), yeni CSS yok. Açık terim satırı tam genişliğe yayılır (`has-[details[open]]:basis-full`).

### S3 · Profil ve gizlilik sadeleşmesi

- Profil: başlık "Profil", "İlerlemen yalnızca bu cihazda saklanıyor. Hesap gerekmez."; yalnızca Öğrenme yolu kartı (pistler, seri, XP, zayıf dersler, dışa/içe aktar, sıfırla). Hesap formu, "Çözülen soru", Gelişim, Kaydedilen eller, CSV/JSON alıştırma indirmesi ve "Hesap açarsan…" metni yok. Eski `pd-cevaplar`/`pd-kayitli` varsa "Eski alıştırma verin" kartı ve "Eski alıştırma verini indir (JSON)" düğmesi (`src/lib/client/eskiVeri.ts`: yalnızca `getItem`, bozuk JSON'da ham metni korur, depo hatasında çökmez).
- Gizlilik: "Hesap yok; ilerlemen yalnızca bu cihazda", cihazda tutulan veriler tablosu, haklar (dışa aktar, Sıfırla), KVKK şablon notu. E-posta, şifre, Google, yapay zeka, güvenlik bölümü çıktı.
- Sorumlu oyun: blog bağlantısı çıktı; ilkeler, uyarı işaretleri, YEDAM, `tel:115`, 112 yerinde.
- 404: "Öğrenme yoluna dön" tek düğme.

## 2. Kabul ölçütleri

Playwright betiği: 390x844 ve 1440x900, statik derleme (`out/`, `/cheers` basePath). **98/98 geçti.**

| Özellik / ölçüt | Sonuç | Kanıt |
|---|---|---|
| S1/1 silme listesi yok; PokerTable, Cards var | geçti | dosya listesi (§1), `ls src/components` |
| S1/2 17 eski adres (8 sayfa + 8 yazı + `/`) JS **kapalıyken** meta refresh ile `/ogren/`'e | geçti (17/17) | Playwright, `javaScriptEnabled: false` |
| S1/2 JS açıkken `/range/`, `/blog/icm-nedir/`, `/` → `/ogren/` | geçti (iki boyut) | Playwright |
| S1/2 görünür "Öğrenme yoluna git" | geçti | [`yonlendirme-390.png`](ekran/dalga-1/yonlendirme-390.png) |
| S1/3 `out/` içinde silinen adrese `href` yok, kırık iç bağlantı 0, harici kaynak yok | geçti | `node scripts/baglanti-tara.mjs out`: "24 sayfa, 213 iç bağlantı tarandı; 0 hata." |
| S1/4 menü Öğren + Profil (+ tema); altbilgi 18+, Sorumlu oyun, Gizlilik ve KVKK; Kaynaklar yok | geçti (iki boyut) | Playwright |
| S1/5 sitemap 4 adres; robots'ta `/api/` yok; başlık ve açıklamada silinen özellik yok | geçti | `out/sitemap.xml`, `out/robots.txt`, Playwright |
| S1/6 sızıntı testi `spotMetni.ts`'ten yeşil; `text.test.ts` blogsuz yeşil | geçti | vitest |
| S1/7 `pg`, `@anthropic-ai/sdk`, `server-only`, `@types/pg` yok; iş akışında `rm -rf src/app/api` yok | geçti | `package.json`, `.github/workflows/pages.yml` |
| S5/1 `globals.css` `8bb0faf` ile bayt bayt aynı | geçti | `git diff --quiet 8bb0faf -- src/app/globals.css` |
| S5/2 `@fontsource-variable` içe aktarması; `src/app/fonts/` yok | geçti | `layout.tsx:3-4` |
| S5/3 `src/components/ui/` yok; `grep -r "components/ui" src` boş | geçti | |
| S5/4 `git diff 8bb0faf` profil, sorumlu oyun, gizlilik, 404, menü, altbilgide yalnızca S1/S3 metin ve bağlantı değişiklikleri | geçti | `layout.tsx` (−5 bağlantı, başlık), `Nav.tsx` (öğeler, sütun sayısı), `sorumlu-oyun` (−blog), `not-found` (buton), gizlilik ve profil (S3 metni, canlı sınıflar) |
| S5/5 görsel regresyon | geçti (beklenen farklar dışında) | §4 |
| S5/6 pist kartı `CASH` (uppercase), yükleme iskeleti `60vh` | geçti | Playwright (`text-transform: uppercase`), `OgrenYol.tsx:25`, `page.tsx:14` |
| S2/1 `mufredat.json` görünen metinde `\b[oct]\d{1,2}-(d\d+\|k\|t\|r)\b` 0 | **geçti, t5–t6 hariç** | `yasakKaliplar(m, {t5,t6})` = [] (vitest). t5–t6 paralel iş kolunda. |
| S2/2 "Range aracı", "sitenin", "Sitenin", "sitedeki", "sözlükteki", "src/" 0 | **geçti, t5–t6 hariç** | aynı test; t5–t6 kaynak dosyalarında kalan: iç kod 15, atıf 34 eşleşme |
| S2/3 ekler iskelet 8.4 ile; dönüşümler birim testli | geçti | `src/lib/mufredat/temizle.test.ts` (16 ek + ünite/çoğul + kod + atıf + alan testi) |
| S2/4 kaynak dosyalarda; `iskelet.py` yeniden üretince aynı; `--kontrol` temiz | geçti | `iskelet.py --kontrol` 0; `temizle.mts --kontrol` "0 dosya" |
| S2/5 betikli denetim 806; hiçbir alıştırmanın `dogru`, `kabulEdilebilir`, `denetim`, `spotKimlik` alanı değişmedi | geçti | `denetle.mts`: "130 dolu ders, 1450 alıştırma; 806 tanesi betikle denetlendi."; önce/sonra karşılaştırması 1450/1450, fark 0 |
| S10/1 başlık; her terim kapalı `<details>`; `summary` ≥ 44x44 | geçti | 44x44 ölçüldü (iki boyut) |
| S10/2 tanım `glossary.ts` metni; `/sozluk` bağlantısı ve yeni sekme yok | geçti | |
| S10/3 dersteki 152 terimin hepsi sözlükte | geçti | `dogrula.test.ts` |
| S10/4 Tab ile terime, Enter aç, Boşluk kapat; odak tuzağı bozulmuyor (60 Tab) | geçti | Playwright |
| S10/5 görsel: kapalıyken fark yalnızca terim satırı bölgesinde | geçti | `ders-giris-1440` %0,28, kutu (400,659)–(656,754) = terim satırı; `ders-giris-390` %0,00 (satır görünür alanın altında) |
| S3/1 profilde hesap, çözülen soru, gelişim, kaydedilen eller, CSV yok; öğrenme yolu kartı var | geçti | [`sonra/profil-kayitli-1440.png`](ekran/dalga-1/sonra/profil-kayitli-1440.png) |
| S3/2 eski anahtar varken indirme görünüyor ve iki anahtarı indiriyor; yokken görünmüyor; anahtarlar bayt bayt aynı | geçti | Playwright; `eskiVeri.test.ts` (yalnızca `getItem`, bozuk veri, depo hatası) |
| S3/3 gizlilikte "e-posta", "şifre", "Google", "yapay zeka" yok; "Hesap yok; ilerlemen yalnızca bu cihazda" ve şablon notu var | geçti | [`gizlilik-390.png`](ekran/dalga-1/gizlilik-390.png) |
| S3/4 sorumlu oyun: ilkeler, uyarı işaretleri, YEDAM, `tel:115`, 112; blog yok | geçti | |
| S3/5 canlı işaretleme | geçti | §4 |

## 3. Kapılar

| Kapı | Sonuç |
|---|---|
| `npx tsc --noEmit` | temiz |
| `npx vitest run` | **748/748**, 9 dosya (önce 808/16; fark silinen alıştırma, motor, ritim, istatistik, kutlama, ana sayfa testleri; yeni: `eskiVeri`, `temizle`, `dogrula` eklemeleri) |
| `python3 scripts/mufredat/iskelet.py --kontrol` | temiz |
| `node scripts/mufredat/denetle.mts` | 130 dolu ders, 1450 alıştırma, 806 betikli denetim, hata 0 |
| `node scripts/mufredat/temizle.mts --kontrol` | 0 dosya bekliyor (t5–t6 hariç) |
| Statik derleme (`STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npx next build --webpack`) | yeşil, 28 rota |
| `node scripts/baglanti-tara.mjs out` | 24 sayfa, 213 iç bağlantı, 0 hata (kırık bağlantı, silinen adrese bağlantı, harici kaynak) |
| Konsol hatası (iki boyut, bütün ekranlar) | 0 (yalnızca `/olmayan-sayfa/` için beklenen 404 yanıtı) |
| Yatay taşma (iki boyut, bütün ekranlar) | 0 |
| axe-core 4.10.3 (wcag2a, wcag2aa, wcag21a, wcag21aa), iki boyut: ogren, ogren-cash, ders girişi (terim açık), ders sorusu, çıkış onayı, profil, profil + eski veri, gizlilik, sorumlu oyun, 404 | **0 ihlal** (20 ölçüm) |
| Klavye | ders girişi: Tab → terim, Enter/Boşluk, odak tuzağı, BAŞLA ile soruya geçiş |
| 44 px altı öğe | yalnızca range matrisi hücreleri (26 px, istisna), görünmez "İçeriğe geç" ve dosya girişi, gizlilik metnindeki satır içi "Profil" bağlantısı (canlıdaki ile aynı, satır içi istisna) |
| Sızıntı testi | yeşil (vitest, `sizinti.test.ts`) |

## 4. Görsel regresyon (canlı tabana karşı)

Yöntem: [`ekran/once/`](ekran/once/) ile aynı betik ve tohum ([01-inceleme](01-inceleme.md) §0.1); herhangi bir kanalda 16'dan büyük fark olan piksel oranı ve fark kutusu. "Sonra" görüntüleri: [`ekran/dalga-1/sonra/`](ekran/dalga-1/sonra/).

| Ekran | 390 | 1440 | Fark nerede | Değerlendirme |
|---|---|---|---|---|
| ders-soru-sayi, ders-geri-bildirim-yanlis, ders-cikis-onayi, ders-spot, ders-range | %0,00 | %0,00 | yok | aynı |
| ders-sonu | %0,00 | %0,12 | ders sonu sayıları | tabandaki bilinen fark (rastgele kalan cevaplar, 01 §0.1) |
| ders-giris | %0,00 | %0,28 | terim satırı | beklenen (S10/5) |
| tekrar-giris | %1,12 | %0,28 | terim satırı | beklenen (S10; tekrar girişinde de terimler gösteriliyor) |
| sorumlu-oyun | %0,65 | %0,65 | yalnızca menü | beklenen (S1/4); blog satırı görünür alanın altında |
| ogren-cash, ogren-turnuva, ogren-balon-kilitli, ogren-cash-kayitli | %0,66–0,94 | %0,65–0,71 | menü + içerik sayıları (0/53 → 0/67) | beklenen (S1/4; plandaki içerik sayısı istisnası) |
| ogren, ogren-kayitli | %0,69–0,70 | %1,81 / %0,97 | menü, içerik sayıları; "Kaynaklar" bölümü kalkınca altbilgi yukarı çıktı | beklenen (S1/4) |
| profil, profil-kayitli | %18,12 / %14,70 | %9,33 / %9,22 | hesap, istatistik, kaydedilen eller kartları kalktı; öğrenme yolu kartı canlıdaki işaretlemeyle aynı | beklenen (S3/1) |
| gizlilik | %8,96 | %5,00 | metin (hesap ve yapay zeka bölümleri çıktı) | beklenen (S3/3); kart, tablo, not kutusu canlı işaretleme |
| 404 | %3,68 | %1,41 | iki düğme → "Öğrenme yoluna dön" | beklenen (S1, 01 §1.2) |
| anasayfa, alistirma, range, araclar, sozluk, blog, blog-yazi, cash-rehber, turnuva-rehber, yapay-zeka | — | — | sayfa yönlendiriyor | beklenen (S1/2) |

Değerlendirme: özellik eklenmeyen ekranlarda (ders ekranları) fark 0; diğer bütün farklar plandaki beklenen farklar (menü/altbilgi sadeleşmesi, içerik sayıları, terim satırı, S3 metinleri, yönlendirme). Yeni renk, yazı tipi, gölge ya da yarıçap yok; yeni CSS kuralı yok.

Yeni ekranlar: [`ders-giris-terim-acik-390.png`](ekran/dalga-1/ders-giris-terim-acik-390.png), [`ders-giris-cok-terim-1440.png`](ekran/dalga-1/ders-giris-cok-terim-1440.png), [`profil-eski-veri-390.png`](ekran/dalga-1/profil-eski-veri-390.png), [`yonlendirme-390.png`](ekran/dalga-1/yonlendirme-390.png), [`yonlendirme-1440.png`](ekran/dalga-1/yonlendirme-1440.png).

## 5. Bilinen sınırlar ve açık işler

- **t5–t6 metin temizliği** paralel iş kolunda; bitince `temizle.mts`'teki `BEKLEYEN` ve `dogrula.test.ts`'teki hariç listesi boşaltılmalı. O zamana kadar S2/1–2 t5–t6 için kırmızı sayılır ve **Kapı K ONAY almadan dalga yayınlanmaz**.
- Font alt kümesinin geri alınması sayfa ağırlığını artırır (~170 KB; 03-plan §6 Risk 1), canlı tasarım talimatının sonucu.
- `ornek-mufredat.ts` (`?ornek=1`) üretim paketinde kalıyor (Ç09 seçilmedi).
- `src/components/anasayfa/ogrenOzeti.ts` ("kaldığın yer") ana sayfayla birlikte silindi; S6'da gerekirse yeniden yazılır.
- Terim açıkken diğer terimler alt satıra kayıyor (açık satır tam genişlik). Kapalıyken satır tek sıra.
- "Ayrıntısı “Check-raise” dersi" gibi birkaç cümle kuralın ürettiği biçimde (anlamı açık, ek uyumu tam değil); Onay Ajanı örneklem okumasında bakılmalı.
- Gerçek ekran okuyucu ile deneme yapılmadı (axe ve DOM ölçümü).

## 6. Commit'ler

- `f043e09` S1 silme, S5 canlıya dönüş, S3 profil ve gizlilik, yönlendirmeler.
- `dae65ed` S2 müfredat metin temizliği, S10 ders içi terimler.
- `a4990dd` Dalga 0 belgeleri, README, HAFIZA.
- (bu belge ile) bağlantı taraması, iş akışı adımı, rapor ve ekran görüntüleri.

Geri alma: S5+S1+S3 tek commit (`f043e09`) — plan ayrı commit öneriyordu, iç içe dosyalar (layout, Nav) yüzünden birleşti; `git revert f043e09` hepsini birlikte geri alır. S10, S1 ile birlikte geri alınmalı (sözlük sayfası yok).

## 7. Onay Ajanı

Karar koordinatör tarafından bağımsız Onay Ajanı'yla alınacak; bu belge yazılırken karar yok.
