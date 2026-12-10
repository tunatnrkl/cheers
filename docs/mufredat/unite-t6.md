# Ünite t6 · All-in'e call: öz denetim

Kaynak: `scripts/mufredat/icerik/t6.json`. Grup A revizyonu (tasarım 5.2, 2026-12-10) ve hap bilgi kılavuzu (`docs/poker-uzman/hap-bilgi.md`) uygulandı: H1–H4 hesap soruları (gereken equity, başabaş, outs, equity tahmini, kombinasyon/yüzde) kaldırıldı ya da masa kararına çevrildi; H5 pot/chip aritmetiğinden ders başına en fazla bir pratik soru kaldı (stack kaç BB ya da efektif stack). Sayılar anlatımda yuvarlak hap bilgi olarak geçer. Yeni alıştırmalar kullanılmamış kimlik alır (KORU derslerde a12…, yeniden yazılan derslerde b1…).

| Ders | Alıştırma | Tipler | Betikli | dg true | Çıkan | Eklenen |
|---|---|---|---|---|---|---|
| `t6-d2` Rakibin itme aralığı | 8 | doğru/yanlış 3, seçmeli 2, spot 2, sıralama 1 | 4 | 0 | a3, a4, a6 | — |
| `t6-d3` Hangi el hangi aralığa karşı iyi | 9 | spot 6, doğru/yanlış 2, eşleştirme 1 | 0 | 2 | tümü (yeniden yazıldı) | 9 yeni |
| `t6-d4` BB'den call | 11 | spot 8, doğru/yanlış 2, seçmeli 1 | 8 | 0 | a2, a3 | a12, a13 |
| `t6-d5` Arkanda oyuncu varken | 9 | seçmeli 4, doğru/yanlış 3, eşleştirme 1, spot 1 | 1 | 0 | a2, a3 | — |
| `t6-d6` Açılışına all-in gelirse | 9 | spot 5, doğru/yanlış 2, seçmeli 1, eşleştirme 1 | 0 | 1 | tümü (yeniden yazıldı) | 9 yeni |
| `t6-k` Kontrol: All-in'e call | 9 | spot 4, doğru/yanlış 3, sıralama 1, seçmeli 1 | 3 | 1 | a1, a2, a3, a5, a9, a10 | a13, a14, a15 |
| `t6-r` Tekrar: All-in'e call | 8 | spot 5, doğru/yanlış 2, seçmeli 1 | 2 | 1 | a1, a2, a3, a4 | a9, a10, a11, a12 |
| `t6-t` Turnuva seviye 5 testi | 20 | spot 9, doğru/yanlış 5, seçmeli 3, sayı 1, sıralama 1, eşleştirme 1 | 7 | 2 | a2, a3, a4, a5, a6, a9, a11, a14, a15, a16, a17, a19 | a21, a22, a23, a24, a25, a26, a27, a28, a29, a30, a31, a32 |
| `t6-m` Masada karar: All-in'e call | 10 | spot 10 | 10 | 0 | — | — |

Toplam: 9 ders, 93 alıştırma; spot 50, doğru/yanlış 22, seçmeli 13, eşleştirme 4, sıralama 3, sayı 1. Betikle denetlenen 35/93; dogrulamaGerekli true 7.

## Bu revizyonda ne değişti

