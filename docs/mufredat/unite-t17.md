# Ünite t17 · Gelişim: sık hatalar, el analizi, zihinsel oyun: öz denetim

Kaynak: `scripts/mufredat/icerik/t17.json`. 13 ders (11 normal + kontrol + tekrar; seviye testi birleştirme adımına kalır), 130 alıştırma; 54 tanesi `dogrulamaGerekli: true`. Varsayımlar: BB ante 1 BB (aksi soruda yazılı), 6 kişilik masa (aksi soruda yazılı), sayılar yaygın başlangıç noktası.

| Ders | Tür | Alıştırma | Tipler | Doğrulama gerekli | Betikli / hands.ts | Sözlük terimleri |
|---|---|---|---|---|---|---|
| `t17-d1` Sık hata: BB'yi fazla fold etmek | ders | 10 | doğru/yanlış 2, seçmeli 2, spot 5, eşleştirme 1 | 1 | 0 | Blind savunması, BB ante, Pozisyon, Open (açılış), Steal (blind çalma), Range (aralık) |
| `t17-d2` Sık hata: her board'a c-bet, turn'de otomatik vazgeçme | ders | 10 | doğru/yanlış 2, spot 5, eşleştirme 1, seçmeli 2 | 6 | 0 | C-bet (continuation bet), Kuru board, Range (aralık), Check-raise, Pot kontrolü, Delayed c-bet |
| `t17-d3` Sık hata: orta stack'te pozisyonsuz 3-bet'e call | ders | 10 | doğru/yanlış 2, seçmeli 2, spot 5, eşleştirme 1 | 6 | 0 | 3-bet, 4-bet, SPR, Pozisyon, Fold equity, Kısa stack |
| `t17-d4` Sık hata: river'da ince value'yu kaçırmak, kötü yerde hero call | ders | 10 | doğru/yanlış 2, seçmeli 4, eşleştirme 1, spot 3 | 6 | 0 | İnce value, Value bet, Bluff catcher, Calling station, Showdown değeri, Sonuç odaklı düşünme |
| `t17-d5` Sık hata: balonda yanlış stack rolü | ders | 10 | doğru/yanlış 2, seçmeli 3, spot 4, eşleştirme 1 | 7 | 0 | Bubble, ICM, Risk primi, Kapsamak (cover), Chip lideri, Kısa stack |
| `t17-d6` Sık hata: min-cash'e oynamak | ders | 10 | doğru/yanlış 2, seçmeli 3, spot 4, eşleştirme 1 | 7 | 1 | Min-cash, ITM (in the money), Bubble, Ödül yapısı, Push/fold, Kısa stack |
| `t17-d7` El gözden geçirme süreci | ders | 10 | doğru/yanlış 2, sıralama 1, seçmeli 4, eşleştirme 1, spot 2 | 2 | 0 | Hand history, Range (aralık), Sonuç odaklı düşünme, Ödül yapısı, Popülasyon eğilimi |
| `t17-d8` Sonuç odaklı düşünme ve varyans | ders | 10 | doğru/yanlış 3, seçmeli 5, eşleştirme 1, spot 1 | 0 | 0 | Sonuç odaklı düşünme, Varyans, Bankroll, Tilt, EV (beklenen değer) |
| `t17-d9` Tilt ve uzun turnuvada odak | ders | 10 | doğru/yanlış 2, seçmeli 5, eşleştirme 1, spot 2 | 1 | 0 | Tilt, Varyans, Sonuç odaklı düşünme, Bankroll |
| `t17-d10` Çalışma planı | ders | 10 | doğru/yanlış 2, seçmeli 4, sıralama 1, eşleştirme 1, spot 2 | 1 | 0 | Hand history, Sonuç odaklı düşünme, Varyans |
| `t17-d11` Canlı ve online turnuva farkları | ders | 10 | doğru/yanlış 2, seçmeli 3, eşleştirme 1, spot 4 | 8 | 0 | Popülasyon eğilimi, Multiway, C-bet (continuation bet), Value bet, BB ante, Exploit (sömürü) |
| `t17-k` Kontrol | kontrol | 12 | doğru/yanlış 1, spot 7, seçmeli 3, eşleştirme 1 | 6 | 0 | — |
| `t17-r` Tekrar | tekrar | 8 | doğru/yanlış 1, seçmeli 2, spot 3, eşleştirme 1, sıralama 1 | 3 | 0 | — |

**Toplam tip dağılımı:** spot 47, seçmeli 42, doğru/yanlış 25, eşleştirme 13, sıralama 3. **Betikle ya da hands.ts spotuyla bağlı:** 1 / 130.

## Betik neyi doğruluyor

- **Push denetimi:** `t17-d6` SB 10 BB K8o all-in (aralık tablosuna karşı). Diğer spotlar postflop ya da rakip tipine bağlı olduğu için betikle denetlenemez.
- Bütün spotlar satır içi; `spotKimlik` yok. Masa özetleri önizlemeyle okundu (pot, river bahsi boyutu, çok oyunculu pot, canlı ante'siz seviye).

## Betikle denetlenmeyenler (strateji iddiaları)

- Sık hata derslerinin kararları başka ünitelerin kurallarını tekrarlar; atıflar ders adıyla verildi ("“Squeeze” dersinde" biçimi), kod verilmedi.
- Canlı ve online popülasyon iddiaları (canlıda daha az 3-bet ve river blöfü, daha çok çok oyunculu pot) gözlemdir; `dogrulamaGerekli: true`.
- Pasif rakibin büyük river bahsine fold, calling station'a ince value: rakip tipine dayalı kararlar.

## Tasarım

- Hiçbir alıştırma hesap sormaz; anlatımda yalnızca yuvarlak hap bilgi var ("yarım pot bahse kabaca 3'te 1 yeter", "önde olduğun all-in'i bile kabaca beşte bir ile üçte bir arasında kaybedersin", "min-cash giriş ücretinin kabaca bir buçuk ile iki katı").
- Sorumlu oyun dili (d8, d9, d10, kontrol, tekrar): kayıp kovalamak yok, oturum öncesi bütçe ve giriş sınırı, mola, ilerleme para değil karar kalitesiyle ölçülür, kontrol kaybında Sorumlu Oyun sayfasındaki destek kaynakları. Kazanç vaadi yok.
