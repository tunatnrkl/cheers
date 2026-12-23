# Serbest Pazar

Telefonda oynanan, Türkçe bir idle pazar oyunu. Cheers sitesinden bağımsızdır: bağımlılığı, derleme adımı ve siteyle ortak kodu yoktur, sitenin yayınına da girmez.

- **Serbest piyasa:** fiyatlar kendi halinde oynar, haberler fiyatı yükseltir ya da düşürür. Çok satarsan fiyat düşer, toplu alırsan çıkar.
- **Idle:** tezgâhlar sürekli mal üretir. Çırak, seçtiğin fiyatın üstünde senin yerine satar. Oyun kapalıyken 8 saate kadar aynı kurallarla devam eder.
- **Paketler:** Kese, Koli ve Sandık'tan 32 esnaf kartı çıkar. Oranlar ekranda yazar. Paketler yalnızca oyun parasıyla alınır, gerçek para yoktur.
- **Taşınma:** yeni pazara geçince tezgâhlar sıfırlanır; kartlar kalır, itibar bütün fiyatları kalıcı artırır.

## Çalıştırma

```bash
cd oyunlar/serbest-pazar
npm run baslat   # yerel sunucu; dosyaya çift tıklamak yetmez (ES modülleri)
npm test         # kural testleri
npm run denge    # oyuncu simülasyonu: hangi tezgâh kaçıncı dakikada açılıyor
```

## Dosyalar

| Dosya | İçerik |
|---|---|
| `motor.js` | Kurallar ve bütün denge sayıları (fiyat, maliyet, paket oranı, görev). Ekrandan bağımsız |
| `cizim.js` | SVG çizimler: kasalar, esnaf portreleri, paketler |
| `oyun.js` | Ekranlar, girdi, ses, kayıt |
| `stil.css`, `index.html` | Görünüm ve iskelet |
| `motor.test.js`, `denge.mjs` | Testler ve denge simülasyonu |

Kayıt `localStorage`'da `serbest-pazar:v1` anahtarındadır. Oyun claude.ai artifact'i olarak açıldığında kullanıcının özel alanına da yazılır.
