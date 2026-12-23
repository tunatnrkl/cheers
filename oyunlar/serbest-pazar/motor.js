// Serbest Pazar — oyun kuralları. Ekrandan bağımsız, saf fonksiyonlar; Node testleri de bunu kullanır.
//
// Fiyat = normal fiyat × e^(egilim + baski)
//   egilim: piyasanın kendi hareketi; rastgele hedeflere ve haberlere doğru kayar.
//   baski : oyuncunun etkisi; satınca düşer, alınca çıkar, zamanla sıfıra döner.

export const URUNLER = [
  { id: "domates", ad: "Domates", birim: "kg", fiyat: 4, hiz: 0.25, maliyet: 8, acilis: 0 },
  { id: "limon", ad: "Limon", birim: "kg", fiyat: 14, hiz: 0.5, maliyet: 60, acilis: 300 },
  { id: "karpuz", ad: "Karpuz", birim: "adet", fiyat: 110, hiz: 0.4, maliyet: 1.5e3, acilis: 9e3 },
  { id: "zeytin", ad: "Zeytin", birim: "kg", fiyat: 460, hiz: 0.6, maliyet: 4e4, acilis: 2.4e5 },
  { id: "peynir", ad: "Peynir", birim: "teker", fiyat: 3400, hiz: 0.5, maliyet: 1e6, acilis: 7e6 },
  { id: "balik", ad: "Balık", birim: "kasa", fiyat: 24e3, hiz: 0.45, maliyet: 1.6e7, acilis: 1.2e8 },
  { id: "baharat", ad: "Baharat", birim: "çuval", fiyat: 19e4, hiz: 0.4, maliyet: 7e8, acilis: 6e9 },
  { id: "hali", ad: "Halı", birim: "top", fiyat: 18e5, hiz: 0.3, maliyet: 2e10, acilis: 2e11 },
];

export const NADIRLIK = [
  { id: 0, ad: "Sıradan" },
  { id: 1, ad: "Az bulunur" },
  { id: 2, ad: "Nadir" },
  { id: 3, ad: "Efsane" },
];

// tur: uretim | fiyat | depo | bedava | zabita | gece | toptan | derinlik ; urun yoksa bütün tezgâhlar
const uretici = (urun, ad) => ({ id: `${URUNLER[urun].id}-1`, urun, ad, nadir: 0, tur: "uretim", x: 0.15 });
const satici = (urun, ad) => ({ id: `${URUNLER[urun].id}-2`, urun, ad, nadir: 1, tur: "fiyat", x: 0.12 });
const usta = (urun, ad) => ({ id: `${URUNLER[urun].id}-3`, urun, ad, nadir: 2, tur: "uretim", x: 0.5 });
export const KARTLAR = [
  uretici(0, "Çapacı Hayri"), satici(0, "Salçacı Nuriye"), usta(0, "Seracı Dilek"),
  uretici(1, "Sulamacı Tekin"), satici(1, "Limonatacı Ece"), usta(1, "Aşıcı Nazmi"),
  uretici(2, "Bostancı Musa"), satici(2, "Tıklatan Şükrü"), usta(2, "Kantarcı Gülsüm"),
  uretici(3, "Sırıkçı Emin"), satici(3, "Kırmacı Hatice"), usta(3, "Değirmenci Yakup"),
  uretici(4, "Sütçü Fadime"), satici(4, "Tadımcı Orhan"), usta(4, "Mayacı Perihan"),
  uretici(5, "Ağcı Temel"), satici(5, "Mezatçı Fikret"), usta(5, "Reis Asiye"),
  uretici(6, "Havancı Sabri"), satici(6, "Aktar Meryem"), usta(6, "Harmancı Halil"),
  uretici(7, "Eğirici Zeliha"), satici(7, "Pazarlıkçı Rıfat"), usta(7, "Dokumacı Sultan"),
  { id: "hamal", ad: "Hamal Rıza", nadir: 1, tur: "depo", x: 0.15 },
  { id: "zabita", ad: "Zabıta Kenan", nadir: 1, tur: "zabita", x: 0.07 },
  { id: "tellal", ad: "Tellal Cemile", nadir: 2, tur: "bedava", x: 0.05 },
  { id: "bekci", ad: "Gece bekçisi Selim", nadir: 2, tur: "gece", x: 1 },
  { id: "toptanci", ad: "Toptancı Bekir", nadir: 2, tur: "toptan", x: 0.08 },
  { id: "muhtar", ad: "Muhtar Zehra", nadir: 3, tur: "fiyat", x: 0.2 },
  { id: "kabzimal", ad: "Kabzımal Osman", nadir: 3, tur: "uretim", x: 0.25 },
  { id: "kedi", ad: "Pazar kedisi Duman", nadir: 3, tur: "derinlik", x: 0.2 },
];
export const KART = Object.fromEntries(KARTLAR.map((k) => [k.id, k]));
export const KART_TAVAN = 10;
/** sv seviyesinden bir sonrakine geçmek için gereken kopya */
export const kopyaGerek = (sv) => sv + 1;

