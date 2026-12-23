// Ekran, girdi, ses ve kayıt. Kurallar motor.js'te, çizimler cizim.js'te.
import * as M from "./motor.js";
import { kasa, kucuk, portre, paket, kartArkasi, SIMGE } from "./cizim.js";

const $ = (s, k = document) => k.querySelector(s);
const ANAHTAR = "serbest-pazar:v1";
const tl = (n) => M.yaz(n) + " ₺";
const yuzde = (x) => `%${Math.round(x * 100)}`;
const sureYaz = (sn) => {
  sn = Math.max(0, Math.ceil(sn));
  const sa = Math.floor(sn / 3600), dk = Math.floor((sn % 3600) / 60);
  return sa ? `${sa} sa ${dk} dk` : dk ? `${dk} dk ${sn % 60} sn` : `${sn} sn`;
};
const yaz = (el, m) => { if (el.textContent !== m) el.textContent = m; };

let s, sekme = "pazar", kac = 1, levha = null, bulutYaz = null;

// ---------- Ses ----------
let ctx;
function ses(...notalar) {
  if (!s.ses) return;
  try {
    ctx ??= new AudioContext();
    ctx.resume();
    notalar.forEach(([f, t = 0, sure = 0.09, tip = "triangle", v = 0.12]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), b = ctx.currentTime + t;
      o.type = tip; o.frequency.value = f;
      g.gain.setValueAtTime(v, b);
      g.gain.exponentialRampToValueAtTime(0.0001, b + sure);
      o.connect(g).connect(ctx.destination);
      o.start(b); o.stop(b + sure);
    });
  } catch { /* ses yoksa oyun sessiz sürer */ }
}
const SES = {
  sat: () => ses([880], [1320, 0.06, 0.14]),
  al: () => ses([440], [330, 0.06, 0.12]),
  yuksel: () => ses([520], [660, 0.05], [780, 0.1, 0.14]),
  hayir: () => ses([160, 0, 0.12, "square", 0.05]),
  yirt: () => ses([200, 0, 0.18, "sawtooth", 0.06], [120, 0.05, 0.2, "sawtooth", 0.05]),
  kart: (n) => ses(...[[523], [659, 0.07], [784, 0.14], [1047, 0.21, 0.3], [1319, 0.28, 0.4]].slice(0, n + 2)),
};

let tostZ;
function tost(m) {
  $("#tost").textContent = m;
  $("#tost").classList.add("var");
  clearTimeout(tostZ);
  tostZ = setTimeout(() => $("#tost").classList.remove("var"), 2400);
}

// ---------- Ortak parçalar ----------
const ETKI = {
  uretim: (k, x) => `${k.urun === undefined ? "Bütün üretim" : M.URUNLER[k.urun].ad + " üretimi"} +${yuzde(x)}`,
  fiyat: (k, x) => `${k.urun === undefined ? "Bütün fiyatlar" : M.URUNLER[k.urun].ad + " fiyatı"} +${yuzde(x)}`,
  depo: (_, x) => `Bütün depolar +${yuzde(x)}`,
  zabita: (_, x) => `Kötü haber etkisi −\u2060${yuzde(Math.min(0.7, x))}`,
  bedava: (_, x) => `Bedava kese süresi −\u2060${yuzde(Math.min(0.5, x))}`,
  gece: (_, x) => `Sen yokken +${x} saat çalışma`,
  toptan: (_, x) => `Alış komisyonu −\u2060${yuzde(Math.min(0.9, x))}`,
  derinlik: (_, x) => `Satınca fiyat ${yuzde(1 - 1 / (1 + x))} az düşer`,
};
const etkiYaz = (id, sv) => ETKI[M.KART[id].tur](M.KART[id], M.KART[id].x * sv);
const urunId = (id) => M.URUNLER[M.KART[id].urun]?.id;

function kartHtml(id, e) {
  const k = M.KART[id];
  if (!e) return `<div class="kart bos"><div class="res">${portre(id, urunId(id))}</div><b>${k.ad}</b><span>${M.NADIRLIK[k.nadir].ad}</span><div class="kop"><u>Yok</u></div></div>`;
  const dolu = e.sv >= M.KART_TAVAN, g = M.kopyaGerek(e.sv);
  return `<div class="kart n${k.nadir}"><div class="res">${portre(id, urunId(id))}<em>Sv ${e.sv}</em></div><b>${k.ad}</b><span>${etkiYaz(id, e.sv)}</span><div class="kop"><i style="transform:scaleX(${dolu ? 1 : e.kopya / g})"></i><u>${dolu ? "En üst" : `${e.kopya} / ${g}`}</u></div></div>`;
}

