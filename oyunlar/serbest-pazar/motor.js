// Oyuncunun kuralları: kulüp, ilanlar, tezgâh geliri, KKG, paketler, kayıt. Ekrandan bağımsız.
import { KARTLAR, KART, CARSI, MESLEKLER, MEMLEKETLER, RUTBELER, PAKETLER, SABIT_KKG, KKG_SURE, KKG_HAK, sureliKkg, GOREVLER, deger, bozdur } from "./veri.js";
import * as P from "./pazar.js";

export const BEDAVA_SN = 600, BEDAVA_TAVAN = 4, GECE_SN = 8 * 3600;
export const ILAN_YERI = 20;

const kkgUret = (rnd, zengin = 0) => {
  const tur = Math.floor(rnd() * 2.5), kademe = Math.min(2, Math.floor(rnd() * (1.4 + Math.min(1.6, zengin))));
  return [tur, tur === 0 ? Math.floor(rnd() * 9) : tur === 1 ? Math.floor(rnd() * 5) : 0, kademe];
};

export function yeniOyun(simdi = Date.now(), rnd = Math.random) {
  const s = {
    v: 2, nesil: 0, hamle: 0, t: simdi, para: 100, kazanc: 0,
    kulup: {}, bulunan: [], kadro: Array(8).fill(null),
    paket: { kese: 2, koli: 0, sandik: 0, kalfa: 0, usta: 0, efsane: 0 },
    bedava: 0, bedavaKalan: BEDAVA_SN,
    kkg: { simdi: kkgUret(rnd), sonra: kkgUret(rnd), kalan: KKG_SURE, hak: KKG_HAK },
    gorev: 0, sayac: { paket: 0, ilan: 0, alis: 0, satis: 0, kkg: 0, sureli: 0, topla: 0 },
    defter: [], ses: true, pazar: P.yeniPazar(rnd),
  };
  for (let i = 0; i < 120; i++) P.pazarAdim(s.pazar, 10, istek(s), rnd); // pazar oyuncudan önce de vardı
  return s;
}

// ---------- Kulüp ----------
export const adet = (s, id) => s.kulup[id] ?? 0;
function ver(s, id) {
  s.kulup[id] = adet(s, id) + 1;
  if (s.bulunan.includes(id)) return false;
  s.bulunan.push(id);
  return true;
}
function eksilt(s, id) {
  if (!adet(s, id)) return false;
  if (!--s.kulup[id]) delete s.kulup[id];
  return true;
}
/** Oyuncunun alabileceği en ucuz ilan (kendi ilanları hariç) */
export const alinacak = (s, id) => P.ilanlar(s.pazar, id).find((i) => i.s !== P.BEN)?.f ?? null;
export const tahmini = (s, id) => P.enUcuz(s.pazar, id) ?? P.yuvarla(s.pazar.ort[id]);
export function bozdurKart(s, id) {
  if (!eksilt(s, id)) return 0;
  s.para += bozdur(KART[id]);
  return bozdur(KART[id]);
}

// ---------- Pazarda oyuncu ----------
/** En ucuz ilanı alır; tavan verilirse ondan pahalısına dokunmaz. Dönen: ödenen fiyat ya da 0 */
export function enUcuzuAl(s, id, tavan = Infinity) {
  const x = P.ilanlar(s.pazar, id).find((i) => i.s !== P.BEN);
  if (!x || x.f > tavan || s.para < x.f) return 0;
  P.ilanAl(s.pazar, id, x.n);
  s.para -= x.f;
  s.sayac.alis++;
  ver(s, id);
  return x.f;
}
/** En ucuz basamaktaki bütün ilanları toplar; para yetmezse yettiği kadarını. */
export function basamakTopla(s, id) {
  const f = alinacak(s, id);
  if (f === null) return { adet: 0, tutar: 0 };
  let n = 0;
  while (enUcuzuAl(s, id, f)) n++;
  if (n && !P.ilanlar(s.pazar, id).some((i) => i.f === f && i.s !== P.BEN)) s.sayac.topla++;
  return { adet: n, tutar: n * f, f };
}
export function ilanlarim(s) {
  const o = [];
  for (const k of KARTLAR) for (const x of s.pazar.ilan[k.id]) if (x.s === P.BEN) o.push({ id: k.id, f: x.f, n: x.n });
  return o.sort((a, b) => b.n - a.n);
}
export function ilanKoy(s, id, fiyat) {
  fiyat = P.yuvarla(fiyat);
  if (!Number.isFinite(fiyat) || fiyat > 1e9 || ilanlarim(s).length >= ILAN_YERI || !eksilt(s, id)) return null;
  s.sayac.ilan++;
  return P.ilanEkle(s.pazar, id, fiyat, P.BEN, 0);
}
export function ilanCek(s, id, n) {
  if (!P.ilanSil(s.pazar, id, n)) return false;
  s.kulup[id] = adet(s, id) + 1;
  return true;
}

