# Bit Pazarı

Telefonda oynanan, Türkçe bir ticaret ve fabrika oyunu. Cheers sitesinden bağımsızdır: bağımlılığı, derleme adımı ve siteyle ortak kodu yoktur, sitenin yayınına da girmez.

## Mantık

Ucuza al, pahalıya sat, malı söküp öğren, fabrikasını kur, ürettiğini insanlara sat.

- **Serbest pazar:** hiçbir malın yazılı fiyatı yoktur; "fiyat" o an duran en ucuz ilandır. 5 ₺'den 4 ilan alınınca sıradaki 6 ₺ ise fiyat 6 ₺ olur. Çok mal konursa fiyat düşer. Satıştan %5 pay kesilir.
- **Para yalnızca satıştan gelir.** Hiçbir şey durduğu yerde para üretmez.
- **Öğrenme ve fabrika:** 3 tane sökülen malın tarifi öğrenilir. Fabrika malzeme ister; 2. seviyede malzemesini kendi alır, 3. seviyede malını kendi satar, sonra hızlanır.
- **Siparişler:** müşteriler pazarın üstünde fiyata toplu mal ister.
- **Rütbe:** toplam kârla gelir, her rütbe üç yeni mal açar (8 rütbe, 24 mal, 9 malzeme).
- **Sandık:** ortalamada zarar ettirir, antika çıkarabilir. Vitrine konan her antika fabrikaları %2 hızlandırır.
- **İlk ders:** 7 adım; ekranlar adım adım açılır, dokunulacak yer parlar.
- **Sen yokken:** işler en çok 8 saat, beşte bir hızla sürer.

## Sıralama ve öteki oyuncular

Pazardaki alıcı ve satıcılar bottur. Sıralamada botlar "bot" diye yazar. Oyun claude.ai artifact'i olarak açıldığında gerçek oyuncuların adı ve serveti `skor/<kimlik>` belgelerinden okunur; herkes yalnızca kendi satırını yazabilir. Servet oyuncunun cihazında hesaplanır, yani hileye karşı korunmaz; bunun için sunucu gerekir.

Gerçek ortak pazara geçerken `pazar.js` içindeki **Defter** bölümü sunucuya taşınır, **Botlar** bölümü kalkar.

## Çalıştırma

```bash
cd oyunlar/bit-pazari
npm run baslat   # http://localhost:8123 ; dosyaya çift tıklamak yetmez (ES modülleri)
npm test         # kural testleri
npm run denge    # farklı oyun tarzları ne hızda ilerliyor
```

`veri.js` içerik, `pazar.js` ilanlar ve botlar, `motor.js` kurallar ve kayıt, `cizim.js` SVG çizimler, `oyun.js` ekranlar, `stil.css` görünüm.

Kayıt `localStorage`'da `bit-pazari:v4`, artifact'te kullanıcının özel `kayit4` belgesindedir. Önceki sürümlerin kaydı okunmaz ve silinmez.
