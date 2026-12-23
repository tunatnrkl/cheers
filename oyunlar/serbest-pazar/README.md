# Serbest Pazar

Telefonda oynanan, Türkçe bir kart toplama ve ticaret oyunu. Cheers sitesinden bağımsızdır: bağımlılığı, derleme adımı ve siteyle ortak kodu yoktur, sitenin yayınına da girmez.

## Mantık

- **Serbest pazar:** hiçbir kartın yazılı fiyatı yoktur. Herkes kartını istediği fiyata ilana koyar; "fiyat" o an duran en ucuz ilandır. 5 ₺'den 4 ilan, gerisi 6 ₺ ise ve biri dört ilanı alırsa kartın fiyatı 6 ₺ olur. Satıştan %5 pazar payı kesilir.
- **KKG (kadro kurma görevi):** istenen kartlar verilir, paket kazanılır. Kartlar gittiği için pazarda sürekli talep vardır. Süreli KKG 12 dakikada bir değişir ve istediği kartların fiyatını yükseltir; sıradaki önceden fısıldanır.
- **Tezgâhlar:** 8 mesleğin tezgâhına konan esnaf, oyun kapalıyken de (en çok 8 saat) para kazandırır. Aynı memleketten kartlar birbirinin gelirini artırır.
- **Paketler:** 108 kart (çırak, kalfa, usta, efsane). Oranlar ekranda yazar. Yalnızca oyun parasıyla alınır.

## Öteki oyuncular

Sunucu yok; öteki alıcı ve satıcılar bot. Botlar oyuncuyla aynı ilan defterini kullanır, fiyatı doğrudan değiştiremez. Her alıcının kendi bütçesi vardır; satıcılar o anki en ucuz ilana bakıp altına iner, eşitler ya da yukarıdan dener.

Gerçek oyunculara geçerken `pazar.js` içindeki **Defter** bölümü sunucuya taşınır, **Botlar** bölümü kalkar. `motor.js` pazara yalnızca `ilanAl`, `ilanEkle`, `ilanSil` ve okuma fonksiyonlarıyla dokunur.

## Çalıştırma

```bash
cd oyunlar/serbest-pazar
npm run baslat   # http://localhost:8123 ; dosyaya çift tıklamak yetmez (ES modülleri)
npm test         # kural testleri
npm run denge    # fiyatlar nereye oturuyor, paket ve KKG değerleri, farklı oyun tarzları
```

## Dosyalar

| Dosya | İçerik |
|---|---|
| `veri.js` | Kartlar, paket oranları, KKG kalıpları, görevler |
| `pazar.js` | İlan defteri ve botlar |
| `motor.js` | Oyuncunun kuralları: kulüp, ilanlar, KKG, tezgâhlar, paketler, kayıt |
| `cizim.js` | SVG çizimler: esnaf portreleri, kasalar, paketler |
| `oyun.js` | Ekranlar, girdi, ses, kayıt |
| `stil.css`, `index.html` | Görünüm ve iskelet |
| `motor.test.js`, `denge.mjs` | Testler ve denge ölçümü |

Kayıt `localStorage`'da `serbest-pazar:v2` anahtarındadır. Oyun claude.ai artifact'i olarak açıldığında kullanıcının özel alanına da yazılır. İlk sürümün (`v1`) kaydı okunmaz ve silinmez.