function cizgi(svg, veri, ayrinti) {
  const W = svg.clientWidth, H = svg.clientHeight;
  if (!W || veri.length < 2) return;
  const en = Math.max(1.25, ...veri), az = Math.min(0.8, ...veri);
  const y = (v) => H - 2 - ((v - az) / (en - az)) * (H - 4);
  const x = (i) => ((i + M.GECMIS - veri.length) / (M.GECMIS - 1)) * W;
  const yol = veri.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const son = veri.at(-1), r = son >= 1 ? "#0a7a45" : "#c2241c";
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = `${ayrinti ? `<path d="${yol}L${W} ${H}L${x(0)} ${H}Z" fill="${r}" opacity=".12"/>` : ""}<path d="M0 ${y(1)}H${W}" stroke="#8b97b0" stroke-width="1.500" stroke-dasharray="4 4"/><path d="${yol}" fill="none" stroke="${r}" stroke-width="${ayrinti ? 3 : 2.500}" stroke-linejoin="round" stroke-linecap="round"/>${ayrinti ? `<text x="0" y="${y(1) - 5}" font-size="13" fill="#55607a" stroke="#fff" stroke-width="4" paint-order="stroke">Normal fiyat</text>` : ""}<circle cx="${W}" cy="${y(son)}" r="${ayrinti ? 5 : 3.500}" fill="${r}"/>`;
}
const farkYaz = (o) => { const f = Math.round((o - 1) * 100); return f > 0 ? `+%${f}` : f < 0 ? `−%${-f}` : "%0"; };

// ---------- Pazar ----------
let satirlar = [], pazarImza = "";
const adet = (i) => (!s.urun[i].sv ? 1 : kac === 0 ? M.azamiSeviye(s, i) : kac);

function pazarKur() {
  const acik = s.urun.filter((u) => u.sv).length;
  pazarImza = String(acik);
  $("#ana").innerHTML = `<div class="ust"><button class="gorev" id="gorev" data-is="gorev"></button>
    <div class="kac" role="group" aria-label="Yükseltme adedi">${[[1, "×1"], [10, "×10"], [0, "Maks"]].map(([n, t]) => `<button data-is="kac:${n}" aria-pressed="${kac === n}">${t}</button>`).join("")}</div></div>
    <div id="tezgahlar">${M.URUNLER.slice(0, acik).map((u, i) => `<article class="tezgah">
      <button class="cizim" data-is="levha:${i}" aria-label="${u.ad}: al, çırak ve depo">${kasa(u.id)}<span class="etiket el"></span></button>
      <div><h2>${u.ad}<small></small></h2>
      <div class="piyasa"><svg aria-hidden="true"></svg><b></b></div>
      <div class="stok"><i></i><span></span></div>
      <div class="ikili"><button class="dg sat" data-is="sat:${i}">Sat<small></small></button><button class="dg yuk" data-is="yukselt:${i}"><span></span><small></small><div class="esik"><i></i></div></button></div></div></article>`).join("")}
      ${acik < M.URUNLER.length ? `<article class="tezgah kapali"><div class="cizim">${kasa(M.URUNLER[acik].id)}</div><div><h2>${M.URUNLER[acik].ad}</h2><p>Sıradaki tezgâh. ${M.URUNLER[acik].birim[0].toUpperCase() + M.URUNLER[acik].birim.slice(1)} fiyatı ${tl(M.normalFiyat(s, acik))} civarında.</p><button class="dg sari" data-is="yukselt:${acik}">Tezgâhı aç<small></small></button></div></article>` : ""}</div>`;
  satirlar = [...document.querySelectorAll("#tezgahlar .tezgah:not(.kapali)")].map((k) => ({
    mal: [...k.querySelectorAll(".mal")], etiket: $(".etiket", k), sv: $("h2 small", k), svg: $(".piyasa svg", k), fark: $(".piyasa b", k),
    stok: $(".stok", k), stokI: $(".stok i", k), stokY: $(".stok span", k), sat: $(".sat", k), satY: $(".sat small", k),
    yuk: $(".yuk", k), yukA: $(".yuk span", k), yukY: $(".yuk small", k), esik: $(".esik i", k),
  }));
  grafikler();
}
function grafikler() {
  if (sekme === "pazar") satirlar.forEach((r, i) => cizgi(r.svg, s.gecmis[i]));
}
function pazarTaze() {
  if (String(s.urun.filter((u) => u.sv).length) !== pazarImza) pazarKur();
  satirlar.forEach((r, i) => {
    const u = s.urun[i], sinir = M.depoSiniri(s, i), d = u.stok / sinir, o = M.oranFiyat(s, i), n = adet(i), b = M.seviyeBedeli(s, i, n);
    yaz(r.etiket, M.yaz(M.fiyat(s, i)));
    yaz(r.sv, `Sv ${u.sv}`);
    yaz(r.fark, farkYaz(o));
    r.fark.className = o >= 1 ? "yk" : "as";
    r.stokI.style.transform = `scaleX(${Math.min(1, d)})`;
    r.stok.classList.toggle("dolu", d >= 0.999);
    yaz(r.stokY, d >= 0.999 ? `Depo dolu: ${M.yaz(u.stok)}` : `${M.yaz(Math.floor(u.stok))} / ${M.yaz(sinir)} ${M.URUNLER[i].birim}`);
    const gor = u.stok < 1 ? 0 : Math.ceil(Math.min(1, d) * r.mal.length);
    r.mal.forEach((m, k) => m.classList.toggle("yok", k >= gor));
    r.sat.disabled = u.stok < 1;
    r.sat.classList.toggle("ucuz", o < 1 && u.stok >= 1);
    yaz(r.satY, tl(M.satisGetirisi(s, i, u.stok)));
    r.yuk.disabled = s.para < b;
    yaz(r.yukA, n > 1 ? `Yükselt ×${n}` : "Yükselt");
    yaz(r.yukY, tl(b));
    const son = M.sonrakiEsik(u.sv), on = M.ESIKLER[M.ESIKLER.indexOf(son) - 1] ?? 0;
    r.esik.style.width = son ? `${((u.sv - on) / (son - on)) * 100}%` : "100%";
  });
  const kp = $(".kapali .dg");
  if (kp) { const i = satirlar.length; kp.disabled = s.para < M.seviyeBedeli(s, i); yaz($("small", kp), tl(M.seviyeBedeli(s, i))); }
  const g = M.GOREVLER[s.gorev], ge = $("#gorev");
  const il = g ? Math.min(g.hedef, g.ilerleme(s)) : 0, tam = g && il >= g.hedef;
  const im = g ? `${s.gorev}:${il}` : "bitti";
  if (ge.dataset.im !== im) {
    ge.dataset.im = im;
    ge.classList.toggle("tamam", !!tam);
    ge.disabled = !tam;
    ge.innerHTML = g ? `${paket(g.odul, "")}<span>${g.metin}<small>${tam ? `Tamam! Dokun, ${M.PAKETLER[g.odul].ad.toLowerCase()} senin` : `${il} / ${g.hedef}, ödül: ${M.PAKETLER[g.odul].ad.toLowerCase()}`}</small></span>` : "<span>Bütün görevler tamam<small>Pazarın en eskisi sensin</small></span>";
  }
}

