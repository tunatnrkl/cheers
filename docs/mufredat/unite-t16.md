# Ünite t16 · PKO ve özel formatlar: öz denetim

Kaynak: `scripts/mufredat/icerik/t16.json`. 11 ders (9 normal + kontrol + tekrar; seviye testi birleştirme adımına kalır), 111 alıştırma; 54 tanesi `dogrulamaGerekli: true`. Varsayımlar: BB ante 1 BB (aksi soruda yazılı), 6 kişilik masa (aksi soruda yazılı), sayılar yaygın başlangıç noktası.

| Ders | Tür | Alıştırma | Tipler | Doğrulama gerekli | Betikli / hands.ts | Sözlük terimleri |
|---|---|---|---|---|---|---|
| `t16-d1` Bounty mantığı | ders | 10 | doğru/yanlış 4, seçmeli 3, eşleştirme 1, spot 2 | 4 | 0 | Bounty, PKO (progressive knockout), Kapsamak (cover), Call aralığı, Multiway |
| `t16-d2` Bounty'yi kabaca chip'e çevirmek | ders | 11 | doğru/yanlış 3, seçmeli 4, eşleştirme 1, spot 3 | 7 | 0 | Bounty, PKO (progressive knockout), Chip EV (cEV), ICM, Kapsamak (cover) |
| `t16-d3` Kapsıyorsan: call geniş | ders | 10 | doğru/yanlış 3, seçmeli 2, spot 4, eşleştirme 1 | 6 | 0 | Bounty, PKO (progressive knockout), Kapsamak (cover), Call aralığı, Multiway |
| `t16-d4` Kapsanıyorsan | ders | 10 | doğru/yanlış 3, seçmeli 3, eşleştirme 1, spot 3 | 6 | 0 | Bounty, PKO (progressive knockout), Kapsamak (cover), Fold equity, Value bet, Popülasyon eğilimi |
| `t16-d5` PKO'da açılış ve izolasyon | ders | 10 | doğru/yanlış 3, seçmeli 2, spot 4, eşleştirme 1 | 6 | 0 | Bounty, İzolasyon, Limp, PKO (progressive knockout), Kapsamak (cover), Multiway |
| `t16-d6` PKO'da geç aşama ve final masası | ders | 10 | doğru/yanlış 3, seçmeli 3, eşleştirme 1, spot 3 | 6 | 0 | PKO (progressive knockout), Final masası, ICM, Bounty, Ödül sıçraması, Risk primi |
| `t16-d7` Satellite: hedef bilet | ders | 10 | doğru/yanlış 3, seçmeli 3, spot 3, eşleştirme 1 | 3 | 1 | Satellite, ICM, Bubble, Risk primi, Kısa stack |
| `t16-d8` Turbo ve hyper yapılar | ders | 10 | doğru/yanlış 3, seçmeli 2, eşleştirme 1, spot 4 | 4 | 0 | Turbo / hyper, Push/fold, Resteal, Blind seviyesi, Implied odds |
| `t16-d9` Kendi geç kaydın ve yeniden giriş | ders | 10 | doğru/yanlış 3, seçmeli 3, spot 3, eşleştirme 1 | 3 | 0 | Geç kayıt, Rebuy / re-entry, Bankroll, Kısa stack, Resteal, Squeeze |
| `t16-k` Kontrol | kontrol | 12 | doğru/yanlış 3, seçmeli 3, spot 5, eşleştirme 1 | 5 | 0 | — |
| `t16-r` Tekrar | tekrar | 8 | doğru/yanlış 2, seçmeli 3, spot 3 | 4 | 0 | — |

**Toplam tip dağılımı:** spot 37, doğru/yanlış 33, seçmeli 31, eşleştirme 10. **Betikle ya da hands.ts spotuyla bağlı:** 1 / 111.

## Betik neyi doğruluyor

- Bounty'li push/fold tablosu projede yok; bu ünitede `denetim` kullanılmadı. hands.ts spotu t17 (satellite QQ fold) birebir kullanıldı.
- Masa özetleri önizlemeyle okundu: kapsama ilişkisi her soruda `stacklar` ile masada da görünür (ör. SB 60 BB, sen 20 BB). Turbo ilk seviye spotu `ante` olmadan yazıldı ve pot 1,5 BB'den başlar.

## Betikle denetlenmeyenler (strateji iddiaları)

- Bounty'nin call aralığını genişletmesi, kapsanan oyuncu için bounty'nin değersizliği, geç aşamada ICM'nin bounty'nin önüne geçmesi, "PKO'da bounty'nin ağırlığı en çok erken aşamada" iddiası (`dogrulamaGerekli: true`).
- Satellite fold'ları (AA, KK, AK, JJ bilet neredeyse garantiyken): bilet sayısına ve stack dağılımına bağlıdır.
- Turbo/hyper ayarları ve geç kayıt sonrası reshove/squeeze kararları yaygın başlangıç noktasıdır.

## Tasarım

- "Bounty'yi kabaca chip'e çevirmek" dersi (başlık iskelette) hesap yöntemi öğretmez: hap bilgi kılavuzu ve tasarım 5.2 yazar notu gereği alıştırmalar yalnızca bounty'nin büyüklüğünü ("birkaç BB mi, onlarca BB mi?") ve kararın yönünü sorar. Başlığın "okumak" gibi bir ifadeye çevrilmesi birleştirme adımına önerilir.
- Geç kayıt ve yeniden giriş dersi sorumlu oyun diliyle yazıldı: önceden belirlenmiş bütçe ve giriş sayısı, kayıp kovalamak yok, para teşviki yok.
