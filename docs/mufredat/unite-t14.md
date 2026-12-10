# Ünite t14 · ICM pratikte ve balon: öz denetim

Kaynak: `scripts/mufredat/icerik/t14.json`. 10 ders (8 normal + kontrol + tekrar; seviye testi birleştirme adımına kalır), 101 alıştırma; 44 tanesi `dogrulamaGerekli: true`. Varsayımlar: BB ante 1 BB (aksi soruda yazılı), 6 kişilik masa (aksi soruda yazılı), sayılar yaygın başlangıç noktası.

| Ders | Tür | Alıştırma | Tipler | Doğrulama gerekli | Betikli / hands.ts | Sözlük terimleri |
|---|---|---|---|---|---|---|
| `t14-d1` ICM'nin özü: risk primi | ders | 11 | doğru/yanlış 4, seçmeli 3, eşleştirme 1, spot 3 | 1 | 0 | ICM, Risk primi, Chip EV (cEV), Bubble, Kapsamak (cover), Fold equity |
| `t14-d2` Kapsama: kime saldır, kimden kaç | ders | 10 | doğru/yanlış 3, seçmeli 2, eşleştirme 1, spot 4 | 5 | 0 | Kapsamak (cover), ICM, Bubble, Efektif stack, Risk primi, Fold equity |
| `t14-d3` Balonda büyük stack | ders | 10 | doğru/yanlış 2, seçmeli 3, spot 4, eşleştirme 1 | 4 | 1 | Chip lideri, Bubble, ICM, Kapsamak (cover), Steal (blind çalma), Kısa stack |
| `t14-d4` Balonda orta stack | ders | 10 | doğru/yanlış 3, seçmeli 2, spot 4, eşleştirme 1 | 6 | 1 | Bubble, ICM, Kapsamak (cover), Risk primi, Chip lideri, Call aralığı |
| `t14-d5` Balonda kısa stack | ders | 10 | doğru/yanlış 3, seçmeli 2, spot 4, eşleştirme 1 | 3 | 3 | Kısa stack, Bubble, Ladder (basamak atlamak), Push/fold, Fold equity |
| `t14-d6` Para patladıktan sonra | ders | 10 | doğru/yanlış 2, seçmeli 3, spot 4, eşleştirme 1 | 5 | 0 | ITM (in the money), ICM, Kısa stack, Resteal, Call aralığı, Ödül sıçraması |
| `t14-d7` ICM'de postflop | ders | 10 | doğru/yanlış 3, seçmeli 2, spot 4, eşleştirme 1 | 5 | 0 | ICM, C-bet (continuation bet), Pot kontrolü, Check-raise, SPR, Kapsamak (cover) |
| `t14-d8` ICM'de 3-bet ve 4-bet | ders | 10 | doğru/yanlış 3, seçmeli 2, spot 4, eşleştirme 1 | 6 | 0 | 3-bet, 4-bet, Kapsamak (cover), ICM, Lineer aralık, Bubble |
| `t14-k` Kontrol | kontrol | 12 | doğru/yanlış 3, seçmeli 3, spot 5, eşleştirme 1 | 6 | 0 | — |
| `t14-r` Tekrar | tekrar | 8 | doğru/yanlış 2, seçmeli 3, spot 3 | 3 | 0 | — |

**Toplam tip dağılımı:** spot 39, doğru/yanlış 28, seçmeli 25, eşleştirme 9. **Betikle ya da hands.ts spotuyla bağlı:** 5 / 101.

## Betik neyi doğruluyor

- **Push denetimi (`denetim.tur = "push"`):** yalnızca `t14-d5` balonda kısa stack spotunda, aralık tablosuna karşı (`ranges.json`, 6/10 BB koltuk aralıkları). Diğer kararlar ICM'ye bağlı olduğu için betikle denetlenemez; ICM'li push aralığı tablosu projede yok.
- Bütün spotlar satır içi `spot`; drills.json'a `spotKimlik` bağlantısı yok. hands.ts spotları (kimlik t07, t08, t09) cevap ve seçenekleri birebir eşleşecek biçimde kullanıldı; t21 ve t22 bütün koltuklar aynı stack'te görüneceği için kullanılmadı.
- Her spotun masa özeti geçici bir önizleme testiyle (commit'lenmedi) okundu: pot, call miktarı, koltuk sırası ve `stacklar` farkları soruyla tutarlı. Replay BB'nin stack'inden ante'yi düşmediği için stack ayrıntısı veren cümleler ("kalan stack potun yaklaşık iki katı") buna göre yazıldı.

## Betikle denetlenmeyenler (strateji iddiaları)

- Risk primi yönleri (kapsanan orta stack en yüksek, kapsayan lider en düşük), "iki orta stack çatışınca farkı masadaki diğerleri kazanır", balonda liderin açılışlarını genişletmesi. Bunlar ICM'nin yönüdür; sayı verilmedi.
- Belirli ödül yapısına bağlı her karar (`dogrulamaGerekli: true`): lidere karşı KQo/AJo/A9o fold'ları, kısa stack'in ladder için beklemesi, balon sonrası resteal'e call'lar, ICM'li 3-bet/4-bet aralıkları. Ders 4 ve 8'de bu işaret alıştırmaların yarısından fazlasında; çünkü bu derslerin bütün kararları ödül yapısına duyarlı.

## Tasarım

- Hiçbir alıştırma ICM hesabı, ödül farkı ya da chip aritmetiği sormaz (`docs/poker-uzman/hap-bilgi.md`). Geri bildirimlerdeki pot ve call miktarı aritmetiği "fiyatın iyi" diline çevrildi; masa özeti sayıları zaten gösteriyor.
- Sayılar "yaygın başlangıç noktası" olarak verildi (2–2,2 BB açılış, 5,5 BB civarı 3-bet).
