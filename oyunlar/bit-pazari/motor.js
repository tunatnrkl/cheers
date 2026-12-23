// Oyuncunun kuralları: ticaret, öğrenme, fabrikalar, siparişler, sandıklar, rütbe, kayıt. Ekrandan bağımsız.
// Para yalnızca satıştan gelir: hiçbir şey durduğu yerde para üretmez.
import { MALLAR, MAL, URUNLER, ANTIKALAR, RUTBE, RUTBE_KAR, FAB, kurFiyat, SANDIKLAR, SANDIK_SIRA, MUSTERILER, DERS } from "./veri.js";
import * as P from "./pazar.js";

export const GECE_SN = 8 * 3600, YOKKEN = 0.2; // oyuncu yokken çarşı da fabrika da beşte bir hızla işler
export const ILAN_SINIR = 20, DEPO_SINIR = 40, OGREN = 3;

export function yeniOyun(simdi = Date.now(), rnd = Math.random) {
  const s = {
    v: 4, nesil: 0, hamle: 0, t: simdi, bas: simdi, ad: "", para: 100, kar: 0, rutbe: 0, ders: 0,
    depo: {}, maliyet: {}, bilgi: {}, fab: {}, sergi: {}, sandik: { karton: 0, ahsap: 0, demir: 0, hazine: 0 },
    siparis: [], sonKim: -1, sayac: { alis: 0, ilan: 0, satis: 0, ogren: 0, fabrika: 0, uretim: 0, siparis: 0, sandik: 0, borc: 0 },
    defter: [], gun: "", ses: true, pazar: P.yeniPazar(rnd),
  };
  for (let i = 0; i < 90; i++) P.pazarAdim(s.pazar, 10, rnd); // pazar oyuncudan önce de vardı
  dersHazirla(s);
  return s;
}

// ---------- Depo ----------
export const adet = (s, id) => s.depo[id] ?? 0;
export const maliyeti = (s, id) => (s.maliyet[id] && adet(s, id) ? s.maliyet[id] / adet(s, id) : 0);
function koy(s, id, m) { s.depo[id] = adet(s, id) + 1; s.maliyet[id] = (s.maliyet[id] ?? 0) + m; }
/** Bir tane eksiltir, onun ortalama maliyetini döndürür; yoksa null */
function al1(s, id) {
  const n = adet(s, id);
  if (!n) return null;
  const m = (s.maliyet[id] ?? 0) / n;
  if (n === 1) { delete s.depo[id]; delete s.maliyet[id]; } else { s.depo[id]--; s.maliyet[id] -= m; }
  return m;
}
export const enUcuz = (s, id) => P.enUcuz(s.pazar, id);
export const alinacak = (s, id) => P.ilanlar(s.pazar, id).find((i) => i.s !== P.BEN)?.f ?? null;
export const tahmini = (s, id) => enUcuz(s, id) ?? P.yuvarla(s.pazar.ort[id]);
/** Satış önerisi: en ucuza eşit, alıcının bütçesini aşmayan, aldığından pahalı */
export const onerilen = (s, id) => P.yuvarla(Math.max(Math.min(alinacak(s, id) ?? Infinity, s.pazar.ort[id] * 1.15), Math.ceil((maliyeti(s, id) * 1.05) / (1 - P.PAY))));
export const acik = (s, m) => m.bolum <= s.rutbe;