export const PAKETLER = {
  kese: { ad: "Kese", kart: 3, oran: [0.74, 0.21, 0.045, 0.005], garanti: 0, fiyat: 1500, artis: 1.5 },
  koli: { ad: "Koli", kart: 4, oran: [0.48, 0.37, 0.13, 0.02], garanti: 1, fiyat: 2.5e5, artis: 1.6 },
  sandik: { ad: "Sandık", kart: 5, oran: [0.2, 0.45, 0.28, 0.07], garanti: 2, fiyat: 4e7, artis: 1.8 },
};
export const PAKET_SIRA = ["kese", "koli", "sandik"];

export const SEMTLER = ["Köy pazarı", "Kasaba pazarı", "Semt pazarı", "Sosyete pazarı", "Toptancı hali", "Kapalıçarşı", "Liman çarşısı", "Dünya fuarı"];
export const semtAdi = (n) => (n < SEMTLER.length ? SEMTLER[n] : `${SEMTLER.at(-1)} ${n - SEMTLER.length + 2}`);

export const ESIKLER = [10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500];
const SEVIYE_ARTIS = 1.14;
const EGILIM_TAU = 22;
const BASKI_TAU = 60;
const BEDAVA_SN = 480;
export const BEDAVA_TAVAN = 4;
const TASINMA_TABAN = 1e9;

const HABER = {
  domates: [["Sera don yedi, domates kıt", 1], ["Salça fabrikası toptan domates topluyor", 1], ["Kamyonlar dolusu domates geldi", -1]],
  limon: [["Grip salgını: herkes limon arıyor", 1], ["Dolu vurdu, limon dalda kaldı", 1], ["Limon ihracatı durdu, mal içeride", -1]],
  karpuz: [["Hava 40 derece, karpuz kapışılıyor", 1], ["Yağmur başladı, kimse karpuz almıyor", -1], ["Diyarbakır yolu kapalı, karpuz yolda", 1]],
  zeytin: [["Zeytinde yok yılı", 1], ["Kahvaltıcılar zeytin stokluyor", 1], ["Rekor hasat, zeytin bol", -1]],
  peynir: [["Yem pahalandı, peynir azaldı", 1], ["Ünlü şef bu peyniri övdü", 1], ["Mandıralar indirim yarışında", -1]],
  balik: [["Fırtına var, tekneler limanda", 1], ["Av yasağı başladı", 1], ["Hamsi akını: ağlar dolu", -1]],
  baharat: [["Baharat gemisi gecikti", 1], ["Turşu mevsimi: baharata hücum", 1], ["Üç gemi baharat birden yanaştı", -1]],
  hali: [["Turist kafilesi halı bakıyor", 1], ["Müze eski halıları topluyor", 1], ["Makine halısı furyası başladı", -1]],
};

const yeniUrun = (acik) => ({ sv: acik ? 1 : 0, stok: 0, egilim: 0, hedef: 0, kalan: 30, baski: 0, cirak: false, esik: 1, depo: 0, haber: 0 });

export function yeniOyun(simdi = Date.now()) {
  return {
    v: 1, nesil: 0, t: simdi, para: 0, donem: 0, omur: 0, itibar: 0, tasinma: 0,
    urun: URUNLER.map((_, i) => ({ ...yeniUrun(i === 0), stok: i === 0 ? 8 : 0 })),
    gecmis: URUNLER.map(() => []),
    kart: {}, paket: { kese: 0, koli: 0, sandik: 0 }, alim: { kese: 0, koli: 0, sandik: 0 },
    bedava: 1, bedavaKalan: BEDAVA_SN, gorev: 0, enUrun: 0,
    sayac: { satis: 0, paket: 0, haberSatis: 0, alis: 0 },
    haberKalan: 70, haber: null, ses: true,
  };
}

