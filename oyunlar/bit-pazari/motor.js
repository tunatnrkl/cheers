// Oyuncunun kuralları: depo, birleştirme, vitrin, müşteriler, sandıklar, seviye, kayıt. Ekrandan bağımsız.
import { TAKIMLAR, PARCALAR, PARCA, KALEMLER, KALEM, HAL_SON, SANDIKLAR, SANDIK_SIRA, TORPIL, MUSTERILER, SOZLER, GOREVLER, hurda } from "./veri.js";
import * as P from "./pazar.js";

export const GECE_SN = 8 * 3600, BEDAVA_TAVAN = 4;
/** Oyuncu yokken vitrin bu hızla kazandırır; tam hız olsa bir gece bütün oyunu geçerdi */
export const YOKKEN = 0.25;
const MODA_SN = 420;

export function yeniOyun(simdi = Date.now(), rnd = Math.random) {
  const s = {
    v: 3, nesil: 0, hamle: 0, t: simdi, para: 60, kasa: 0, sv: 1, xp: 0,
    depo: {}, maliyet: {}, vitrin: {}, takimOdul: {},
    sandik: { karton: 2, ahsap: 0, demir: 0, hazine: 0 }, torpil: 0,
    bedava: 0, bedavaKalan: 60,
    musteri: [{ bekle: 0 }, { bekle: 4 }], sonKim: -1,
    moda: { simdi: 0, sonra: 1, kalan: MODA_SN },
    gorev: 0, sayac: { sandik: 0, bedava: 0, alis: 0, ilan: 0, satis: 0, karli: 0, kar: 0, topla: 0, musteri: 0, birlesim: 0, takas: 0, muzelik: 0 },
    defter: [], gun: { son: "", say: 0 }, ses: true, pazar: P.yeniPazar(rnd),
  };
  for (let i = 0; i < 120; i++) P.pazarAdim(s.pazar, 10, 0, rnd); // pazar oyuncudan önce de vardı
  return s;
}

// ---------- Seviye ----------
export const xpGerek = (sv) => Math.round(14 * 1.33 ** (sv - 1) + 8 * sv);
export const acikTakim = (sv) => TAKIMLAR.filter((t) => t.sv <= sv).length;
export const musteriYeri = (sv) => (sv < 3 ? 2 : sv < 9 ? 3 : 4);
export const ilanYeri = (sv) => Math.min(24, 5 + sv);
const seviyeOdulu = (sv) => (sv % 5 === 0 ? (sv >= 10 ? "hazine" : "demir") : sv >= 9 ? "demir" : sv % 2 && sv > 2 ? "ahsap" : "karton");
/** Biriken puanla atlanan seviyeleri işler; her biri için ödül ve açılanları döndürür. */
export function seviyeBak(s) {
  const o = [];
  while (s.xp >= xpGerek(s.sv)) {
    s.xp -= xpGerek(s.sv);
    const once = s.sv++, odul = seviyeOdulu(s.sv), yeni = [];
    s.sandik[odul]++;
    for (const t of TAKIMLAR) if (t.sv === s.sv) yeni.push(`Yeni takım: ${t.ad}`);
    for (const k of SANDIK_SIRA) if (SANDIKLAR[k].sv === s.sv) yeni.push(`${SANDIKLAR[k].ad} satışta`);
    if (musteriYeri(s.sv) > musteriYeri(once)) { s.musteri.push({ bekle: 2 }); yeni.push("Dükkâna bir müşteri daha sığıyor"); }
    if (ilanYeri(s.sv) > ilanYeri(once)) yeni.push(`${ilanYeri(s.sv)} ilan yeri`);
    o.push({ sv: s.sv, odul, yeni });
  }
  return o;
}