// ---------- Ticaret ----------
export function satinAl(s, id, tavan = Infinity) {
  const x = P.ilanlar(s.pazar, id).find((i) => i.s !== P.BEN);
  if (!x || x.f > tavan || s.para < x.f) return 0;
  P.ilanAl(s.pazar, id, x.n);
  s.para -= x.f;
  s.sayac.alis++;
  koy(s, id, x.f);
  return x.f;
}
/** En ucuz fiyattaki bütün ilanları toplar; para yetmezse yettiği kadarını. */
export function basamakTopla(s, id) {
  const f = alinacak(s, id);
  let n = 0;
  if (f !== null) while (satinAl(s, id, f)) n++;
  return { adet: n, tutar: n * (f ?? 0), f };
}
export const benimIlan = (s, id) => P.ilanlar(s.pazar, id).filter((x) => x.s === P.BEN);
/** n taneyi aynı fiyattan satışa koyar; konan sayıyı döndürür */
export function ilanKoy(s, id, fiyat, n = 1) {
  fiyat = P.yuvarla(fiyat);
  if (!Number.isFinite(fiyat) || fiyat > 1e10) return 0;
  n = Math.min(n, adet(s, id), ILAN_SINIR - benimIlan(s, id).length);
  for (let i = 0; i < n; i++) { const m = al1(s, id); P.ilanEkle(s.pazar, id, fiyat, P.BEN, 0).m = m; s.sayac.ilan++; }
  return Math.max(0, n);
}
export function ilanCek(s, id) {
  const L = benimIlan(s, id);
  for (const x of L) { P.ilanSil(s.pazar, id, x.n); koy(s, id, x.m ?? 0); }
  return L.length;
}
function sattin(s, id, gelir, m) {
  const kar = gelir - m;
  s.para += gelir; s.kar += kar; s.sayac.satis++;
  return Math.round(kar);
}

// ---------- Rütbe ----------
/** Kârı yeten rütbeye geçer; açılan malları döndürür */
export function rutbeBak(s) {
  if (s.rutbe + 1 >= RUTBE.length || s.kar < RUTBE_KAR[s.rutbe + 1]) return null;
  s.rutbe++;
  const sandik = SANDIK_SIRA.findLast((t) => SANDIKLAR[t].bolum <= s.rutbe);
  s.sandik[sandik]++;
  return { rutbe: s.rutbe, sandik, mallar: URUNLER.filter((m) => m.bolum === s.rutbe) };
}

// ---------- Öğrenme ve fabrika ----------
export function ogren(s, id) {
  const m = MAL[id];
  if (m.tip !== "urun" || s.bilgi[id] || !acik(s, m) || adet(s, id) < OGREN) return false;
  for (let i = 0; i < OGREN; i++) al1(s, id);
  s.bilgi[id] = 1; s.sayac.ogren++;
  return true;
}
export function fabrikaFiyat(s, id) {
  const sv = (s.fab[id]?.sv ?? 0) + 1;
  return FAB[sv] ? P.yuvarla(kurFiyat(MAL[id]) * FAB[sv].x) : null;
}
export function fabrikaYap(s, id) {
  const f = fabrikaFiyat(s, id);
  if (!s.bilgi[id] || f === null || s.para < f) return false;
  s.para -= f;
  if (s.fab[id]) s.fab[id].sv++; else { s.fab[id] = { sv: 1, i: 0, m: null }; s.sayac.fabrika++; }
  return true;
}
/** Dakikada kaç tane */
export const uretimHizi = (s, id, sv = s.fab[id]?.sv ?? 1) => MAL[id].hiz * 0.4 * FAB[sv].hiz * (1 + 0.02 * Object.keys(s.sergi).length);
export const birimMaliyet = (s, id) => Object.entries(MAL[id].tarif).reduce((t, [h, n]) => t + n * tahmini(s, h), 0);
/** Kaç tanelik malzeme var */
export const malzemeYeter = (s, id) => Math.min(...Object.entries(MAL[id].tarif).map(([h, n]) => Math.floor(adet(s, h) / n)));
/** k tanelik eksik malzemeyi pazardan toplar. tavan: ortalamanın kaç katına kadar. Dönen: { adet, tutar } */
export function malzemeAl(s, id, k = 1, tavan = 1.6) {
  let n = 0, tutar = 0;
  for (let i = 1; i <= k; i++) for (const [h, a] of Object.entries(MAL[id].tarif)) while (adet(s, h) < a * i) {
    const f = satinAl(s, h, Math.max(s.pazar.ort[h] * tavan, s.pazar.ort[h] + 1));
    if (!f) return { adet: n, tutar };
    n++; tutar += f;
  }
  return { adet: n, tutar };
}
const bekleyen = (s, id) => s.siparis.reduce((t, x) => t + (x.id === id ? x.n : 0), 0);
/** Satıcı işçi: en ucuza eşitler ama maliyetinin altına inmez */
function otoSat(s, id) {
  if (adet(s, id) <= bekleyen(s, id)) return;
  const taban = maliyeti(s, id) / (1 - P.PAY) * 1.05, low = alinacak(s, id) ?? s.pazar.ort[id];
  const L = benimIlan(s, id);
  if (L.length && L[0].f > low * 1.1 && low > taban) ilanCek(s, id);
  if (benimIlan(s, id).length < 10) ilanKoy(s, id, Math.ceil(Math.max(low, taban)), Math.min(4, adet(s, id) - bekleyen(s, id)));
}
function fabrikaAdim(s, id, dt) {
  const f = s.fab[id];
  let is = (uretimHizi(s, id) * dt) / 60;
  f.dur = "";
  for (let g = 0; g < 200; g++) {
    if (!f.m) {
      if (adet(s, id) >= DEPO_SINIR) { f.dur = "depo"; return; }
      if (malzemeYeter(s, id) < 1 && f.sv >= 2) malzemeAl(s, id, 1, 1.4);
      if (malzemeYeter(s, id) < 1) { f.dur = "malzeme"; return; }
      let m = 0;
      for (const [h, n] of Object.entries(MAL[id].tarif)) for (let i = 0; i < n; i++) m += al1(s, h);
      f.m = m + 1e-6; f.i = 0;
    }
    const kal = 1 - f.i;
    if (is < kal) { f.i += is; return; }
    is -= kal;
    koy(s, id, f.m); f.m = null; f.i = 0; s.sayac.uretim++;
    if (f.sv >= 3) otoSat(s, id);
  }
}