/** Kayıttan gelen nesneyi güvenle tamamlar; tanınmıyorsa null döner. */
export function kayitOku(o) {
  if (!o || o.v !== 1 || !Array.isArray(o.urun)) return null;
  const s = yeniOyun(+o.t || Date.now());
  for (const k of ["nesil", "para", "donem", "omur", "itibar", "tasinma", "bedava", "bedavaKalan", "gorev", "enUrun", "haberKalan"])
    if (Number.isFinite(o[k]) && o[k] >= 0) s[k] = o[k];
  s.urun = s.urun.map((u, i) => {
    const e = o.urun[i] ?? {};
    for (const k in u) if (typeof e[k] === typeof u[k] && (typeof e[k] !== "number" || Number.isFinite(e[k]))) u[k] = e[k];
    return u;
  });
  s.gecmis = s.gecmis.map((_, i) => (o.gecmis?.[i] ?? []).filter(Number.isFinite).slice(-GECMIS));
  for (const id in o.kart ?? {}) {
    const k = o.kart[id];
    if (KART[id] && k?.sv >= 1) s.kart[id] = { sv: Math.min(KART_TAVAN, k.sv | 0), kopya: Math.max(0, k.kopya | 0) };
  }
  for (const g of ["paket", "alim", "sayac"]) for (const k in s[g]) if (o[g]?.[k] >= 0) s[g][k] = +o[g][k];
  s.ses = o.ses !== false;
  if (o.haber && URUNLER[o.haber.urun] && typeof o.haber.metin === "string") s.haber = o.haber;
  return s;
}

/** Kartlardan gelen toplam etki; urun verilirse yalnızca ona ve genele ait kartlar. */
export function etki(s, tur, urun) {
  let t = 0;
  for (const id in s.kart) {
    const k = KART[id];
    if (k.tur === tur && (k.urun === undefined || k.urun === urun)) t += k.x * s.kart[id].sv;
  }
  return t;
}

export const esikCarpani = (sv) => 2 ** ESIKLER.filter((e) => sv >= e).length;
export const sonrakiEsik = (sv) => ESIKLER.find((e) => e > sv) ?? null;
export const itibarCarpani = (s) => 1 + 0.05 * s.itibar;
export const uretimHizi = (s, i) => URUNLER[i].hiz * s.urun[i].sv * esikCarpani(s.urun[i].sv) * (1 + etki(s, "uretim", i));
export const depoSiniri = (s, i) => Math.max(20, uretimHizi(s, i) * 120) * 1.5 ** s.urun[i].depo * (1 + etki(s, "depo", i));
export const normalFiyat = (s, i) => URUNLER[i].fiyat * (1 + etki(s, "fiyat", i)) * itibarCarpani(s);
export const oranFiyat = (s, i) => Math.exp(s.urun[i].egilim + s.urun[i].baski);
export const fiyat = (s, i) => normalFiyat(s, i) * oranFiyat(s, i);
/** Alışta ödenen makas (%5'ten başlar) */
export const makas = (s) => 1 + 0.05 * Math.max(0.1, 1 - etki(s, "toptan"));
const derinlik = (s, i) => Math.max(60, uretimHizi(s, i) * 400) * (1 + etki(s, "derinlik"));
export const gelirTahmini = (s) => URUNLER.reduce((t, _, i) => t + uretimHizi(s, i) * normalFiyat(s, i), 0);

const kazan = (s, p) => { s.para += p; s.donem += p; s.omur += p; };

