# Hesap sorularını hap bilgiye çevirme kılavuzu

Ürün sahibi (2026-12-10): "Hâlâ saçma sapan equity hesaplama kısımları var, outs soruyor falan. Bu tarzdaki soruları bul, ne tarzda olduğunu belirle, sonra gündelik hayatta poker oynarken kullanılabilecek hap bilgilere dönüştür."

Bu kılavuz bütün yazarlar (turnuva grupları A–D ve ortak/cash grubu E) için bağlayıcıdır. Envanter 2026-12-10'da `scripts/mufredat/icerik/*.json` üzerinde betikle çıkarıldı (alıştırma tipi + `denetim.tur`).

## 1. Envanter: hesap sorusu türleri

| Tür | Denetim türleri | Yaklaşık sayı | Örnek |
|---|---|---|---|
| H1 Gereken equity / pot odds / başabaş | `gerekenEquity`, `basabasFold`, `gerekliPay`, `impliedBasabas`, `boyutEsleme`, `potOddsSpot`, `spotFiyat` | ~115 | "Rakibin call için gereken equity'si yüzde kaçtır?" |
| H2 Outs ve tutma olasılığı | `outs`, `tutma`, `tutmaKart`, `flopTutma`, `kazandiranKart` | ~40 | "Kent ya da floş için kaç out'un var?" |
| H3 Equity tahmini | `equityAraliga`, `equityEle`, `equitySirasi`, `equityEnIyi` | ~35 | "J4o UTG aralığına karşı ne kadar equity taşır?" |
| H4 Kombinasyon ve yüzde sayma | `kombo`, `blokerKombo`, `toplamKombo`, `matrisSay`, `aralikYuzde`, `yuzde`, `pushYuzde`, `elAdiSayisi`, `royalSayisi` | ~55 | "Kaç KQ kombinasyonu kalır?" |
| H5 Pot / chip aritmetiği | `toplam`, `bolum`, `carpim`, `spr`, `oranYuzde`, `antePot`, `odul`, `ortalamaStack`, `mOrani`, `bbErime`, `efektif` | ~190 | "Potta kaç BB var?", "Turn başında SPR kaç?" |

Hesap olmayan ve kalan türler: el okuma (`kazanan`, `kategori`, `nuts`, `enIyiBes`), karar spotları (`push`, `acilis`, `callShove`, `kosulluSec`), konuşma sırası, board dokusu. Bunlar zaten pratik; korunur.

## 2. Dönüştürme kuralı

Her hesap sorusu ya **silinir** ya da aşağıdaki gibi bir **masa kararına** veya **hap bilgiyi tanıma** sorusuna çevrilir. Soru öğrenciden sayı istemez; sayı yalnızca hap bilginin kendisinde, yuvarlak ve akılda kalır biçimde geçer.

### H1 → "Bahis boyutu ne kadar savunma ister?"
Hap bilgiler (ders metninde bir kez, ezber için):
- Rakip yarım pot bahis yaparsa elinin kabaca **3'te 1** kazanması call'a yeter; pot kadar bahiste **yarıya** yakın. Küçük bahse geniş, büyük bahse dar savun.
- Küçük blöf (üçte bir pot) rakip **4'te 1'den** fazla fold ederse kâr eder; pot kadar blöfün **yarıdan** fazla fold etmesi gerekir. → Fold etmeyen rakibe (calling station) büyük blöf yapma.
- All-in'e call: fiyat iyiyse (rakip kısa, pota çok para girmiş) **marjinal elle bile call**; rakip derin ve sıkıysa sadece güçlü ellerle.
Soru örneği (yerine): "Turn'de rakip pot kadar bet etti. Elin orta çift, rakip pasif bir oyuncu. Ne yaparsın?" → Fold; gerekçe: pot kadar bahse yarıya yakın kazanma şansı lazım, pasif oyuncunun büyük bahsi çoğunlukla güçlü.

### H2 → "Bu draw güçlü mü, nasıl oynanır?"
Hap bilgiler:
- **Kural 2 ve 4:** out sayısı × 2 ≈ bir kartta yüzde, × 4 ≈ iki kartta (flop'tan all-in). Bir kez öğretilir, alıştırma konusu olmaz.
- Floş draw (9 out) + overcard ya da OESD (8 out) **güçlü draw**: agresif oyna (semi-blöf, check-raise). Gutshot (4 out) **zayıf draw**: ucuzsa devam, pahalıysa bırak.
- **Kirli out:** tuttuğunda rakibe de daha iyi el yapan kart (eşli board'da floş, düşük uçtan kent) sayılmaz.
- Nut olmayan draw (düşük floş) büyük potta tehlikeli.
Soru örneği: "Flop T♥7♥2♣, elin 9♥8♥, BTN'den c-bet geldi. Ne yaparsın?" → Raise/call seçenekleri; gerekçe: combo draw güçlü, agresif oynanır.

### H3 → "Hangi eşleşme kabaca nasıl?" (coin flip tabloları)
Hap bilgiler:
- Çift vs iki overcard (QQ vs AK) ≈ **yazı tura**. Büyük çift vs küçük çift ≈ **%80–20**. Domine el (AK vs AQ) ≈ **%70–30**. Overcard'lar vs alt kartlar ≈ **%60–40**.
- Set flop'ta çok güçlü; top pair iyi kicker'la çoğu zaman önde ama derin stack'te büyük pota tek çiftle girme.
Soru: tahmin değil karar; "15 BB, SB push etti, BB'de A9o" → call/fold, gerekçede hangi eşleşme sınıfına girdiği.

### H4 → "Blocker'ı nasıl kullanırım?"
Hap bilgiler:
- Elinde **as** varsa rakibin AA/AK ihtimali azalır → river blöfü ve 4-bet blöfü için iyi aday (A5s).
- Nut floş kartını (A♥ floş board'da) tutuyorsan rakibin nut floşu olamaz → blöf adayı.
- Rakibin value ellerini bloklayan elle blöf yap, rakibin fold edeceği elleri bloklayan elle blöf yapma.
Kombinasyon **sayma** sorusu yazılmaz. Aralık yüzdesi soruları ("UTG ellerin yüzde kaçıyla açar") silinir; yerine "bu el bu koltuktan açılır mı?" kararı.

### H5 → çoğu silinir
- Pot ve chip toplamaları, SPR hesabı, M oranı, ödül farkı, ortalama stack hesabı **silinir**.
- Kalan pratik sayılar (ders başına en fazla 1): "stack'in kaç BB" (masada gerçekten yapılır), efektif stack'in hangisi olduğu.
- SPR yerine hap bilgi: **SPR düşükse (pot stack'e yakınsa) top pair ile all-in'e gitmekten çekinme; SPR yüksekse tek çiftle büyük pot kurma.** Soru: karar ("3-bet potta flop, kalan stack pot kadar, elin top pair: ne yaparsın?").

## 3. Kabul ölçütleri

- Dönüşümden sonra H1–H4 denetim türlü alıştırma sayısı 0 (istisna: ders metninde hap bilgiyi gösteren tek bir `dogruYanlis` tanıma sorusu, ör. "Küçük bahse geniş savunulur").
- H5: ders başına en fazla 1 pratik sayı sorusu, yalnızca `efektif` ya da "kaç BB".
- Her ders hâlâ `dogrula.ts` kurallarını sağlar (en az 3 alıştırma tipi vb.); `denetle.mts` hatasız.
- Hap bilgiler ders anlatımında kutu gibi kısa cümlelerle ("Hap bilgi: …") geçer; sayılar yuvarlak.
- Silinen alıştırmanın kimliği yeniden kullanılmaz (tasarım 5.3).