// ---------- Siparişler ----------
export const siparisYeri = (s) => (s.rutbe < 1 ? 0 : s.rutbe < 3 ? 1 : 2);
function siparisUret(s, rnd) {
  const h = URUNLER.filter((m) => acik(s, m) && m.bolum >= s.rutbe - 2 && !s.siparis.some((x) => x.id === m.id)), bil = h.filter((m) => s.fab[m.id]);
  const L = bil.length && rnd() < 0.65 ? bil : h, m = L[Math.floor(rnd() * L.length)];
  let kim;
  do kim = Math.floor(rnd() * MUSTERILER.length); while (kim === s.sonKim);
  s.sonKim = kim;
  return { kim, id: m.id, n: 3 + Math.floor(rnd() * 5), f: P.yuvarla(s.pazar.ort[m.id] * (1.15 + 0.2 * rnd()) + 0.5), kalan: 480 };
}
export function siparisVer(s, i) {
  const x = s.siparis[i];
  if (!x?.id || adet(s, x.id) < x.n) return null;
  let kar = 0;
  for (let j = 0; j < x.n; j++) kar += sattin(s, x.id, x.f, al1(s, x.id));
  s.sayac.siparis++;
  s.siparis[i] = { bekle: 60 };
  return { ...x, kar };
}
export function siparisGec(s, i) { s.siparis[i] = { bekle: 90 }; }

// ---------- Sandık ve antika ----------
const havuz = (t) => URUNLER.filter((m) => m.bolum === SANDIKLAR[t].bolum || m.bolum === SANDIKLAR[t].bolum - 1);
const antikaHavuz = (t) => ANTIKALAR.filter((m) => m.bolum === SANDIKLAR[t].bolum);
const ort = (L) => L.reduce((x, m) => x + m.deger, 0) / L.length;
export const sandikDegeri = (t) => 3 * ((1 - SANDIKLAR[t].antika) * ort(havuz(t)) + SANDIKLAR[t].antika * ort(antikaHavuz(t)));
/** Sandık ortalamada içindekinden pahalıdır: ticaretin yerini tutmaz, antika kovalamak içindir */
export const sandikFiyati = (t) => P.yuvarla(sandikDegeri(t) * 1.2);
export function sandikAl(s, t) {
  const f = sandikFiyati(t);
  if (SANDIKLAR[t].bolum > s.rutbe || s.para < f) return false;
  s.para -= f; s.kar -= f; s.sandik[t]++;
  return true;
}
export function sandikAc(s, t, rnd = Math.random) {
  if (!(s.sandik[t] > 0)) return null;
  s.sandik[t]--; s.sayac.sandik++;
  return [0, 1, 2].map(() => {
    const L = rnd() < SANDIKLAR[t].antika ? antikaHavuz(t) : havuz(t);
    return L[Math.floor(rnd() * L.length)];
  }).sort((a, b) => a.deger - b.deger).map((m) => { const yeni = m.tip === "antika" && !s.sergi[m.id] && !adet(s, m.id); koy(s, m.id, 0); return { id: m.id, yeni }; });
}
export function sergile(s, id) {
  if (MAL[id].tip !== "antika" || s.sergi[id] || al1(s, id) === null) return false;
  s.sergi[id] = 1;
  return true;
}
export const gunAnahtari = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function gunlukAl(s, bugun = gunAnahtari()) {
  if (s.rutbe < 1 || s.gun === bugun) return null;
  s.gun = bugun;
  const t = SANDIK_SIRA.findLast((x) => SANDIKLAR[x].bolum <= s.rutbe);
  s.sandik[t]++;
  return t;
}

