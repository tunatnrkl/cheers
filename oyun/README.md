# Şişir Patlat

Tek dosyalık, internetsiz bir zincirleme patlatma oyunu. Cheers öğrenme yolundan bağımsızdır: siteye bağlantısı yoktur, GitHub Pages derlemesine girmez.

**Oynanış:** Basılı tut, balon şişer; bırak, patlar ve çevredeki topları zincirleme uçurur. Göstergenin sarı bölgesinde bırakmak "tam basınç" verir. Deniz kestanesi şişen balonu deler; coşku sırasında ise toplanır.

| Tür | Kural |
|---|---|
| Sonsuz | Hava tüpü boşalınca biter, zincirler havayı doldurur. Her seviyede pompaya üç parçadan biri eklenir |
| 60 saniye | Her oyunda rastgele dört parça, bir dakika, sınırsız hava |
| Tek atış | Her aşamada tek balon ve tutturulacak bir hedef, üç can |

**Tekdüzeliği kıranlar:** Dokuz olay havuzun kuralını birkaç saniyeliğine değiştirir (akıntı, karanlık, buz, dev top, kestane göçü...); hepsi görülmeden aynısı tekrar gelmez. Her dört seviyede bir ahtapot gelir, yenilince suyun rengi değişir ve ganimet verir. İki uygun parça bir araya gelince beş gizli birleşimden biri kart olarak çıkar.

**Açmak için:** `index.html` dosyasını tarayıcıda aç. Klavyede ok tuşları ya da WASD ile nişan alınır, boşlukla şişirilir, Esc duraklatır.

**Telefona kurmak için:** Klasör bir https adresinde yayınlanınca `sw.js` oyunu cihaza kaydeder; "Ana ekrana ekle" ile uygulama gibi, internetsiz açılır. `index.html` değişirse `sw.js` içindeki `SURUM` artırılmalıdır.

| Dosya | İçerik |
|---|---|
| `index.html` | Oyunun tamamı: çizim, ses, denge, arayüz. Görsel ve ses dosyası yok, hepsi çalışırken üretilir |
| `sw.js`, `manifest.webmanifest`, `simge-*.png` | Ana ekrana kurulum ve internetsiz açılış |

Rekor, görevler ve ayarlar yalnızca cihazda (`localStorage`, `sisir-patlat:v1`) durur. Dış istek, reklam ve satın alma yoktur.

Yazı tipleri: Modak ve Baloo 2 (Ek Type), SIL Open Font License 1.1; Türkçe karakterlere indirgenip dosyaya gömülmüştür.
