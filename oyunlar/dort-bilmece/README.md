# Dört bilmece oyunu

Tek sayfada dört bağımsız oyun. Ölçü: kural tek cümle, hamle tek dokunuş. Cheers sitesiyle birlikte yayınlanmaz.

| Oyun | Kural |
|---|---|
| Kim Yazdı? | Eşyaların grup sohbetinde mesajı yazanı bul |
| Limona Yanaştı | Manşette tek harf yanlış; bul, düzelt (60 sn) |
| Burnunun Dibinde | Cevap, onu anlatan cümlenin içinde saklı; parmakla çiz |
| Çifte Kavrulmuş | Aynı kelimeyi anlatan iki kartı eşleştir (60 sn) |

`index.html` doğrudan açılır, derleme yok. İçerik `veri.js`, akış `oyun.js`, kayıt `localStorage` (`dortbilmece:v1`). İçerik ekleyince: `node oyunlar/dort-bilmece/denetle.mjs`.
