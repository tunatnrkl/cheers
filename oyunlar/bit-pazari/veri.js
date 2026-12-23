// Sabit içerik: antika parçalar, takımlar, sandıklar, müşteriler, görevler. Hiçbir parçanın fiyatı yazmaz.

export const NADIRLIK = ["Yaygın", "Seyrek", "Nadir", "Efsane"];
/** Parçanın hâli. Aynı hâlde 3 tanesi birleşince bir üst hâle çıkar. */
export const HAL = ["", "Eski", "Onarılmış", "Parlak", "Antika", "Müzelik"];
export const HAL_SON = 5;

// sv: takımın açıldığı dükkân seviyesi. Parçalar: [id, ad, nadirlik]
export const TAKIMLAR = [
  { ad: "Kahve köşesi", sv: 1, parca: [["cay", "Çay bardağı", 0], ["fincan", "Fincan", 0], ["cezve", "Cezve", 1], ["degirmen", "Kahve değirmeni", 2], ["semaver", "Semaver", 3]] },
  { ad: "Saatler", sv: 1, parca: [["calar", "Çalar saat", 0], ["kum", "Kum saati", 0], ["kol", "Kol saati", 1], ["kostek", "Köstekli saat", 2], ["guguk", "Guguklu saat", 3]] },
  { ad: "Oyuncaklar", sv: 3, parca: [["topac", "Topaç", 0], ["misket", "Misket", 0], ["bebek", "Bez bebek", 1], ["araba", "Teneke araba", 2], ["robot", "Kurmalı robot", 3]] },
  { ad: "Plakçı", sv: 5, parca: [["kaset", "Kaset", 0], ["plak", "Plak", 0], ["radyo", "Radyo", 1], ["ud", "Ud", 2], ["gramofon", "Gramofon", 3]] },
  { ad: "Yazıhane", sv: 8, parca: [["gozluk", "Gözlük", 0], ["kalem", "Divit ve hokka", 0], ["telefon", "Çevirmeli telefon", 1], ["daktilo", "Daktilo", 2], ["kure", "Yerküre", 3]] },
  { ad: "Işıklar", sv: 11, parca: [["samdan", "Şamdan", 0], ["fener", "Fener", 0], ["gaz", "Gaz lambası", 1], ["avize", "Avize", 2], ["vitray", "Vitray lamba", 3]] },
  { ad: "Yazlık sinema", sv: 15, parca: [["film", "Film makarası", 0], ["durbun", "Dürbün", 0], ["makine", "Fotoğraf makinesi", 1], ["tv", "Tüplü televizyon", 2], ["projektor", "Sinema makinesi", 3]] },
  { ad: "Saray", sv: 20, parca: [["sikke", "Altın sikke", 0], ["anahtar", "Saray anahtarı", 0], ["kolye", "İnci kolye", 1], ["hancer", "Hançer", 2], ["tac", "Taç", 3]] },
];
export const PARCALAR = TAKIMLAR.flatMap((t, ti) => t.parca.map(([id, ad, nadir]) => ({ id, ad, nadir, takim: ti, baz: 4 * 1.9 ** ti * [1, 2.2, 7, 30][nadir] })));
export const PARCA = Object.fromEntries(PARCALAR.map((p) => [p.id, p]));

// Pazarda alınıp satılan her şey: parça + hâl. Kimliği "cezve.2" gibidir.
export const KALEMLER = PARCALAR.flatMap((p) => [1, 2, 3, 4, 5].map((c) => ({
  id: `${p.id}.${c}`, p: p.id, c, takim: p.takim, nadir: p.nadir,
  /** İşe yararlık: botların bütçesi, vitrin geliri ve müşteri ödülü buna bakar. Fiyat değildir. */
  deger: p.baz * 3.4 ** (c - 1),
  /** Dakikada kaç bot bu kalemi satmaya gelir */
  hiz: Math.max(0.3, 6 * [1, 0.55, 0.25, 0.1][p.nadir] * [0, 1, 0.45, 0.2, 0.08, 0.03][c]),
})));
export const KALEM = Object.fromEntries(KALEMLER.map((k) => [k.id, k]));
export const kalemAdi = (id) => `${HAL[KALEM[id].c]} ${PARCA[KALEM[id].p].ad.toLocaleLowerCase("tr")}`;
/** Hurdacı pazarı beklemeden bu kadarını verir. */
export const hurda = (k) => Math.max(1, Math.round(k.deger * 0.25));

