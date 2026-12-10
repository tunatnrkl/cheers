# Ünite t1 · Turnuva temelleri: öz denetim

Kaynak: `scripts/mufredat/icerik/t1.json`. Grup A revizyonu (tasarım 5.2, 2026-12-10) ve hap bilgi kılavuzu (`docs/poker-uzman/hap-bilgi.md`) uygulandı: H1–H4 hesap soruları (gereken equity, başabaş, outs, equity tahmini, kombinasyon/yüzde) kaldırıldı ya da masa kararına çevrildi; H5 pot/chip aritmetiğinden ders başına en fazla bir pratik soru kaldı (stack kaç BB ya da efektif stack). Sayılar anlatımda yuvarlak hap bilgi olarak geçer. Yeni alıştırmalar kullanılmamış kimlik alır (KORU derslerde a12…, yeniden yazılan derslerde b1…).

| Ders | Alıştırma | Tipler | Betikli | dg true | Çıkan | Eklenen |
|---|---|---|---|---|---|---|
| `t1-d1` Turnuva ile cash farkı | 11 | seçmeli 6, doğru/yanlış 4, eşleştirme 1 | 0 | 0 | a7, a10 | a12, a13 |
| `t1-d2` Formatlar | 11 | seçmeli 6, doğru/yanlış 4, eşleştirme 1 | 0 | 1 | a9 | a12 |
| `t1-d3` Stack'i BB ile oku: blind, ante, seviye | 9 | seçmeli 5, doğru/yanlış 3, sayı 1 | 2 | 0 | tümü (yeniden yazıldı) | 9 yeni |
| `t1-d5` Ödül yapısı: para üst sıralarda | 9 | seçmeli 5, doğru/yanlış 3, eşleştirme 1 | 0 | 2 | tümü (yeniden yazıldı) | 9 yeni |
| `t1-d6` Efektif stack ve kapsama | 9 | seçmeli 5, doğru/yanlış 3, sayı 1 | 1 | 1 | a2, a6, a8, a9, a11 | a12, a13, a14 |
| `t1-d7` Chip'in değeri sabit değil | 11 | seçmeli 6, doğru/yanlış 4, eşleştirme 1 | 0 | 0 | a3, a4, a8 | a12, a13, a14 |
| `t1-d8` Aşamalar: erken, orta, geç ve balon | 9 | seçmeli 5, doğru/yanlış 3, eşleştirme 1 | 0 | 3 | tümü (yeniden yazıldı) | 9 yeni |
| `t1-k` Kontrol: Turnuva temelleri | 11 | seçmeli 7, doğru/yanlış 3, sayı 1 | 1 | 2 | tümü (yeniden yazıldı) | 11 yeni |
| `t1-r` Tekrar: Turnuva temelleri | 8 | seçmeli 5, doğru/yanlış 3 | 1 | 1 | tümü (yeniden yazıldı) | 8 yeni |

Toplam: 9 ders, 88 alıştırma; seçmeli 50, doğru/yanlış 30, eşleştirme 5, sayı 3. Betikle denetlenen 5/88; dogrulamaGerekli true 10.

## Bu revizyonda ne değişti

- t1-d3, d5, d8, k, r yeniden yazıldı; d1, d2, d6, d7 KORU (listedeki hesap ve tanım soruları çıktı, senaryo eklendi).
- Hap kılavuzu ikinci geçişi: t1-d3'ten `antePot` (potta kaç BB) ve `bolumEsleme` çıktı, yerine "ante'li masada çalma daha değerli" (b10) ve "seviye atlayınca stack'ini yeniden BB'ye çevir" (b11) geldi; t1-d6 a2 (ikinci efektif sorusu) ve t1-k b4 (potta kaç chip) çıktı. Kalan sayı soruları: t1-d3 b1 (kaç BB), t1-d6 a4 (efektif), t1-k b3 (kaç BB).

## Betik neyi doğruluyor

`bolum` (kaç BB), `efektif`, `bolge` (Kısa/Orta/Derin seçeneği stack/BB ile denetlenir). Diğer sorular kavram ve senaryo sorusudur; betik denetlemez.

## Betikle denetlenmeyen strateji iddiaları

Hepsi "çoğunlukla / genellikle / yaygın başlangıç noktası" diliyle yazıldı:

- Turnuvada başabaşa yakın all-in'lerde cash'ten biraz daha temkinli olma (elenmenin bedeli); açıkça kârlı all-in'den kaçınmamak.
- Re-entry'nin ilk seviyelerinde bazı oyuncuların daha gevşek oynadığı (popülasyon gözlemi, t1-d2 a12).
- Balonda kapsayan büyük stack'e karşı daralma, kısa stack'lere karşı baskı; final masasında sıra atlamanın bazen doğru olması (t1-d5, d8).
- Satellite'te ödül düzleştiği için yazı-tura all-in'lerden kaçınma.

## `dogrulamaGerekli: true` gerekçeleri

Balon ve final masası planları (t1-d5 b6, b9; t1-d8 b6–b8; t1-k b9, b12; t1-r b7) ödül yapısına ve masadaki stack dağılımına bağlı; ICM hesabı yapılmadı, yön verildi. t1-d2 a12 popülasyon gözlemi. t1-d6 a13 kısa stack'lerin arkada olduğu açılış ayarı rakip eğilimine bağlı.

## Öğrenilenler

- `iskelet.py` tip sayısını ve el sızıntısını denetlemez; t1-d7'de çıkarma sonrası tip sayısı 2'ye düştü, yalnızca vitest yakaladı (a14 eşleştirme eklendi). Her çıkarmadan sonra vitest koş.
- `sayi` sorusunun cevabı büyük olunca (5.000 chip) arayüz zorlanır; seçmeli + `antePot` daha uygun. Hap kılavuzu sonrası bu soru da çıktı.
- Satellite örneğinde shove yapanın stack'i net yazılmazsa "fold" cevabı tartışmalı olur; senaryoda her ilgili stack'i yaz.

## Önceki sürümden notlar

Aşağıdaki notlar Grup A revizyonundan önceki sürüme aittir; sayılar ve bazı ders adları güncel değildir, tarihçe için tutuldu.

### Tasarım

- **Pist sırası.** Turnuva pistinde t1, o3'ten önce gelir (o1, o2, t1, o3 …). Bu yüzden t1 koltuk adlarını (UTG, HJ, CO) kullanmaz; "stack"i t1-d1'de, BB'ye çevirmeyi t1-d3'te kendisi tanımlar (o2-d1 BB'yi ölçü birimi olarak zaten öğretmişti). "Cash game" de burada tanımlanır.
- Varsayım: aksi yazılmadıkça BB ante 1 BB (t1-d4'te açıkça yazılır). Klasik ante de anlatılır ve hesaplatılır.
- Ödül yalnızca yüzde ve "puan" farkıyla anlatılır; para birimi, tutar ve giriş bedeli yoktur. "Katılımcıların yaklaşık %10–20'si" ifadesi "genellikle" ve "turnuvaya göre değişir" ile yazıldı; aksini soran seçenek ("her turnuvada tam %15") yanlış seçenektir.
- Sayı sorularında cevap 1.000'in altında tutuldu; binlik chip cevapları seçmeli yazıldı (bkz. 02, Öğren ekranı notu).
- Tipik yanılgılar çeldirici olarak: BB ante'yi oyuncu sayısıyla çarpmak, ante'yi call hesabında düşmek, fold eden blind'in chip'ini pottan çıkarmak, rebuy ile re-entry'yi karıştırmak, seviye başlangıcını n × süre sanmak, bubble'da ödülün garantilendiğini sanmak.