// ---------- Depo ----------
export const adet = (s, id) => s.depo[id] ?? 0;
/** verilen: pazardan alındıysa ödenen para. Kâr hesabı için saklanır. */
function koy(s, id, verilen) {
  s.depo[id] = adet(s, id) + 1;
  if (verilen !== undefined) { const m = (s.maliyet[id] ??= { n: 0, t: 0 }); m.n++; m.t += verilen; }
  if (KALEM[id].c === HAL_SON) s.sayac.muzelik++;
}
/** Bir tane eksiltir; parasını verip aldıkların önce gider. Dönen: { m } ya da null */
function al1(s, id) {
  if (!adet(s, id)) return null;
  if (!--s.depo[id]) delete s.depo[id];
  const m = s.maliyet[id];
  if (!m) return {};
  const pay = m.t / m.n;
  m.t -= pay;
  if (!--m.n) delete s.maliyet[id];
  return { m: pay };
}
export const enUcuz = (s, id) => P.enUcuz(s.pazar, id);
export const alinacak = (s, id) => P.ilanlar(s.pazar, id).find((i) => i.s !== P.BEN)?.f ?? null;
export const tahmini = (s, id) => enUcuz(s, id) ?? P.yuvarla(s.pazar.ort[id]);
export function hurdayaVer(s, id) {
  if (!al1(s, id)) return 0;
  s.para += hurda(KALEM[id]);
  return hurda(KALEM[id]);
}

// ---------- Birleştirme ----------
export const ustu = (id) => (KALEM[id].c < HAL_SON ? `${KALEM[id].p}.${KALEM[id].c + 1}` : null);
export function birlestir(s, id) {
  const u = ustu(id);
  if (!u || adet(s, id) < 3) return null;
  let m;
  for (let i = 0; i < 3; i++) { const x = al1(s, id); if (x.m !== undefined) m = (m ?? 0) + x.m; }
  koy(s, u, m);
  s.sayac.birlesim++;
  s.xp += 2 * KALEM[u].c;
  return u;
}

// ---------- Pazarda oyuncu ----------
/** En ucuz ilanı alır; tavan verilirse ondan pahalısına dokunmaz. Dönen: ödenen fiyat ya da 0 */
export function satinAl(s, id, tavan = Infinity) {
  const x = P.ilanlar(s.pazar, id).find((i) => i.s !== P.BEN);
  if (!x || x.f > tavan || s.para < x.f) return 0;
  P.ilanAl(s.pazar, id, x.n);
  s.para -= x.f;
  s.sayac.alis++;
  koy(s, id, x.f);
  return x.f;
}
/** En ucuz basamaktaki bütün ilanları toplar; para yetmezse yettiği kadarını. */
export function basamakTopla(s, id) {
  const f = alinacak(s, id);
  if (f === null) return { adet: 0, tutar: 0 };
  let n = 0;
  while (satinAl(s, id, f)) n++;
  if (n && !P.ilanlar(s.pazar, id).some((i) => i.f === f && i.s !== P.BEN)) s.sayac.topla++;
  return { adet: n, tutar: n * f, f };
}
export function ilanlarim(s) {
  const o = [];
  for (const k of KALEMLER) for (const x of s.pazar.ilan[k.id]) if (x.s === P.BEN) o.push({ id: k.id, ...x });
  return o.sort((a, b) => b.n - a.n);
}
export function ilanKoy(s, id, fiyat) {
  fiyat = P.yuvarla(fiyat);
  if (!Number.isFinite(fiyat) || fiyat > 1e10 || ilanlarim(s).length >= ilanYeri(s.sv)) return null;
  const x = al1(s, id);
  if (!x) return null;
  s.sayac.ilan++;
  return Object.assign(P.ilanEkle(s.pazar, id, fiyat, P.BEN, 0), x);
}
export function ilanCek(s, id, n) {
  const x = P.ilanSil(s.pazar, id, n);
  if (x) koy(s, id, x.m);
  return !!x;
}