// ---------- Tezgâhlar ----------
export const calisabilir = (yer, id) => KART[id].meslek === yer || KART[id].meslek === CARSI;
export const kartGeliri = (k) => 0.12 * deger(k) ** 0.62; // ₺/dk
/** Aynı memleketten her arkadaş +%10 */
export const kimya = (kadro, yer) => kadro.filter((id, i) => id && i !== yer && KART[id].memleket === KART[kadro[yer]].memleket).length * 0.1;
export const yerGeliri = (kadro, yer) => (kadro[yer] ? kartGeliri(KART[kadro[yer]]) * (1 + kimya(kadro, yer)) : 0);
export const gelir = (s, kadro = s.kadro) => kadro.reduce((t, _, i) => t + yerGeliri(kadro, i), 0);
export function yerlestir(s, yer, id) {
  if (id && (!calisabilir(yer, id) || !eksilt(s, id))) return false;
  if (s.kadro[yer]) s.kulup[s.kadro[yer]] = adet(s, s.kadro[yer]) + 1;
  s.kadro[yer] = id;
  return true;
}
/** Eldeki kartlarla geliri en yüksek dizilimi arar. */
export function enIyiDizilim(s) {
  const el = { ...s.kulup };
  for (const id of s.kadro) if (id) el[id] = (el[id] ?? 0) + 1;
  const yeni = Array(8).fill(null);
  // y yerine en çok kazandıran kartı koyar
  const doldur = (y, uygun) => {
    if (yeni[y]) el[yeni[y]]++;
    let en = yeni[y], enG = en ? gelir(s, yeni) : 0;
    for (const id in el) {
      if (!el[id] || !uygun(KART[id])) continue;
      yeni[y] = id;
      const g = gelir(s, yeni);
      if (g > enG + 1e-9) { enG = g; en = id; }
    }
    yeni[y] = en;
    if (en) el[en]--;
  };
  for (let tur = 0; tur < 3; tur++) for (let y = 0; y < 8; y++) doldur(y, (k) => k.meslek === y);
  // Çarşı esnafı her yere uyar: her birini toplamı en çok artıran yere koy
  const carsi = Object.keys(el).filter((id) => KART[id].meslek === CARSI).sort((a, b) => KART[b].guc - KART[a].guc);
  for (const id of carsi)
    while (el[id]) {
      let en = -1, enG = gelir(s, yeni);
      for (let y = 0; y < 8; y++) {
        const eski = yeni[y];
        yeni[y] = id;
        const g = gelir(s, yeni);
        if (g > enG + 1e-9) { enG = g; en = y; }
        yeni[y] = eski;
      }
      if (en < 0) break;
      if (yeni[en]) el[yeni[en]]++;
      yeni[en] = id;
      el[id]--;
    }
  if (gelir(s, yeni) <= gelir(s) + 1e-9) return false;
  for (let y = 0; y < 8; y++) yerlestir(s, y, null);
  yeni.forEach((id, y) => id && yerlestir(s, y, id));
  return true;
}

// ---------- KKG ----------
export const sureli = (s) => sureliKkg(s.kkg.simdi);
export const siradaki = (s) => sureliKkg(s.kkg.sonra);
export const kkgBul = (s, id) => (id === "sureli" ? sureli(s) : SABIT_KKG.find((k) => k.id === id));
export const kkgAnahtar = (s, id) => (id === "sureli" ? `sureli:${s.kkg.simdi}:${Math.round(s.kkg.bas ?? 0)}` : id);
const uyar = (r, k) => (r.tip === "rutbe" ? k.rutbe === r.x : r.tip === "meslek" ? k.meslek === r.x : r.tip === "memleket" ? k.memleket === r.x : true);
const ortGuc = (kkg) => kkg.kural.find((r) => r.tip === "guc")?.min ?? 0;

