// Sabit içerik: esnaf kartları, paketler, KKG kalıpları, görevler. Burada hiçbir kartın fiyatı yazmaz.

export const MESLEKLER = ["Domates", "Limon", "Karpuz", "Zeytin", "Peynir", "Balık", "Baharat", "Halı", "Çarşı"];
export const MESLEK_ID = ["domates", "limon", "karpuz", "zeytin", "peynir", "balik", "baharat", "hali", "carsi"];
export const CARSI = 8; // her tezgâhta çalışabilir
export const MEMLEKETLER = ["Ege", "Karadeniz", "Akdeniz", "Anadolu", "Trakya"];
export const RUTBELER = ["Çırak", "Kalfa", "Usta", "Efsane"];

// [id, ad, meslek, memleket, yetenek 0-12, portre]
const KARAKTERLER = [
  ["hayri", "Hayri", 0, 2, 3, "domates-1"], ["nuriye", "Nuriye", 0, 0, 7, "domates-2"], ["dilek", "Dilek", 0, 4, 10, "domates-3"],
  ["tekin", "Tekin", 1, 2, 2, "limon-1"], ["ece", "Ece", 1, 0, 6, "limon-2"], ["nazmi", "Nazmi", 1, 2, 9, "limon-3"],
  ["musa", "Musa", 2, 3, 4, "karpuz-1"], ["sukru", "Şükrü", 2, 4, 5, "karpuz-2"], ["gulsum", "Gülsüm", 2, 3, 11, "karpuz-3"],
  ["emin", "Emin", 3, 0, 1, "zeytin-1"], ["hatice", "Hatice", 3, 4, 6, "zeytin-2"], ["yakup", "Yakup", 3, 0, 10, "zeytin-3"],
  ["fadime", "Fadime", 4, 1, 3, "peynir-1"], ["orhan", "Orhan", 4, 4, 5, "peynir-2"], ["perihan", "Perihan", 4, 3, 9, "peynir-3"],
  ["temel", "Temel", 5, 1, 4, "balik-1"], ["fikret", "Fikret", 5, 0, 7, "balik-2"], ["asiye", "Asiye", 5, 1, 12, "balik-3"],
  ["sabri", "Sabri", 6, 3, 2, "baharat-1"], ["meryem", "Meryem", 6, 2, 8, "baharat-2"], ["halil", "Halil", 6, 3, 8, "baharat-3"],
  ["zeliha", "Zeliha", 7, 3, 1, "hali-1"], ["rifat", "Rıfat", 7, 2, 5, "hali-2"], ["sultan", "Sultan", 7, 3, 12, "hali-3"],
  ["riza", "Rıza", 8, 1, 0, "hamal"], ["kenan", "Kenan", 8, 4, 3, "zabita"], ["cemile", "Cemile", 8, 0, 6, "tellal"],
  ["selim", "Selim", 8, 3, 4, "bekci"], ["bekir", "Bekir", 8, 1, 8, "toptanci"], ["zehra", "Zehra", 8, 2, 11, "muhtar"], ["osman", "Osman", 8, 1, 10, "kabzimal"],
];
const kartYap = ([id, ad, meslek, memleket, y, portre], r) => ({
  id: `${id}-${r}`, kisi: id, ad: `${RUTBELER[r]} ${ad}`, meslek, memleket, rutbe: r, portre,
  guc: r === 3 ? 87 + Math.round((y - 7) * 1.2) : [48, 62, 74][r] + y,
  bolluk: Math.exp(-0.13 * y), // paketlerde aynı rütbe içinde ne sıklıkta çıktığı
});
export const KARTLAR = [
  ...[0, 1, 2].flatMap((r) => KARAKTERLER.map((k) => kartYap(k, r))),
  ...KARAKTERLER.filter((k) => k[4] >= 7).map((k) => kartYap(k, 3)),
  { ...kartYap(["duman", "Duman", 8, 0, 12, "kedi"], 3), guc: 95, bolluk: 0.12 },
];
export const KART = Object.fromEntries(KARTLAR.map((k) => [k.id, k]));

/** Bir kartın işe yararlığı. Botların bütçesi ve tezgâh geliri buna bakar; fiyat değildir. */
export const deger = (k) => { const x = k.guc - 50; return 5 * Math.exp(0.11 * x + 0.0024 * x * x); };
/** Pazarı beklemeden bozdurma: en kötü durumda bile bu kadar eder. */
export const bozdur = (k) => Math.max(1, Math.round(deger(k) * 0.25));