export const SANDIKLAR = {
  karton: { ad: "Karton kutu", adet: 3, sv: 1, nadir: [0.72, 0.23, 0.047, 0.003], hal: [0.85, 0.14, 0.01, 0] },
  ahsap: { ad: "Ahşap sandık", adet: 4, sv: 2, nadir: [0.5, 0.36, 0.125, 0.015], hal: [0.6, 0.3, 0.09, 0.01] },
  demir: { ad: "Demir sandık", adet: 5, sv: 5, nadir: [0.25, 0.42, 0.28, 0.05], hal: [0.35, 0.4, 0.2, 0.05] },
  hazine: { ad: "Hazine sandığı", adet: 5, sv: 9, nadir: [0, 0.35, 0.47, 0.18], hal: [0.1, 0.4, 0.35, 0.15] },
};
export const SANDIK_SIRA = ["karton", "ahsap", "demir", "hazine"];
/** Bu kadar sandıktır nadir çıkmadıysa sıradakinde kesin çıkar. */
export const TORPIL = 8;

export const MUSTERILER = [
  ["Hayri", "hayri"], ["Nuriye", "nuriye"], ["Dilek", "dilek"], ["Tekin", "tekin"], ["Ece", "ece"], ["Nazmi", "nazmi"], ["Musa", "musa"], ["Şükrü", "sukru"],
  ["Gülsüm", "gulsum"], ["Emin", "emin"], ["Hatice", "hatice"], ["Yakup", "yakup"], ["Fadime", "fadime"], ["Orhan", "orhan"], ["Perihan", "perihan"], ["Temel", "temel"],
  ["Fikret", "fikret"], ["Asiye", "asiye"], ["Sabri", "sabri"], ["Meryem", "meryem"], ["Halil", "halil"], ["Zeliha", "zeliha"], ["Rıfat", "rifat"], ["Sultan", "sultan"],
  ["Rıza", "riza"], ["Kenan", "kenan"], ["Cemile", "cemile"], ["Selim", "selim"], ["Bekir", "bekir"], ["Zehra", "zehra"], ["Osman", "osman"],
];
// Takıma göre müşterinin sözü
export const SOZLER = [
  ["Misafir gelecek, eksik kalmasın.", "Anneannemin mutfağı gibi olsun."], ["Dedemin saatine benziyor.", "Duvarda tik tak duymak istiyorum."],
  ["Çocukluğum geldi aklıma.", "Toruna sürpriz yapacağım."], ["Eski şarkıların tadı başka.", "Akşama plak dinleyeceğiz."],
  ["Yazıhanemi eski usul döşüyorum.", "Romanımı bununla bitireceğim."], ["Elektrik kesilince lazım oluyor.", "Salona sıcak bir ışık arıyorum."],
  ["Mahalleye yazlık sinema kuruyorum.", "Eski filmler böyle izlenir."], ["Bunu müzeye anlatamam, sana anlatayım.", "Padişahın olduğuna yemin ederler."],
];

export const SATICILAR = ["NejlaAbla", "KaptanMert", "limoncu07", "Hurdacı_Ali", "SelinVintage", "Karadenizli61", "antikaKralı", "Bora.K", "ZeynepNostalji", "ucuzcuDede", "Efe_35", "PazarKurdu", "MelisB", "eskici_can", "Yörük42", "DenizinOğlu", "Arda1903", "GeceAvcısı", "TeyzeninYeri", "oguz_t", "SarıDolmuş", "İpekYolu", "Mavişim", "kasapHasan", "AlSatçı", "BuseNur", "Tunç_", "EskiciBaba", "Pınar.34", "çaycı_hüseyin"];

export const GOREVLER = [
  { metin: "İlk kutunu aç, tozunu sil", hedef: 1, say: "sandik", odul: "karton" },
  { metin: "Vitrine 3 parça çıkar", hedef: 3, say: "vitrin", odul: "karton" },
  { metin: "Bir müşterinin istediğini ver", hedef: 1, say: "musteri", odul: "karton" },
  { metin: "Pazardan bir parça al", hedef: 1, say: "alis", odul: "karton" },
  { metin: "Aynı 3 parçayı birleştir", hedef: 1, say: "birlesim", odul: "karton" },
  { metin: "Bir parçayı pazarda sat", hedef: 1, say: "satis", odul: "karton" },
  { metin: "En ucuz ilanların hepsini topla, fiyatı yükselt", hedef: 1, say: "topla", odul: "karton" },
  { metin: "Aldığın bir parçayı kârla sat", hedef: 1, say: "karli", odul: "ahsap" },
  { metin: "Takasla bir sandık kap", hedef: 1, say: "takas", odul: "ahsap" },
  { metin: "Bir takımı tamamla", hedef: 1, say: "takim", odul: "ahsap" },
  { metin: "25 müşteriyi sevindir", hedef: 25, say: "musteri", odul: "demir" },
  { metin: "Vitrine 20 parça çıkar", hedef: 20, say: "vitrin", odul: "demir" },
  { metin: "50 birleştirme yap", hedef: 50, say: "birlesim", odul: "demir" },
  { metin: "4 takımı tamamla", hedef: 4, say: "takim", odul: "hazine" },
  { metin: "Müzelik bir parça yap ya da bul", hedef: 1, say: "muzelik", odul: "hazine" },
  { metin: "Bütün takımları tamamla", hedef: 8, say: "takim", odul: "hazine" },
];
