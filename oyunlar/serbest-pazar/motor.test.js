import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { KARTLAR, KART, PAKETLER, SABIT_KKG, sureliKkg } from "./veri.js";

const tohumlu = (t = 1) => () => ((t = (t * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const ID = "asiye-0";
/** Defteri boşaltıp verilen fiyatlardan bot ilanları koyar */
const defter = (...f) => { const s = M.yeniOyun(0, tohumlu(3)); s.para = 1000; s.pazar.ilan[ID] = []; f.forEach((x, i) => P.ilanEkle(s.pazar, ID, x, i, 1e9)); return s; };

test("4 tane 5 ₺'lik, gerisi 6 ₺: 5'likler alınınca fiyat 6 olur", () => {
  const s = defter(6, 5, 5, 6, 5, 6, 5);
  assert.equal(P.enUcuz(s.pazar, ID), 5);
  for (let i = 0; i < 3; i++) { assert.equal(M.enUcuzuAl(s, ID), 5); assert.equal(P.enUcuz(s.pazar, ID), 5); }
  assert.equal(M.enUcuzuAl(s, ID), 5);
  assert.equal(P.enUcuz(s.pazar, ID), 6);
  assert.equal(s.para, 980);
  assert.equal(M.adet(s, ID), 4);
});

test("basamak toplama tek hamlede aynı sonucu verir", () => {
  const s = defter(5, 5, 5, 5, 6, 6);
  assert.deepEqual(M.basamakTopla(s, ID), { adet: 4, tutar: 20, f: 5 });
  assert.equal(P.enUcuz(s.pazar, ID), 6);
  assert.equal(s.sayac.topla, 1);
  s.para = 6;
  assert.equal(M.basamakTopla(s, ID).adet, 1); // para yettiği kadar
  assert.equal(s.sayac.topla, 1);
});

test("herkes istediği fiyata koyar; ucuz koyan öne geçer, aynı fiyatta önce koyan önde", () => {
  const s = defter(5, 5, 6);
  s.kulup[ID] = 3;
  M.ilanKoy(s, ID, 5); M.ilanKoy(s, ID, 4); M.ilanKoy(s, ID, 5000);
  assert.deepEqual(P.ilanlar(s.pazar, ID).map((x) => [x.f, x.s === P.BEN]), [[4, true], [5, false], [5, false], [5, true], [6, false], [5000, true]]);
  assert.equal(M.adet(s, ID), 0);
  assert.equal(M.enUcuzuAl(s, ID), 5); // kendi 4'lük ilanını almaz
  const n = M.ilanlarim(s).find((x) => x.f === 5000).n;
  assert.ok(M.ilanCek(s, ID, n));
  assert.equal(M.ilanCek(s, ID, n), false);
  assert.equal(M.adet(s, ID), 2);
});

test("başkası kaptıysa daha pahalısı habersiz alınmaz", () => {
  const s = defter(6);
  assert.equal(M.enUcuzuAl(s, ID, 5), 0);
  assert.equal(s.para, 1000);
});

test("botlar oyuncunun uygun fiyatlı ilanını alır, uçuk fiyatlıyı almaz; %5 pay kesilir", () => {
  const s = M.yeniOyun(0, tohumlu(9)), rnd = tohumlu(4), id = "gulsum-1";
  s.kulup[id] = 2;
  const low = P.enUcuz(s.pazar, id), once = s.para;
  M.ilanKoy(s, id, P.altKademe(low)); M.ilanKoy(s, id, low * 50);
  for (let i = 0; i < 60; i++) M.adim(s, 10, rnd);
  assert.deepEqual(M.ilanlarim(s).map((x) => x.f), [P.yuvarla(low * 50)]);
  assert.equal(s.para - once, P.eleGecen(P.altKademe(low)));
  assert.equal(s.defter.length, 1);
});

test("pazar kendi başına dengede kalır: defter boşalmaz, fiyat uçmaz ya da çökmez", () => {
  const s = M.yeniOyun(0, tohumlu(2)), rnd = tohumlu(8), bas = {};
  for (const k of KARTLAR) bas[k.id] = s.pazar.ort[k.id];
  for (let i = 0; i < 720; i++) M.adim(s, 10, rnd);
  for (const k of KARTLAR) {
    const f = s.pazar.ort[k.id];
    assert.ok(s.pazar.ilan[k.id].length < 60 && f > bas[k.id] * 0.3 && f < bas[k.id] * 4, `${k.id} ${bas[k.id]} → ${f}`);
    assert.ok(s.pazar.ilan[k.id].every((x, i, L) => !i || L[i - 1].f <= x.f));
  }
});

test("süreli KKG istediği kartların fiyatını yükseltir", () => {
  let kat = 0;
  for (let t = 1; t <= 6; t++) {
    const s = M.yeniOyun(0, tohumlu(t)), rnd = tohumlu(t + 50), ids = ["fikret-1", "asiye-1", "temel-1"];
    s.kkg = { simdi: [2, 0, 0], sonra: [2, 0, 0], kalan: 1e9, hak: 3 };
    const olc = () => { let v = 0; for (let i = 0; i < 40; i++) { M.adim(s, 10, rnd); for (const id of ids) v += M.tahmini(s, id); } return v; };
    const once = olc();
    s.kkg.simdi = [0, 5, 1];
    olc();
    kat += olc() / once / 6;
  }
  assert.ok(kat > 1.1, `kat ${kat}`);
});

test("KKG: kurallar, otomatik doldurma, teslim", () => {
  const s = M.yeniOyun(0, tohumlu());
  for (const k of KARTLAR) s.kulup[k.id] = 6;
  const hepsi = [...SABIT_KKG];
  for (const kd of [0, 1, 2]) { for (let m = 0; m < 9; m++) hepsi.push(sureliKkg([0, m, kd])); for (let m = 0; m < 5; m++) hepsi.push(sureliKkg([1, m, kd])); hepsi.push(sureliKkg([2, 0, kd])); }
  for (const k of hepsi) { const x = M.kkgDoldur(s, k, tohumlu(3)); assert.ok(x && M.kkgTamam(k, x), k.ad + JSON.stringify(k.kural)); }
  const x = M.kkgDoldur(s, SABIT_KKG[0], tohumlu(3)), once = Object.values(s.kulup).reduce((a, b) => a + b);
  assert.equal(M.kkgVer(s, "kalfalik", x), "kalfa");
  assert.equal(Object.values(s.kulup).reduce((a, b) => a + b), once - 6);
  assert.equal(M.kkgVer(s, "kalfalik", x.slice(1)), null);
  s.kulup = { [ID]: 1 };
  assert.equal(M.kkgVer(s, "kalfalik", Array(6).fill(ID)), null); // elde olmayan kart verilemez
});

test("süreli KKG üç kez yapılır, sonra yenisi gelir", () => {
  const s = M.yeniOyun(0, tohumlu());
  for (const k of KARTLAR) s.kulup[k.id] = 20;
  for (let i = 0; i < 3; i++) assert.ok(M.kkgVer(s, "sureli", M.kkgDoldur(s, M.sureli(s), tohumlu(i))));
  assert.equal(M.kkgVer(s, "sureli", M.kkgDoldur(s, M.sureli(s), tohumlu(1))), null);
  const sonra = s.kkg.sonra;
  s.kkg.kalan = 1;
  assert.ok(M.adim(s, 2, tohumlu()).some((o) => o.tip === "kkg"));
  assert.deepEqual([s.kkg.simdi, s.kkg.hak], [sonra, 3]);
});

test("tezgâh: meslek kuralı, kimya, en iyi dizilim kart kaybetmez", () => {
  const s = M.yeniOyun(0, tohumlu());
  s.kulup = { "temel-1": 1, "hayri-0": 2, "riza-1": 1, "fadime-1": 1 };
  assert.equal(M.yerlestir(s, 0, "temel-1"), false);
  assert.ok(M.enIyiDizilim(s));
  assert.equal(s.kadro[5], "temel-1");
  assert.equal(s.kadro.filter(Boolean).length, 4);
  assert.ok(M.kimya(s.kadro, 5) > 0.15); // Karadenizliler
  assert.deepEqual(s.kulup, { "hayri-0": 1 });
  assert.equal(M.enIyiDizilim(s), false);
});

test("paket oranları tam, ölçülen oran yazılanla uyuşur", () => {
  for (const t in PAKETLER) {
    const Q = PAKETLER[t], s = { paket: { [t]: 6000 }, sayac: { paket: 0 }, kulup: {}, bulunan: [] }, say = [0, 0, 0, 0], rnd = tohumlu(5);
    assert.ok(Math.abs(Q.oran.reduce((a, b) => a + b) - 1) < 1e-9);
    for (let i = 0; i < 6000; i++) for (const k of M.paketAc(s, t, rnd)) say[KART[k.id].rutbe]++;
    Q.oran.forEach((o, i) => assert.ok(Math.abs(say[i] / (6000 * Q.kart) - o) < 0.012, t));
    assert.equal(M.paketAc(s, t, rnd), null);
  }
});

test("yokken: 8 saat sınırı, ilanlar satılır, saat geri alınırsa kazanç yok", () => {
  const s = M.yeniOyun(0, tohumlu(6));
  s.kulup["emin-0"] = 1;
  M.ilanKoy(s, "emin-0", 1);
  s.kadro[0] = "dilek-2";
  const g = M.gelir(s), r = M.yetis(s, 30 * 3600e3, tohumlu(7));
  assert.equal(r.sure, 8 * 3600);
  assert.equal(r.satis.length, 1);
  assert.ok(Math.abs(r.tezgah - g * 480) < 1);
  assert.equal(M.yetis(s, 0).sure, 0);
});

test("kayıt gidip gelir; eski sürüm ve bozuk kayıt reddedilir", () => {
  const s = M.yeniOyun(0, tohumlu(6));
  s.kulup[ID] = 2; M.ilanKoy(s, ID, 7); s.kadro[5] = "temel-0";
  const o = M.kayitOku(M.kayitYaz(s));
  for (const k of ["para", "kulup", "kadro", "kkg", "paket"]) assert.deepEqual(o[k], s[k], k);
  assert.deepEqual(M.ilanlarim(o), M.ilanlarim(s));
  assert.equal(P.enUcuz(o.pazar, "asiye-2"), P.enUcuz(s.pazar, "asiye-2"));
  assert.equal(M.kayitOku("{bozuk"), null);
  assert.equal(M.kayitOku('{"v":1,"urun":[]}'), null);
  assert.equal(M.kayitOku({ v: 2, pazar: { ilan: {} }, para: "çok", kadro: ["temel-0"] }).kadro[0], null);
});

test("sayı yazımı", () => {
  for (const [n, y] of [[0, "0"], [999.9, "999"], [1250, "1.250"], [999999, "999.999"], [1.25e6, "1,25 mn"], [3e9, "3 mr"]]) assert.equal(M.yaz(n), y);
});
