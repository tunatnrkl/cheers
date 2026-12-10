# Grup A öz denetimi (t1, t3, t4, t5, t6)

Tarih: 2026-12-10. Kapsam: tasarım 5.2 Grup A talimatı, "Adım 0 sonrası yazar notu" ve hap bilgi kılavuzu (`docs/poker-uzman/hap-bilgi.md`). Ayrıntılı sayılar ünite raporlarında (`docs/mufredat/unite-t1.md`, `unite-t3.md`, `unite-t4.md`, `unite-t5.md`, `unite-t6.md`).

## Kapılar

`python3 scripts/mufredat/iskelet.py` hatasız (129 dolu ders), `node scripts/mufredat/denetle.mts` hatasız, `npx vitest run` 834/834, `npx tsc --noEmit` hatasız. Üretilen dosyalar (`src/data/mufredat.json`, `docs/mufredat/01-iskelet.md`) her seferinde geri alındı.

Hap kılavuzu kabul ölçütü (beş dosyada): H1–H4 denetim türlü alıştırma 0; H5 sayı sorusu ders başına en fazla 1 ve yalnızca "kaç BB" ya da efektif stack. Hands.ts'e bağlı dört spottaki (`t25` iki kez, `t20`, `t13`) `equityAraliga` denetimi bu ölçüt yüzünden kaldırıldı; karar ve seçenekler hands.ts'te sabit kaldığı için risk düşük, ama betikli sayı düştü.

## On senaryonun yeniden okunması

Her birinde kartlar, sayılar (call miktarı, kalan stack), koltuk sırası ve kararın diğer koltuklara bağlılığı kontrol edildi.

1. **t3-d1 b3** (100 BB, HJ açtı, BTN'de 5♣5♦: call; fold kabul edilir, dg true). Kartlar ve koltuklar tutarlı; arkada iki blind olduğu yazılı. Belirsizlik: HJ'nin 3-bet'e karşı sıklığına ve blind'lerin squeeze eğilimine bağlı. Uygun.
2. **t3-d4 b4** (30 BB, BTN, T♣4♦, blind'ler bir saattir hiç savunmuyor: 2,2 BB aç). Sömürü kararı; "normalde açmadığın el" açıkça yazılı. dg true. Uygun.
3. **t4-d2 b9** (24 BB efektif, BTN açtı, SB'de 6♦6♠: all-in; fold kabul edilir, dg true). Gerekçedeki "call elini all-in'e bağlar" cümlesi belirsizdi; squeeze riski ve 3-bet/fold'un maliyetiyle yeniden yazıldı. Karar yaygın başlangıç noktası; doğrulama gerekli.
4. **t4-d5 b6** (18 BB, BTN açtı, BB call, flop 9♥ 6♥ 2♣, BTN 2 BB c-bet, A♥T♥: all-in; call kabul edilir). Board kartları elle çakışmıyor (A♥T♥ ile 9♥6♥ farklı); nut floş çekişi + iki overcard doğru. Flop'ta pot yaklaşık 5,9 BB, kalan stack 15 BB civarı: düşük SPR. Uygun.
5. **t5-d2 b3** (10 BB, SB, 7♠4♦, BB her şeyi call ediyor: fold). `push` denetimi: 74o Cheers listesinde de fold. Tasarım düzeltmesi 3 ile tutarlı. Uygun.
6. **t5-d2 b6** (10 BB, SB, J♠5♦, BB çok sıkı: all-in). Liste dışı sömürü; denetimsiz ve dg true. Uygun.
7. **t6-d3 b4** (10 BB, UTG all-in, BB'de 2♣2♦: fold, dg true). Elle kontrol: 22, Cheers'ın UTG 10 BB aralığına karşı ~%39, gereken ~%42. Yakın; dg true doğru. "UTG'yi geniş iten biri olarak tanıyorsan call" yazılı.
8. **t6-d6 b4** (BTN 2,2 açtın, 25 BB; sıkı SB 20 BB all-in; A♦T♣: fold). Call miktarı 20 − 2,2 = 17,8 BB doğru; SB'nin stack'i `stacklar` ile verildi. Sıkı aralığa (TT+, AQ+) karşı ATo ~%26. Uygun.
9. **t6-d6 b9** (CO 2,2 açtın, 20 BB; kısa BTN 12 BB all-in; K♠J♦: call). Call 12 − 2,2 = 9,8 BB doğru. BTN 10/15 BB push aralığına karşı KJo ~%46–49; gereken ~%37. Uygun.
10. **t1-d5 b7** (satellite, 11 kişi/10 bilet, 40 BB, BB'de A♠K♦, 30 BB'lik all-in, masada 2 BB'lik oyuncu: fold). Kaybedersen 10 BB'ye düşersin; doğru. Satellite istisnası net. Uygun.

## Belirsiz noktalar (doğrulama gerekli)

- t3-d1 b3 (55 call / fold), t3-d4 b4 (T4o sömürü açılışı), t4-d2 b9 (66 24 BB'de jam), t4-d5 b6 ve b9 (düşük SPR'de çekiş ve bluff catcher), t6-d3 b4 ve b9 (22 ve KQo UTG all-in'ine karşı, eşiğe 1–3 puan), t6-d6 b7 ve t6-r a11 (sıkı oyuncuya karşı 77/66 fold), t1-d2 a12 (re-entry popülasyon gözlemi).
- Stack gösterimi kursun mevcut kuralını izler: "herkesin 10 BB'si var" ve BB'de "Call (9 BB)"; BB ante'nin BB'nin stack'inden düşüldüğü ayrıca hesaba katılmaz (drills spotlarıyla aynı kural).
- Satır içi call spotları callShove ile denetlenemedi (drills kimliği gerekir, spotSec yüzünden A grubu yeni drills spotuna bağlanmadı); kararlar betiğin `equityAraliga` fonksiyonuyla elle kontrol edildi.
- Tasarımın t6-d3 için önerdiği `equitySirasi` alıştırması, hap kılavuzu H3'ü yasakladığı için yazılmadı. Tasarımın t5-d4 örneği (BTN Q6o) 6 BB listesinde sınırda olduğu için Q4o kullanıldı.