// ---------- Ürün levhası ----------
function urunLevha(i) {
  levha = { tur: "urun", i };
  const u = M.URUNLER[i];
  $("#levha").innerHTML = `<div class="lbas">${kucuk(u.id)}<h2 id="lb">${u.ad}</h2><button class="yuvarlak" data-is="kapat" aria-label="Kapat">${SIMGE.kapat}</button></div>
    <div class="fiyatlar"><b class="el" id="lf"></b><span id="lo"></span></div><svg class="grafik" aria-hidden="true"></svg>
    <h3>Sat</h3><p>Çok satınca fiyat düşer, bir iki dakikada toparlar.</p>
    <div class="uclu">${[0.25, 0.5, 1].map((p) => `<button class="dg sat" data-is="satp:${i}:${p}">${p === 1 ? "Hepsi" : yuzde(p)}<small></small></button>`).join("")}</div>
    <h3>Al</h3><p id="lk"></p>
    <div class="uclu">${[0.25, 0.5, 1].map((p) => `<button class="dg" data-is="alp:${i}:${p}">${p === 1 ? "Doldur" : yuzde(p)}<small></small></button>`).join("")}</div>
    <div class="satir" id="lc"></div><div id="le"></div>
    <div class="satir"><span id="ld"></span><button class="dg sade" data-is="depo:${i}">Büyüt<small></small></button></div>
    <h3>Tezgâh</h3><dl id="lb2"></dl>`;
  cirakKur(i);
  levhaAc();
}
function cirakKur(i) {
  const u = s.urun[i];
  $("#lc").innerHTML = u.cirak ? `<span><b>Çırak çalışıyor</b><span id="lcy"></span></span>` : `<span><b>Çırak tut</b>Sen yokken de senin yerine satar.</span><button class="dg sade" data-is="cirak:${i}">Tut<small>${tl(M.cirakBedeli(i))}</small></button>`;
  $("#le").innerHTML = u.cirak ? `<input type="range" id="esik" min="60" max="160" step="5" value="${Math.round(u.esik * 100)}" aria-label="Çırağın satacağı en düşük fiyat, normalin yüzdesi">` : "";
}
function levhaAc() {
  const d = $("#levha");
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  levhaTaze();
}
function levhaTaze() {
  if (levha?.tur !== "urun" || !$("#levha").open) return;
  const i = levha.i, u = s.urun[i], o = M.oranFiyat(s, i), f = Math.round((o - 1) * 100), b = M.URUNLER[i].birim;
  yaz($("#lf"), tl(M.fiyat(s, i)));
  yaz($("#lo"), f === 0 ? "normal fiyatında" : `normalin %${Math.abs(f)} ${f > 0 ? "üstünde" : "altında"}`);
  $("#lo").className = o >= 1 ? "yk" : "as";
  cizgi($(".grafik"), s.gecmis[i], true);
  const bos = Math.max(0, M.depoSiniri(s, i) - u.stok), en = M.alinabilir(s, i);
  yaz($("#lk"), `Depoda ${M.yaz(bos)} ${b} yer var. Komisyon %${((M.makas(s) - 1) * 100).toFixed(1).replace(".", ",").replace(",0", "")}. Ucuzken al, yükselince sat.`);
  document.querySelectorAll("#levha [data-is^=satp]").forEach((d) => { const q = u.stok * d.dataset.is.split(":")[2]; d.disabled = q < 1; yaz($("small", d), tl(M.satisGetirisi(s, i, q))); });
  document.querySelectorAll("#levha [data-is^=alp]").forEach((d) => { const q = en * d.dataset.is.split(":")[2]; d.disabled = q < 1; yaz($("small", d), tl(M.alisBedeli(s, i, q))); });
  if (u.cirak) yaz($("#lcy"), `Fiyat normalin ${yuzde(u.esik)} seviyesine çıkınca satar (${tl(M.normalFiyat(s, i) * u.esik)}).`);
  else $("[data-is^=cirak]").disabled = s.para < M.cirakBedeli(i);
  $("#ld").innerHTML = `<b>Depo ${M.yaz(M.depoSiniri(s, i))} ${b}</b>Büyütünce 1,5 katına çıkar.`;
  const dp = $("[data-is^=depo]");
  dp.disabled = s.para < M.depoBedeli(s, i);
  yaz($("small", dp), tl(M.depoBedeli(s, i)));
  const son = M.sonrakiEsik(u.sv);
  $("#lb2").innerHTML = `<dt>Seviye</dt><dd>${u.sv}</dd><dt>Üretim</dt><dd>${M.uretimHizi(s, i).toFixed(2).replace(".", ",").replace(/^(\d{4,}),\d+$/, (_, n) => M.yaz(+n))} ${b}/sn</dd><dt>Normal fiyat</dt><dd>${tl(M.normalFiyat(s, i))}</dd>${son ? `<dt>Üretimin ikiye katlanacağı seviye</dt><dd>${son}</dd>` : ""}`;
}