// ---------- Servet ve sıralama ----------
export function servet(s) {
  let t = s.para;
  for (const id in s.depo) t += s.pazar.ort[id] * s.depo[id];
  for (const m of MALLAR) t += benimIlan(s, m.id).length * s.pazar.ort[m.id];
  for (const id in s.sergi) t += s.pazar.ort[id];
  for (const id in s.fab) for (let i = 1; i <= s.fab[id].sv; i++) t += kurFiyat(MAL[id]) * FAB[i].x * 0.5;
  return Math.round(t);
}

// ---------- İlk ders ----------
export function dersDurum(s) {
  const d = DERS[s.ders];
  if (!d) return null;
  const n = s.sayac[d.say];
  return { ...d, no: s.ders, simdi: Math.min(n, d.hedef), tamam: n >= d.hedef };
}
/** İlk alışveriş şansa kalmasın: ders boyunca dört ucuz bardak hazır durur */
function dersHazirla(s) {
  const L = s.pazar.ilan.cay;
  while (L.length && L[0].f < 12) L.shift();
  for (let i = s.sayac.alis; i < 4; i++) P.ilanEkle(s.pazar, "cay", 8, 0, 1e12);
}
/** Biten ders adımını geçer; geçtiyse yeni adımı döndürür */
export function dersBak(s) {
  if (!dersDurum(s)?.tamam) return false;
  s.ders++;
  return true;
}

// ---------- Zaman ----------
export function adim(s, dt, rnd = Math.random) {
  if (s.ders === 0 && s.sayac.alis < 4) dersHazirla(s);
  const olay = P.pazarAdim(s.pazar, dt, rnd);
  // Derste ilk müşteriler gecikmez, yeter ki fiyat makul olsun
  if ((s.ders === 2 || s.ders === 6) && !olay.length && rnd() < dt / 4) {
    const x = benimIlan(s, "cay")[0];
    if (x && x.f <= MAL.cay.deger * 1.5) { P.ilanSil(s.pazar, "cay", x.n); olay.push({ tip: "satildi", id: "cay", f: x.f, m: x.m }); }
  }
  for (const o of olay) {
    o.kar = sattin(s, o.id, P.eleGecen(o.f), o.m ?? 0);
    s.defter.unshift({ id: o.id, f: o.f, kar: o.kar });
    s.defter.length = Math.min(30, s.defter.length);
  }
  for (const id in s.fab) fabrikaAdim(s, id, dt);
  while (s.siparis.length < siparisYeri(s)) s.siparis.push({ bekle: 5 });
  s.siparis.forEach((x, i) => {
    if (x.id) { if ((x.kalan -= dt) <= 0) s.siparis[i] = { bekle: 60 }; }
    else if ((x.bekle -= dt) <= 0) s.siparis[i] = siparisUret(s, rnd);
  });
  // Parası da malı da kalmayan esnafa komşusu borç verir
  if (s.para < 20 && !Object.keys(s.depo).length && !MALLAR.some((m) => benimIlan(s, m.id).length) && !Object.values(s.fab).some((f) => f.m)) { s.para += 60; s.sayac.borc++; olay.push({ tip: "borc" }); }
  return olay;
}
export function yetis(s, simdi, rnd = Math.random) {
  const gecen = Math.max(0, (simdi - s.t) / 1000), sure = Math.min(gecen, GECE_SN), is = sure < 120 ? sure : sure * YOKKEN;
  s.t = Math.max(s.t, simdi);
  const n = Math.ceil(is / 5), u = s.sayac.uretim, para = s.para, r = { gecen, satis: 0, kar: 0 };
  for (let i = 0; i < n; i++) for (const o of adim(s, is / n, rnd)) if (o.tip === "satildi") { r.satis++; r.kar += o.kar; }
  return { ...r, uretim: s.sayac.uretim - u, para: s.para - para };
}

