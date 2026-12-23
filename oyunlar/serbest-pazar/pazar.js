// Pazar: ilan defteri ve öteki oyuncular.
//
// Bir kartın fiyatı diye bir sayı yoktur; yalnızca satıcıların koyduğu ilanlar vardır. "Fiyat" denen şey o an
// duran en ucuz ilandır. Biri onu alınca fiyat, geriye kalan en ucuz ilana çıkar.
//
// Sunucu gelince: DEFTER bölümü sunucuya taşınır, BOTLAR bölümü silinir (yerini gerçek oyuncular alır).

import { KARTLAR, KART, deger, bozdur, SATICILAR } from "./veri.js";

export const BEN = -1;
export const PAY = 0.05; // satıştan kesilen pazar payı
export const GECMIS = 48;
const GECMIS_ARA = 10;

/** Fiyat basamağı: ucuz kartta 1 ₺, pahalıda daha büyük. Bu yüzden aynı fiyatta birden çok ilan birikir. */
export const kademe = (p) => (p < 100 ? 1 : p < 500 ? 5 : p < 1000 ? 10 : p < 5000 ? 50 : p < 1e4 ? 100 : p < 5e4 ? 250 : 1000);
export const yuvarla = (p) => Math.max(1, Math.round(p / kademe(p)) * kademe(p));
export const altKademe = (p) => Math.max(1, p - kademe(p - 1));
export const eleGecen = (p) => Math.max(1, Math.round(p * (1 - PAY)));

// ---------- Defter ----------
// İlan: { f: fiyat, s: satıcı (BEN ya da bot sırası), b: bitiş anı (oyuncununki bitmez: 0), n: sıra no }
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
// Dakikada rütbe başına satıcı sayısı. Alıcılar biraz daha kalabalık ama her birinin kendi bütçesi var.
const ARZ = [6, 4, 2.4, 0.5];
const ALICI = 1.55;
const KKG_ALICI = 45; // süreli KKG başına dakikada
const AVCI = 40; // dakikada; ucuza düşen ilanları kovalar

const bollukTop = [0, 1, 2, 3].map((r) => { const k = KARTLAR.filter((x) => x.rutbe === r); return k.reduce((t, x) => t + x.bolluk, 0) / k.length; });
const oran = KARTLAR.map((k) => (ARZ[k.rutbe] * (0.4 + (0.6 * k.bolluk) / bollukTop[k.rutbe])) / 60);
const toplam = oran.reduce((a, b) => a + b);
const birikim = oran.map(((t) => (x) => (t += x / toplam))(0));
function kartSec(rnd) {
  const r = rnd();
  let a = 0, b = birikim.length - 1;
  while (a < b) { const m = (a + b) >> 1; if (birikim[m] < r) a = m + 1; else b = m; }
  return KARTLAR[a];
}
export const gauss = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

function botIlan(p, k, f, rnd) {
  const L = p.ilan[k.id];
  ilanEkle(p, k.id, Math.max(bozdur(k), yuvarla(f)), Math.floor(rnd() * SATICILAR.length), p.t + 240 + 600 * rnd());
  if (L.length > 45) { const i = L.findLastIndex((x) => x.s !== BEN); if (i >= 0) L.splice(i, 1); }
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
  if (r < 0.025) f = ort * (0.45 + 0.25 * rnd());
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
  if (x.s === BEN) olay.push({ tip: "satildi", id: k.id, f: x.f });
}

export function yeniPazar(rnd) {
  const p = { t: 0, no: 0, ilan: {}, ort: {}, satis: {}, gecmis: {}, heves: {}, yaz: 0 };
  for (const k of KARTLAR) {
    p.ilan[k.id] = []; p.satis[k.id] = []; p.gecmis[k.id] = [];
    p.heves[k.id] = 0.25 * gauss(rnd);
    p.ort[k.id] = deger(k) * Math.exp(p.heves[k.id]);
  }
  return p;
}

/**
 * Pazarı dt saniye yürütür. istek: süreli KKG'nin işine yarayan kartlar (botlar onları da toplar).
 * Dönen olaylar yalnızca oyuncunun satılan ilanlarıdır.
 */
export function pazarAdim(p, dt, istek, rnd) {
  const olay = [];
  const kkgHiz = istek.length ? KKG_ALICI / 60 : 0, avciHiz = AVCI / 60;
  const hiz = toplam * (1 + ALICI) + kkgHiz + avciHiz;
  // Olay sayısı beklenen değerin etrafında oynar
  const bek = hiz * dt, n = Math.max(0, Math.floor(bek + Math.sqrt(bek) * gauss(rnd) + rnd()));
  for (let i = 0; i < n; i++) {
    p.t += dt / n;
    let r = rnd() * hiz;
    if ((r -= toplam) < 0) { const k = kartSec(rnd); sureyeBak(p, k, rnd); satici(p, k, rnd); }
    else if ((r -= toplam * ALICI) < 0) { const k = kartSec(rnd); sureyeBak(p, k, rnd); alici(p, k, deger(k) * Math.exp(p.heves[k.id] + 0.45 * gauss(rnd)), olay); }
    else if ((r -= kkgHiz) < 0) {
      // KKG yapan bot, uyan birkaç karta bakar ve gücüne göre en ucuzunu alır
      let en = null, enO = Infinity;
      for (let j = 0; j < 5; j++) {
        const k = istek[Math.floor(rnd() * istek.length)], f = enUcuz(p, k.id);
        if (f !== null && f / deger(k) < enO) { en = k; enO = f / deger(k); }
      }
      if (en) alici(p, en, deger(en) * Math.exp(0.45 + 0.4 * gauss(rnd)), olay);
    } else {
      const k = kartSec(rnd), f = enUcuz(p, k.id);
      if (f !== null && f < p.ort[k.id] * 0.72) {
        alici(p, k, f, olay);
        botIlan(p, k, p.ort[k.id] * (0.95 + 0.15 * rnd()), rnd); // alıp üstüne koyar
      }
    }
  }
  if (!n) p.t += dt;
  if (p.t >= p.yaz) {
    const gec = p.yaz ? p.t - p.yaz + GECMIS_ARA : GECMIS_ARA;
    p.yaz = p.t + GECMIS_ARA;
    const tut = Math.exp(-gec / 1500), oyna = 0.28 * Math.sqrt(1 - tut * tut);
    for (const k of KARTLAR) {
      p.heves[k.id] = p.heves[k.id] * tut + oyna * gauss(rnd);
      const g = p.gecmis[k.id], f = enUcuz(p, k.id) ?? g.at(-1);
      if (f === undefined) continue;
      g.push(f);
      if (g.length > GECMIS) g.shift();
    }
  }
  return olay;
}