- t6-d3 yeniden yazıldı: hap kılavuzuyla `equitySirasi`/`equityEnIyi` de H3 sayıldığı için tamamen karar spotlarına çevrildi (geniş SB aralığına karşı 22, K9o call, T7s fold; dar UTG aralığına karşı AJo call, 22 ve KQo fold). Tek hap bilgi tanıma sorusu: b8 (çift–overcard yazı-tura, büyük–küçük çift 80–20).
- t6-d6 yeniden yazıldı: batık maliyet, rakibin resteal aralığı (sıkı SB 20 BB'ye karşı A♦T♣ fold, agresif BTN 18 BB'ye karşı AJo call, kısa BTN 12 BB'ye karşı KJo call), önünde ikinci call varsa daralma. t13 spotu b3 olarak kaldı (`equityAraliga` denetimi kaldırıldı, soru metnindeki "~%17" silindi).
- t6-d4: a2 ve hap geçişinde a3 (verilen equity'lerle karar) çıktı; "fiyat ne kadar iyiyse call o kadar geniş" paragrafı p1'e girdi; t6-d1'in iki callShove spotu s6-SB-33 (a12) ve s10-BTN-J7o (a13) taşındı (spotSec `AYRILMIS` kümesinde, t6-m değişmedi). a1 ve a11 soruları "gereken equity" yerine "fiyatın istediği" diliyle yazıldı.
- t6-d2: a3, a4 ve hap geçişinde a6 (yüzde eşleştirmesi) çıktı; anlatım yüzdeleri "8 elden 1'i, 3 elden 1'i, yarıdan fazlası" diline çevrildi; a8/a9 sorularından yüzde notu çıktı.
- t6-d5: a2, a3 çıktı; anlatım p2 hesapsız.
- t6-k: a1, a2, a3, a5, a9, a10 çıktı; a13 (UTG'ye karşı 77 call), a14 (kısa BTN'ye karşı A9o call), a15 eklendi; anlatım "beş dersinden".
- t6-r: a1, a2, a3, a4 çıktı; a9 (K8o call), a10 (96s fold), a11 (sıkı SB'ye karşı 66 fold), a12 eklendi.
- t6-t (Turnuva seviye 5 testi): listedekiler (a2, a4, a5, a6, a9, a11, a14, a15, a16, a17, a19) ve a3 (pot) çıktı; 12 yeni soru (a21–a32) t1, t4, t5, t6 kararlarını yoklar; 20 soru. Tek sayı sorusu a7 (efektif).

## Betik neyi doğruluyor

Drills spotlarına bağlı all-in'e call spotları `callShove` ile (rakip aralığı, fiyat, equity) denetlenir; t6-t a23/a24 `push` denetimli. Yeni satır içi call spotları (t6-d3, d6, k, r, t) callShove'un drills kimliği istemesi yüzünden denetimsizdir; kararları `equityAraliga` ile Cheers'ın push listelerine karşı elle kontrol edildi (SB 10 BB: 22 %48, K9o %51, A2o %50, K8o %49, T7s %41, 96s %39; UTG 10 BB: AJo %47, 77 %47, 22 %39, KQo %41, A5o %37; gereken ≈%42–43). Sıkı aralığa (TT+, AQ+) karşı ATo %26, 77 %37, 66 %37; geniş resteal aralığına karşı AJo %58; BTN 10/15 BB push aralığına karşı KJo %49/%46, ATo %55.

## Betikle denetlenmeyen strateji iddiaları

Hepsi "çoğunlukla / genellikle / yaygın başlangıç noktası" diliyle yazıldı:

- Sıkı oyuncunun 20 BB all-in aralığı büyük çiftler ve AK/AQ'dur (senaryoda yazılı varsayım).
- Sık resteal yapan BTN'nin aralığı geniştir (her çift, as'ların çoğu, suited broadway).
- Önünde ikinci bir call varsa call aralığı çok daralır (çok oyunculu equity hesabı verilmedi).
- Blind'lerden önce call ediyorsan BB'ye göre birkaç puan daha fazla kazanma şansı gerekir.

## `dogrulamaGerekli: true` gerekçeleri

Eşiğe yakın kararlar: t6-d3 b4 (22 UTG'ye karşı, %39'a karşı ~%42) ve b9 (KQo UTG'ye karşı, %41'e karşı ~%42); t6-k a15 aynı 22 karşılaştırması. Rakip tipine bağlı: t6-d6 b7 ve t6-r a11 (sıkı oyuncuya karşı orta/küçük çift fold). t6-t a26 (SB'den 87s fold; 3-bet blöfü kabul edilebilir), a31 (bubble, ICM yön).

## Öğrenilenler

- Hap kılavuzu `equitySirasi`/`equityEnIyi`'yi de H3 saydığı için tasarımın t6-d3 için önerdiği sıralama alıştırması yazılmadı; karar spotları kullanıldı. Equity yalnızca yazarın kontrol aracı olarak kaldı (betiğin `equityAraliga` fonksiyonu).
- callShove denetimi drills kimliği istiyor; A grubu yeni drills spotuna bağlanmamalı (spotSec). Satır içi call spotlarını denetimsiz bırakmak yerine kararı betiğin equity fonksiyonuyla elle doğrulamak iyi bir ara yol.
- Hands.ts spotlarındaki `equityAraliga` denetimi kılavuzla kaldırılınca betikli sayı düştü (t6-d6 b3); karar hands.ts'te sabit olduğu için risk düşük.

## Önceki sürümden notlar

Aşağıdaki notlar Grup A revizyonundan önceki sürüme aittir; sayılar ve bazı ders adları güncel değildir, tarihçe için tutuldu.

### Tasarım

- Aralıkların temkinli ve yaklaşık olduğu t6-d2, d3 ve test girişinde yazılı. Rakip push aralığı hep "varsayım".
- Yakın kararlar (eşiğe < 3,5 puan) spot olarak kullanılmadı; t6-d4/a11 bunu bir ilke olarak anlatır.

### Seviye 5-6 testi (`t6-t`): kaynaklar

İlk sürümde 10 soru `t4-t`'den birebir kopyalanmıştı ve 3 soru ders/kontrol sorularıyla aynıydı; Onay Ajanı düzeltmesiyle bunların hepsi yeniden yazıldı. Artık hiçbir soru başka bir dersten birebir kopya değil; önceki ünitelerin konuları (el yazımı, kombinasyon, ante'li pot, M, gereken equity, çalma ve resteal başabaşı, efektif stack, SPR, ödül farkı) farklı sayılarla soruluyor. Aynı spotla eşleşen soru da yok (p10-BTN-JTo ve s15-BTN-66 yalnızca testte). 20 sorunun 17'si betikle denetlenir; denetimsiz 3 soru kavram sorusudur (push/fold tanımı, Nash tablosunun ICM'i hesaba katmaması, açılışa all-in gelince batık maliyet).

`t6-d6/a2` (call için eklenecek miktar) artık gerçek işlemle denetlenir: 14 − 2,2 = 11,8.
