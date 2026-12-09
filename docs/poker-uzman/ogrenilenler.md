# Poker uzmanı: öğrenme günlüğü

Turnuva kursu üzerinde çalışan uzman ajan her çalışmanın başında bu dosyayı okur, sonunda günceller (`.claude/skills/poker-turnuva-uzmani/SKILL.md`).

## 2026-12-09 · Ürün sahibinin geri bildirimi (2 yıllık turnuva oyuncusu)

- Mevcut turnuva pistini 1 yıllık bir turnuva oyuncusu zaten bilir; kurs ona yeni bir şey öğretmiyor.
- "Call için gereken equity nedir?" tipi hesap soruları istenmiyor: masada kimse equity hesaplamaz, genel mantık yeter.
- İstenen: pratik, uygulanabilir, profesyonel seviye bilgi. Board okuma, hangi board'da c-bet ve ne boyutta, oyuncu tiplerine (nit, maniac, calling station, …) karşı oyun, doğru polarizasyon, flop sonrası bucketing, ve listede olmayan daha birçok ileri konu.
- "İyiyim" diyen kullanıcı ileri bölümden başlamalı.
- Şimdilik yalnızca turnuva kursuna odaklanılacak.

## 2026-12-09 · Turnuva kursu tasarımı (uzmanın kendi notları)

Tasarım `docs/poker-uzman/tasarim.md`'de. Sonraki çalışmalarda kural olan maddeler:

- Ünite ve ders sınırları `tasarim.md`'dedir; bir dersin "Karar" satırı o dersin tek kararıdır, yazarken genişletme.
- t1–t6'daki 174 hesap alıştırmasının kaynağı aynı alışkanlıktı: kuralı öğretmek yerine kuralın arkasındaki aritmetiği sormak. Yeni soru yazarken kendine sor: "Bu soruyu bilen biri masada neyi farklı yapar?" Cevap yoksa soru yazılmaz.
- `sayi` yalnızca pratik sayılar için (stack kaç BB, efektif stack, el başında pot) ve ders başına en fazla 2.
- Strateji sayıları (boyut, sıklık) yalnızca "yaygın başlangıç noktası" diliyle ve yuvarlak değer ya da aralık olarak; seçenekler boyut sınıflarıdır. Popülasyon iddiaları gözlemdir, `dogrulamaGerekli: true`.
- Spot masası 6 koltuktur ve bugün herkese aynı stack'i çizer; farklı stack gerektiren senaryo `stacklar` alanı eklenene kadar seçmeli yazılır.
- Emekli ders kimlikleri (`t1-d4`, `t2-*`, `t6-d1`) bir daha kullanılmaz; yeniden yazılan derste alıştırma kimlikleri `b1`'den başlar (eski hata kayıtları yanlış soruya bağlanmasın).
- Kendi zayıflığım olarak fark ettiğim: örnek soru yazarken iki elin "yaklaşık eşit" çıkabileceği sıralama ve kartları kontrol etmeden seçmek (t6-d3 örneğinde ilk seçtiğim eller betiğin 3 puan kuralını geçmeyebilirdi). Betikle denetlenen her örnekte eli seçmeden önce betiğe sor.
- Kod okuma notu: `seviyeOku` metindeki ilk sayıyı seviye sayar; "2 yıldır oynuyorum" bugün seviye 2'ye düşer. Düzeltme önerisi tasarımın 3.3 bölümünde.
