# Ünite t4 · Orta stack: 3-bet/fold ve resteal: öz denetim

Kaynak: `scripts/mufredat/icerik/t4.json`. Grup A revizyonu (tasarım 5.2, 2026-12-10) ve hap bilgi kılavuzu (`docs/poker-uzman/hap-bilgi.md`) uygulandı: H1–H4 hesap soruları (gereken equity, başabaş, outs, equity tahmini, kombinasyon/yüzde) kaldırıldı ya da masa kararına çevrildi; H5 pot/chip aritmetiğinden ders başına en fazla bir pratik soru kaldı (stack kaç BB ya da efektif stack). Sayılar anlatımda yuvarlak hap bilgi olarak geçer. Yeni alıştırmalar kullanılmamış kimlik alır (KORU derslerde a12…, yeniden yazılan derslerde b1…).

| Ders | Alıştırma | Tipler | Betikli | dg true | Çıkan | Eklenen |
|---|---|---|---|---|---|---|
| `t4-d1` Stack kısaldıkça ne değişir | 10 | seçmeli 4, doğru/yanlış 3, spot 2, eşleştirme 1 | 1 | 2 | a3, a4, a7 | a12, a13 |
| `t4-d2` 3-bet ya da fold | 9 | spot 4, doğru/yanlış 3, seçmeli 1, eşleştirme 1 | 0 | 4 | tümü (yeniden yazıldı) | 9 yeni |
| `t4-d3` Resteal: 3-bet all-in | 9 | seçmeli 4, spot 3, doğru/yanlış 2 | 0 | 1 | a2, a3, a5, a10 | a12, a13 |
| `t4-d4` Açılışa call mı, all-in mi | 9 | doğru/yanlış 3, seçmeli 3, spot 3 | 0 | 0 | a3, a4, a5, a11 | a12, a13 |
| `t4-d5` Düşük SPR'de postflop | 9 | doğru/yanlış 3, seçmeli 3, spot 2, eşleştirme 1 | 0 | 2 | tümü (yeniden yazıldı) | 9 yeni |
| `t4-k` Kontrol: Orta stack: 3-bet/fold ve resteal | 10 | seçmeli 4, doğru/yanlış 3, spot 3 | 1 | 3 | a2, a4, a5, a6, a7, a9, a10 | a13, a14, a15, a16, a17 |
| `t4-r` Tekrar: Orta stack: 3-bet/fold ve resteal | 8 | doğru/yanlış 4, seçmeli 4 | 0 | 2 | a2, a4, a5, a6 | a9, a10, a11, a12 |
| `t4-t` Turnuva seviye 3-4 testi | 20 | seçmeli 8, spot 6, doğru/yanlış 4, range 1, sayı 1 | 5 | 3 | a3, a4, a5, a7, a10, a13, a16, a17, a18, a20 | a21, a22, a23, a24, a25, a26, a27, a28, a29, a30 |

Toplam: 8 ders, 84 alıştırma; seçmeli 31, doğru/yanlış 25, spot 23, eşleştirme 3, range 1, sayı 1. Betikle denetlenen 7/84; dogrulamaGerekli true 17.

## Bu revizyonda ne değişti

- t4-d2 ve d5 yeniden yazıldı; d1, d3, d4, k, r, t KORU (listedeki hesaplar çıktı, senaryolar eklendi). t4-t 20 soruda kaldı.
- Hap kılavuzu ikinci geçişi: t4-d3 a2 (potta kaç BB) ve a10 (başabaş yorumu), t4-d4 a3 (flop'ta pot), t4-k a4 (pot) ve a6 (başabaş varsayımı), t4-r a5 (SPR nasıl hesaplanır), t4-t a4 (pot) çıktı. Yerine t4-r a12 ("düşük SPR'de top pair'i bırakmak pahalı" hap bilgisi) ve t4-t a30 ("BB ante BB'nin fiyatını iyileştirir") geldi. t4-d3 anlatımında başabaş formülü "açanın kabaca 4'te 3'ünden fazla fold etmesi" hap bilgisine, t4-d4 anlatımında pot toplamı yuvarlak "kabaca 7 BB'ye 18 BB" ifadesine çevrildi. t4-d4 a9 (t25 bağlı) `equityAraliga` denetimi kaldırıldı.

## Betik neyi doğruluyor

Hands.ts'e bağlı spotlarda (t11, t25, t26) seçenek/cevap eşleşmesi (test); `bolge` (2), t4-t'de `yazim`, `acilisAraligi`, `kazanan`, `sonrakiEl`, `efektif`. Orta stack 3-bet/fold/resteal kararları ve düşük SPR postflop spotları betikle denetlenmez.

## Betikle denetlenmeyen strateji iddiaları

Hepsi "çoğunlukla / genellikle / yaygın başlangıç noktası" diliyle yazıldı:

- 20–35 BB'de SB'den call yerine 3-bet ya da fold; BB istisnası (t4-d2).
- 15–25 BB'de resteal'in geniş açana karşı çalışması, sıkı UTG açılışına karşı daralması (t4-d3).
- Açılışa karşı call mı all-in mi: 30+ BB'de 99 call, 17 BB'de jam (t4-d4).
- Düşük SPR'de top pair ve güçlü çekişlerle stack'i koyma, bluff catcher'ı gereksiz yere all-in yapmama (t4-d5).

## `dogrulamaGerekli: true` gerekçeleri

t4-d2 (4/9): SB 3-bet/fold kararları BB'nin squeeze sıklığına ve BTN'nin 3-bet'e devam aralığına bağlı (b3 AJo, b4 87s, b7, b9 66 24 BB'de jam). t4-d1 a12/a13: 30 BB'de 65s fold, AQo 3-bet; pasif blind'lerle call da savunulur. t4-d5 b6, b9: düşük SPR'de çekiş ve bluff catcher seçimi rakibin c-bet sıklığına bağlı. k, r, t'deki dg true'lar aynı türden kararların tekrarı.

## Öğrenilenler

- Tekrar dersinde çıkarmadan sonra 8'in altına düşmek kolay (t4-r 7'ye düştü); çıkarma listesini uygularken alt sınırı kontrol et.
- Listede olmayan ama hesap olan sorular da (t4-r a6 "kaç katı") aynı kurala girer; listeyi değil kuralı uygula.

## Önceki sürümden notlar

Aşağıdaki notlar Grup A revizyonundan önceki sürüme aittir; sayılar ve bazı ders adları güncel değildir, tarihçe için tutuldu.

### Tasarım

- "Fold equity" terimi t5-d2'de öğretileceği için kullanılmadı; "rakibin fold etmesiyle kazanma" denildi. "İnisiyatif" sözlük tanımı c-bet'e atıf yaptığı için `terimler`e bağlanmadı ("son bahsi yapan sen olursun" denildi).
- BB'nin istisna olduğu (iyi fiyatla orta stack'te de sık call) t4-d2'de açıkça yazıldı; t3-d5 ile çelişmesin diye.
- SPR eşikleri ("kabaca 3 ve altı", "ör. 10 ve üstü") yön bildirir; sözlükteki SPR tanımıyla uyumlu.