export const PAKETLER = {
  kese: { ad: "Kese", kart: 5, oran: [0.81, 0.179, 0.0105, 0.0005], fiyat: 250, metin: "5 kart, çoğu çırak" },
  koli: { ad: "Koli", kart: 5, oran: [0, 0.9, 0.098, 0.002], fiyat: 1300, metin: "5 kart, hepsi kalfa ve üstü" },
  sandik: { ad: "Sandık", kart: 5, oran: [0, 0.45, 0.53, 0.02], fiyat: 6500, metin: "5 kart, çoğu usta" },
  kalfa: { ad: "Kalfa", kart: 1, oran: [0, 0.99, 0.01, 0], metin: "1 kalfa ya da usta" },
  usta: { ad: "Usta", kart: 1, oran: [0, 0, 0.995, 0.005], metin: "1 usta ya da efsane" },
  efsane: { ad: "Efsane", kart: 1, oran: [0, 0, 0, 1], metin: "1 efsane, kesin" },
};
export const SATILAN = ["kese", "koli", "sandik"];

// KKG kuralları: rutbe (tam bu rütbe), meslek / memleket (en az min tane), cesit (en az min farklı meslek), guc (ortalama)
export const SABIT_KKG = [
  { id: "kalfalik", ad: "Kalfalık sınavı", n: 6, kural: [{ tip: "rutbe", x: 0 }], odul: "kalfa" },
  { id: "ustalik", ad: "Ustalık sınavı", n: 6, kural: [{ tip: "rutbe", x: 1 }, { tip: "guc", min: 70 }], odul: "usta" },
  { id: "efsanelik", ad: "Efsanelik sınavı", n: 6, kural: [{ tip: "rutbe", x: 2 }, { tip: "guc", min: 83 }], odul: "efsane" },
];
export const KKG_SURE = 720;
export const KKG_HAK = 3;
const KADEME = [{ min: 56, odul: "kese" }, { min: 70, odul: "koli" }, { min: 78, odul: "sandik" }];
/** Süreli KKG'yi üç sayıdan kurar: tür, konu, kademe. Kayıtta yalnızca bu sayılar durur. */
export function sureliKkg([tur, konu, kademe]) {
  const { min, odul } = KADEME[kademe], guc = { tip: "guc", min };
  if (tur === 0) return { id: "sureli", ad: `${MESLEKLER[konu]} haftası`, konu: `${MESLEKLER[konu].toLocaleLowerCase("tr")} esnafı`, n: 5, kural: [{ tip: "meslek", x: konu, min: 3 }, guc], odul };
  if (tur === 1) return { id: "sureli", ad: `${MEMLEKETLER[konu]} sofrası`, konu: `${MEMLEKETLER[konu]} esnafı`, n: 5, kural: [{ tip: "memleket", x: konu, min: 4 }, guc], odul };
  return { id: "sureli", ad: "Karma çarşı", konu: "her meslekten esnaf", n: 6, kural: [{ tip: "cesit", min: 5 }, guc], odul };
}

export const SATICILAR = ["NejlaAbla", "KaptanMert", "limoncu07", "Hurdacı_Ali", "SelinTrade", "Karadenizli61", "tezgahkrali", "Bora.K", "ZeynepPazar", "ucuzcuDede", "Efe_35", "PazarKurdu", "MelisB", "toptanci_can", "Yörük42", "DenizinOğlu", "Arda1903", "GeceAvcısı", "TeyzeninYeri", "oguz_t", "SarıDolmuş", "İpekYolu", "Mavişim", "kasapHasan", "AlSatçı", "BuseNur", "Tunç_", "EskiciBaba", "Pınar.34", "çaycı_hüseyin"];

export const GOREVLER = [
  { metin: "İlk keseni aç", hedef: 1, say: "paket", odul: "kese" },
  { metin: "Tezgâhlarına 3 esnaf yerleştir", hedef: 3, say: "kadro", odul: "kese" },
  { metin: "Pazara bir kart koy", hedef: 1, say: "ilan", odul: "kese" },
  { metin: "Pazardan bir kart al", hedef: 1, say: "alis", odul: "kese" },
  { metin: "Kalfalık sınavını tamamla", hedef: 1, say: "kkg", odul: "kese" },
  { metin: "İlana koyduğun 3 kartı sat", hedef: 3, say: "satis", odul: "kese" },
  { metin: "En ucuz fiyattaki bütün ilanları topla, fiyatı yükselt", hedef: 1, say: "topla", odul: "kese" },
  { metin: "8 tezgâhın hepsini doldur", hedef: 8, say: "kadro", odul: "koli" },
  { metin: "Süreli bir KKG tamamla", hedef: 1, say: "sureli", odul: "koli" },
  { metin: "30 farklı kart bul", hedef: 30, say: "cesit", odul: "koli" },
  { metin: "Pazarda 25 kart sat", hedef: 25, say: "satis", odul: "koli" },
  { metin: "Bir efsane bul", hedef: 1, say: "efsane", odul: "sandik" },
  { metin: "60 farklı kart bul", hedef: 60, say: "cesit", odul: "sandik" },
  { metin: "Bütün kartları bul", hedef: KARTLAR.length, say: "cesit", odul: "efsane" },
];
