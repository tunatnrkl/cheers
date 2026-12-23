# Dopamin Pompası

Tek dosyalık, internetsiz bir zincirleme patlatma oyunu. Cheers öğrenme yolundan bağımsızdır: siteye bağlantısı yoktur, GitHub Pages derlemesine girmez.

**Oynanış:** Basılı tut, balon şişer; bırak, patlar ve çevredeki topları zincirleme uçurur. Hava tüpü boşalınca oyun biter, zincirler havayı geri doldurur. Göstergenin sarı bölgesinde bırakmak "tam basınç" verir. Deniz kestanesi şişen balonu deler; coşku sırasında ise toplanır. Her seviyede pompaya üç parçadan biri eklenir.

**Açmak için:** `index.html` dosyasını tarayıcıda aç. Klavyede ok tuşları ya da WASD ile nişan alınır, boşlukla şişirilir, Esc duraklatır.

**Telefona kurmak için:** Klasör bir https adresinde yayınlanınca `sw.js` oyunu cihaza kaydeder; "Ana ekrana ekle" ile uygulama gibi, internetsiz açılır. `index.html` değişirse `sw.js` içindeki `SURUM` artırılmalıdır.

| Dosya | İçerik |
|---|---|
| `index.html` | Oyunun tamamı: çizim, ses, denge, arayüz. Görsel ve ses dosyası yok, hepsi çalışırken üretilir |
| `sw.js`, `manifest.webmanifest`, `simge-*.png` | Ana ekrana kurulum ve internetsiz açılış |

Rekor, görevler ve ayarlar yalnızca cihazda (`localStorage`, `dopamin-pompasi:v1`) durur. Dış istek, reklam ve satın alma yoktur.

Yazı tipleri: Modak ve Baloo 2 (Ek Type), SIL Open Font License 1.1; Türkçe karakterlere indirgenip dosyaya gömülmüştür.
