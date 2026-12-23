// Denge ölçümü: fiyatlar nereye oturuyor, paketler ve KKG'ler ne kadar eder, farklı oyun tarzları ne kazandırır?
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { KARTLAR, KART, PAKETLER, SABIT_KKG, RUTBELER, sureliKkg, deger } from "./veri.js";
const tohumlu = (t) => () => ((t = (t * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const rnd = tohumlu(11);
const s = M.yeniOyun(0, rnd);
const T = Object.fromEntries(KARTLAR.map((k) => [k.id, { t: 0, n: 0, ilan: 0 }]));
for (let i = 0; i < 1500; i++) { M.adim(s, 10, rnd); for (const k of KARTLAR) { const f = P.enUcuz(s.pazar, k.id); if (f) { T[k.id].t += f; T[k.id].n++; } T[k.id].ilan += s.pazar.ilan[k.id].length / 1500; } }
const ort = (id) => T[id].t / Math.max(1, T[id].n);
for (const r of [0, 1, 2, 3]) {
  const k = KARTLAR.filter((x) => x.rutbe === r).sort((a, b) => a.guc - b.guc);
  console.log(RUTBELER[r].padEnd(7), [k[0], k[k.length >> 1], k.at(-1)].map((x) => `${x.guc}: ${ort(x.id).toFixed(0)}₺ (değer ${deger(x).toFixed(0)}, ${T[x.id].ilan.toFixed(0)} ilan, boş %${(100 - T[x.id].n / 15).toFixed(0)})`).join("  "));
}
const ev = {};
for (const t in PAKETLER) { const y = { paket: { [t]: 4000 }, sayac: { paket: 0 }, kulup: {}, bulunan: [] }; let v = 0; for (let i = 0; i < 4000; i++) for (const k of M.paketAc(y, t, rnd)) v += ort(k.id) * 0.95; ev[t] = v / 4000; console.log("paket", t, "beklenen", ev[t].toFixed(0), "fiyat", PAKETLER[t].fiyat ?? "-"); }
const zengin = { ...s, kulup: Object.fromEntries(KARTLAR.map((k) => [k.id, 9])) };
const maliyet = (k) => { const x = M.kkgDoldur(zengin, k, rnd); return x ? x.reduce((t, id) => t + ort(id), 0) : NaN; };
for (const k of [...SABIT_KKG, sureliKkg([0, 5, 0]), sureliKkg([0, 5, 1]), sureliKkg([0, 5, 2]), sureliKkg([1, 1, 1]), sureliKkg([2, 0, 1])]) console.log("KKG", k.ad, "maliyet", maliyet(k).toFixed(0), "ödül", ev[k.odul].toFixed(0));

function oyna(ad, tarz) {
  const r = tohumlu(5), o = M.yeniOyun(0, r), iz = [];
  for (let t = 5; t <= 3 * 3600; t += 5) {
    M.adim(o, 5, r);
    if (t % 15 === 0) tarz(o, r, t);
    if ([600, 1800, 3600, 7200, 10800].includes(t)) iz.push(`${t / 60}dk ${M.yaz(o.para)}₺ gelir ${M.gelir(o).toFixed(1)}/dk çeşit ${o.bulunan.length} kkg ${o.sayac.kkg}`);
  }
  console.log(`\n${ad}\n  ` + iz.join("\n  "));
}
const temel = (o, r) => {
  while (M.gorevAl(o)); while (M.bedavaAl(o));
  for (const t in o.paket) while (o.paket[t]) M.paketAc(o, t, r);
  M.enIyiDizilim(o);
};
const sat = (o, kalsin) => { for (const id in o.kulup) if (M.adet(o, id) > kalsin && M.ilanlarim(o).length < M.ILAN_YERI) M.ilanKoy(o, id, M.tahmini(o, id)); };
oyna("Paketçi: açar, satar, para yettikçe paket alır", (o, r) => { temel(o, r); sat(o, 0); for (const t of ["sandik", "koli", "kese"]) if (o.para > PAKETLER[t].fiyat * 1.5) M.paketSatinAl(o, t); });
oyna("KKG'ci", (o, r) => { temel(o, r); for (const id of ["sureli", "efsanelik", "ustalik", "kalfalik"]) { const x = M.kkgDoldur(o, M.kkgBul(o, id), r); if (x) M.kkgVer(o, id, x); } sat(o, 1); });
oyna("Al satçı: ortalamanın altını alır, ortalamadan koyar", (o, r) => {
  temel(o, r);
  for (const k of KARTLAR) { const f = P.enUcuz(o.pazar, k.id); if (f && f < o.pazar.ort[k.id] * 0.8 && f < o.para * 0.4) M.enUcuzuAl(o, k.id, f); }
  for (const id in o.kulup) if (M.ilanlarim(o).length < M.ILAN_YERI) M.ilanKoy(o, id, Math.max(M.tahmini(o, id), o.pazar.ort[id]));
});
const b0 = performance.now(); const g = M.yeniOyun(0); M.yetis(g, 8 * 3600e3); console.log("\n8 saat yokluk hesabı", (performance.now() - b0).toFixed(0), "ms, kayıt", (M.kayitYaz(g).length / 1024).toFixed(0), "KB");
