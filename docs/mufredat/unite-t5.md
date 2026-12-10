# Ünite t5 · Push/fold: öz denetim

Kaynak: `scripts/mufredat/icerik/t5.json`. Grup A revizyonu (tasarım 5.2, 2026-12-10) ve hap bilgi kılavuzu (`docs/poker-uzman/hap-bilgi.md`) uygulandı: H1–H4 hesap soruları (gereken equity, başabaş, outs, equity tahmini, kombinasyon/yüzde) kaldırıldı ya da masa kararına çevrildi; H5 pot/chip aritmetiğinden ders başına en fazla bir pratik soru kaldı (stack kaç BB ya da efektif stack). Sayılar anlatımda yuvarlak hap bilgi olarak geçer. Yeni alıştırmalar kullanılmamış kimlik alır (KORU derslerde a12…, yeniden yazılan derslerde b1…).

| Ders | Alıştırma | Tipler | Betikli | dg true | Çıkan | Eklenen |
|---|---|---|---|---|---|---|
| `t5-d1` Neden all-in ya da fold | 8 | doğru/yanlış 3, seçmeli 3, spot 2 | 2 | 0 | a2, a3, a5, a7 | a12 |
| `t5-d2` Fold equity | 9 | doğru/yanlış 3, spot 3, seçmeli 2, eşleştirme 1 | 2 | 3 | tümü (yeniden yazıldı) | 9 yeni |
| `t5-d3` 10 BB: pozisyona göre push | 10 | spot 3, doğru/yanlış 2, seçmeli 2, sıralama 1, range 1, eşleştirme 1 | 7 | 0 | a3 | — |
| `t5-d4` 6 BB ve altı | 10 | spot 5, doğru/yanlış 2, seçmeli 2, sıralama 1 | 8 | 0 | a1, a2, a3 | a12, a13 |
| `t5-d5` 15 BB: push mu, açılış mı | 8 | spot 4, doğru/yanlış 2, seçmeli 2 | 3 | 0 | a2, a3, a4 | — |
| `t5-d6` SB'den BB'ye karşı | 8 | doğru/yanlış 3, spot 3, eşleştirme 1, seçmeli 1 | 4 | 0 | a2, a3, a10 | — |
| `t5-d7` Nash mantığı | 11 | doğru/yanlış 5, seçmeli 5, eşleştirme 1 | 0 | 0 | — | — |
| `t5-k` Kontrol: Push/fold | 11 | doğru/yanlış 3, seçmeli 3, spot 3, sıralama 1, range 1 | 6 | 0 | a2 | — |
| `t5-r` Tekrar: Push/fold | 8 | seçmeli 3, spot 3, doğru/yanlış 2 | 4 | 0 | a1, a2 | a9, a10 |
| `t5-m` Masada karar: Push/fold | 10 | spot 10 | 10 | 0 | — | — |

Toplam: 10 ders, 93 alıştırma; spot 36, doğru/yanlış 25, seçmeli 23, eşleştirme 4, sıralama 3, range 2. Betikle denetlenen 46/93; dogrulamaGerekli true 3.

## Bu revizyonda ne değişti