/** q birimin şu anki getirisi: sattıkça fiyat düştüğü için q × fiyat'tan azdır. */
export function satisGetirisi(s, i, q) {
  const D = derinlik(s, i);
  return fiyat(s, i) * D * (1 - Math.exp(-q / D));
}
export function alisBedeli(s, i, q) {
  const D = derinlik(s, i);
  return fiyat(s, i) * makas(s) * D * (Math.exp(q / D) - 1);
}
export function sat(s, i, q) {
  const u = s.urun[i];
  q = Math.min(q, u.stok);
  if (!(q > 0)) return 0;
  const g = satisGetirisi(s, i, q);
  if (u.haber > 0) s.sayac.haberSatis++;
  u.baski -= q / derinlik(s, i);
  u.stok -= q;
  kazan(s, g);
  s.sayac.satis++;
  return g;
}
/** Paranın ve deponun izin verdiği en çok alım */
export function alinabilir(s, i) {
  const D = derinlik(s, i);
  const bos = Math.max(0, depoSiniri(s, i) - s.urun[i].stok);
  return Math.min(bos, D * Math.log(1 + s.para / (fiyat(s, i) * makas(s) * D)));
}
export function al(s, i, q) {
  if (!s.urun[i].sv) return 0;
  q = Math.min(q, alinabilir(s, i));
  if (!(q > 0)) return 0;
  const b = Math.min(s.para, alisBedeli(s, i, q));
  s.urun[i].baski += q / derinlik(s, i);
  s.urun[i].stok += q;
  s.para -= b;
  s.sayac.alis++;
  return b;
}

export function seviyeBedeli(s, i, n = 1) {
  const u = s.urun[i];
  if (!u.sv) return URUNLER[i].acilis;
  return (URUNLER[i].maliyet * SEVIYE_ARTIS ** (u.sv - 1) * (SEVIYE_ARTIS ** n - 1)) / (SEVIYE_ARTIS - 1);
}
export function azamiSeviye(s, i) {
  const ilk = seviyeBedeli(s, i, 1);
  return Math.max(1, Math.floor(Math.log(1 + (s.para * (SEVIYE_ARTIS - 1)) / ilk) / Math.log(SEVIYE_ARTIS)));
}
export function yukselt(s, i, n = 1) {
  const u = s.urun[i];
  if (!u.sv) n = 1;
  if (!u.sv && i > 0 && !s.urun[i - 1].sv) return false;
  const b = seviyeBedeli(s, i, n);
  if (s.para < b) return false;
  s.para -= b;
  u.sv += n;
  s.enUrun = Math.max(s.enUrun, i);
  return true;
}
export const cirakBedeli = (i) => URUNLER[i].maliyet * 30;
export function cirakTut(s, i) {
  if (s.urun[i].cirak || !s.urun[i].sv || s.para < cirakBedeli(i)) return false;
  s.para -= cirakBedeli(i);
  return (s.urun[i].cirak = true);
}
export const depoBedeli = (s, i) => URUNLER[i].maliyet * 15 * 4 ** s.urun[i].depo;
export function depoBuyut(s, i) {
  const b = depoBedeli(s, i);
  if (!s.urun[i].sv || s.para < b) return false;
  s.para -= b;
  s.urun[i].depo++;
  return true;
}

// ---- Paketler ----
export const paketBedeli = (s, tip) => PAKETLER[tip].fiyat * PAKETLER[tip].artis ** s.alim[tip];
export function paketAl(s, tip) {
  const b = paketBedeli(s, tip);
  if (s.para < b) return false;
  s.para -= b;
  s.alim[tip]++;
  s.paket[tip]++;
  return true;
}
export function bedavaAl(s) {
  if (s.bedava < 1) return false;
  s.bedava--;
  s.paket.kese++;
  return true;
}
export const bedavaSure = (s) => BEDAVA_SN * Math.max(0.5, 1 - etki(s, "bedava"));

/** Paketi açar, kartları albüme işler. Dönen sıra gösterim sırasıdır: en değerlisi sonda. */
export function paketAc(s, tip, rnd = Math.random) {
  if (!(s.paket[tip] > 0)) return null;
  s.paket[tip]--;
  s.sayac.paket++;
  const P = PAKETLER[tip];
  const cekilen = Array.from({ length: P.kart }, () => {
    let r = rnd(), n = 0;
    while (n < 3 && r >= P.oran[n]) r -= P.oran[n++];
    return n;
  }).sort((a, b) => a - b);
  cekilen[P.kart - 1] = Math.max(cekilen[P.kart - 1], P.garanti);
  return cekilen.map((n) => {
    // Ürün kartları yalnızca açılmış tezgâhlardan ve bir sonrakinden gelir.
    const havuz = KARTLAR.filter((k) => k.nadir === n && (k.urun === undefined || k.urun <= s.enUrun + 1));
    const kart = havuz[Math.floor(rnd() * havuz.length)];
    const e = s.kart[kart.id];
    if (!e) {
      s.kart[kart.id] = { sv: 1, kopya: 0 };
      return { id: kart.id, yeni: true, sv: 1, kopya: 0, atladi: false, iade: 0 };
    }
    if (e.sv >= KART_TAVAN) {
      const iade = gelirTahmini(s) * 60 * (n + 1);
      s.para += iade;
      return { id: kart.id, yeni: false, sv: e.sv, kopya: 0, atladi: false, iade };
    }
    e.kopya++;
    const atladi = e.kopya >= kopyaGerek(e.sv);
    if (atladi) { e.kopya -= kopyaGerek(e.sv); e.sv++; }
    return { id: kart.id, yeni: false, sv: e.sv, kopya: e.kopya, atladi, iade: 0 };
  });
}

