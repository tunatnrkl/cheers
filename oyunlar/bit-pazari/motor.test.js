import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { KALEMLER, KALEM, PARCALAR, TAKIMLAR, SANDIKLAR, SANDIK_SIRA, MUSTERILER, GOREVLER, TORPIL } from "./veri.js";
import { esya, sandik, portre } from "./cizim.js";

const zar = (t = 1) => () => ((t = (t * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const yeni = (t) => M.yeniOyun(0, zar(t));
/** Bir kalemin ilanlarını elle dizer */
const diz = (s, id, ...f) => { s.pazar.ilan[id] = []; for (const x of f) P.ilanEkle(s.pazar, id, x, 0, 1e9); };

test("4 tane 5 ₺, gerisi 6 ₺: dördü alınınca fiyat 6 ₺ olur", () => {
  const s = yeni(); s.para = 100;
  diz(s, "fincan.1", 6, 5, 5, 6, 5, 5, 6);
  assert.equal(M.enUcuz(s, "fincan.1"), 5);
  for (let i = 0; i < 3; i++) { M.satinAl(s, "fincan.1"); assert.equal(M.enUcuz(s, "fincan.1"), 5); }
  M.satinAl(s, "fincan.1");
  assert.equal(M.enUcuz(s, "fincan.1"), 6);
  assert.equal(s.para, 80);
  assert.equal(M.adet(s, "fincan.1"), 4);
});
test("basamağı toplamak aynı işi tek dokunuşta yapar, pahalısına geçmez", () => {
  const s = yeni(); s.para = 100;
  diz(s, "fincan.1", 5, 5, 5, 5, 6, 6);
  assert.deepEqual(M.basamakTopla(s, "fincan.1"), { adet: 4, tutar: 20, f: 5 });
  assert.equal(M.enUcuz(s, "fincan.1"), 6);
  assert.equal(s.sayac.topla, 1);
});
test("oyuncu istediği fiyata koyar; en ucuzu o olunca fiyat onun fiyatıdır; kendi ilanını satın alamaz", () => {
  const s = yeni(); s.para = 1000; s.depo["cezve.1"] = 2;
  diz(s, "cezve.1", 20);
  M.ilanKoy(s, "cezve.1", 12); M.ilanKoy(s, "cezve.1", 5000);
  assert.equal(M.enUcuz(s, "cezve.1"), 12);
  assert.equal(M.satinAl(s, "cezve.1"), 20);
  assert.equal(M.satinAl(s, "cezve.1"), 0);
  assert.equal(M.ilanlarim(s).length, 2);
});
test("satılan ilanın parası pazar payı düşülerek gelir, kâr alış fiyatına göre yazılır", () => {
  const s = yeni(), r = zar(4); s.para = 100;
  diz(s, "fincan.1", 4);
  M.satinAl(s, "fincan.1"); M.ilanKoy(s, "fincan.1", 1); s.pazar.ilan["fincan.1"][0].f = 6;
  s.pazar.ort["fincan.1"] = 6;
  for (let i = 0; i < 400 && !s.sayac.satis; i++) M.adim(s, 5, r);
  assert.equal(s.sayac.satis, 1);
  assert.equal(s.defter[0].kar, P.eleGecen(6) - 4);
  assert.equal(s.sayac.karli, 1);
});
test("üç aynı parça bir üst hâle dönüşür, verilen para yeni parçaya taşınır", () => {
  const s = yeni(); s.para = 100;
  diz(s, "cay.1", 4, 5, 6);
  for (let i = 0; i < 3; i++) M.satinAl(s, "cay.1");
  assert.equal(M.birlestir(s, "cay.1"), "cay.2");
  assert.equal(M.adet(s, "cay.1"), 0);
  assert.equal(M.adet(s, "cay.2"), 1);
  assert.equal(Math.round(s.maliyet["cay.2"].t), 15);
  assert.equal(M.birlestir(s, "cay.2"), null);
  s.depo["cay.5"] = 3;
  assert.equal(M.birlestir(s, "cay.5"), null);
});
test("takım tamamlanınca gelir katlanır ve ödül bir kez verilir", () => {
  const s = yeni(), t = TAKIMLAR[0].parca.map(([p]) => p);
  for (const p of t) s.depo[`${p}.1`] = 2;
  for (const p of t.slice(0, 4)) assert.deepEqual(M.vitrineKoy(s, `${p}.1`), {});
  const once = M.gelir(s) + M.parcaGeliri(t[4], 1), r = M.vitrineKoy(s, `${t[4]}.1`);
  assert.equal(r.hal, 1);
  assert.ok(Math.abs(M.gelir(s) - 2 * once) < 1e-9);
  M.vitrindenIndir(s, t[0]);
  assert.deepEqual(M.vitrineKoy(s, `${t[0]}.1`), {});
});
test("vitrindeki parça iyisiyle değişince eskisi depoya döner", () => {
  const s = yeni(); s.depo = { "cay.1": 1, "cay.3": 1 };
  M.vitrineKoy(s, "cay.1"); assert.deepEqual(M.vitrinOneri(s), ["cay.3"]);
  M.vitrineKoy(s, "cay.3");
  assert.deepEqual(s.depo, { "cay.1": 1 });
});
test("sandık: adet doğru, kapalı takım çıkmaz, torpil en geç sekizincide nadir verir", () => {
  const s = yeni(), r = zar(9); let kuru = 0;
  s.sandik.karton = 400;
  for (let i = 0; i < 400; i++) {
    const L = M.sandikAc(s, "karton", r);
    assert.equal(L.length, SANDIKLAR.karton.adet);
    assert.ok(L.every(({ id }) => KALEM[id].takim < 2));
    kuru = L.some(({ id }) => KALEM[id].nadir >= 2) ? 0 : kuru + 1;
    assert.ok(kuru < TORPIL);
  }
  assert.equal(M.sandikAc(s, "karton", r), null);
});
test("sandık oranları 1'e tamamlanır; çıkan değer hesaplanan ortalamaya yakındır", () => {
  for (const t of SANDIK_SIRA) for (const o of [SANDIKLAR[t].nadir, SANDIKLAR[t].hal]) assert.ok(Math.abs(o.reduce((a, b) => a + b) - 1) < 1e-9);
  const s = yeni(), r = zar(3), n = 6000; s.sandik.demir = n; let top = 0;
  for (let i = 0; i < n; i++) for (const { id } of M.sandikAc(s, "demir", r)) top += KALEM[id].deger;
  assert.ok(Math.abs(top / n / M.sandikDegeri(s, "demir") - 1) < 0.12, String(top / n / M.sandikDegeri(s, "demir")));
});
test("müşteri: her seviyede yapılabilir şey ister, ikisi aynı şeyi istemez, ödülünü verir", () => {
  for (const sv of [1, 3, 9, 20]) {
    const s = yeni(sv), r = zar(sv); s.sv = sv; s.sayac.sandik = 1; s.musteri = [...Array(M.musteriYeri(sv))].map(() => ({ bekle: 0 }));
    for (let i = 0; i < 60; i++) {
      M.adim(s, 6, r);
      const ist = s.musteri.flatMap((m) => (m.ist ?? []).map((x) => x[0]));
      assert.equal(new Set(ist).size, ist.length);
      const j = s.musteri.findIndex((m) => m.ist);
      if (j < 0) continue;
      const m = s.musteri[j], para = s.para, sn = s.sandik[m.odul];
      assert.ok(m.ist.every(([id, n]) => KALEM[id].takim < M.acikTakim(sv) && n >= 1 && n <= 3));
      s.depo = {}; assert.equal(M.musteriyeVer(s, j), null);
      for (const [id, n] of m.ist) s.depo[id] = n;
      M.musteriyeVer(s, j);
      assert.deepEqual(s.depo, {}); assert.equal(s.para, para + m.para); assert.equal(s.sandik[m.odul], sn + 1);
    }
  }
});
test("takas: yeterli değere sandık verir, olmayan parçayla yapılmaz", () => {
  const s = yeni(); s.depo = { "cezve.2": 3 };
  assert.equal(M.takasYap(s, ["cezve.2"]), null);
  assert.equal(M.takasYap(s, Array(9).fill("cezve.2")), null);
  assert.equal(M.takasYap(s, Array(3).fill("cezve.2")), "karton");
  assert.deepEqual(s.depo, {});
});
test("seviye atlayınca ödül ve açılanlar gelir", () => {
  const s = yeni(); s.sv = 2; s.xp = M.xpGerek(2);
  const [o] = M.seviyeBak(s);
  assert.equal(o.sv, 3); assert.ok(o.yeni.includes("Yeni takım: Oyuncaklar")); assert.equal(s.musteri.length, 3);
});
test("oyun kapalıyken kasa en çok 8 saat dolar; saat geri alınırsa bir şey olmaz", () => {
  const s = yeni(), r = zar(2); s.vitrin = { cay: 3, fincan: 2 };
  const g = M.gelir(s), d = M.yetis(s, 30 * 3600e3, r);
  assert.ok(Math.abs(d.vitrin - g * 480 * M.YOKKEN) < 1);
  assert.equal(M.yetis(s, 0, r).sure, 0);
});
test("kayıt gidip gelir; bozuk ya da yabancı kayıt oyunu bozmaz", () => {
  const s = yeni(), r = zar(6); s.para = 500; s.sayac.sandik = 1;
  M.satinAl(s, "cay.1"); M.satinAl(s, "cay.1"); M.ilanKoy(s, "cay.1", 9000); M.adim(s, 30, r);
  const o = M.kayitOku(M.kayitYaz(s));
  for (const k of ["para", "sv", "depo", "vitrin", "sandik", "sayac", "musteri", "moda"]) assert.deepEqual(o[k], s[k], k);
  assert.equal(M.ilanlarim(o)[0].f, 9000);
  for (const x of ["{bozuk", null, "{}", '{"v":2,"pazar":{"ilan":{}}}']) assert.equal(M.kayitOku(x), null);
  const c = M.kayitOku('{"v":3,"para":-5,"depo":{"yok.1":3,"cay.1":2},"vitrin":{"cay":9},"musteri":[{"kim":99}],"pazar":{"ilan":{}}}');
  assert.deepEqual([c.para, c.depo, c.vitrin], [60, { "cay.1": 2 }, {}]);
  M.adim(c, 600, r);
});
test("botlar üç saat alışveriş yapınca pazar kurumaz ve fiyatlar akıllı aralıkta kalır", () => {
  const s = yeni(), r = zar(8);
  for (let i = 0; i < 1080; i++) P.pazarAdim(s.pazar, 10, i % 8, r);
  assert.ok(KALEMLER.filter((k) => s.pazar.ilan[k.id].length).length > KALEMLER.length * 0.85);
  for (const k of KALEMLER) { const o = s.pazar.ort[k.id] / k.deger; assert.ok(o > 0.2 && o < 8, `${k.id} ${o}`); assert.ok(s.pazar.ilan[k.id].every((x, i, L) => !i || L[i - 1].f <= x.f)); }
});
test("her parçanın, sandığın ve müşterinin çizimi vardır; görev sayaçları bilinir", () => {
  for (const k of KALEMLER) assert.ok(!/undefined|NaN/.test(esya(k.id)), k.id);
  for (const t of SANDIK_SIRA) assert.ok(sandik(t).startsWith("<svg"));
  MUSTERILER.forEach(([, y], i) => assert.ok(!/undefined/.test(portre(y, i)), y));
  const s = yeni();
  for (let i = 0; i < GOREVLER.length; i++) { s.gorev = i; assert.ok(Number.isFinite(M.gorevDurum(s).simdi)); }
  assert.equal(PARCALAR.length, 40);
});
