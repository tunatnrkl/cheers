// Pazar: ilan defteri ve öteki oyuncular.
//
// Bir malın fiyatı diye bir sayı yoktur; yalnızca satıcıların koyduğu ilanlar vardır. "Fiyat" denen şey o an
// duran en ucuz ilandır. Biri onu alınca fiyat, geriye kalan en ucuz ilana çıkar.
//
// Sunucu gelince: DEFTER bölümü sunucuya taşınır, BOTLAR bölümü silinir (yerini gerçek oyuncular alır).

import { MALLAR, SATICILAR } from "./veri.js";

export const BEN = -1;
export const PAY = 0.05; // satıştan kesilen pazar payı
export const GECMIS = 40;
const GECMIS_ARA = 10;

/** Fiyat basamağı: ucuz malda 1 ₺, pahalıda daha büyük. Bu yüzden aynı fiyatta birden çok ilan birikir. */
export const kademe = (p) => (p < 100 ? 1 : p < 500 ? 5 : p < 1000 ? 10 : p < 5000 ? 50 : p < 1e4 ? 100 : p < 5e4 ? 250 : p < 5e5 ? 1000 : 10000);
export const yuvarla = (p) => Math.max(1, Math.round(p / kademe(p)) * kademe(p));
export const altKademe = (p) => Math.max(1, p - kademe(p - 1));
export const eleGecen = (p) => Math.max(1, Math.round(p * (1 - PAY)));

// ---------- Defter ----------
// İlan: { f: fiyat, s: satıcı (BEN ya da bot sırası), b: bitiş anı (oyuncununki bitmez: 0), n: sıra no,
//         m: oyuncunun bu mala verdiği para }
export const ilanlar = (p, id) => p.ilan[id];
export const enUcuz = (p, id) => p.ilan[id][0]?.f ?? null;

export function ilanEkle(p, id, f, s, b) {
  const L = p.ilan[id], ilan = { f, s, b, n: ++p.no };
  let i = L.length;
  while (i && L[i - 1].f > f) i--; // aynı fiyatta önce koyan önde kalır
  L.splice(i, 0, ilan);
  return ilan;
}
export function ilanSil(p, id, n) {
  const i = p.ilan[id].findIndex((x) => x.n === n);
  return i < 0 ? null : p.ilan[id].splice(i, 1)[0];
}
/** Verilen sıradaki ilanı satılmış sayar ve son satışlara yazar. */
function satildi(p, id, i) {
  const [x] = p.ilan[id].splice(i, 1);
  p.ort[id] += (x.f - p.ort[id]) * 0.12;
  p.satis[id].unshift([x.f, Math.round(p.t), x.s]);
  p.satis[id].length = Math.min(6, p.satis[id].length);
  p.son = { id, f: x.f, s: x.s };
  return x;
}
/** Oyuncu n numaralı ilanı alır. İlan bu arada gitmişse null. */
export function ilanAl(p, id, n) {
  const i = p.ilan[id].findIndex((x) => x.n === n && x.s !== BEN);
  return i < 0 ? null : satildi(p, id, i);
}
/** Fiyat basamakları: [{ f, adet, benim, satici }], ucuzdan pahalıya */
export function basamaklar(p, id) {
  const o = [];
  for (const x of p.ilan[id]) {
    let b = o.at(-1);
    if (b?.f !== x.f) o.push((b = { f: x.f, adet: 0, benim: 0, satici: [] }));
    b.adet++;
    if (x.s === BEN) b.benim++;
    else b.satici.push(x.s);
  }
  return o;
}

// ---------- Botlar ----------
// Alıcılar satıcılardan biraz kalabalık ama her birinin kendi bütçesi var: mal çoğalırsa fiyat düşer.
const ALICI = 1.6, AVCI = 0.12; // satıcıya oranla; avcılar ucuza düşen ilanları kovalar
const toplam = MALLAR.reduce((t, k) => t + k.hiz, 0) / 60;
const birikim = MALLAR.map(((t) => (k) => (t += k.hiz / 60 / toplam))(0));
function sec(rnd) {
  const r = rnd();
  let a = 0, b = birikim.length - 1;
  while (a < b) { const m = (a + b) >> 1; if (birikim[m] < r) a = m + 1; else b = m; }
  return MALLAR[a];
}
export const gauss = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