// ---------- Paketler ----------
const ACIKLAMA = { kese: "3 kart", koli: "4 kart, en az biri az bulunur", sandik: "5 kart, en az biri nadir" };
function paketlerKur() {
  $("#ana").innerHTML = `<h2>Paketler</h2><p>Paketlerden esnaf kartları çıkar. Her kart kalıcı bir katkı verir, taşınsan da seninle gelir.</p>
    <div class="bedava"><span>Bedava kese<small id="bs"></small></span><button class="dg" data-is="bedava" id="bb"></button></div>
    <div class="liste">${M.PAKET_SIRA.map((t) => { const P = M.PAKETLER[t]; return `<article class="urunp">${paket(t, P.ad)}<div><h3>${P.ad}</h3><p>${ACIKLAMA[t]}</p>
      <div class="oran">${M.NADIRLIK.map((n) => `<span>${n.ad}</span><i class="n${n.id}" style="width:${P.oran[n.id] * 100}%"></i><span>%${(P.oran[n.id] * 100).toFixed(1).replace(".0", "").replace(".", ",")}</span>`).join("")}</div>
      <div class="sarilar"><button class="dg sari" data-is="ac:${t}"></button><button class="dg" data-is="paketal:${t}">Satın al<small></small></button></div></div></article>`; }).join("")}</div>
    <p style="margin-top:14px;font-size:14px">Paketler yalnızca oyun parasıyla alınır. Yüzdeler tek kart içindir; garantili kart bunlara eklenir.</p>`;
}
function paketlerTaze() {
  yaz($("#bs"), s.bedava >= M.BEDAVA_TAVAN ? `${s.bedava} tane birikti, daha fazlası birikmez` : `${s.bedava ? `${s.bedava} tane hazır. ` : ""}Sıradaki: ${sureYaz(s.bedavaKalan)}`);
  $("#bb").disabled = s.bedava < 1;
  yaz($("#bb"), s.bedava ? "Al ve aç" : "Bekleniyor");
  for (const t of M.PAKET_SIRA) {
    const a = $(`[data-is="ac:${t}"]`), al = $(`[data-is="paketal:${t}"]`), b = M.paketBedeli(s, t);
    a.hidden = !s.paket[t];
    yaz(a, `${s.paket[t]} paketin var, aç`);
    al.disabled = s.para < b;
    yaz($("small", al), tl(b));
  }
}

// ---------- Albüm ----------
function albumKur() {
  const n = Object.keys(s.kart).length;
  const grup = (ad, ks) => `<h3 class="bas">${ad}</h3><div class="kartlar">${ks.map((k) => kartHtml(k.id, s.kart[k.id])).join("")}</div>`;
  $("#ana").innerHTML = `<h2>Esnaf albümü</h2><p>${M.KARTLAR.length} karttan ${n} tanesi sende. Aynı kart tekrar çıkınca seviyesi yükselir.</p>
    ${grup("Bütün pazara bakanlar", M.KARTLAR.filter((k) => k.urun === undefined))}
    ${M.URUNLER.map((u, i) => (i <= s.enUrun + 1 ? grup(u.ad, M.KARTLAR.filter((k) => k.urun === i)) : "")).join("")}
    ${s.enUrun + 2 < M.URUNLER.length ? `<p style="margin-top:18px">Yeni tezgâhlar açtıkça onların esnafı da paketlerden çıkmaya başlar.</p>` : ""}`;
}

