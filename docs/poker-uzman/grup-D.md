# Grup D öz eleştiri notu (t14–t17)

Kapsam: t14 ICM pratikte ve balon, t15 final masası ve heads-up, t16 PKO ve özel formatlar, t17 gelişim. 44 ders (36 normal + 4 kontrol + 4 tekrar; ayrıntı `docs/mufredat/unite-t14.md` … `unite-t17.md`), 442 alıştırma. Seviye testleri (t14-t, t17-t) birleştirme adımına bırakıldı.

## Yeniden okunan 10 senaryo

| Senaryo | Karar | Okuma sonucu |
|---|---|---|
| t14-d2/a5 Balon, CO 45 BB, arkada 25/22/20 BB, K♣5♦ | 2,1 BB aç | Tutarlı: herkesi kapsıyor, `stacklar` masada görünüyor. Açılış genişliği ödül yapısına bağlı, `dogrulamaGerekli` doğru. |
| t14-d7/a10 Balon, TT top set, turn'de potun üçte ikisi | Bahis | Tutarlı. Geometrik boyut cümlesi replay'in ante'yi BB stack'inden düşmemesine göre "yaklaşık iki katı" diye yazıldı. |
| t15-d4/a8 Final masası lideri, ikinci büyük stack açtı, A♠J♣ | Call ya da fold | Tutarlı; seçenekte "call ya da fold" birleşik. İkisi arasında ayrım yok, bu bilinçli (yön sorusu). |
| t15-d8/a7 Heads-up, 9♥-8♥-6♣, A♠K♦ | Check (küçük c-bet kabul) | Backdoor sayımı doğru: A♠K♦'nin bu board'da backdoor floşu ve kent çekişi yok (öğrenme günlüğü kuralı). |
| t16-d3/a8 PKO balon, SB 22 BB all-in, sen 25 BB, A♠8♦ | Fold | Tutarlı; geri bildirimdeki "3 BB ile kalırsın" chip aritmetiği hap bilgi kılavuzu gereği "çok kısa bir stack'le kalırsın" oldu. |
| t16-d9/a7 Geç kayıt 22 BB, CO açtı, 6♣6♥ | All-in | Tutarlı; blind'ler 40 ve 30 BB masada görünüyor. Reshove yaygın başlangıç noktası. |
| t17-d2/a6 K♦-7♣-2♥, turn Q♣, J♠T♠ | İkinci bahis | Tutarlı: açık uçlu kent çekişi + aralık avantajı. Geri bildirimde aralık sınıfları (KQ, QQ, AQ) var; soru ve seçeneklerde yok. |
| t17-d4/a8 BB, agresif BTN river'da üçte iki, Q♦T♣ | Call | Tutarlı; rakip tipi soruda yazılı. Bluff catch kararı tipe bağlı, `dogrulamaGerekli` doğru. |
| t17-d6/a8 Balon, başka masada 1 BB'lik oyuncu, CO 8 BB, Q♣9♦ | Fold | Tutarlı; "min-cash'e oynama" dersinin istisnasını gösteriyor (gerçek balon). |
| t17-d11/a6 Canlı, ante yok, HJ 60 BB, K♠9♣ | Fold | Tutarlı; `ante` alanı yok, pot 1,5 BB. K9o'nun ante'li yapıda "sınırda" olması iddiası çözücüyle doğrulanmadı. |

## Bu turda bulunan ve düzeltilen hatalar

- **`kabulEdilebilir` sayı olarak yazılmıştı.** `denetle.mts` geçiyordu ama `dogrula.ts` diziyi yineleyemedi; tam vitest koşulana kadar görünmedi. Ders: içerik ekledikten sonra yalnızca `denetle.mts` değil, tam `npx vitest run` koş.
- **Bitişik board yazımı (K♠7♦2♣) rakip eli sızıntısı sayıldı.** Doğrulayıcının düzenli ifadesi bitişik ya da boşluklu iki kartı somut el sayar; board artık tireyle (K♠-7♦-2♣) yazılıyor. Diğer yazar grupları için de geçerli bir tuzak.
- **hands.ts'e bağlı spotta hero eli soruda simgeyle yazılınca** (heroEl bilinmediği için) sızıntı sayıldı; sınıf adıyla (K5s) yazıldı.
- **Hap bilgi kılavuzu (1250cdb):** geri bildirimlerdeki pot ve call aritmetiği ("potta 9 BB varken 6 BB ödersin") "fiyatın iyi" diline çevrildi. t16 "Bounty'yi kabaca chip'e çevirmek" dersi hesap yöntemi öğretmiyor; yalnızca bounty'nin büyüklüğü ve kararın yönü soruluyor.
- **Lider spotlarında `stack` büyük sayıyla verilince** bütün masa o stack'te görünüyordu; liderin stack'i artık yalnızca `stacklar` ile veriliyor.

## Emin olmadığım noktalar

- ICM sınır kararları (lidere karşı KQo/AJo/A9o fold) ve kısa elli masa genişlikleri ödül yapısına duyarlı; çözücüyle doğrulanmadı.
- Heads-up push/call aralıkları (Q5o, K4o, K7o, Q8o, A2o call; her eli call eden rakibe 73o fold) Nash'e yakın yaygın başlangıç noktası olarak yazıldı.
- t14-d4 ve d8'de, t16 ve t17'nin bazı derslerinde `dogrulamaGerekli: true` oranı yarının üstünde; bu dersler doğası gereği ödül yapısına ya da popülasyona bağlı.
- "PKO'da bounty'nin göreli ağırlığı erken aşamada en büyük" iddiası ve satellite fold'ları (AA, KK, AK) yapıya bağlı.
- t14-k'de 5 spot var; kontrol için hedeflenen ≥6 karar senaryosu senaryolu seçmelilerle tamamlanıyor.
- t16-d2'nin iskeletteki başlığı ("Bounty'yi kabaca chip'e çevirmek") içerikten daha hesaplı görünüyor; birleştirme adımında "Bounty'nin büyüklüğünü okumak" gibi bir başlık önerilir.
