# Bit Pazarı

Telefonda oynanan, Türkçe bir antikacı dükkânı oyunu. Cheers sitesinden bağımsızdır: bağımlılığı, derleme adımı ve siteyle ortak kodu yoktur, sitenin yayınına da girmez.

## Mantık

- **Serbest pazar:** hiçbir parçanın yazılı fiyatı yoktur. Herkes malını istediği fiyata ilana koyar; "fiyat" o an duran en ucuz ilandır. 5 ₺'den 4 ilan, gerisi 6 ₺ ise ve biri dört ilanı alırsa fiyat 6 ₺ olur. Satıştan %5 pazar payı kesilir.
- **Sandıklar:** kapağı açılır, çıkanların tozu parmakla silinir. Değerli parçanın ışığı tozun kenarından sızar. Oranlar ekranda yazar; en geç 8 sandıkta bir nadir parça çıkar.
- **Birleştirme:** aynı 3 parça bir üst hâle çıkar: eski, onarılmış, parlak, antika, müzelik. Hâli altındaki kaide gösterir; parçalarda puan yoktur.
- **Müşteriler:** belli parçaları ister, karşılığında para ve sandık verir. Parçalar gittiği için pazarda hep talep vardır.
- **Vitrin:** 8 takım, 40 parça. Takım tamamlanınca rafın geliri katlanır. Oyuncu yokken çeyrek hızla, en çok 8 saat kazandırır.
- **Moda:** 7 dakikada bir başka takım aranır olur, fiyatı oynar; sıradaki önceden bellidir.
- **Takas:** fazla parçalar tartılıp sandığa çevrilir.

Gerçek para yoktur. Günlük sandığın sırası ara verince sıfırlanmaz.

## Öteki oyuncular

Sunucu yok; öteki alıcı ve satıcılar bot. Botlar oyuncuyla aynı ilan defterini kullanır, fiyatı doğrudan değiştiremez. Gerçek oyunculara geçerken `pazar.js` içindeki **Defter** bölümü sunucuya taşınır, **Botlar** bölümü kalkar.

## Çalıştırma

```bash
cd oyunlar/bit-pazari
npm run baslat   # http://localhost:8123 ; dosyaya çift tıklamak yetmez (ES modülleri)
npm test         # kural testleri
npm run denge    # fiyatlar nereye oturuyor, farklı oyun tarzları ne hızda ilerliyor
```

## Dosyalar

| Dosya | İçerik |
|---|---|
| `veri.js` | Parçalar, takımlar, sandık oranları, müşteriler, görevler |
| `pazar.js` | İlan defteri ve botlar |
| `motor.js` | Oyuncunun kuralları: depo, birleştirme, vitrin, müşteri, sandık, seviye, kayıt |
| `cizim.js` | SVG çizimler: antikalar, kaideler, sandıklar, müşteriler |
| `oyun.js` | Ekranlar, girdi, ses, parçacıklar, kayıt |
| `stil.css`, `index.html` | Görünüm ve iskelet |
| `motor.test.js`, `denge.mjs` | Testler ve denge ölçümü |

Kayıt `localStorage`'da `bit-pazari:v3` anahtarındadır. Oyun claude.ai artifact'i olarak açıldığında kullanıcının özel alanına da (`kayit3`) yazılır. Önceki sürümlerin kaydı okunmaz ve silinmez.
