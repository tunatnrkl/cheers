# Şişir Patlat

Tek dosyalık, internetsiz bir zincirleme patlatma oyunu. Cheers öğrenme yolundan bağımsızdır: siteye bağlantısı yoktur, GitHub Pages derlemesine girmez.

**Oynanış:** Basılı tut, balon şişer; bırak, patlar ve çevredeki topları zincirleme uçurur. Göstergenin sarı bölgesinde bırakmak "tam basınç" verir. Deniz kestanesi şişen balonu deler; coşku sırasında ise toplanır.

| Tür | Kural | Elenme |
|---|---|---|
| Eleme | Her turun bir puan barajı var; geçince pompaya üç parçadan biri eklenir | Hava bitmeden baraj geçilmezse |
| Bugün | Günün havuzu: tarihten üretilir, o gün herkese aynı kural, dört parça ve olay sırası gelir. Bir dakika, sınırsız deneme | Yok, günün en iyi puanı kalır |
| 60 saniye | Her oyunda rastgele dört parça, bir dakika, sınırsız hava | Yok, süre dolunca biter |
| Tek atış | Her aşamada tek balon ve tutturulacak bir hedef | Üç can bitince |

**Eleme kuralları**

- Baraj ilk turda 4.500 puandır, her turda yaklaşık 1,7 katına çıkar (`ARTIS_A`, `ARTIS_B`). Tur uzadıkça hava daha hızlı kaçar (`sizinti`).
- İlk iki oyunda hava daha yavaş kaçar. 3. tura ulaşmış oyuncuya kestaneler ve olaylar ilk turdan gelir.
- Hava bittiğinde barajın en az %70'i tamamsa bir kez "son balon" verilir: zaman yavaşlar, tek balon beş kat puan yazar.
- Her beş turda bir baraj yerine canavar vardır: 5. turda ahtapot, 10. turda köpek balığı, sonra sırayla.
- Puan çarpanı zincirle ve üst üste tam basınçla büyür, coşkuda ikiye katlanır (`carpan`).
- Altın toplar kart ekranında kartları değiştirmeye yarar.

**Günün havuzu** (`gunKur`): İnternet gerekmez, tohum cihazın yerel tarihidir. Sekiz günlük kural sırayla döner. Kaçırılan gün için ceza, seri ya da hatırlatma yoktur; bu bilerek böyledir.

**Parçalar:** Yalnızca etkisi havuzda görülen parçalar vardır (şimşek, yavru balon, kabarcık...). Yüzdeyle artan görünmez parça eklenmez.

**Yol:** Oyuna yedi parça ve üç olayla başlanır. Kalan parçalar, olaylar, toplar ve takımlar toplam patlatılan topa göre oyunlar arasında birer birer açılır (`YOL`). İki uygun parça bir araya gelince beş gizli birleşimden biri kart olarak çıkar.

**Açmak için:** `index.html` dosyasını tarayıcıda aç. Klavyede ok tuşları ya da WASD ile nişan alınır, boşlukla şişirilir, Esc duraklatır.

**Telefona kurmak için:** Klasör bir https adresinde yayınlanınca `sw.js` oyunu cihaza kaydeder; "Ana ekrana ekle" ile uygulama gibi, internetsiz açılır. `index.html` değişirse `sw.js` içindeki `SURUM` artırılmalıdır.

| Dosya | İçerik |
|---|---|
| `index.html` | Oyunun tamamı: çizim, ses, denge, arayüz. Görsel ve ses dosyası yok, hepsi çalışırken üretilir |
| `yenilikler.html` | Oyuncuya güncelleme özeti, oyundan ayrı sayfa |
| `sw.js`, `manifest.webmanifest`, `simge-*.png` | Ana ekrana kurulum ve internetsiz açılış |

**Her güncellemeden sonra (kullanıcı isteği):** Yenilikler `yenilikler.html` dosyasının en üstüne yeni bir bölüm olarak eklenir ve "Şişir Patlat yenilikleri" sayfası güncellenir. Her madde ayrı bir konudur, başlığı öncekilerin hiçbirine benzemez ve başlığıyla birlikte en çok 13 kelimedir.

Rekor, görevler ve ayarlar yalnızca cihazda (`localStorage`, `sisir-patlat:v1`) durur. Dış istek, reklam ve satın alma yoktur.

Yazı tipleri: Modak ve Baloo 2 (Ek Type), SIL Open Font License 1.1; Türkçe karakterlere indirgenip dosyaya gömülmüştür.
