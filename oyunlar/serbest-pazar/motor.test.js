import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./motor.js";

const tohumlu = (t = 1) => () => ((t = (t * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const zengin = () => { const s = M.yeniOyun(0); s.para = 1e6; s.urun[0].sv = 20; s.urun[0].stok = 50; return s; };

test("satınca fiyat düşer, zamanla toparlar", () => {
  const s = zengin(), once = M.fiyat(s, 0);
  M.sat(s, 0, 50);
  assert.ok(M.fiyat(s, 0) < once);
  const b = s.urun[0].baski;
  for (let i = 0; i < 180; i++) M.adim(s, 1, tohumlu(i));
  assert.ok(s.urun[0].baski > b * 0.1);
});

test("al sat döngüsünden bedava para çıkmaz (makas en düşükken de)", () => {
  const s = zengin();
  s.kart.toptanci = { sv: 10, kopya: 0 };
  s.kart["domates-2"] = { sv: 10, kopya: 0 };
  s.urun[0].stok = 0;
  const once = s.para;
  for (let i = 0; i < 50; i++) { M.al(s, 0, 40); M.sat(s, 0, s.urun[0].stok); }
  assert.ok(s.para < once);
});

test("getiri tahmini gerçek satışla aynı; stok aşılmaz", () => {
  const s = zengin(), t = M.satisGetirisi(s, 0, 50), p = s.para;
  assert.equal(M.sat(s, 0, 999), t);
  assert.equal(s.para, p + t);
  assert.equal(s.urun[0].stok, 0);
});

test("alım parayı eksiye düşürmez, depoyu aşmaz", () => {
  const s = zengin();
  s.para = 30;
  M.al(s, 0, 1e9);
  assert.ok(s.para >= 0);
  s.para = 1e12;
  M.al(s, 0, 1e9);
  assert.ok(s.urun[0].stok <= M.depoSiniri(s, 0) + 1e-6);
});

test("toplu yükseltme tek tek yükseltmeyle aynı tutar; azamiSeviye paraya sığar", () => {
  const a = zengin(), b = zengin();
  M.yukselt(a, 0, 10);
  for (let i = 0; i < 10; i++) M.yukselt(b, 0, 1);
  assert.ok(Math.abs(a.para - b.para) < 1e-3);
  assert.ok(M.seviyeBedeli(a, 0, M.azamiSeviye(a, 0)) <= a.para);
});

test("tezgâhlar sırayla açılır", () => {
  const s = zengin();
  s.para = 1e15;
  assert.equal(M.yukselt(s, 2), false);
  assert.ok(M.yukselt(s, 1) && M.yukselt(s, 2));
});

test("paket oranları 1'e tamamlanır, ölçülen oran yazılanla uyuşur, garanti tutar", () => {
  const rnd = tohumlu(5);
  for (const t of M.PAKET_SIRA) {
    const P = M.PAKETLER[t], s = M.yeniOyun(0), say = [0, 0, 0, 0], N = 8000;
    assert.ok(Math.abs(P.oran.reduce((a, b) => a + b) - 1) < 1e-9);
    s.enUrun = 7;
    s.paket[t] = N;
    for (let i = 0; i < N; i++) {
      const c = M.paketAc(s, t, rnd).map((k) => M.KART[k.id].nadir);
      assert.equal(c.length, P.kart);
      assert.ok(Math.max(...c) >= P.garanti);
      c.slice(0, -1).forEach((n) => say[n]++);
      say[c.at(-1)]++;
    }
    // Garanti yalnızca en iyi kartı yükseltebilir: efsane oranı yazılanla aynı kalmalı.
    assert.ok(Math.abs(say[3] / (N * P.kart) - P.oran[3]) < 0.01, t);
    assert.equal(s.paket[t], 0);
    assert.equal(M.paketAc(s, t, rnd), null);
  }
});

test("kapalı tezgâhların kartı erken çıkmaz", () => {
  const s = M.yeniOyun(0);
  s.paket.sandik = 500;
  for (let i = 0; i < 500; i++) for (const k of M.paketAc(s, "sandik", tohumlu(i))) assert.ok((M.KART[k.id].urun ?? 0) <= 1);
});

test("çırak eşiğin altında satmaz, üstünde satar", () => {
  const s = zengin();
  s.urun[0].cirak = true;
  s.haberKalan = 1e9;
  s.urun[0].esik = 5;
  for (let i = 0; i < 60; i++) M.adim(s, 1, tohumlu(i));
  assert.equal(s.para, 1e6);
  s.urun[0].esik = 0.1;
  M.adim(s, 1, tohumlu(1));
  assert.ok(s.para > 1e6);
});

test("yokken: süre 8 saatle sınırlı, çırakla kazanç makul, çıraksız sıfır", () => {
  const a = zengin(), saat = 3600e3;
  assert.equal(M.yetis(a, 30 * saat, tohumlu()).sure, 8 * 3600);
  assert.equal(a.para, 1e6);
  const b = zengin();
  b.urun[0].cirak = true;
  const r = M.yetis(b, 8 * saat, tohumlu());
  const tavan = M.gelirTahmini(b) * 8 * 3600;
  assert.ok(r.kazanc > tavan * 0.4 && r.kazanc < tavan * 1.6, `${r.kazanc / tavan}`);
  assert.equal(M.yetis(b, 0).sure, 0); // saat geri alınırsa kazanç yok
});

test("taşınma: kartlar kalır, tezgâhlar sıfırlanır, eşik büyür", () => {
  const s = zengin();
  assert.equal(M.tasin(s), 0);
  s.donem = 5e9;
  s.kart.kedi = { sv: 2, kopya: 1 };
  const e = M.tasinmaEsigi(s), k = M.tasin(s);
  assert.ok(k >= 10);
  assert.equal(s.itibar, k);
  assert.equal(s.para, 0);
  assert.equal(s.urun[0].sv, 1);
  assert.deepEqual(s.kart.kedi, { sv: 2, kopya: 1 });
  assert.ok(M.tasinmaEsigi(s) > e);
});

test("kayıt gidip gelince aynı kalır; bozuk kayıt reddedilir", () => {
  const s = zengin();
  M.yetis(s, 600e3, tohumlu());
  assert.deepEqual(M.kayitOku(JSON.parse(JSON.stringify(s))), s);
  assert.equal(M.kayitOku(null), null);
  assert.equal(M.kayitOku({ v: 9 }), null);
  assert.equal(M.kayitOku({ v: 1, urun: [], para: "çok" }).para, 0);
});

test("sayı yazımı", () => {
  for (const [n, y] of [[0, "0"], [4.256, "4,25"], [99, "99"], [1234, "1,23 bin"], [56789, "56,7 bin"], [2.5e6, "2,5 mn"], [7e9, "7 mr"]]) assert.equal(M.yaz(n), y);
});