// ---- Taşınma ----
/** Taşınmak için bu pazarda kazanılması gereken toplam; her taşınmada büyür. */
export const tasinmaEsigi = (s) => TASINMA_TABAN * 12 ** s.tasinma;
export const tasinmaItibari = (s) => {
  const o = s.donem / tasinmaEsigi(s);
  return o < 1 ? 0 : Math.floor(10 * (1 + s.tasinma) * o ** 0.3);
};
export function tasin(s) {
  const k = tasinmaItibari(s);
  if (k < 1) return 0;
  const y = yeniOyun(s.t);
  for (const a of ["urun", "gecmis", "alim", "haber", "haberKalan"]) s[a] = y[a];
  s.para = 0;
  s.donem = 0;
  s.itibar += k;
  s.tasinma++;
  return k;
}

// ---- Görevler ----
const sv = (i, n) => ({ metin: `${URUNLER[i].ad} tezgâhını ${n}. seviyeye çıkar`, hedef: n, ilerleme: (s) => s.urun[i].sv });
const ac = (i) => ({ metin: `${URUNLER[i].ad} tezgâhını aç`, hedef: 1, ilerleme: (s) => Math.min(1, s.urun[i].sv) });
export const GOREVLER = [
  { metin: "İlk domateslerini sat", hedef: 1, ilerleme: (s) => s.sayac.satis, odul: "kese" },
  { ...sv(0, 5), odul: "kese" },
  { metin: "Bir paket aç", hedef: 1, ilerleme: (s) => s.sayac.paket, odul: "kese" },
  { ...sv(0, 10), odul: "kese" },
  { ...ac(1), odul: "kese" },
  { metin: "Bir çırak tut", hedef: 1, ilerleme: (s) => s.urun.filter((u) => u.cirak).length, odul: "koli" },
  { metin: "Haberi çıkan bir maldan 3 kez sat", hedef: 3, ilerleme: (s) => s.sayac.haberSatis, odul: "kese" },
  { ...ac(2), odul: "koli" },
  { metin: "Ucuzken mal al: 3 alım yap", hedef: 3, ilerleme: (s) => s.sayac.alis, odul: "kese" },
  { ...sv(1, 25), odul: "koli" },
  { metin: "Albümde 12 farklı kart topla", hedef: 12, ilerleme: (s) => Object.keys(s.kart).length, odul: "koli" },
  { ...ac(3), odul: "koli" },
  { ...sv(2, 25), odul: "koli" },
  { ...ac(4), odul: "sandik" },
  { metin: "15 paket aç", hedef: 15, ilerleme: (s) => s.sayac.paket, odul: "koli" },
  { ...ac(5), odul: "sandik" },
  { metin: "Yeni bir pazara taşın", hedef: 1, ilerleme: (s) => s.tasinma, odul: "sandik" },
  { metin: "Albümde 24 farklı kart topla", hedef: 24, ilerleme: (s) => Object.keys(s.kart).length, odul: "sandik" },
  { ...ac(6), odul: "sandik" },
  { ...ac(7), odul: "sandik" },
  { metin: `Bütün kartları topla`, hedef: KARTLAR.length, ilerleme: (s) => Object.keys(s.kart).length, odul: "sandik" },
];
export function gorevAl(s) {
  const g = GOREVLER[s.gorev];
  if (!g || g.ilerleme(s) < g.hedef) return null;
  s.gorev++;
  s.paket[g.odul]++;
  return g.odul;
}

// ---- Zaman ----
export const GECMIS = 60;
const gauss = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