/** Süreli KKG'yi yapan botların aradığı kartlar */
let istekAnahtar = "", istekListe = [];
function istek(s) {
  const a = String(s.kkg.simdi);
  if (a !== istekAnahtar) {
    const k = sureli(s), g = ortGuc(k);
    istekAnahtar = a;
    istekListe = KARTLAR.filter((x) => k.kural.every((r) => uyar(r, x)) && Math.abs(x.guc - g) <= 9);
  }
  return istekListe;
}

/** Kuralların durumu: [{ metin, simdi, hedef, tamam }] */
export function kkgDurum(kkg, idler) {
  const ks = idler.filter(Boolean).map((id) => KART[id]);
  const o = kkg.kural.map((r) => {
    if (r.tip === "rutbe") return { metin: `Hepsi ${RUTBELER[r.x].toLocaleLowerCase("tr")}`, simdi: ks.filter((k) => k.rutbe === r.x).length, hedef: kkg.n };
    if (r.tip === "meslek") return { metin: `En az ${r.min} ${MESLEKLER[r.x].toLocaleLowerCase("tr")} esnafı`, simdi: ks.filter((k) => k.meslek === r.x).length, hedef: r.min };
    if (r.tip === "memleket") return { metin: `En az ${r.min} ${MEMLEKETLER[r.x]} esnafı`, simdi: ks.filter((k) => k.memleket === r.x).length, hedef: r.min };
    if (r.tip === "cesit") return { metin: `En az ${r.min} farklı meslek`, simdi: new Set(ks.map((k) => k.meslek)).size, hedef: r.min };
    return { metin: `Ortalama güç en az ${r.min}`, simdi: ks.length ? Math.floor(ks.reduce((t, k) => t + k.guc, 0) / ks.length) : 0, hedef: r.min };
  });
  o.unshift({ metin: `${kkg.n} kart`, simdi: ks.length, hedef: kkg.n });
  return o.map((x) => ({ ...x, tamam: x.simdi >= x.hedef }));
}
export const kkgTamam = (kkg, idler) => kkgDurum(kkg, idler).every((d) => d.tamam);

/** Boş bir yere konabilecek, kadroyu tamamlanabilir tutan kart mı? */
export function yereUyar(kkg, idler, id, esneklik = 4) {
  const ks = idler.filter(Boolean).map((x) => KART[x]), k = KART[id], bos = kkg.n - ks.length;
  for (const r of kkg.kural) {
    if (r.tip === "rutbe" && k.rutbe !== r.x) return false;
    if (r.tip === "guc") {
      // Kalan yerlerin ortalaması; son yerlere gelindikçe kesinleşir
      if (k.guc < Math.ceil((r.min * kkg.n - ks.reduce((t, x) => t + x.guc, 0)) / bos) - (bos > 1 ? esneklik : 0)) return false;
    }
    if (r.tip === "meslek" || r.tip === "memleket") { const eksik = r.min - ks.filter((x) => uyar(r, x)).length; if (eksik >= bos && !uyar(r, k)) return false; }
    if (r.tip === "cesit") { const v = new Set(ks.map((x) => x.meslek)); if (r.min - v.size >= bos && v.has(k.meslek)) return false; }
  }
  return true;
}
/** Kulüpteki boştaki kartlarla KKG'yi en ucuza doldurmayı dener. Olmuyorsa null. */
export function kkgDoldur(s, kkg, rnd = Math.random) {
  const havuz = [];
  for (const id in s.kulup) for (let i = 0; i < Math.min(s.kulup[id], kkg.n); i++) havuz.push({ id, m: tahmini(s, id) * (i === s.kulup[id] - 1 ? 1.2 : 1) });
  havuz.sort((a, b) => a.m - b.m);
  let en = null, enM = Infinity;
  for (let d = 0; d < 60; d++) {
    const sec = [], kul = new Set();
    let m = 0;
    while (sec.length < kkg.n) {
      const i = havuz.findIndex((h, j) => !kul.has(j) && (d === 0 || rnd() < 0.75) && yereUyar(kkg, sec, h.id, d % 6));
      if (i < 0) break;
      kul.add(i); sec.push(havuz[i].id); m += havuz[i].m;
    }
    if (!kkgTamam(kkg, sec)) continue;
    // Tek tek daha ucuz karta değişmeyi dene
    const yer = [...kul];
    for (let j = 0; j < kkg.n; j++)
      for (let i = 0; i < havuz.length && havuz[i].m < havuz[yer[j]].m; i++) {
        if (yer.includes(i)) continue;
        const dene = sec.with(j, havuz[i].id);
        if (kkgTamam(kkg, dene)) { m += havuz[i].m - havuz[yer[j]].m; sec[j] = havuz[i].id; yer[j] = i; break; }
      }
    if (m < enM) { en = sec; enM = m; }
  }
  return en;
}
export function kkgVer(s, id, idler) {
  const kkg = kkgBul(s, id);
  if (!kkg || !kkgTamam(kkg, idler) || idler.length !== kkg.n || (id === "sureli" && s.kkg.hak < 1)) return null;
  const say = {};
  for (const x of idler) say[x] = (say[x] ?? 0) + 1;
  for (const x in say) if (adet(s, x) < say[x]) return null;
  idler.forEach((x) => eksilt(s, x));
  s.paket[kkg.odul]++;
  s.sayac.kkg++;
  if (id === "sureli") { s.kkg.hak--; s.sayac.sureli++; }
  return kkg.odul;
}

