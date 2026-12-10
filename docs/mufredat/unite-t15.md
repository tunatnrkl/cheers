# Ünite t15 · Final masası ve heads-up: öz denetim

Kaynak: `scripts/mufredat/icerik/t15.json`. 10 ders (8 normal + kontrol + tekrar; seviye testi birleştirme adımına kalır), 100 alıştırma; 33 tanesi `dogrulamaGerekli: true`. Varsayımlar: BB ante 1 BB (aksi soruda yazılı), 6 kişilik masa (aksi soruda yazılı), sayılar yaygın başlangıç noktası.

| Ders | Tür | Alıştırma | Tipler | Doğrulama gerekli | Betikli / hands.ts | Sözlük terimleri |
|---|---|---|---|---|---|---|
| `t15-d1` Final masasına giden yol | ders | 10 | doğru/yanlış 2, seçmeli 4, eşleştirme 1, spot 3 | 4 | 0 | Final masası, Ödül sıçraması, ICM, Chip EV (cEV), Ödül yapısı, Resteal |
| `t15-d2` Final masasında roller | ders | 10 | doğru/yanlış 3, seçmeli 3, eşleştirme 1, spot 3 | 5 | 0 | Final masası, Chip lideri, Kapsamak (cover), Pozisyon, Resteal, ICM |
| `t15-d3` Final masasında kısa stack ve basamak atlamak | ders | 10 | doğru/yanlış 3, seçmeli 3, spot 3, eşleştirme 1 | 4 | 1 | Ladder (basamak atlamak), Final masası, Kısa stack, Fold equity, Ödül sıçraması |
| `t15-d4` Final masasında büyük stack | ders | 10 | doğru/yanlış 3, spot 4, seçmeli 2, eşleştirme 1 | 4 | 0 | Chip lideri, Final masası, Kapsamak (cover), Risk primi, Steal (blind çalma), 3-bet |
| `t15-d5` Kısa elli masa (3–6 kişi) | ders | 10 | doğru/yanlış 3, seçmeli 2, spot 4, eşleştirme 1 | 1 | 0 | Final masası, Pozisyon, Open (açılış), BvB (blind'e karşı blind), Blind savunması, BB ante |
| `t15-d6` Heads-up: ICM biter, aralıklar açılır | ders | 10 | doğru/yanlış 3, seçmeli 3, spot 3, eşleştirme 1 | 1 | 0 | Heads-up, ICM, Chip EV (cEV), Risk primi, Pozisyon, Blind savunması |
| `t15-d7` Heads-up push/fold | ders | 10 | doğru/yanlış 3, spot 4, eşleştirme 1, seçmeli 2 | 3 | 1 | Heads-up, Push/fold, Push aralığı, Call aralığı, Fold equity |
| `t15-d8` Heads-up postflop | ders | 10 | doğru/yanlış 3, seçmeli 2, spot 4, eşleştirme 1 | 5 | 0 | Heads-up, C-bet (continuation bet), Showdown değeri, Probe bet, Check-raise, Kuru board |
| `t15-k` Kontrol | kontrol | 12 | doğru/yanlış 2, seçmeli 2, spot 7, eşleştirme 1 | 3 | 0 | — |
| `t15-r` Tekrar | tekrar | 8 | doğru/yanlış 2, seçmeli 3, spot 3 | 3 | 0 | — |

**Toplam tip dağılımı:** spot 38, doğru/yanlış 27, seçmeli 26, eşleştirme 9. **Betikle ya da hands.ts spotuyla bağlı:** 2 / 100.

## Betik neyi doğruluyor

- Push/fold tablosu heads-up ve 3–5 kişilik masa için projede yok; bu ünitede `denetim` kullanılmadı. hands.ts spotları t10 (3 kişilik final masası, KJo fold) ve t18 (heads-up Q5o 8 BB all-in; Limp kabul edilebilir) birebir kullanıldı. t10'un kaynak notunda 50/30/20 ödül dağılımı yazıyor; görünen geri bildirim bu ünitenin metni olduğu için sayı öğrenciye gösterilmez.
- Masa özetleri önizlemeyle okundu; lider spotlarında büyük stack yalnızca `stacklar` ile verildi (ilk taslakta `stack=90` bütün koltukları 90 BB yapıyordu, düzeltildi).

## Betikle denetlenmeyenler (strateji iddiaları)

- Heads-up push/fold ve call aralıkları (Q5o, K4o, K7o, Q8o, A2o call; her iki eli call eden rakibe 73o fold) Nash'e yakın yaygın başlangıç noktalarıdır; çözücüyle doğrulanmadı.
- Final masası rolleri, kısa elli masada açılış genişliği, liderin ikinci büyük stack'ten kaçınması: yön iddiaları, `dogrulamaGerekli` ödül yapısına bağlı olanlarda açık.

## Tasarım

- Hiçbir alıştırma ödül farkı ya da ICM hesabı sormaz; geri bildirimlerdeki pot aritmetiği "fiyatın iyi" diline çevrildi (hap bilgi kılavuzu).
