// Denge ölçümü: fiyatlar nereye oturuyor, düzenli oynayan biri ne hızda ilerliyor?  node denge.mjs [saat]
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { KALEMLER, KALEM, SANDIKLAR, SANDIK_SIRA, PARCALAR, TAKIMLAR, HAL } from "./veri.js";
const tohumlu = (t) => () => ((t = (t * 1664525 + 1013904223) >>> 0) / 2 ** 32);
{
  const rnd = tohumlu(11), s = M.yeniOyun(0, rnd), T = {};
  for (const k of KALEMLER) T[k.id] = { t: 0, n: 0, l: 0 };
  s.moda.kalan = 1e9;
  for (let i = 0; i < 800; i++) { P.pazarAdim(s.pazar, 10, 7, rnd); for (const k of KALEMLER) { const f = P.enUcuz(s.pazar, k.id); if (f) { T[k.id].t += f / k.deger; T[k.id].n++; } T[k.id].l += s.pazar.ilan[k.id].length / 800; } }
  console.log("en ucuz ilan / işe yararlık (ilan sayısı), hâle göre:");
  for (const p of ["cay", "cezve", "kostek", "semaver", "gramofon", "sikke", "tac"]) console.log(" ", p.padEnd(9), [1, 2, 3, 4, 5].map((c) => { const x = T[`${p}.${c}`]; return `${HAL[c]} ${KALEM[`${p}.${c}`].deger.toFixed(0)}: ${(x.t / Math.max(1, x.n)).toFixed(2)} (${x.l.toFixed(0)})`; }).join("  "));
}
function oyna(ad, { ticaret, musteriAl }) {
  const r = tohumlu(5), o = M.yeniOyun(0, r), iz = [];
  let sv = 1;
  const saat = +(process.argv[2] ?? 3);
  for (let t = 5; t <= saat * 3600; t += 5) {
    M.adim(o, 5, r);
    if (t % 15) continue;
    M.kasaTopla(o);
    while (M.gorevAl(o)); while (M.bedavaAl(o));
    for (const k of SANDIK_SIRA) while (o.sandik[k]) M.sandikAc(o, k, r);
    for (const id of M.vitrinOneri(o)) M.vitrineKoy(o, id);
    o.musteri.forEach((m, i) => {
      if (!m.ist) return;
      if (musteriAl && !M.musteriHazir(o, m)) {
        let tut = 0; const al = [];
        for (const [id, n] of m.ist) for (let j = M.adet(o, id); j < n; j++) { tut += M.tahmini(o, id) * 1.1; al.push(id); }
        if (tut < o.para * 0.8 && tut < m.para + M.sandikDegeri(o, m.odul) * 0.8) al.forEach((id) => M.satinAl(o, id));
      }
      if (M.musteriHazir(o, m)) M.musteriyeVer(o, i); else if (r() < 0.03) M.musteriyiGonder(o, i);
    });
    const lazim = new Set(o.musteri.flatMap((m) => (m.ist ?? []).map((x) => x[0])));
    for (const k of KALEMLER) while (M.adet(o, k.id) >= 3 && !lazim.has(k.id)) if (!M.birlestir(o, k.id)) break;
    if (ticaret) for (const k of KALEMLER) if (k.takim < M.acikTakim(o.sv)) { const f = M.alinacak(o, k.id); if (f && f < o.pazar.ort[k.id] * 0.65 && f > 8 && f < o.para * 0.5) M.satinAl(o, k.id, f); }
    for (const p of PARCALAR) if (!o.vitrin[p.id] && p.takim < M.acikTakim(o.sv)) { const f = M.alinacak(o, `${p.id}.1`); if (f && f < o.para * 0.6) M.satinAl(o, `${p.id}.1`); }
    if (t % 60 === 0) for (const id in o.depo) if (!lazim.has(id) && r() < 0.35) M.ilanKoy(o, id, M.tahmini(o, id));
    for (const k of [...SANDIK_SIRA].reverse()) if (M.sandikAcik(o, k) && M.sandikFiyati(o, k) < o.para * 0.35) { M.sandikAl(o, k); break; }
    for (const x of M.seviyeBak(o)) if ([2, 3, 5, 8, 11, 15, 20, 25].includes(x.sv)) iz.push(`sv${x.sv} ${(t / 60).toFixed(0)}dk (para ${M.yaz(o.para)}, gelir ${M.gelir(o).toFixed(0)}/dk, takım ${Object.keys(o.takimOdul).length}, sandık ${o.sayac.sandik})`);
  }
  console.log(`\n${ad}\n  ${iz.join("\n  ")}\n  son: sv${o.sv} para ${M.yaz(o.para)} gelir ${M.yaz(M.gelir(o))}/dk müşteri ${o.sayac.musteri} birleşim ${o.sayac.birlesim} ticaret kârı ${M.yaz(o.sayac.kar)} takım hâlleri ${TAKIMLAR.map((_, t) => M.takimHali(o, t))}`);
}
oyna("Yalnız vitrin ve sandık", {});
oyna("Müşterilere pazardan parça alan", { musteriAl: true });
oyna("Müşteri + al sat", { musteriAl: true, ticaret: true });
const g = M.yeniOyun(0), b = performance.now(); M.yetis(g, 8 * 3600e3);
console.log("\n8 saat yokluk hesabı", (performance.now() - b).toFixed(0), "ms, kayıt", (M.kayitYaz(g).length / 1024).toFixed(0), "KB, bulut", (M.kayitYaz(g, true).length / 1024).toFixed(0), "KB");
const q = M.yeniOyun(0); for (const sv of [1, 3, 5, 9, 15, 20]) { q.sv = sv; console.log("sv", sv, SANDIK_SIRA.map((t) => `${SANDIKLAR[t].ad} ${M.yaz(M.sandikFiyati(q, t))}₺`).join(", ")); }
