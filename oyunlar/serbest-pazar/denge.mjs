// Denge simülasyonu: makul oynayan bir oyuncu kaç dakikada nereye varır?  node denge.mjs [saat]
import * as M from "./motor.js";
let tohum = 7;
const rnd = () => ((tohum = (tohum * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const s = M.yeniOyun(0);
const dk = (t) => `${(t / 60).toFixed(0)} dk`.padStart(7);
const saat = +(process.argv[2] ?? 4);
let acik = 1, gorev = 0;
for (let t = 1; t <= saat * 3600; t++) {
  M.adim(s, 1, rnd);
  if (t % 6) continue;
  while (M.gorevAl(s));
  while (M.bedavaAl(s));
  for (const p of M.PAKET_SIRA) {
    if (M.paketBedeli(s, p) < s.para * 0.15) M.paketAl(s, p);
    while (s.paket[p]) M.paketAc(s, p, rnd);
  }
  s.urun.forEach((u, i) => {
    if (!u.sv) return;
    const o = M.oranFiyat(s, i);
    if (u.stok > 0 && (o >= 1 || u.stok >= M.depoSiniri(s, i) * 0.95)) M.sat(s, i, u.stok);
    if (!u.cirak && s.para > M.cirakBedeli(i) * 1.5) M.cirakTut(s, i);
  });
  for (let n = 0; n < 40; n++) {
    let en = null;
    s.urun.forEach((u, i) => {
      if (!u.sv && i && !s.urun[i - 1].sv) return;
      const b = M.seviyeBedeli(s, i, 1), k = u.sv ? M.uretimHizi(s, i) / u.sv : M.URUNLER[i].hiz * 4;
      const v = b / (k * M.normalFiyat(s, i));
      if (!en || v < en.v) en = { v, i };
    });
    if (!en || !M.yukselt(s, en.i, 1)) break;
  }
  const a = s.urun.filter((u) => u.sv).length;
  if (a > acik) console.log(dk(t), "açıldı:", M.URUNLER[a - 1].ad, "| gelir/sn", M.yaz(M.gelirTahmini(s)), "| kart", Object.keys(s.kart).length);
  if (s.gorev > gorev) { gorev = s.gorev; console.log(dk(t), "  görev", gorev); }
  acik = a;
  if (s.donem >= M.tasinmaEsigi(s) * 5) { console.log(dk(t), "TAŞINDI, itibar +" + M.tasin(s), "| paket", s.sayac.paket, "| kart", Object.keys(s.kart).length); acik = 1; }
}
console.log("son:", M.yaz(s.para), "gelir", M.yaz(M.gelirTahmini(s)), "seviyeler", s.urun.map((u) => u.sv).join(","), "alım", JSON.stringify(s.alim));