// ---------- Paketler ----------
export function paketSatinAl(s, tip) {
  const f = PAKETLER[tip].fiyat;
  if (!f || s.para < f) return false;
  s.para -= f;
  s.paket[tip]++;
  return true;
}
export function bedavaAl(s) {
  if (s.bedava < 1) return false;
  s.bedava--;
  s.paket.kese++;
  return true;
}
/** Dönen kartlar gösterim sırasında: en güçlüsü sonda. */
export function paketAc(s, tip, rnd = Math.random) {
  if (!(s.paket[tip] > 0)) return null;
  s.paket[tip]--;
  s.sayac.paket++;
  return Array.from({ length: PAKETLER[tip].kart }, () => {
    let r = rnd(), n = 0;
    while (n < 3 && r >= PAKETLER[tip].oran[n]) r -= PAKETLER[tip].oran[n++];
    const h = KARTLAR.filter((k) => k.rutbe === n);
    let x = rnd() * h.reduce((t, k) => t + k.bolluk, 0);
    return (h.find((k) => (x -= k.bolluk) < 0) ?? h[0]).id;
  }).sort((a, b) => KART[a].guc - KART[b].guc).map((id) => ({ id, yeni: ver(s, id) }));
}

// ---------- Görevler ----------
export function gorevDurum(s) {
  const g = GOREVLER[s.gorev];
  if (!g) return null;
  const n = g.say === "kadro" ? s.kadro.filter(Boolean).length : g.say === "cesit" ? s.bulunan.length : g.say === "efsane" ? s.bulunan.filter((id) => KART[id].rutbe === 3).length : s.sayac[g.say];
  return { ...g, simdi: Math.min(n, g.hedef), tamam: n >= g.hedef };
}
export function gorevAl(s) {
  const g = gorevDurum(s);
  if (!g?.tamam) return null;
  s.gorev++;
  s.paket[g.odul]++;
  return g.odul;
}

// ---------- Zaman ----------
/** pazarDt: pazarın yürüyeceği süre (uzun yokluklarda dt'den kısa olabilir) */
export function adim(s, dt, rnd = Math.random, pazarDt = dt) {
  const olay = P.pazarAdim(s.pazar, pazarDt, istek(s), rnd);
  for (const o of olay) {
    s.para += eleKazanc(s, o);
    s.sayac.satis++;
  }
  const g = (gelir(s) * dt) / 60;
  s.para += g;
  s.kazanc += g;
  if (s.bedava < BEDAVA_TAVAN && (s.bedavaKalan -= dt) <= 0) { s.bedava++; s.bedavaKalan += BEDAVA_SN; }
  if ((s.kkg.kalan -= dt) <= 0) {
    s.kkg = { simdi: s.kkg.sonra, sonra: kkgUret(rnd, Math.log10(1 + gelir(s)) - 0.5), kalan: Math.max(1, s.kkg.kalan + KKG_SURE), hak: KKG_HAK, bas: s.pazar.t };
    olay.push({ tip: "kkg" });
  }
  return olay;
}
function eleKazanc(s, o) {
  const e = P.eleGecen(o.f);
  s.kazanc += e;
  s.defter.unshift({ id: o.id, f: o.f, t: Math.round(s.pazar.t) });
  s.defter.length = Math.min(30, s.defter.length);
  return e;
}
/** Oyun kapalıyken: tezgâhlar 8 saate kadar kazanır, pazar en çok 90 dakikalık alışveriş yapar. */
export function yetis(s, simdi, rnd = Math.random) {
  const gecen = Math.max(0, (simdi - s.t) / 1000);
  s.t = Math.max(s.t, simdi);
  const sure = Math.min(gecen, GECE_SN), pz = Math.min(sure, 5400), n = Math.ceil(pz / 10);
  const once = s.para, bedava = s.bedava, satis = [];
  for (let i = 0; i < n; i++) for (const o of adim(s, sure / n, rnd, pz / n)) if (o.tip === "satildi") satis.push(o);
  const satisTutar = satis.reduce((t, o) => t + P.eleGecen(o.f), 0);
  return { gecen, sure, satis, satisTutar, tezgah: s.para - once - satisTutar, bedava: s.bedava - bedava };
}