export function adim(s, dt, rnd = Math.random) {
  let yeniHaber = null;
  s.haberKalan -= dt;
  if (s.haberKalan <= 0) {
    const acik = s.urun.flatMap((u, i) => (u.sv ? [i] : []));
    const i = acik[Math.floor(rnd() * acik.length)];
    const [metin, yon] = HABER[URUNLER[i].id][Math.floor(rnd() * 3)];
    const u = s.urun[i];
    u.hedef = yon > 0 ? 0.6 + 0.4 * rnd() : -(0.5 + 0.3 * rnd()) * Math.max(0.3, 1 - etki(s, "zabita"));
    u.kalan = u.haber = 60 + 30 * rnd();
    s.haberKalan = 80 + 70 * rnd();
    s.haber = yeniHaber = { urun: i, metin, yon };
  }
  const kE = Math.exp(-dt / EGILIM_TAU), kB = Math.exp(-dt / BASKI_TAU);
  for (let i = 0; i < s.urun.length; i++) {
    const u = s.urun[i];
    if (!u.sv) continue;
    u.kalan -= dt;
    u.haber = Math.max(0, u.haber - dt);
    if (u.kalan <= 0) {
      u.hedef = Math.max(-0.6, Math.min(0.6, gauss(rnd) * 0.28));
      u.kalan = 25 + 55 * rnd();
    }
    u.egilim = u.hedef + (u.egilim - u.hedef) * kE + gauss(rnd) * 0.012 * Math.sqrt(Math.min(dt, 10));
    u.baski *= kB;
    const sinir = depoSiniri(s, i), hiz = uretimHizi(s, i);
    if (u.stok < sinir) u.stok = Math.min(sinir, u.stok + hiz * dt);
    if (u.cirak && oranFiyat(s, i) >= u.esik) {
      const q = Math.min(u.stok, hiz * 4 * dt), n = s.sayac.satis, h = s.sayac.haberSatis;
      sat(s, i, q);
      s.sayac.satis = n; // çırağın satışları görev sayacına girmez
      s.sayac.haberSatis = h;
    }
  }
  if (s.haber && !s.urun[s.haber.urun].haber) s.haber = null;
  if (s.bedava < BEDAVA_TAVAN) {
    s.bedavaKalan -= dt;
    while (s.bedavaKalan <= 0 && s.bedava < BEDAVA_TAVAN) { s.bedava++; s.bedavaKalan += bedavaSure(s); }
  } else s.bedavaKalan = bedavaSure(s);
  return yeniHaber;
}

export function gecmiseYaz(s) {
  s.urun.forEach((u, i) => {
    if (!u.sv) return;
    s.gecmis[i].push(+oranFiyat(s, i).toFixed(3));
    if (s.gecmis[i].length > GECMIS) s.gecmis[i].shift();
  });
}

export const geceSiniri = (s) => (8 + etki(s, "gece")) * 3600;
/** Oyun kapalıyken geçen süreyi aynı kurallarla, kaba adımlarla oynatır. */
export function yetis(s, simdi, rnd = Math.random) {
  const gecen = Math.max(0, (simdi - s.t) / 1000);
  s.t = Math.max(s.t, simdi);
  const sure = Math.min(gecen, geceSiniri(s));
  const once = s.para, bedava = s.bedava;
  const n = Math.min(2400, Math.ceil(sure));
  for (let k = 0; k < n; k++) {
    adim(s, sure / n, rnd);
    if (n - k <= GECMIS) gecmiseYaz(s);
  }
  return { gecen, sure, kazanc: s.para - once, bedava: s.bedava - bedava };
}

// ---- Yazım ----
const EK = [[1e24, " sp"], [1e21, " sk"], [1e18, " kn"], [1e15, " kt"], [1e12, " tn"], [1e9, " mr"], [1e6, " mn"], [1e3, " bin"]];
export function yaz(n) {
  if (n < 0) return "-" + yaz(-n);
  const bicim = (x) => {
    const k = x < 10 ? 100 : x < 100 ? 10 : 1;
    return (Math.floor(x * k + 1e-9) / k).toString().replace(".", ",");
  };
  if (n >= 1e27) return n.toExponential(2).replace(".", ",").replace("e+", "e");
  for (const [b, e] of EK) if (n >= b) return bicim(n / b) + e;
  return n < 10 ? bicim(n) : String(Math.floor(n + 1e-9));
}