function botIlan(p, k, f, rnd) {
  const L = p.ilan[k.id], omur = (240 + 600 * rnd()) * (k.hiz < 1 ? 3 : 1);
  ilanEkle(p, k.id, Math.max(1, yuvarla(f)), Math.floor(rnd() * SATICILAR.length), p.t + omur);
  if (L.length > 45) { const i = L.findLastIndex((x) => x.s !== BEN); if (i >= 0) L.splice(i, 1); }
}
/** Süresi dolan ilanı sahibi ya geri çeker ya da biraz kırıp yeniden koyar. */
function sureyeBak(p, k, rnd) {
  const L = p.ilan[k.id];
  for (let i = L.length - 1; i >= 0; i--) {
    if (L[i].s === BEN || L[i].b > p.t) continue;
    const [x] = L.splice(i, 1);
    if (rnd() < 0.5) botIlan(p, k, Math.min(x.f * 0.93, (L[0]?.f ?? x.f) * 1.05), rnd);
  }
}
/** Satıcı pazara bakar: kimi en ucuzun altına iner, kimi eşitler, kimi yukarıdan dener, arada biri dalgın çıkar.
 *  Kimse malını değerinin çok altına bilerek indirmez. */
function satici(p, k, rnd) {
  const low = p.ilan[k.id][0]?.f, ort = p.ort[k.id], r = rnd();
  let f;
  if (r < 0.025) return botIlan(p, k, ort * (0.5 + 0.22 * rnd()), rnd);
  if (low === undefined) f = ort * (1.05 + 0.4 * rnd());
  else if (r < 0.3) f = altKademe(low);
  else if (r < 0.6) f = low;
  else f = low * (1.03 + 0.25 * rnd() ** 2);
  botIlan(p, k, Math.max(f, k.deger * Math.exp(p.heves[k.id]) * (0.72 + 0.25 * rnd())), rnd);
}
function alici(p, k, butce, olay) {
  const x = p.ilan[k.id][0];
  if (!x || x.f > butce) return;
  satildi(p, k.id, 0);
  if (x.s === BEN) olay.push({ tip: "satildi", id: k.id, f: x.f, m: x.m });
}

export function yeniPazar(rnd) {
  const p = { t: 0, no: 0, ilan: {}, ort: {}, satis: {}, gecmis: {}, heves: {}, yaz: 0 };
  for (const k of MALLAR) {
    p.heves[k.id] = 0.12 * gauss(rnd);
    p.ilan[k.id] = []; p.satis[k.id] = []; p.gecmis[k.id] = [];
    p.ort[k.id] = k.deger * Math.exp(p.heves[k.id]);
  }
  return p;
}

/** Pazarı dt saniye yürütür. Dönen olaylar yalnızca oyuncunun satılan ilanlarıdır. */
export function pazarAdim(p, dt, rnd) {
  const olay = [], hiz = toplam * (1 + ALICI + AVCI), bek = hiz * dt, n = Math.max(0, Math.floor(bek + Math.sqrt(bek) * gauss(rnd) + rnd()));
  for (let i = 0; i < n; i++) {
    p.t += dt / n;
    const r = rnd() * (1 + ALICI + AVCI), k = sec(rnd);
    sureyeBak(p, k, rnd);
    if (r < 1) satici(p, k, rnd);
    else if (r < 1 + ALICI) alici(p, k, k.deger * Math.exp(p.heves[k.id] + 0.3 * gauss(rnd)), olay);
    else if ((enUcuz(p, k.id) ?? 1e15) < p.ort[k.id] * 0.72) alici(p, k, Infinity, olay);
  }
  if (!n) p.t += dt;
  if (p.t >= p.yaz) {
    const gec = p.yaz ? p.t - p.yaz + GECMIS_ARA : GECMIS_ARA;
    p.yaz = p.t + GECMIS_ARA;
    const tut = Math.exp(-gec / 1500);
    for (const k of MALLAR) {
      p.heves[k.id] = p.heves[k.id] * tut + (k.tip === "ham" ? 0.1 : 0.16) * Math.sqrt(1 - tut * tut) * gauss(rnd);
      const g = p.gecmis[k.id], f = enUcuz(p, k.id) ?? g.at(-1);
      if (f === undefined) continue;
      g.push(f);
      if (g.length > GECMIS) g.shift();
    }
  }
  return olay;
}
