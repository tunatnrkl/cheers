// Pazar: ilan defteri ve öteki oyuncular.
//
// Bir parçanın fiyatı diye bir sayı yoktur; yalnızca satıcıların koyduğu ilanlar vardır. "Fiyat" denen şey o an
// duran en ucuz ilandır. Biri onu alınca fiyat, geriye kalan en ucuz ilana çıkar.
//
// Sunucu gelince: DEFTER bölümü sunucuya taşınır, BOTLAR bölümü silinir (yerini gerçek oyuncular alır).

import { KALEMLER, KALEM, PARCALAR, hurda, SATICILAR } from "./veri.js";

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
//         m: oyuncunun bu parçaya verdiği para (pazardan aldıysa) }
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
// Alıcılar satıcılardan biraz kalabalık ama her birinin kendi bütçesi var. Hepsi dakikada.
const ALICI = 1.55;
const MODA_ALICI = 55; // moda olan takımın peşindekiler
const AVCI = 40; // ucuza düşen ilanları kovalar
const TAMIRCI = 40; // üç eskiyi alıp birleştirir, bir üst hâlini satar

const toplam = KALEMLER.reduce((t, k) => t + k.hiz, 0) / 60;
const birikim = KALEMLER.map(((t) => (k) => (t += k.hiz / 60 / toplam))(0));
function sec(rnd) {
  const r = rnd();
  let a = 0, b = birikim.length - 1;
  while (a < b) { const m = (a + b) >> 1; if (birikim[m] < r) a = m + 1; else b = m; }
  return KALEMLER[a];
}
export const gauss = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

function botIlan(p, k, f, rnd) {
  const L = p.ilan[k.id], omur = (240 + 600 * rnd()) * (k.hiz < 1 ? 2.5 : 1); // seyrek mal tezgâhta uzun durur
  ilanEkle(p, k.id, Math.max(hurda(k), yuvarla(f)), Math.floor(rnd() * SATICILAR.length), p.t + omur);
  if (L.length > 30) { const i = L.findLastIndex((x) => x.s !== BEN); if (i >= 0) L.splice(i, 1); }
}
/** Süresi dolan ilanı sahibi ya geri çeker ya da biraz kırıp yeniden koyar. */
function sureyeBak(p, k, rnd) {
  const L = p.ilan[k.id];
  for (let i = L.length - 1; i >= 0; i--) {
    if (L[i].s === BEN || L[i].b > p.t) continue;
    const [x] = L.splice(i, 1);
    if (rnd() < 0.6) botIlan(p, k, Math.min(x.f * 0.92, (L[0]?.f ?? x.f) * 1.05), rnd);
  }
}
/** Satıcı pazara bakar: kimi en ucuzun altına iner, kimi eşitler, kimi yukarıdan dener, arada biri dalgın çıkar. */
function satici(p, k, rnd) {
  const low = p.ilan[k.id][0]?.f, ort = p.ort[k.id], r = rnd();
  let f;
  if (r < 0.03) f = ort * (0.45 + 0.25 * rnd());
  else if (low === undefined) f = ort * (1.05 + 0.5 * rnd());
  else if (r < 0.32) f = low > ort * 0.75 ? altKademe(low) : low;
  else if (r < 0.62) f = low;
  else f = low * (1.03 + 0.3 * rnd() ** 2);
  botIlan(p, k, f, rnd);
}
function alici(p, k, butce, olay) {
  const x = p.ilan[k.id][0];
  if (!x || x.f > butce) return;
  satildi(p, k.id, 0);
  if (x.s === BEN) olay.push({ tip: "satildi", id: k.id, f: x.f, m: x.m });
}
function tamirci(p, k, rnd, olay) {
  const L = p.ilan[k.id], ustu = KALEM[`${k.p}.${k.c + 1}`];
  if (!ustu || L.length < 4) return;
  const hedef = Math.min(p.ilan[ustu.id][0]?.f ?? Infinity, p.ort[ustu.id]);
  if (L[0].f + L[1].f + L[2].f > hedef * 0.88) return;
  for (let i = 0; i < 3; i++) alici(p, k, Infinity, olay);
  botIlan(p, ustu, hedef, rnd);
}

export function yeniPazar(rnd) {
  const p = { t: 0, no: 0, ilan: {}, ort: {}, satis: {}, gecmis: {}, heves: {}, yaz: 0 };
  for (const x of PARCALAR) p.heves[x.id] = 0.25 * gauss(rnd);
  for (const k of KALEMLER) {
    p.ilan[k.id] = []; p.satis[k.id] = []; p.gecmis[k.id] = [];
    p.ort[k.id] = k.deger * Math.exp(p.heves[k.p]);
  }
  return p;
}

/** Pazarı dt saniye yürütür. moda: şu an moda olan takım. Dönen olaylar yalnızca oyuncunun satılan ilanlarıdır. */
export function pazarAdim(p, dt, moda, rnd) {
  const olay = [], hiz = toplam * (1 + ALICI) + (MODA_ALICI + AVCI + TAMIRCI) / 60;
  const bek = hiz * dt, n = Math.max(0, Math.floor(bek + Math.sqrt(bek) * gauss(rnd) + rnd()));
  for (let i = 0; i < n; i++) {
    p.t += dt / n;
    let r = rnd() * hiz;
    const k = sec(rnd);
    if ((r -= toplam) < 0) { sureyeBak(p, k, rnd); satici(p, k, rnd); }
    else if ((r -= toplam * ALICI) < 0) { sureyeBak(p, k, rnd); alici(p, k, k.deger * Math.exp(p.heves[k.p] + 0.45 * gauss(rnd)), olay); }
    else if ((r -= MODA_ALICI / 60) < 0) {
      // Modanın peşindeki alıcı normalden fazlasını gözden çıkarır
      const m = MODA_KALEM[moda][Math.floor(rnd() ** 1.4 * MODA_KALEM[moda].length)];
      alici(p, m, m.deger * Math.exp(p.heves[m.p] + 0.5 + 0.4 * gauss(rnd)), olay);
    } else if ((r -= AVCI / 60) < 0) {
      const f = enUcuz(p, k.id);
      if (f !== null && f < p.ort[k.id] * 0.72) {
        alici(p, k, f, olay);
        botIlan(p, k, p.ort[k.id] * (0.95 + 0.15 * rnd()), rnd);
      }
    } else tamirci(p, k, rnd, olay);
  }
  if (!n) p.t += dt;
  if (p.t >= p.yaz) {
    const gec = p.yaz ? p.t - p.yaz + GECMIS_ARA : GECMIS_ARA;
    p.yaz = p.t + GECMIS_ARA;
    const tut = Math.exp(-gec / 1500), oyna = 0.28 * Math.sqrt(1 - tut * tut);
    for (const x of PARCALAR) p.heves[x.id] = p.heves[x.id] * tut + oyna * gauss(rnd);
    for (const k of KALEMLER) {
      const g = p.gecmis[k.id], f = enUcuz(p, k.id) ?? g.at(-1);
      if (f === undefined) continue;
      g.push(f);
      if (g.length > GECMIS) g.shift();
    }
  }
  return olay;
}
const MODA_KALEM = [...Array(8)].map((_, t) => KALEMLER.filter((k) => k.takim === t).sort((a, b) => b.hiz - a.hiz));