// ---------- Vitrin ----------
export const parcaGeliri = (id, c) => 0.12 * KALEM[`${id}.${c}`].deger ** 0.68; // ₺/dk
/** Takımın hâli: eksik varsa 0, tamsa içindeki en düşük hâl. Gelir bunun bir fazlasıyla çarpılır. */
export const takimHali = (s, t) => Math.min(...TAKIMLAR[t].parca.map(([id]) => s.vitrin[id] ?? 0));
export const takimGeliri = (s, t) => TAKIMLAR[t].parca.reduce((g, [id]) => g + (s.vitrin[id] ? parcaGeliri(id, s.vitrin[id]) : 0), 0) * (1 + takimHali(s, t));
export const gelir = (s) => TAKIMLAR.reduce((g, _, t) => g + takimGeliri(s, t), 0);
export const kasaSiniri = (s) => (gelir(s) * GECE_SN * YOKKEN) / 60;
export function kasaTopla(s) {
  const k = Math.floor(s.kasa);
  s.kasa -= k;
  s.para += k;
  return k;
}
/** Depoda vitrindekinden iyi hâli olan parçalar */
export const vitrinOneri = (s) => PARCALAR.flatMap((p) => {
  for (let c = HAL_SON; c > (s.vitrin[p.id] ?? 0); c--) if (adet(s, `${p.id}.${c}`)) return [`${p.id}.${c}`];
  return [];
});
const TAKIM_ODUL = ["", "ahsap", "demir", "demir", "hazine", "hazine"];
/** Parçayı vitrine çıkarır, eskisi depoya döner. Takım bir üst hâle geçtiyse { takim, hal, odul } döner. */
export function vitrineKoy(s, id) {
  const { p, c, takim } = KALEM[id];
  if (!al1(s, id)) return null;
  const eski = s.vitrin[p];
  if (eski) koy(s, `${p}.${eski}`);
  s.vitrin[p] = c;
  s.xp += eski ? 3 : 6;
  const hal = takimHali(s, takim);
  if (hal <= (s.takimOdul[takim] ?? 0)) return {};
  s.takimOdul[takim] = hal;
  s.sandik[TAKIM_ODUL[hal]]++;
  s.xp += 25 * hal;
  return { takim, hal, odul: TAKIM_ODUL[hal] };
}
export function vitrindenIndir(s, p) {
  if (!s.vitrin[p]) return false;
  koy(s, `${p}.${s.vitrin[p]}`);
  delete s.vitrin[p];
  return true;
}

// ---------- Sandıklar ----------
const HAL_ORT = (o) => o.reduce((t, x, i) => t + x * 3.4 ** i, 0);
const takimAgirlik = (n) => [...Array(n)].map((_, i) => (i === n - 1 && n > 2 ? 1.6 : 1)); // yeni açılan takım biraz sık çıkar
/** Sandığın içinden çıkanların ortalama işe yararlığı; açık takımlara göre değişir */
export function sandikDegeri(s, tip) {
  const S = SANDIKLAR[tip], n = acikTakim(s.sv), a = takimAgirlik(n), top = a.reduce((x, y) => x + y);
  const baz = a.reduce((t, x, i) => t + (x / top) * 4 * 1.9 ** i, 0);
  return S.adet * baz * S.nadir.reduce((t, x, i) => t + x * [1, 2.2, 7, 30][i], 0) * HAL_ORT(S.hal);
}
export const sandikFiyati = (s, tip) => P.yuvarla(sandikDegeri(s, tip) * 1.2);
export const sandikAcik = (s, tip) => SANDIKLAR[tip].sv <= s.sv;
export function sandikAl(s, tip) {
  const f = sandikFiyati(s, tip);
  if (!sandikAcik(s, tip) || s.para < f) return false;
  s.para -= f;
  s.sandik[tip]++;
  return true;
}
/** Bedava kutu başta sık gelir, sonra sekiz dakikada bir */
const bedavaSn = (s) => Math.min(480, 60 + 60 * s.sayac.bedava);
export function bedavaAl(s) {
  if (s.bedava < 1) return false;
  s.bedava--;
  s.sayac.bedava++;
  s.sandik.karton++;
  return true;
}
/** Dönen parçalar gösterim sırasında: en değerlisi sonda. */
export function sandikAc(s, tip, rnd = Math.random) {
  if (!(s.sandik[tip] > 0)) return null;
  s.sandik[tip]--;
  s.sayac.sandik++;
  const S = SANDIKLAR[tip], a = takimAgirlik(acikTakim(s.sv)), top = a.reduce((x, y) => x + y);
  const zar = (o) => { let r = rnd(), n = 0; while (n < o.length - 1 && r >= o[n]) r -= o[n++]; return n; };
  const nadir = Array.from({ length: S.adet }, () => zar(S.nadir));
  if (nadir.every((n) => n < 2) && ++s.torpil >= TORPIL) nadir[0] = 2;
  if (nadir.some((n) => n >= 2)) s.torpil = 0;
  return nadir.map((n) => {
    const t = zar(a.map((x) => x / top)), h = PARCALAR.filter((p) => p.takim === t && p.nadir === n);
    return `${h[Math.floor(rnd() * h.length)].id}.${zar(S.hal) + 1}`;
  }).sort((x, y) => KALEM[x].deger - KALEM[y].deger).map((id) => {
    const p = KALEM[id].p, yeni = !s.vitrin[p] && !KALEMLER.some((k) => k.p === p && adet(s, k.id));
    koy(s, id);
    s.xp += 1 + KALEM[id].nadir;
    return { id, yeni };
  });
}
/** Takas: verilen parçaların toplam değeri hangi sandığa yetiyor? */
export function takasDurum(s, idler) {
  const top = idler.reduce((t, id) => t + KALEM[id].deger, 0);
  const acik = SANDIK_SIRA.filter((t) => sandikAcik(s, t));
  const tip = acik.filter((t) => sandikDegeri(s, t) <= top + 1e-9).at(-1) ?? null, sonra = acik[acik.indexOf(tip) + 1] ?? null;
  return { top, tip, sonra, oran: sonra ? Math.min(1, top / sandikDegeri(s, sonra)) : 1 };
}
export function takasYap(s, idler) {
  const { tip } = takasDurum(s, idler), say = {};
  for (const id of idler) say[id] = (say[id] ?? 0) + 1;
  if (!tip || Object.entries(say).some(([id, n]) => adet(s, id) < n)) return null;
  idler.forEach((id) => al1(s, id));
  s.sandik[tip]++;
  s.sayac.takas++;
  s.xp += 4;
  return tip;
}

