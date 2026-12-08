# Cheers

Türkçe Texas Hold'em öğrenme yolu: Duolingo mantığında kısa dersler, alıştırma ve tekrar. Cash ve turnuva için iki pist, ortak temel üniteler, ders içinde spot, range, sayı, eşleştirme ve sıralama alıştırmaları. Site bir strateji çalışma aracıdır; gerçek parayla oyun oynatmaz, bahis önermez, kazanç vaat etmez. 18 yaş ve üzeri içindir.

- **Ön yüz:** Next.js 16 (App Router) + React 19 + Tailwind CSS 4, TypeScript
- **Yayın:** GitHub Pages, statik dışa aktarım (`basePath: /cheers`). Sunucu, hesap, veritabanı ve çalışma anında harici istek yok.
- **Kayıt:** tarayıcıda (`localStorage`), sürümlü anahtar `cheers:ogren:v1`; bozuk kayıt yedeklenir, nötr not gösterilir.

> Kapsam 2026-12-08'de daraltıldı: alıştırma masası, range aracı, hesap makineleri, sözlük sayfası, blog, rehberler, yapay zeka koçu, hesap ve API kaldırıldı. Eski adresler öğrenme yoluna yönlendirir. Ayrıntı: [`docs/ekip/KARARLAR.md`](docs/ekip/KARARLAR.md), [`docs/gelistirme/`](docs/gelistirme/).

## Çalıştırma

```bash
npm install
npm run dev                     # http://localhost:3000/ogren
```

Statik sürüm (GitHub Pages ile aynı):

```bash
STATIC_EXPORT=1 NEXT_PUBLIC_STATIC=1 npx next build --webpack   # çıktı: out/
```

Diğer komutlar: `npm test` (vitest), `npm run typecheck`, `npm run ranges` (range verisini yeniden üretir).

Müfredat betikleri:

```bash
python3 scripts/mufredat/iskelet.py           # src/data/mufredat.json'u içerik dosyalarından üretir
python3 scripts/mufredat/iskelet.py --kontrol # çıktı güncel değilse 1 ile çıkar
node scripts/mufredat/denetle.mts             # hesaplanabilir cevapları bağımsız olarak yeniden hesaplar
node scripts/mufredat/temizle.mts --kontrol   # görünen metinde iç kod ya da silinen özelliğe atıf kalmış mı
```

## 1. Klasör yapısı

```
src/app/ogren/            Öğrenme yolu: ana ekran, yol haritası, ders ekranı, alıştırma tipleri (ogren.css)
src/app/profil/           Öğrenme ilerlemesi, dışa/içe aktarma, sıfırlama, eski alıştırma verisinin indirilmesi
src/app/sorumlu-oyun/     Sorumlu oyun ilkeleri, uyarı işaretleri, YEDAM 115, 112
src/app/gizlilik/         KVKK aydınlatma metni (şablon): hesap yok, veri yalnızca bu cihazda
src/app/<eski adres>/     Kaldırılan sayfaların yönlendirmesi (components/Yonlendir.tsx)
src/components/           Menü, PokerTable ve Cards (ders içi spot masası), marka (CheersMark, ders sonu işareti)
src/data/                 mufredat.json (üretilir), hands.ts + drills.json (577 spot), glossary.ts (ders içi terimler), ranges.json
src/lib/ogren/            İlerleme, kilit, ustalık, seri, tekrar, kayıt (saf fonksiyonlar, testli)
src/lib/mufredat/         Müfredat tipleri ve doğrulama
src/lib/poker/            El değerlendirici, aksiyon oynatıcı (replay), spot metni, sızıntı ve metin testleri
src/lib/client/eskiVeri.ts Önceki sürümün pd-cevaplar / pd-kayitli anahtarlarını yalnızca okur
scripts/mufredat/         iskelet.py (müfredat üretici), icerik/*.json (ders içerikleri), denetle.mts, temizle.mts
scripts/math.ts           Pot odds, outs, SPR, ICM formülleri (içerik üreticileri için, testli)
docs/                     Müfredat raporları, ekip kararları, geliştirme planı ve dalga raporları
```

## 2. Sayfalar

| Adres | İçerik |
|---|---|
| `/ogren` | Öğrenme yolu: pistler, seri ve günlük hedef, tekrar önerisi; `?pist=` yol haritası, `?ders=` ders ekranı |
| `/profil` | Pist ilerlemesi, seri, XP, zayıf dersler; dışa/içe aktarma ve sıfırlama |
| `/sorumlu-oyun`, `/gizlilik` | Sorumlu oyun ve KVKK metinleri |
| `/`, `/alistirma`, `/range`, `/araclar`, `/sozluk`, `/blog`, `/blog/<yazı>`, `/cash`, `/turnuva`, `/yapay-zeka` | `/ogren/`'e yönlendirir (meta refresh, JavaScript kapalıyken de) ve görünür "Öğrenme yoluna git" bağlantısı gösterir |

## 3. Spotlar ve doğruluk

Ders içindeki spot alıştırmaları `src/data/hands.ts` ve `drills.json`'daki 577 spottan beslenir. `src/lib/poker/replay.ts` aksiyon dizisini oynatır; masa buradan çizilir. Rakibin kartları veride hiçbir alanda durmaz; rakibe bağlı spotlarda aralık `note` içinde "Varsayım:" diye yazılır. `npm test` her spotu doğrular (aksiyon sırası, pot, kartlar, cevabın bağımsız yeniden hesabı). `src/lib/poker/sizinti.test.ts` spot verisinde, masada ve spot metninde rakibin somut elinin bulunmadığını denetler.

Range verisi `scripts/generate-ranges.mts` ile üretilir (Monte Carlo, sabit tohum). Bunlar **yaklaşık çalışma aralıklarıdır, solver çıktısı değildir**; derslerde de böyle belirtilir.

## 4. Müfredat

Pist, ünite ve ders haritası `scripts/mufredat/iskelet.py`'de, ders içerikleri `scripts/mufredat/icerik/<ünite>.json`'da durur. Her içerik ünitesi Onay Ajanı içerik kapısından geçer (`docs/ekip/KARARLAR.md`). Hesaplanabilir cevaplar `denetle.mts` ile yeniden hesaplanır. Görünen metinde iç ders kodu ("c5-d4'te") ve silinen özelliklere atıf ("sitenin Range aracı") bulunmaz; `src/lib/mufredat/dogrula.ts` (`yasakKaliplar`) bunu testle denetler.

## 5. Gizlilik

- Hesap yok; ilerleme yalnızca bu cihazda, tarayıcı belleğinde. Sunucuya veri gönderilmez, izleme ya da reklam çerezi yok.
- Eski `pd-…` anahtarları okunur, üzerine yazılmaz ve silinmez.
- `/gizlilik` metni bir **şablondur**: yayından önce veri sorumlusu bilgisi eklenmeli ve bir hukukçuya gözden geçirtilmelidir.

## 6. İçerik ve telif

Dersler, spotlar, gerekçeler ve sözlük tanımları bu proje için özgün yazılmıştır. Fontlar (Fraunces, Manrope) `@fontsource-variable` paketleriyle, OFL lisansıyla pakete girer; CDN kullanılmaz.
