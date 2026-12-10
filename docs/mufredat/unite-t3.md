# Ünite t3 · Derin stack: açılış ve savunma: öz denetim

Kaynak: `scripts/mufredat/icerik/t3.json`. Grup A revizyonu (tasarım 5.2, 2026-12-10) ve hap bilgi kılavuzu (`docs/poker-uzman/hap-bilgi.md`) uygulandı: H1–H4 hesap soruları (gereken equity, başabaş, outs, equity tahmini, kombinasyon/yüzde) kaldırıldı ya da masa kararına çevrildi; H5 pot/chip aritmetiğinden ders başına en fazla bir pratik soru kaldı (stack kaç BB ya da efektif stack). Sayılar anlatımda yuvarlak hap bilgi olarak geçer. Yeni alıştırmalar kullanılmamış kimlik alır (KORU derslerde a12…, yeniden yazılan derslerde b1…).

| Ders | Alıştırma | Tipler | Betikli | dg true | Çıkan | Eklenen |
|---|---|---|---|---|---|---|
| `t3-d1` Erken aşama planı | 9 | doğru/yanlış 3, spot 3, seçmeli 2, eşleştirme 1 | 0 | 4 | tümü (yeniden yazıldı) | 9 yeni |
| `t3-d2` Turnuvada açılış aralıkları | 11 | seçmeli 5, doğru/yanlış 4, range 2 | 6 | 0 | a2 | a12 |
| `t3-d3` Açılış boyutu | 9 | seçmeli 5, doğru/yanlış 2, spot 1, eşleştirme 1 | 1 | 4 | tümü (yeniden yazıldı) | 9 yeni |
| `t3-d4` Ante'li potta çalma | 9 | spot 4, doğru/yanlış 2, seçmeli 2, eşleştirme 1 | 1 | 4 | tümü (yeniden yazıldı) | 9 yeni |
| `t3-d5` BB savunması | 9 | spot 5, doğru/yanlış 2, seçmeli 1, eşleştirme 1 | 0 | 2 | tümü (yeniden yazıldı) | 9 yeni |
| `t3-d6` 3-bet'e kısa giriş | 10 | seçmeli 5, doğru/yanlış 3, eşleştirme 1, spot 1 | 0 | 0 | a3, a4 | a12 |
| `t3-k` Kontrol: Derin stack: açılış ve savunma | 12 | seçmeli 6, spot 4, doğru/yanlış 2 | 2 | 2 | tümü (yeniden yazıldı) | 12 yeni |
| `t3-r` Tekrar: Derin stack: açılış ve savunma | 8 | seçmeli 6, doğru/yanlış 2 | 1 | 3 | tümü (yeniden yazıldı) | 8 yeni |

Toplam: 8 ders, 77 alıştırma; seçmeli 32, doğru/yanlış 20, spot 18, eşleştirme 5, range 2. Betikle denetlenen 11/77; dogrulamaGerekli true 19.

## Bu revizyonda ne değişti

- t3-d1, d3, d4, d5, k, r yeniden yazıldı; d2 ve d6 KORU (d2 a2 aralık yüzdesi, d6 a4 çıktı; d6'ya A5s blöf 3-bet senaryosu a12 eklendi).
- Hap kılavuzu ikinci geçişi: t3-d6 a3 (potta kaç BB) çıktı; t3-d4 anlatımındaki başabaş formülü "blind'lerin kabaca yarısı kadar fold etmesi yeter" hap bilgisine çevrildi. Hands.ts'e bağlı iki spotta (t3-d5 b3 = t25, t3-d6 a8 = t20) `equityAraliga` denetimi kaldırıldı (kılavuz: H3 denetim türü 0); karar ve seçenekler hands.ts ile aynı kalır.

## Betik neyi doğruluyor

`acilis` (6), `acilisAraligi` (2) ve `kosulluSec` (3) türü açılış soruları (çoğu t3-d2 ve kontrol/tekrar), hands.ts'e bağlı spotlarda seçenek/cevap eşleşmesi (t12, t14, t20, t24, t25; test). Yeni satır içi spotlar (derin stack call/3-bet kararları) betikle denetlenmez.

## Betikle denetlenmeyen strateji iddiaları

Hepsi "çoğunlukla / genellikle / yaygın başlangıç noktası" diliyle yazıldı:

- 100 BB'de pozisyonda küçük çift ve suited connector'la call; SB'den call yerine 3-bet ya da fold (t3-d1).
- Açılış boyutu: ante'li yapıda 2–2,3 BB, limp'çi varsa büyüt, kısa stack'te min-raise (t3-d3).
- Pasif blind'lere karşı geç pozisyonda geniş çalma, sık 3-bet yapan BB'ye karşı daralma; kısa stack'li BB'ye karşı all-in'e call edeceğin ellerle açma (t3-d4).
- BB savunmasında fiyatın iyiliği ve offsuit broadway'lerin geç pozisyona karşı savunulması (t3-d5).

## `dogrulamaGerekli: true` gerekçeleri

Yeniden yazılan derslerde dg true oranı yarının altında tutuldu (d1, d3, d4: 4/9). Gerekçe: derin stack call/3-bet kararları rakibin 3-bet ve squeeze sıklığına (t3-d1 b3 55 call, b7 76s SB, b9 44 multiway), açılış boyutu popülasyona (t3-d3 b5, b9), çalma kararları blind'lerin eğilimine (t3-d4 b4 T4o pasif blind'lere karşı, b5, b6, b9) bağlı. t3-d3 b6: 15 BB'de AA ile küçük açılış ya da all-in ikisi de makul.

## Öğrenilenler

- Bağlı spotta (spotKimlik) soru metni hero elini içeremez; dogrula "hero eli dışında somut bir el" hatası verir. Eli yalnızca spot verisi gösterir.
- Spot sorusunda board kartları virgülle yazılmalı ("9♥, 6♥, 2♣"), yoksa somut el regex'i yakalar.
- Rakibe bağlı kararlarda dg true sayısı kolayca yarıyı geçer; senaryoya rakibin eğilimini açıkça yazmak kararı netleştirir ve dg false'a izin verir.

## Önceki sürümden notlar

Aşağıdaki notlar Grup A revizyonundan önceki sürüme aittir; sayılar ve bazı ders adları güncel değildir, tarihçe için tutuldu.

### Tasarım

- Turnuva pistinde c5/c6 yok; bu yüzden equity, pot odds, blind savunması, solver ve Monte Carlo t3'te yeniden tanımlandı (t3-d2, t3-d5). 3-bet t3-d6'da tanımlanır; seçeneklerinde "3-bet" geçen t20, t12 ve t14 spotları yalnızca t3-d6'da ve sonrasında kullanıldı.
- t12 (25 BB), t24 (35 BB) ve t25 (30 BB) orta stack derinliğindedir; derin stack ünitesinde açılış boyutu, çalma ve savunma ilkelerini göstermek için kullanıldı. Soru metinleri bunu açıkça söyler: "(orta stack derinliği; açılış boyutu / çalma / fiyat ilkesi burada da geçerli, orta stack t4'te)". t3-d1/a11'in nedeni pottaki chip'leri de sayar: set tutunca en fazla ≈ 22,5 BB, 3 BB call'un 7,5 katı, yani ancak başabaş.
- Tipik yanılgılar çeldirici olarak: ante'yi call bedeline katmak, ante'yi pottan unutmak, başabaş paydasına yalnızca potu koymak, BB'nin blind'ini 3-bet toplamına ayrıca eklemek, value ile blöfü karıştırmak, kendi açılışını kazanç saymak.