// ---------- Taşınma ----------
const kamyon = () => `<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="190" fill="#8fd0f5"/><circle cx="318" cy="46" r="24" fill="#ffd91a"/><path d="M-200 130Q-60 70 60 112 150 60 250 108 330 76 600 128V190H-200Z" fill="#8cc58f"/><path d="M-200 142Q90 104 220 136 320 116 600 146V190H-200Z" fill="#4f9d62"/>
  <g><path d="M276 96h70v44h-70Z" fill="#fff"/><path d="M270 82h82v14q-7 9-13.700 0-7 9-13.700 0-7 9-13.600 0-7 9-13.700 0-7 9-13.700 0-7 9-13.600 0Z" fill="#d42a24"/><path d="M286 112h22v28h-22Z" fill="#1650b8"/></g>
  <rect x="-200" y="146" width="800" height="50" fill="#4a5163"/><path d="M-200 170H600" stroke="#fff" stroke-width="4" stroke-dasharray="26 18"/>
  <g transform="translate(60 60)"><path d="M0 48H112V92H0Z" fill="#d42a24"/><path d="M0 78H112V92H0Z" fill="#a31b18"/><path d="M116 32H146Q152 32 155 38L166 62V92H116Z" fill="#1650b8"/><path d="M116 78H166V92H116Z" fill="#0d3a8c"/><path d="M124 40H143Q146 40 148 44L155 61H124Z" fill="#dff1fa"/><circle cx="160" cy="76" r="5" fill="#ffd91a"/>
  <g transform="translate(-3 -10) scale(.42)">${kasa("domates").replace(/<\/?svg[^>]*>/g, "")}</g><g transform="translate(52 -10) scale(.42)">${kasa("karpuz").replace(/<\/?svg[^>]*>/g, "")}</g><g transform="translate(24 -42) scale(.42)">${kasa("limon").replace(/<\/?svg[^>]*>/g, "")}</g>
  <g fill="#1c2333"><circle cx="30" cy="94" r="15"/><circle cx="136" cy="94" r="15"/></g><g fill="#c9d2e3"><circle cx="30" cy="94" r="6"/><circle cx="136" cy="94" r="6"/></g></g></svg>`;
function tasinKur() {
  $("#ana").innerHTML = `<div class="yol">${kamyon()}</div>
    <div class="beyaz"><h3>Sıradaki durak: ${M.semtAdi(s.tasinma + 1)}</h3><p id="ta"></p><div class="ilerle"><i></i></div><p id="tb"></p><button class="dg sat" data-is="tasin">Taşın<small></small></button></div>
    <div class="beyaz"><h3>Taşınınca ne olur?</h3><dl><dt>Kart albümün ve paketlerin</dt><dd>Seninle gelir</dd><dt>Görevlerin</dt><dd>Seninle gelir</dd><dt>Tezgâhlar, çıraklar, depolar</dt><dd>Sıfırlanır</dd><dt>Para</dt><dd>Sıfırlanır</dd></dl></div>
    <div class="beyaz"><h3>Defterin</h3><dl id="td"></dl></div>`;
}
function tasinTaze() {
  const e = M.tasinmaEsigi(s), k = M.tasinmaItibari(s), d = $("[data-is=tasin]");
  yaz($("#ta"), `Bu pazarda ${tl(e)} kazanınca taşınabilirsin. Her itibar puanı bütün fiyatları kalıcı olarak %5 artırır.`);
  $(".ilerle i").style.width = `${Math.min(100, (s.donem / e) * 100)}%`;
  yaz($("#tb"), `Kazandığın: ${tl(s.donem)}`);
  d.disabled = !k;
  yaz($("small", d), k ? `+${k} itibar kazanırsın` : "Henüz erken");
  $("#td").innerHTML = `<dt>İtibar</dt><dd>${s.itibar} (fiyatlar +%${s.itibar * 5})</dd><dt>Taşınma</dt><dd>${s.tasinma}</dd><dt>Toplam kazanç</dt><dd>${tl(s.omur)}</dd><dt>Açılan paket</dt><dd>${s.sayac.paket}</dd><dt>Toplanan kart</dt><dd>${Object.keys(s.kart).length} / ${M.KARTLAR.length}</dd>`;
}

// ---------- Küçük levhalar ----------
function soruLevha(baslik, metin, dugme, is, vazgec = "Vazgeç") {
  levha = { tur: "soru" };
  $("#levha").innerHTML = `<div class="lbas"><h2>${baslik}</h2></div>${metin}<button class="dg sat" data-is="${is}">${dugme}</button>${vazgec ? `<button class="dg sade" data-is="kapat">${vazgec}</button>` : ""}`;
  levhaAc();
}
function ayarLevha() {
  levha = { tur: "ayar" };
  $("#levha").innerHTML = `<div class="lbas"><h2>Ayarlar</h2><button class="yuvarlak" data-is="kapat" aria-label="Kapat">${SIMGE.kapat}</button></div>
    <div class="satir"><span><b>Ses</b>Satış, yükseltme ve paket sesleri</span><button class="dg sade" data-is="ses" aria-pressed="${s.ses}">${s.ses ? "Açık" : "Kapalı"}</button></div>
    <div class="satir"><span><b>Kayıt</b>${bulutYaz ? "Oyunun hesabına kaydediliyor; başka cihazdan da sürer." : "Oyunun bu tarayıcıda saklanıyor."}</span></div>
    <claude-share hidden><button class="dg">Oyunu paylaş</button></claude-share>
    <button class="dg sade" data-is="sifirsor">Baştan başla</button>`;
  levhaAc();
}
function donusLevha(r) {
  if (r.gecen < 60 || (r.kazanc <= 0 && !r.bedava)) return;
  const cirak = s.urun.some((u) => u.cirak);
  soruLevha("Tekrar hoş geldin", `<p>${sureYaz(r.gecen)} yoktun${r.sure < r.gecen ? `, tezgâhlar ilk ${sureYaz(r.sure)} çalıştı` : ""}.</p><h3>Bu arada</h3><dl>${r.kazanc > 0 ? `<dt>Çırakların kazandığı</dt><dd>${tl(r.kazanc)}</dd>` : ""}${r.bedava ? `<dt>Bedava kese</dt><dd>${r.bedava}</dd>` : ""}<dt>Dolan depo</dt><dd>${s.urun.filter((u, i) => u.sv && u.stok >= M.depoSiniri(s, i) * 0.99).length}</dd></dl>${cirak ? "" : "<h3>Çırak tut</h3><p>Çırağı olan tezgâh sen yokken de satar. Tezgâhın resmine dokunup tutabilirsin.</p>"}`, "Pazara dön", "kapat", "");
}