// ---------- Kayıt ----------
export function kayitYaz(s, kisa) {
  const p = s.pazar, ilan = {}, kis = (o, h) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(h)]));
  for (const id in p.ilan) ilan[id] = p.ilan[id].map((x) => [x.f, x.s, Math.round(x.b), x.n, ...(x.m === undefined ? [] : [+x.m.toFixed(2)])]);
  return JSON.stringify({ ...s, maliyet: kis(s.maliyet, 2), pazar: { ...p, ilan, ...(kisa && { gecmis: {} }), ort: kis(p.ort, 2), heves: kis(p.heves, 3) } });
}
export function kayitOku(metin) {
  let o;
  try { o = JSON.parse(metin); } catch { return null; }
  if (o?.v !== 4 || !o.pazar?.ilan) return null;
  const s = yeniOyun(+o.t || Date.now()), sayi = (x, y) => (Number.isFinite(x) && x >= 0 ? x : y);
  for (const k of ["nesil", "hamle", "para", "ders", "bas"]) s[k] = sayi(o[k], s[k]);
  if (Number.isFinite(o.kar)) s.kar = o.kar;
  s.rutbe = Math.min(RUTBE.length - 1, sayi(o.rutbe, 0) | 0);
  s.ad = typeof o.ad === "string" ? o.ad.slice(0, 20) : "";
  for (const g of ["sandik", "sayac"]) for (const k in s[g]) s[g][k] = sayi(o[g]?.[k], 0);
  for (const id in o.depo ?? {}) if (MAL[id] && o.depo[id] > 0) { s.depo[id] = o.depo[id] | 0; s.maliyet[id] = sayi(o.maliyet?.[id], 0); }
  for (const id in o.bilgi ?? {}) if (MAL[id]?.tip === "urun") s.bilgi[id] = 1;
  for (const id in o.sergi ?? {}) if (MAL[id]?.tip === "antika") s.sergi[id] = 1;
  for (const id in o.fab ?? {}) if (s.bilgi[id] && FAB[o.fab[id]?.sv]) s.fab[id] = { sv: o.fab[id].sv, i: Math.min(1, sayi(o.fab[id].i, 0)), m: o.fab[id].m > 0 ? o.fab[id].m : null };
  s.siparis = (o.siparis ?? []).slice(0, siparisYeri(s)).map((x) => (MAL[x?.id]?.tip === "urun" && MUSTERILER[x.kim] && x.n > 0 && x.f > 0 && x.kalan > 0 ? x : { bekle: sayi(x?.bekle, 5) }));
  s.gun = typeof o.gun === "string" ? o.gun : "";
  s.defter = (o.defter ?? []).filter((d) => MAL[d?.id]);
  s.ses = o.ses !== false;
  const p = s.pazar, q = o.pazar;
  for (const k of ["t", "no", "yaz"]) p[k] = sayi(q[k], p[k]);
  for (const { id } of MALLAR) {
    if (!Array.isArray(q.ilan[id])) continue;
    p.ilan[id] = q.ilan[id].map(([f, sa, b, n, m]) => ({ f, s: sa, b, n, ...(m === undefined ? {} : { m }) })).filter((x) => x.f > 0);
    p.ort[id] = sayi(q.ort?.[id], p.ort[id]) || 1;
    if (Number.isFinite(q.heves?.[id])) p.heves[id] = q.heves[id];
    p.satis[id] = q.satis?.[id] ?? [];
    p.gecmis[id] = q.gecmis?.[id] ?? [];
  }
  return s;
}

// ---------- Yazım ----------
export function yaz(n) {
  n = Math.floor(n + 1e-9);
  if (n < 0) return "−" + yaz(-n);
  if (n < 1e6) return String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const [b, ek] = n < 1e9 ? [1e6, " mn"] : [1e9, " mr"], x = n / b, k = x < 10 ? 100 : x < 100 ? 10 : 1;
  return (Math.floor(x * k) / k).toString().replace(".", ",") + ek;
}
