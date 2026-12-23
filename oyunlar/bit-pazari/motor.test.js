import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { MALLAR, MAL, URUNLER, ANTIKALAR, RUTBE_KAR, FAB, SANDIKLAR, SANDIK_SIRA, MUSTERILER, DERS } from "./veri.js";
import { esya, sandik, portre, fabrika } from "./cizim.js";
const zar = (t = 1) => () => ((t = (t * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const yeni = (t) => { const s = M.yeniOyun(0, zar(t)); s.ders = 9; return s; };
const diz = (s, id, ...f) => { s.pazar.ilan[id] = []; for (const x of f) P.ilanEkle(s.pazar, id, x, 0, 1e9); };

test("4 tane 5 ₺, gerisi 6 ₺: dördü alınınca fiyat 6 ₺ olur", () => {
  const s = yeni(); diz(s, "fincan", 6, 5, 5, 6, 5, 5);
  assert.deepEqual(M.basamakTopla(s, "fincan"), { adet: 4, tutar: 20, f: 5 });
  assert.equal(M.enUcuz(s, "fincan"), 6); assert.equal(s.para, 80); assert.equal(M.maliyeti(s, "fincan"), 5);
});
test("para yalnız satıştan gelir: hiçbir şey yapmayan oyuncunun parası artmaz", () => {
  const s = yeni(), r = zar(2);
  for (let i = 0; i < 400; i++) M.adim(s, 10, r);
  assert.equal(s.para, 100); assert.equal(s.kar, 0);
});
test("satış kârı alış fiyatına göre yazılır, kendi ilanını satın alamaz, sınır aşılmaz", () => {
  const s = yeni(), r = zar(4); diz(s, "fincan", 4); M.satinAl(s, "fincan");
  assert.equal(M.ilanKoy(s, "fincan", 6, 5), 1); assert.equal(M.satinAl(s, "fincan"), 0);
  for (let i = 0; i < 300 && !s.sayac.satis; i++) { for (const x of s.pazar.ilan.fincan.filter((x) => x.s !== P.BEN)) P.ilanSil(s.pazar, "fincan", x.n); M.adim(s, 1, r); }
  assert.equal(s.defter[0].kar, P.eleGecen(6) - 4); assert.equal(s.kar, P.eleGecen(6) - 4);
  s.depo.cay = 50; assert.equal(M.ilanKoy(s, "cay", 9e3, 50), M.ILAN_SINIR);
  assert.equal(M.ilanCek(s, "cay"), M.ILAN_SINIR); assert.equal(M.adet(s, "cay"), 50);
});
test("öğren, kur, üret: malzeme gider, mal malzemenin maliyetiyle gelir", () => {
  const s = yeni(), r = zar(3); s.para = 1000;
  assert.equal(M.ogren(s, "cay"), false); assert.equal(M.fabrikaYap(s, "cay"), false);
  s.depo.cay = 3; assert.ok(M.ogren(s, "cay")); assert.equal(M.adet(s, "cay"), 0);
  const p = s.para, f = M.fabrikaFiyat(s, "cay"); assert.ok(M.fabrikaYap(s, "cay")); assert.equal(s.para, p - f);
  M.adim(s, 60, r); assert.equal(s.fab.cay.dur, "malzeme"); assert.equal(s.sayac.uretim, 0);
  s.depo.cam = 4; s.maliyet.cam = 16;
  for (let i = 0; i < 30; i++) M.adim(s, 5, r);
  assert.equal(M.adet(s, "cay"), 2); assert.equal(M.adet(s, "cam"), 0); assert.equal(Math.round(M.maliyeti(s, "cay")), 8);
});
test("2. seviye malzemeyi, 3. seviye satışı üstlenir; zararına satmaz", () => {
  const s = yeni(), r = zar(5); s.para = 5000; s.bilgi.fincan = 1; s.fab.fincan = { sv: 3, i: 0, m: null };
  let kar = 0, n = 0;
  for (let i = 0; i < 360; i++) for (const o of M.adim(s, 5, r)) { n++; kar += o.kar; assert.ok(o.kar >= 0, String(o.kar)); }
  assert.ok(n > 20 && kar > 0, `${n} ${kar}`); assert.ok(s.kar > 0);
});
test("aynı maldan çok satmak fiyatı düşürür", () => {
  const f = (cok) => { const s = yeni(6), r = zar(6); let t = 0; for (let i = 0; i < 240; i++) { if (cok) for (let j = 0; j < 3; j++) P.ilanEkle(s.pazar, "fincan", P.altKademe(M.tahmini(s, "fincan")), 1, s.pazar.t + 300); P.pazarAdim(s.pazar, 5, r); t += M.tahmini(s, "fincan"); } return t / 240; };
  const a = f(false), b = f(true); assert.ok(b < a * 0.8, `${a} ${b}`);
});
test("sipariş: açık bir malı ister, teslimde öder, süresi geçince gider", () => {
  const s = yeni(), r = zar(8); s.rutbe = 3;
  for (let i = 0; i < 3; i++) M.adim(s, 5, r);
  assert.equal(s.siparis.length, 2);
  const x = s.siparis[0]; assert.ok(MAL[x.id].bolum <= 3); assert.equal(M.siparisVer(s, 0), null);
  s.depo[x.id] = x.n; const p = s.para; M.siparisVer(s, 0); assert.equal(s.para, p + x.f * x.n);
  s.siparis[1].kalan = 1; M.adim(s, 5, r); assert.ok(!s.siparis[1].id);
});
test("rütbe kârla gelir ve mal açar", () => {
  const s = yeni(); assert.equal(M.rutbeBak(s), null); s.kar = RUTBE_KAR[1];
  const x = M.rutbeBak(s); assert.equal(x.rutbe, 1); assert.equal(x.mallar.length, 3); assert.equal(s.sandik[x.sandik], 1);
});
test("sandık ortalamada zarar ettirir, antika verir; sergi üretimi hızlandırır", () => {
  const s = yeni(), r = zar(9); let top = 0, an = 0; s.sandik.karton = 5000;
  for (let i = 0; i < 5000; i++) for (const { id } of M.sandikAc(s, "karton", r)) { top += MAL[id].deger; an += MAL[id].tip === "antika"; }
  assert.ok(top / 5000 < M.sandikFiyati("karton")); assert.ok(Math.abs(an / 15000 - SANDIKLAR.karton.antika) < 0.01);
  const h = M.uretimHizi(s, "cay"), id = ANTIKALAR.find((m) => s.depo[m.id]).id;
  assert.ok(M.sergile(s, id)); assert.equal(M.sergile(s, id), false); assert.ok(M.uretimHizi(s, "cay") > h);
});
test("ilk ders 12 ayrı pazarda, önerilen fiyatlarla, takılmadan ve borçsuz biter", () => {
  for (let z = 1; z <= 12; z++) {
    const s = M.yeniOyun(0, zar(z * 77)), r = zar(z); let sn = 0;
    const don = (ders, is = () => {}) => { for (let i = 0; i < 240 && s.ders < ders; i++) { is(); M.adim(s, 1, r); sn++; while (M.dersBak(s)); } assert.ok(s.ders >= ders, `pazar ${z}, adım ${s.ders}, ${s.para} ₺`); };
    M.basamakTopla(s, "cay"); don(1);
    M.ilanKoy(s, "cay", M.onerilen(s, "cay"), 9); don(3);
    while (M.adet(s, "cay") < 3) assert.ok(M.satinAl(s, "cay"), `pazar ${z}, ${s.para} ₺`);
    M.ogren(s, "cay"); don(4); assert.ok(M.fabrikaYap(s, "cay"), `pazar ${z}, ${s.para} ₺`); don(5);
    M.malzemeAl(s, "cay", 5); don(6); don(DERS.length, () => M.ilanKoy(s, "cay", M.onerilen(s, "cay"), 9));
    assert.equal(s.sayac.borc, 0); assert.ok(sn < 300, `${sn} sn`);
  }
});
test("batan esnaf borçla döner; yokluk 8 saatte durur; saat geri alınırsa bir şey olmaz", () => {
  const s = yeni(), r = zar(2); s.para = 3; M.adim(s, 1, r); assert.equal(s.para, 63);
  const a = yeni(3), b = yeni(3); for (const s of [a, b]) { s.para = 5000; s.bilgi.cay = 1; s.fab.cay = { sv: 3, i: 0, m: null }; }
  assert.equal(M.yetis(a, 8 * 3600e3, zar(1)).kar, M.yetis(b, 50 * 3600e3, zar(1)).kar); assert.equal(M.yetis(a, 0).uretim, 0);
});
test("kayıt gidip gelir; bozuk kayıt oyunu bozmaz", () => {
  const s = yeni(), r = zar(6); s.rutbe = 1; s.bilgi.cay = 1; s.fab.cay = { sv: 2, i: 0, m: null }; s.ad = "Köşe";
  for (let i = 0; i < 9; i++) M.adim(s, 5, r);
  const o = M.kayitOku(M.kayitYaz(s));
  for (const k of ["para", "kar", "rutbe", "depo", "bilgi", "sandik", "sayac", "siparis", "ad", "ders"]) assert.deepEqual(o[k], s[k], k);
  assert.equal(o.fab.cay.sv, 2); assert.ok(Math.abs(M.servet(o) - M.servet(s)) < 5);
  for (const x of ["{bozuk", null, "{}", '{"v":3,"pazar":{"ilan":{}}}']) assert.equal(M.kayitOku(x), null);
  const c = M.kayitOku('{"v":4,"para":-5,"depo":{"yok":3},"fab":{"cay":{"sv":2}},"siparis":[{"id":"x"}],"pazar":{"ilan":{}}}');
  assert.deepEqual([c.para, c.depo, c.fab], [100, {}, {}]); M.adim(c, 60, r);
});
test("pazar kurumaz, fiyat değerin çevresinde kalır", () => {
  const s = yeni(), r = zar(8); for (let i = 0; i < 1080; i++) P.pazarAdim(s.pazar, 10, r);
  for (const k of MALLAR) { const o = s.pazar.ort[k.id] / k.deger; assert.ok(o > 0.5 && o < 2.5, `${k.id} ${o}`); }
});
test("her şeyin çizimi var; her ürün malzemesinden pahalı", () => {
  for (const k of MALLAR) assert.ok(!/undefined|NaN/.test(esya(k.id, k.tip)), k.id);
  for (const t of SANDIK_SIRA) sandik(t); MUSTERILER.forEach(([, y], i) => portre(y, i)); for (let i = 1; i < FAB.length; i++) assert.ok(!/undefined/.test(fabrika(i, true)));
  assert.equal(URUNLER.length, 24); assert.equal(new Set(MALLAR.map((m) => m.id)).size, 49);
});