// ---------- Paket açma ----------
let acan = null;
function acilisBaslat(tip) {
  const P = M.PAKETLER[tip], ic = paket(tip, P.ad);
  acan = { tip };
  const d = $("#acilis");
  d.setAttribute("aria-label", `${P.ad} açılıyor`);
  d.innerHTML = `<div class="isik"></div><div class="sahne"><div class="pk"><div class="alt">${ic}</div><div class="ustu">${ic}</div><div class="kopan">${ic}</div><div class="el-iz"></div></div></div>
    <div class="altbar"><p>Yırtmak için çizgi boyunca kaydır</p><button class="dg sari" data-is="yirt">Yırt</button></div>`;
  if (!d.open) d.showModal();
  const pk = $(".pk", d);
  let bas = null;
  const ilerle = (p) => { pk.style.setProperty("--p", `${p * 100}%`); pk.style.setProperty("--k", p); };
  pk.onpointerdown = (e) => { bas = e.clientX; pk.setPointerCapture(e.pointerId); pk.classList.add("tutuldu"); };
  pk.onpointermove = (e) => {
    if (bas === null || acan.kartlar) return;
    const p = Math.min(1, Math.abs(e.clientX - bas) / (pk.clientWidth * 0.8));
    ilerle(p);
    if (p >= 1) yirt();
  };
  pk.onpointerup = pk.onpointercancel = () => { bas = null; if (!acan.kartlar) { ilerle(0); pk.classList.remove("tutuldu"); } };
}
function yirt() {
  if (!acan || acan.kartlar) return;
  const kartlar = (acan.kartlar = M.paketAc(s, acan.tip));
  if (!kartlar) return $("#acilis").close();
  kaydet();
  const pk = $(".pk");
  pk.style.setProperty("--p", "100%");
  pk.classList.add("tutuldu", "bitti");
  SES.yirt();
  setTimeout(() => {
    if (!$("#acilis").open) return;
    $(".sahne").innerHTML = `<div class="cikan ${["", "", "", "", "dort", "bes"][kartlar.length]}">${kartlar.map((k, i) => {
      const n = M.KART[k.id].nadir;
      const not = k.yeni ? "Yeni!" : k.iade ? `+${tl(k.iade)}` : k.atladi ? `Seviye ${k.sv}` : "+1 kopya";
      return `<button class="cevir n${n} ${n > 1 ? "parlak" : ""}" style="--s:${i}" data-is="cevir:${i}" aria-label="Kapalı kart ${i + 1}"><div><div class="yuz">${kartHtml(k.id, k)}</div><div class="ters">${kartArkasi}</div></div><span class="not">${not}</span></button>`;
    }).join("")}</div>`;
    $(".altbar").innerHTML = `<p>Çevirmek için kartlara dokun</p><button class="dg sari" data-is="hepsicevir">Hepsini çevir</button>`;
    $(".cevir").focus({ preventScroll: true });
  }, 480);
}
function cevir(i) {
  const b = document.querySelectorAll(".cevir")[i];
  if (!b || b.classList.contains("acik")) return;
  const k = acan.kartlar[i], K = M.KART[k.id];
  b.classList.add("acik");
  b.setAttribute("aria-label", `${K.ad}, ${M.NADIRLIK[K.nadir].ad}, ${etkiYaz(k.id, k.sv)}. ${$(".not", b).textContent}`);
  SES.kart(K.nadir);
  if (!document.querySelector(".cevir:not(.acik)")) {
    const kalan = M.PAKET_SIRA.filter((t) => s.paket[t]).at(0);
    $(".altbar").innerHTML = `${kalan ? `<button class="dg sari" data-is="ac:${kalan}">Bir paket daha aç<small>${M.PAKET_SIRA.filter((t) => s.paket[t]).map((t) => `${s.paket[t]} ${M.PAKETLER[t].ad.toLowerCase()}`).join(", ")}</small></button>` : ""}<button class="dg" data-is="acilisbitti">Pazara dön</button>`;
  }
}

