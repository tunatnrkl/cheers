// Sabit içerik: hammaddeler, üretilen mallar, antikalar, rütbeler, sandıklar, ilk ders. Hiçbir malın fiyatı yazmaz.

export const RUTBE = ["Çırak", "Kalfa", "Usta", "Tüccar", "Toptancı", "Fabrikatör", "Sanayici", "Çarşı Kralı"];
/** Rütbe için gereken toplam ticaret kârı */
export const RUTBE_KAR = [0, 120, 1200, 7000, 40000, 250000, 1.5e6, 8e6];

// [id, ad, işe yararlık]
const HAM = [["kil", "Kil", 2], ["odun", "Odun", 3], ["cam", "Cam", 4], ["kumas", "Kumaş", 6], ["bakir", "Bakır", 12], ["disli", "Dişli", 50], ["gumus", "Gümüş", 250], ["altin", "Altın", 1200], ["mucevher", "Mücevher", 6000]];
// Her rütbede üç yeni mal: [id, ad, tarif]
const URUN = [
  ["cay", "Çay bardağı", { cam: 2 }], ["fincan", "Kahve fincanı", { kil: 5 }], ["topac", "Topaç", { odun: 5 }],
  ["kum", "Kum saati", { cam: 6, odun: 5 }], ["bebek", "Bez bebek", { kumas: 8 }], ["cezve", "Cezve", { bakir: 6 }],
  ["gozluk", "Gözlük", { cam: 8, bakir: 8 }], ["fener", "Fener", { cam: 10, bakir: 10 }], ["degirmen", "Kahve değirmeni", { odun: 8, disli: 4 }],
  ["calar", "Çalar saat", { bakir: 10, disli: 6 }], ["araba", "Teneke araba", { bakir: 8, disli: 10 }], ["telefon", "Çevirmeli telefon", { disli: 8, gumus: 2 }],
  ["kol", "Kol saati", { disli: 5, gumus: 5 }], ["makine", "Fotoğraf makinesi", { cam: 10, gumus: 8 }], ["daktilo", "Daktilo", { disli: 10, gumus: 10 }],
  ["tv", "Tüplü televizyon", { cam: 10, altin: 3 }], ["kostek", "Köstekli saat", { gumus: 5, altin: 4 }], ["avize", "Avize", { cam: 10, altin: 8 }],
  ["semaver", "Semaver", { bakir: 10, altin: 10 }], ["gramofon", "Gramofon", { gumus: 10, altin: 10 }], ["kolye", "İnci kolye", { altin: 5, mucevher: 5 }],
  ["kure", "Yerküre", { altin: 6, mucevher: 8 }], ["hancer", "Hançer", { altin: 10, mucevher: 10 }], ["tac", "Taç", { altin: 10, mucevher: 20 }],
];
// Üretilemez, yalnızca sandıktan çıkar ya da pazarda satılır; dörder dörder dört sandığa dağılır
const ANTIKA = [["misket", "Misket", 400], ["kaset", "Kaset", 650], ["samdan", "Şamdan", 1000], ["plak", "Plak", 1500], ["kalem", "Divit ve hokka", 5e3], ["gaz", "Gaz lambası", 8e3], ["radyo", "Radyo", 12e3], ["robot", "Kurmalı robot", 18e3],
  ["film", "Film makarası", 4e4], ["ud", "Ud", 6e4], ["durbun", "Dürbün", 9e4], ["guguk", "Guguklu saat", 14e4], ["vitray", "Vitray lamba", 5e5], ["projektor", "Sinema makinesi", 8e5], ["anahtar", "Saray anahtarı", 12e5], ["sikke", "Altın sikke", 2e6]];