- t5-d2 yeniden yazıldı (karar: push aralığını arkadaki oyuncu sayısı ve rakibin fold/call eğilimi belirler; her şeyi call eden rakibe karşı daral ama ölü para yüzünden premium'a inme). Tasarım düzeltmesi 3 uygulandı: 74o calling station'a karşı fold, K5o yine push.
- KORU dersler: d1 (a2, a5, a7 + hap geçişinde a3 pot), d3 (a3 push yüzdesi), d4 (a1, a2, a3; M oranı terimi ve anlatımdaki başabaş/M hesapları hap bilgiye çevrildi), d5 (a2, a3, a4), d6 (a2, a3, a10; anlatım p2 hesapsız), k (a2), r (a1 + hap geçişinde a2 başabaş varsayımı). d7 ve m değişmedi.
- Eklenenler: t5-d1 a12 (CO 10 BB KQo all-in), t5-d4 a12 (CO 6 BB K9o all-in), a13 (BTN 6 BB Q4o fold), t5-r a9 (calling station'a karşı BTN QTo all-in), a10 (calling station'a karşı premium'a inilmez). Tasarımın t5-d4 örneği (5 BB BTN Q6o) 6 BB listesinde sınırda kaldığı için Q4o seçildi.

## Betik neyi doğruluyor

Yeni satır içi push spotları `push` denetimiyle 6/10/15 BB listelerine karşı denetlenir (KQo, 74o, K5o, K9o, Q4o, QTo). Sömürü spotu t5-d2 b6 (sıkı BB'ye karşı J5o all-in) listeden saptığı için denetimsizdir. `pushSirasi`, `pushKapsar`, `pushKosul`, `pushEsleme`, `pushAraligi` korunur.

## Betikle denetlenmeyen strateji iddiaları

Hepsi "çoğunlukla / genellikle / yaygın başlangıç noktası" diliyle yazıldı:

- Calling station'a karşı push aralığı, call edildiğinde rastgele ele karşı kabaca yarı yarıya kazanan ellere kadar daralır (ölü para).
- Çok sıkı BB'ye karşı SB'den J5o itilebilir (sömürü).
- 2 BB'de UTG'den K7o itilir; beklemek daha pahalıdır.
- Bubble'da temkinli orta stack'e karşı kısa stack'in push aralığı genişler.

## `dogrulamaGerekli: true` gerekçeleri

Yalnızca t5-d2 b6 (sömürü: sıkı BB'ye karşı J5o), b8 (2 BB'de K7o; çok kısa stack kararları ante ve masa yapısına bağlı) ve b9 (bubble'da ödül baskısı; ICM hesabı yapılmadı).

## Öğrenilenler

- Tasarımın önerdiği örnek eller push listesinde sınırda çıkabilir (5 BB BTN Q6o); örneği yazmadan önce `pushDurumu` ile kontrol et ve sınır dışı bir el seç.
- Push denetimi satır içi spotun elini/koltuğunu karşılaştırmaz; eşlemeyi elle yap ve heroEl ile denetimdeki eli aynı tut.
- Cheers'ın push listeleri temkinlidir (ör. 10 BB CO'dan 22 fold); küçük çiftli push spotu yazmadan önce listeyi kontrol et.

## Önceki sürümden notlar

Aşağıdaki notlar Grup A revizyonundan önceki sürüme aittir; sayılar ve bazı ders adları güncel değildir, tarihçe için tutuldu.

### Tasarım

- Aralıkların "temkinli, yaklaşık çalışma aralıkları; Nash tablosu değil" olduğu t5-d3, d7 ve kontrol/tekrarda yazılı. Nash dersi (t5-d7) kavramsaldır: denge, sömürülemezlik, varsayımlar (ICM yok, rakip de dengede, ante yapısı, yalnızca all-in/fold) ve sınırlar; kesin Nash yüzdesi verilmedi. ICM'e t7'ye atıfla bırakıldı.
- Push aralığı, Call aralığı ve Nash dengesi sözlüğe eklendi.

### Onay Ajanı düzeltmeleri

- "Nash mantığı" dersinde sömürülemezlik iki oyunculu durumla sınırlandı: rakip, beklenen kazancını denge değerinin altına düşüremez; arkanda birden çok oyuncu varken bu garanti tam değildir.
- Suited connector'lar (76s, 54s) için not eklendi: Cheers'ın aralığında dar; Nash tablolarında çoğunlukla daha geniş itilir (doğrulama gerekli). İki eşleştirmedeki "54s → Fold" çifti açıkça aralık dışındaki 83o ile değiştirildi.
- 15 BB dersi: Cheers'ın 15 BB push aralığının salt push/fold modeli olduğu (AA gibi küçük açılışla oynanabilecek elleri de içerdiği) ve push örneklerinin "özellikle geç pozisyonda" geçerli olduğu yazıldı. t02 (8 BB SB K6o) gerekçesi "push/fold çerçevesinde" diye sınırlandı.
- Metinde iç ders kodları ders adlarına çevrildi; "site" yerine "Cheers'ın" denildi.