// ---------- Eylemler ----------
function ucur(dugme, m) {
  const r = dugme.getBoundingClientRect(), e = document.createElement("div");
  e.className = "ucan el";
  e.textContent = m;
  e.style.left = `${r.left + 6}px`;
  e.style.top = `${r.top - 20}px`;
  (dugme.closest("dialog") ?? document.body).append(e);
  setTimeout(() => e.remove(), 900);
}
const satis = (i, q, d) => { const g = M.sat(s, i, q); if (g) { SES.sat(); ucur(d, `+${M.yaz(g)}`); } };
const IS = {
  sekme: (_, t) => { sekme = t; sekmeKur(); },
  sat: (d, i) => satis(+i, s.urun[i].stok, d),
  satp: (d, i, p) => satis(+i, s.urun[i].stok * p, d),
  alp: (d, i, p) => { const b = M.al(s, +i, M.alinabilir(s, +i) * p); if (b) { SES.al(); ucur(d, `−${M.yaz(b)}`); } },
  yukselt: (_, i) => {
    i = +i;
    const eski = s.urun[i].sv, c = M.esikCarpani(eski);
    if (!M.yukselt(s, i, adet(i))) return SES.hayir();
    SES.yuksel();
    if (!eski) { tost(`${M.URUNLER[i].ad} tezgâhı açıldı`); grafikler(); }
    else if (M.esikCarpani(s.urun[i].sv) > c) tost(`${M.URUNLER[i].ad} ${s.urun[i].sv}. seviye: üretim ikiye katlandı`);
  },
  kac: (_, n) => { kac = +n; document.querySelectorAll(".kac button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.is === `kac:${n}`)); },
  levha: (_, i) => urunLevha(+i),
  cirak: (_, i) => { if (M.cirakTut(s, +i)) { SES.yuksel(); cirakKur(+i); tost("Çırak işe başladı"); } },
  depo: (_, i) => { if (M.depoBuyut(s, +i)) SES.yuksel(); },
  gorev: () => { const o = M.gorevAl(s); if (o) { SES.yuksel(); acilisBaslat(o); } },
  bedava: () => { if (M.bedavaAl(s)) acilisBaslat("kese"); },
  paketal: (_, t) => { if (M.paketAl(s, t)) { SES.al(); acilisBaslat(t); } },
  ac: (_, t) => { if (s.paket[t]) acilisBaslat(t); },
  yirt, cevir: (_, i) => cevir(+i),
  hepsicevir: () => acan.kartlar.forEach((_, i) => setTimeout(() => cevir(i), i * 170)),
  acilisbitti: () => $("#acilis").close(),
  kapat: () => $("#levha").close(),
  ayar: ayarLevha,
  ses: (d) => { s.ses = !s.ses; d.textContent = s.ses ? "Açık" : "Kapalı"; d.setAttribute("aria-pressed", s.ses); SES.sat(); },
  sifirsor: () => soruLevha("Baştan başlansın mı?", "<p>Tezgâhların, paran, itibarın ve bütün kartların silinir. Bu geri alınamaz.</p>", "Her şeyi sil ve başla", "sifirla"),
  sifirla: () => { const n = s.nesil + 1; s = M.yeniOyun(); s.nesil = n; isit(); sekme = "pazar"; $("#levha").close(); sekmeKur(); kaydet(true); },
  tasin: () => soruLevha(`${M.semtAdi(s.tasinma + 1)} seni bekliyor`, `<p>${M.tasinmaItibari(s)} itibar kazanırsın. Tezgâhların ve paran sıfırlanır, kartların seninle gelir.</p>`, "Kamyonu yükle", "tasinonay"),
  tasinonay: () => { const k = M.tasin(s); $("#levha").close(); if (!k) return; isit(); SES.kart(3); sekme = "pazar"; sekmeKur(); tost(`${M.semtAdi(s.tasinma)} açıldı, +${k} itibar`); kaydet(true); },
};
document.addEventListener("click", (e) => {
  const d = e.target.closest("[data-is]");
  if (!d || d.disabled) { if (e.target.id === "levha") e.target.close(); return; }
  const [is, ...a] = d.dataset.is.split(":");
  IS[is]?.(d, ...a);
  taze();
});
document.addEventListener("input", (e) => { if (e.target.id === "esik" && levha?.tur === "urun") { s.urun[levha.i].esik = e.target.value / 100; levhaTaze(); } });
$("#levha").addEventListener("close", () => { levha = null; });
$("#acilis").addEventListener("close", () => { acan = null; sekmeKur(true); });

// ---------- Çerçeve ----------
const SEKMELER = [["pazar", "Pazar"], ["paket", "Paketler"], ["album", "Albüm"], ["tasin", "Taşın"]];
const KUR = { pazar: pazarKur, paket: paketlerKur, album: albumKur, tasin: tasinKur };
const TAZE = { pazar: pazarTaze, paket: paketlerTaze, album: () => {}, tasin: tasinTaze };
function sekmeKur(yerinde) {
  const y = $("#ana").scrollTop;
  KUR[sekme]();
  $("#ana").scrollTop = yerinde ? y : 0;
  document.querySelectorAll("nav button").forEach((b, i) => (SEKMELER[i][0] === sekme ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  taze();
}
function taze() {
  yaz($("#para"), tl(s.para));
  yaz($("#semt"), M.semtAdi(s.tasinma) + (s.itibar ? `, itibar ${s.itibar}` : ""));
  yaz($("#gelir"), `Saniyede ${tl(M.gelirTahmini(s))} değerinde mal geliyor`);
  const h = $("#haber");
  yaz(h, s.haber ? s.haber.metin : "Pazar sakin, fiyatlar kendi halinde");
  h.className = s.haber ? (s.haber.yon > 0 ? "iyi" : "kotu") : "";
  const n = s.bedava + M.PAKET_SIRA.reduce((t, p) => t + s.paket[p], 0);
  yaz($("#np"), String(n));
  $("#np").hidden = !n;
  $("#nt").hidden = !M.tasinmaItibari(s);
  TAZE[sekme]();
  levhaTaze();
}

// ---------- Kayıt ----------
function kaydet(hemen) {
  s.t = Math.max(s.t, Date.now());
  try { localStorage.setItem(ANAHTAR, JSON.stringify(s)); } catch { /* depolama kapalı olabilir */ }
  bulutYaz?.(hemen === true);
}
/** a kaydı b'den daha mı ileride? Baştan başlama (nesil) her şeyin önünde. */
const ileride = (a, b) => a.nesil !== b.nesil ? a.nesil > b.nesil : a.omur !== b.omur ? a.omur > b.omur : a.t > b.t;
function devral(o) {
  s = o;
  const r = M.yetis(s, Date.now());
  if (!s.gecmis[0].length) isit();
  $("#acilis").close();
  $("#levha").close();
  sekmeKur();
  donusLevha(r);
}
async function bulut() {
  const [db, user] = await Promise.all([window.claude?.use?.("db"), window.claude?.use?.("user")]);
  const kim = await user?.id();
  if (!db || !kim) return;
  const belge = db.doc(`data/users/${kim}/kayit`);
  let okundu = false, mesgul = false, sonra = 0;
  const oku = async () => {
    const k = await belge.get();
    if (k.metadata?.fromCache) return;
    okundu = true;
    if (!k.exists) return;
    const o = M.kayitOku(JSON.parse(k.data().veri));
    if (o && ileride(o, s) && !acan) devral(o);
  };
  const yazici = async (hemen) => {
    if (!okundu || mesgul || (!hemen && Date.now() < sonra)) return;
    mesgul = true;
    sonra = Date.now() + 30e3;
    try { await belge.set({ veri: JSON.stringify(s) }); } catch { /* sonraki turda yeniden denenir */ } finally { mesgul = false; }
  };
  await oku().catch(() => {});
  bulutYaz = yazici;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) oku().catch(() => {}); });
  setInterval(() => { if (!okundu) oku().catch(() => {}); }, 20e3);
}

// ---------- Başlangıç ----------
/** Yeni pazarda grafik boş kalmasın diye fiyatlar iki dakika önceden akmaya başlar; stok ve para değişmez. */
function isit() {
  const stok = s.urun.map((u) => u.stok), h = [s.bedava, s.bedavaKalan, s.haberKalan];
  s.haberKalan = 1e9;
  for (let k = 0; k < M.GECMIS; k++) { M.adim(s, 2); M.gecmiseYaz(s); }
  s.urun.forEach((u, i) => (u.stok = stok[i]));
  [s.bedava, s.bedavaKalan, s.haberKalan] = h;
}
function basla(sicak) {
  let yerel = null;
  try { yerel = M.kayitOku(JSON.parse(localStorage.getItem(ANAHTAR))); } catch { /* bozuk ya da kapalı */ }
  const onceki = M.kayitOku(sicak?.s);
  s = yerel && onceki ? (ileride(onceki, yerel) ? onceki : yerel) : yerel ?? onceki;
  $("#ayarac").innerHTML = SIMGE.ayar;
  $("#gezin").innerHTML = SEKMELER.map(([id, ad]) => `<button data-is="sekme:${id}">${SIMGE[id]}${ad}${id === "paket" ? '<i id="np"></i>' : id === "tasin" ? '<i id="nt">!</i>' : ""}</button>`).join("");
  if (s) devral(s);
  else { s = M.yeniOyun(); isit(); sekmeKur(); }

  let son = performance.now(), yazim = 0, kayit = 0;
  setInterval(() => {
    const t = performance.now(), dt = (t - son) / 1000;
    son = t;
    if (Date.now() - s.t > 30e3) donusLevha(M.yetis(s, Date.now()));
    else {
      const h = M.adim(s, Math.min(dt, 30));
      s.t = Date.now();
      if (h) ses([740], [740, 0.12]);
      if ((yazim += dt) >= 2) { yazim = 0; M.gecmiseYaz(s); grafikler(); }
    }
    if ((kayit += dt) >= 10) { kayit = 0; kaydet(); }
    if (!document.hidden) taze();
  }, 250);
  addEventListener("resize", grafikler);
  document.addEventListener("visibilitychange", () => { if (document.hidden) kaydet(true); });
  addEventListener("pagehide", () => kaydet(true));
  bulut().catch(() => {});
}
const hot = window.claude?.hot;
hot?.snapshot(() => ({ s }));
if (hot?.ready) hot.ready(basla); else basla(hot?.data ?? {});