// ---------- Müşteriler ----------
const SANDIK_SANS = { karton: 0.66, ahsap: 0.26, demir: 0.07, hazine: 0.01 };
function musteriUret(s, rnd) {
  const acik = SANDIK_SIRA.filter((t) => sandikAcik(s, t));
  let r = rnd() * acik.reduce((t, x) => t + SANDIK_SANS[x], 0), odul = acik[0];
  for (const t of acik) if ((r -= SANDIK_SANS[t]) < 0) { odul = t; break; }
  const hedef = sandikDegeri(s, odul) * (0.75 + 0.5 * rnd()), n = s.sayac.musteri < 2 ? 1 : 1 + Math.floor(rnd() * 2.6);
  const ist = [], takim = Math.floor(rnd() * acikTakim(s.sv));
  for (let i = 0; i < n; i++) {
    const pay = hedef / n;
    const uygun = (k) => k.takim < acikTakim(s.sv) && k.nadir < 3 && k.c < 5 && k.deger <= pay * 1.25 && k.deger >= pay / 3.6 && !ist.some((x) => KALEM[x[0]].p === k.p) && !s.musteri.some((m) => m.ist?.some((x) => x[0] === k.id));
    // Yarısında, dükkânda zaten bulunan bir şeyi isterler
    let h = i === 0 && (s.sayac.musteri < 2 || rnd() < 0.5) ? KALEMLER.filter((k) => adet(s, k.id) && uygun(k)) : [];
    if (!h.length) h = KALEMLER.filter((k) => k.takim === takim && uygun(k));
    if (!h.length) h = KALEMLER.filter(uygun);
    if (!h.length) continue;
    const k = h[Math.floor(rnd() * h.length)], ilk = s.sayac.musteri < 2 && adet(s, k.id); // ilk müşteriler eldekiyle yetinir
    ist.push([k.id, Math.max(1, Math.min(ilk || 3, 3, Math.round(pay / k.deger)))]);
  }
  if (!ist.length) ist.push(["cay.1", 3]);
  const deger = ist.reduce((t, [id, a]) => t + KALEM[id].deger * a, 0);
  let kim;
  do kim = Math.floor(rnd() * MUSTERILER.length); while (kim === s.sonKim || s.musteri.some((m) => m.kim === kim));
  s.sonKim = kim;
  return { kim, ist, odul, para: P.yuvarla(Math.max(deger * 0.35, deger * 1.35 - sandikDegeri(s, odul))), soz: SOZLER[KALEM[ist[0][0]].takim][Math.floor(rnd() * 2)] };
}
export const musteriHazir = (s, m) => !!m.ist && m.ist.every(([id, n]) => adet(s, id) >= n);
export function musteriyeVer(s, i) {
  const m = s.musteri[i];
  if (!m || !musteriHazir(s, m)) return null;
  for (const [id, n] of m.ist) for (let j = 0; j < n; j++) al1(s, id);
  s.para += m.para;
  s.sandik[m.odul]++;
  s.sayac.musteri++;
  s.xp += 6 + 6 * SANDIK_SIRA.indexOf(m.odul);
  s.musteri[i] = { bekle: 5 };
  return m;
}
export function musteriyiGonder(s, i) { if (s.musteri[i]?.ist) s.musteri[i] = { bekle: 40 }; }