// ---------- Kayıt ----------
/** kisa: grafik geçmişi olmadan (buluta giden kayıt) */
export function kayitYaz(s, kisa) {
  const p = s.pazar, ilan = {};
  for (const id in p.ilan) ilan[id] = p.ilan[id].map((x) => [x.f, x.s, Math.round(x.b), x.n]);
  const kis = (o, h) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(h)]));
  return JSON.stringify({ ...s, pazar: { ...p, ilan, ...(kisa && { gecmis: {} }), ort: kis(p.ort, 1), heves: kis(p.heves, 3) } });
}
export function kayitOku(metin) {
  let o;
  try { o = typeof metin === "string" ? JSON.parse(metin) : metin; } catch { return null; }
  if (o?.v !== 2 || !o.pazar?.ilan) return null;
  const s = yeniOyun(+o.t || Date.now()), sayi = (x, y) => (Number.isFinite(x) && x >= 0 ? x : y);
  for (const k of ["nesil", "hamle", "para", "kazanc", "bedava", "bedavaKalan", "gorev"]) s[k] = sayi(o[k], s[k]);
  for (const g of ["paket", "sayac"]) for (const k in s[g]) s[g][k] = sayi(o[g]?.[k], g === "paket" ? 0 : s[g][k]);
  for (const id in o.kulup ?? {}) if (KART[id] && o.kulup[id] > 0) s.kulup[id] = o.kulup[id] | 0;
  s.bulunan = (o.bulunan ?? []).filter((id) => KART[id]);
  s.kadro = s.kadro.map((_, i) => (KART[o.kadro?.[i]] && calisabilir(i, o.kadro[i]) ? o.kadro[i] : null));
  if (Array.isArray(o.kkg?.simdi) && Array.isArray(o.kkg?.sonra)) s.kkg = o.kkg;
  s.defter = (o.defter ?? []).filter((d) => KART[d?.id]);
  s.ses = o.ses !== false;
  const p = s.pazar, q = o.pazar;
  p.t = sayi(q.t, p.t); p.no = sayi(q.no, p.no); p.yaz = sayi(q.yaz, p.yaz);
  for (const k of KARTLAR) {
    if (!Array.isArray(q.ilan[k.id])) { for (const x of p.ilan[k.id]) x.b = p.t + 300; continue; }
    p.ilan[k.id] = q.ilan[k.id].map(([f, sa, b, n]) => ({ f, s: sa, b, n })).filter((x) => x.f > 0);
    p.ort[k.id] = sayi(q.ort?.[k.id], p.ort[k.id]) || 1;
    p.heves[k.id] = Number.isFinite(q.heves?.[k.id]) ? q.heves[k.id] : 0;
    p.satis[k.id] = q.satis?.[k.id] ?? [];
    p.gecmis[k.id] = q.gecmis?.[k.id] ?? [];
  }
  return s;
}

// ---------- Yazım ----------
export function yaz(n) {
  n = Math.floor(n + 1e-9);
  if (n < 1e6) return String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const [b, ek] = n < 1e9 ? [1e6, " mn"] : [1e9, " mr"], x = n / b, k = x < 10 ? 100 : x < 100 ? 10 : 1;
  return (Math.floor(x * k) / k).toString().replace(".", ",") + ek;
}