const HIZ = [14, 10, 8, 6, 4.5, 3.4, 2.4, 1.8];
const hamDeger = Object.fromEntries(HAM.map(([id, , d]) => [id, d]));
/** tip: ham | urun | antika. deger: botların bütçesi buna bakar, fiyat değildir. hiz: dakikada kaç bot satmaya gelir. */
export const MALLAR = [
  ...HAM.map(([id, ad, deger], i) => ({ id, ad, tip: "ham", deger, hiz: 70, bolum: URUN.findIndex((u) => u[2][id]) / 3 | 0 })),
  ...URUN.map(([id, ad, tarif], i) => ({ id, ad, tip: "urun", tarif, bolum: (i / 3) | 0, hiz: HIZ[(i / 3) | 0], deger: 1.9 * Object.entries(tarif).reduce((t, [h, n]) => t + hamDeger[h] * n, 0) })),
  ...ANTIKA.map(([id, ad, deger], i) => ({ id, ad, tip: "antika", deger, hiz: 0.35, bolum: 1 + 2 * ((i / 4) | 0) })),
];
export const MAL = Object.fromEntries(MALLAR.map((m) => [m.id, m]));
export const URUNLER = MALLAR.filter((m) => m.tip === "urun");
export const ANTIKALAR = MALLAR.filter((m) => m.tip === "antika");
/** Fabrikayı kurmak: malın değerinin katı. İlk ikisi ders sırasında kurulabilsin diye ucuz. */
const KUR = [14, 18, 24, 32, 42, 55, 70, 90];
export const kurFiyat = (m) => (m.id === "cay" ? 30 : Math.round((m.deger * KUR[m.bolum]) / 10) * 10);
/** Fabrika seviyeleri: maliyet kurulumun katı, hız ilk hızın katı */
export const FAB = [null, { x: 1, hiz: 1, ne: "Malzeme verirsen üretir" }, { x: 0.8, hiz: 1, ne: "Malzemesini pazardan kendi alır" }, { x: 1.2, hiz: 1, ne: "Ürettiğini kendi satışa koyar" }, { x: 2.5, hiz: 1.5, ne: "Yarı yarıya daha hızlı üretir" }, { x: 4, hiz: 2.2, ne: "İki kattan hızlı üretir" }, { x: 7, hiz: 3, ne: "Üç kat hızlı üretir" }];

export const SANDIKLAR = {
  karton: { ad: "Karton kutu", bolum: 1, antika: 0.06 }, ahsap: { ad: "Ahşap sandık", bolum: 3, antika: 0.08 },
  demir: { ad: "Demir sandık", bolum: 5, antika: 0.1 }, hazine: { ad: "Hazine sandığı", bolum: 7, antika: 0.12 },
};
export const SANDIK_SIRA = ["karton", "ahsap", "demir", "hazine"];

/** İlk ders: her an tek iş. say: motor.js'teki sayaç */
export const DERS = [
  { ad: "Ucuza al", metin: "Biri çay bardağını ucuza bırakmış. Dördünü de al.", say: "alis", hedef: 4 },
  { ad: "Pahalıya sat", metin: "Bardaklarına fiyat koy, satışa çıkar. Aradaki fark senin kârın.", say: "ilan", hedef: 3 },
  { ad: "Müşteriyi bekle", metin: "En ucuz satıcı önce satar. Alan çıkmazsa malını geri al, fiyatını düşür.", say: "satis", hedef: 3 },
  { ad: "Nasıl yapıldığını öğren", metin: "3 çay bardağını sök, içini gör. Sonra kendin üretebilirsin.", say: "ogren", hedef: 1 },
  { ad: "Fabrikanı kur", metin: "Artık bardağı satın almak yerine üreteceksin.", say: "fabrika", hedef: 1 },
  { ad: "Malzeme al, üret", metin: "Fabrikan cam ister. Pazardan al, gerisini o yapar.", say: "uretim", hedef: 2 },
  { ad: "Ürettiğini sat", metin: "Camı ucuza aldın, bardağı pahalıya sat. İşin özü bu.", say: "satis", hedef: 5 },
];

export const MUSTERILER = [
  ["Hayri", "hayri"], ["Nuriye", "nuriye"], ["Dilek", "dilek"], ["Tekin", "tekin"], ["Ece", "ece"], ["Nazmi", "nazmi"], ["Musa", "musa"], ["Şükrü", "sukru"],
  ["Gülsüm", "gulsum"], ["Emin", "emin"], ["Hatice", "hatice"], ["Yakup", "yakup"], ["Fadime", "fadime"], ["Orhan", "orhan"], ["Perihan", "perihan"], ["Temel", "temel"],
  ["Fikret", "fikret"], ["Asiye", "asiye"], ["Sabri", "sabri"], ["Meryem", "meryem"], ["Halil", "halil"], ["Zeliha", "zeliha"], ["Rıfat", "rifat"], ["Sultan", "sultan"],
  ["Rıza", "riza"], ["Kenan", "kenan"], ["Cemile", "cemile"], ["Selim", "selim"], ["Bekir", "bekir"], ["Zehra", "zehra"], ["Osman", "osman"],
];

export const SATICILAR = ["NejlaAbla", "KaptanMert", "limoncu07", "Hurdacı_Ali", "SelinVintage", "Karadenizli61", "antikaKralı", "Bora.K", "ZeynepNostalji", "ucuzcuDede", "Efe_35", "PazarKurdu", "MelisB", "eskici_can", "Yörük42", "DenizinOğlu", "Arda1903", "GeceAvcısı", "TeyzeninYeri", "oguz_t", "SarıDolmuş", "İpekYolu", "Mavişim", "kasapHasan", "AlSatçı", "BuseNur", "Tunç_", "EskiciBaba", "Pınar.34", "çaycı_hüseyin"];