/** Bu kalem oyuncunun neyine yarar? [{ tip: "musteri"|"vitrin"|"birlesim", metin }] */
export function neden(s, id) {
  const k = KALEM[id], o = [];
  for (const m of s.musteri) {
    const x = m.ist?.find((y) => y[0] === id);
    if (x && adet(s, id) < x[1]) o.push({ tip: "musteri", metin: `${MUSTERILER[m.kim][0]} bunu istiyor` });
  }
  if (!s.vitrin[k.p]) o.push({ tip: "vitrin", metin: "Vitrininde eksik" });
  if (adet(s, id) === 2 && ustu(id)) o.push({ tip: "birlesim", metin: "Birleştirmeye 1 kaldı" });
  return o;
}

// ---------- Görev ve gün ----------
export function gorevDurum(s) {
  const g = GOREVLER[s.gorev];
  if (!g) return null;
  const n = g.say === "vitrin" ? Object.keys(s.vitrin).length : g.say === "takim" ? Object.keys(s.takimOdul).length : s.sayac[g.say];
  return { ...g, simdi: Math.min(n, g.hedef), tamam: n >= g.hedef };
}
export function gorevAl(s) {
  const g = gorevDurum(s);
  if (!g?.tamam) return null;
  s.gorev++;
  s.sandik[g.odul]++;
  s.xp += 5;
  return g.odul;
}
export const GUNLUK = ["karton", "karton", "ahsap", "karton", "ahsap", "ahsap", "demir"];
export const gunAnahtari = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
/** Günün sandığı. Sıra ara verince sıfırlanmaz. */
export function gunlukAl(s, bugun = gunAnahtari()) {
  if (s.gun.son === bugun) return null;
  const o = GUNLUK[s.gun.say % 7];
  s.gun = { son: bugun, say: s.gun.say + 1 };
  s.sandik[o]++;
  return o;
}

// ---------- Zaman ----------
/** pazarDt: pazarın yürüyeceği süre (uzun yokluklarda dt'den kısa olabilir) */
export function adim(s, dt, rnd = Math.random, pazarDt = dt, hiz = 1) {
  const olay = P.pazarAdim(s.pazar, pazarDt, s.moda.simdi, rnd);
  for (const o of olay) {
    const e = P.eleGecen(o.f);
    s.para += e;
    s.sayac.satis++;
    s.xp += 1;
    if (o.m != null) { o.kar = Math.round(e - o.m); s.sayac.kar += o.kar; if (o.kar > 0) s.sayac.karli++; }
    s.defter.unshift({ id: o.id, f: o.f, kar: o.kar, t: Math.round(s.pazar.t) });
    s.defter.length = Math.min(30, s.defter.length);
  }
  s.kasa = Math.min(Math.max(s.kasa, kasaSiniri(s)), s.kasa + (gelir(s) * dt * hiz) / 60);
  if (s.bedava < BEDAVA_TAVAN && (s.bedavaKalan -= dt) <= 0) { s.bedava++; s.bedavaKalan = bedavaSn(s); }
  s.musteri.forEach((m, i) => {
    if (m.ist || !s.sayac.sandik || (m.bekle -= dt) > 0) return;
    s.musteri[i] = musteriUret(s, rnd);
    olay.push({ tip: "musteri", i });
  });
  if ((s.moda.kalan -= dt) <= 0) {
    const n = acikTakim(s.sv);
    let y = Math.floor(rnd() * n);
    if (y === s.moda.sonra) y = (y + 1) % n;
    s.moda = { simdi: s.moda.sonra, sonra: y, kalan: Math.max(1, s.moda.kalan + MODA_SN) };
    olay.push({ tip: "moda" });
  }
  return olay;
}
/** Oyun kapalıyken: vitrin 8 saate kadar kazanır, pazar en çok 90 dakikalık alışveriş yapar. */
export function yetis(s, simdi, rnd = Math.random) {
  const gecen = Math.max(0, (simdi - s.t) / 1000);
  s.t = Math.max(s.t, simdi);
  const sure = Math.min(gecen, GECE_SN), pz = Math.min(sure, 5400), n = Math.ceil(pz / 10);
  const kasa = s.kasa, bedava = s.bedava, satis = [];
  for (let i = 0; i < n; i++) for (const o of adim(s, sure / n, rnd, pz / n, YOKKEN)) if (o.tip === "satildi") satis.push(o);
  return { gecen, sure, satis, satisTutar: satis.reduce((t, o) => t + P.eleGecen(o.f), 0), vitrin: s.kasa - kasa, bedava: s.bedava - bedava };
}

