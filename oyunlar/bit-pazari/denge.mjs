// Denge ölçümü: fiyatlar nereye oturuyor, düzenli oynayan biri ne hızda ilerliyor?  node denge.mjs [saat]
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { MALLAR, MAL, URUNLER, RUTBE, SANDIK_SIRA, kurFiyat } from "./veri.js";
const tohumlu = (t) => () => ((t = (t * 1664525 + 1013904223) >>> 0) / 2 ** 32);
{
  const r = tohumlu(3), s = M.yeniOyun(0, r), T = {};
  for (let i = 0; i < 400; i++) { P.pazarAdim(s.pazar, 10, r); for (const m of MALLAR) (T[m.id] ??= []).push((P.enUcuz(s.pazar, m.id) ?? NaN) / m.deger); }
  console.log("en ucuz ilan / değer:", MALLAR.map((m) => { const L = T[m.id].filter((x) => x); return `${m.id} ${(L.reduce((a, b) => a + b, 0) / L.length).toFixed(2)}(${s.pazar.ilan[m.id].length})`; }).join(" "));
  console.log("kurulum:", URUNLER.map((m) => `${m.id} ${M.yaz(m.deger)}₺→${M.yaz(kurFiyat(m))}₺`).join(" "));
  console.log("sandık:", SANDIK_SIRA.map((t) => `${t} ${M.yaz(M.sandikFiyati(t))}`).join(" "));
}
function oyna(ad, { fabrika, ticaret, ara = 15 }) {
  const r = tohumlu(7), s = M.yeniOyun(0, r), iz = [];
  for (let t = 5; t <= (+process.argv[2] || 3) * 3600; t += 5) {
    M.adim(s, 5, r); M.dersBak(s);
    if (t % ara) continue;
    s.siparis.forEach((x, i) => x.id && M.siparisVer(s, i));
    if (s.ders === 0) M.basamakTopla(s, "cay");
    const U = URUNLER.filter((m) => M.acik(s, m));
    if (ticaret) for (const m of U) { const f = M.alinacak(s, m.id); if (f && f < s.pazar.ort[m.id] * 0.75) M.satinAl(s, m.id, f); }
    if (fabrika) {
      const h = [...U].reverse().find((m) => !s.fab[m.id] && m.bolum >= s.rutbe - 1 && kurFiyat(m) + 3 * m.deger * !s.bilgi[m.id] < s.para * 0.85);
      if (h) { while (!s.bilgi[h.id] && M.adet(s, h.id) < 3 && M.satinAl(s, h.id)); M.ogren(s, h.id); M.fabrikaYap(s, h.id); }
      for (const id in s.fab) {
        if (s.fab[id].sv < 2) M.malzemeAl(s, id, 6);
        const f = M.fabrikaFiyat(s, id);
        if (f && f < s.para * (s.fab[id].sv < 3 ? 0.7 : 0.12)) M.fabrikaYap(s, id);
      }
    }
    for (const id in s.depo) if (MAL[id].tip !== "ham") { if (M.benimIlan(s, id).length) M.ilanCek(s, id); M.ilanKoy(s, id, Math.max(M.tahmini(s, id), Math.ceil(M.maliyeti(s, id) * 1.12)), 6); }
    const y = M.rutbeBak(s);
    if (y) iz.push(`${RUTBE[y.rutbe]} ${(t / 60).toFixed(0)}dk (${M.yaz(s.para)}₺, ${Object.keys(s.fab).length} fab)`);
  }
  console.log(`\n${ad}\n  ${iz.join(", ")}\n  son: para ${M.yaz(s.para)} kâr ${M.yaz(s.kar)} servet ${M.yaz(M.servet(s))} satış ${s.sayac.satis} fab ${Object.entries(s.fab).map(([k, f]) => k + f.sv).join(",")} borç ${s.sayac.borc}`);
}
oyna("Yalnız al sat", { ticaret: true });
oyna("Fabrikacı", { fabrika: true });
oyna("Fabrika + al sat", { fabrika: true, ticaret: true });
oyna("Arada bakan", { fabrika: true, ara: 120 });
const g = M.yeniOyun(0); g.bilgi.cay = 1; g.fab.cay = { sv: 3, i: 0, m: null }; const b = performance.now(), y = M.yetis(g, 8 * 3600e3);
console.log("\n8 saat yokluk", (performance.now() - b).toFixed(0), "ms", JSON.stringify(y), "kayıt KB", (M.kayitYaz(g).length / 1024).toFixed(0));