// ---------- Kayıt ----------
/** kisa: grafik geçmişi olmadan (buluta giden kayıt) */
export function kayitYaz(s, kisa) {
  const p = s.pazar, ilan = {};
  for (const id in p.ilan) ilan[id] = p.ilan[id].map((x) => [x.f, x.s, Math.round(x.b), x.n, ...(x.m === undefined ? [] : [+x.m.toFixed(2)])]);
  const kis = (o, h) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(h)]));
  return JSON.stringify({ ...s, pazar: { ...p, ilan, ...(kisa && { gecmis: {} }), ort: kis(p.ort, 1), heves: kis(p.heves, 3) } });
}
export function kayitOku(metin) {
  let o;
  try { o = typeof metin === "string" ? JSON.parse(metin) : metin; } catch { return null; }
  if (o?.v !== 3 || !o.pazar?.ilan) return null;
  const s = yeniOyun(+o.t || Date.now()), sayi = (x, y) => (Number.isFinite(x) && x >= 0 ? x : y);
  for (const k of ["nesil", "hamle", "para", "kasa", "xp", "torpil", "bedava", "bedavaKalan", "gorev"]) s[k] = sayi(o[k], s[k]);
  s.sv = Math.max(1, sayi(o.sv, 1) | 0);
  for (const g of ["sandik", "sayac"]) for (const k in s[g]) s[g][k] = Number.isFinite(o[g]?.[k]) ? o[g][k] : g === "sandik" ? 0 : s[g][k];
  for (const id in o.depo ?? {}) if (KALEM[id] && o.depo[id] > 0) s.depo[id] = o.depo[id] | 0;
  for (const id in o.maliyet ?? {}) if (s.depo[id] && o.maliyet[id]?.n > 0 && Number.isFinite(o.maliyet[id].t)) s.maliyet[id] = o.maliyet[id];
  for (const p in o.vitrin ?? {}) if (PARCA[p] && KALEM[`${p}.${o.vitrin[p]}`]) s.vitrin[p] = o.vitrin[p];
  for (const t in o.takimOdul ?? {}) if (TAKIMLAR[t] && o.takimOdul[t] > 0) s.takimOdul[t] = o.takimOdul[t];
  s.musteri = [...Array(musteriYeri(s.sv))].map((_, i) => {
    const m = o.musteri?.[i];
    return MUSTERILER[m?.kim] && SANDIKLAR[m.odul] && Array.isArray(m.ist) && m.ist.every(([id, n]) => KALEM[id] && n > 0) ? m : { bekle: sayi(m?.bekle, 2) };
  });
  if (TAKIMLAR[o.moda?.simdi] && TAKIMLAR[o.moda?.sonra] && Number.isFinite(o.moda.kalan)) s.moda = o.moda;
  if (typeof o.gun?.son === "string") s.gun = { son: o.gun.son, say: sayi(o.gun.say, 0) };
  s.defter = (o.defter ?? []).filter((d) => KALEM[d?.id]);
  s.ses = o.ses !== false;
  const p = s.pazar, q = o.pazar;
  p.t = sayi(q.t, p.t); p.no = sayi(q.no, p.no); p.yaz = sayi(q.yaz, p.yaz);
  for (const x of PARCALAR) if (Number.isFinite(q.heves?.[x.id])) p.heves[x.id] = q.heves[x.id];
  for (const k of KALEMLER) {
    if (!Array.isArray(q.ilan[k.id])) { for (const x of p.ilan[k.id]) x.b = p.t + 300; continue; }
    p.ilan[k.id] = q.ilan[k.id].map(([f, sa, b, n, m]) => ({ f, s: sa, b, n, ...(m === undefined ? {} : { m }) })).filter((x) => x.f > 0);
    p.ort[k.id] = sayi(q.ort?.[k.id], p.ort[k.id]) || 1;
    p.satis[k.id] = q.satis?.[k.id] ?? [];
    p.gecmis[k.id] = q.gecmis?.[k.id] ?? [];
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
