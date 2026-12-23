// Ekran, girdi, ses ve kayıt. Kurallar motor.js'te, ilan defteri ve botlar pazar.js'te, çizimler cizim.js'te.
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { TAKIMLAR, PARCALAR, PARCA, KALEMLER, KALEM, HAL, HAL_SON, NADIRLIK, SANDIKLAR, SANDIK_SIRA, TORPIL, MUSTERILER, SATICILAR, kalemAdi, hurda } from "./veri.js";
import { esya, sandik, portre, SIMGE } from "./cizim.js";

const $ = (q, k = document) => k.querySelector(q);
const $$ = (q, k = document) => [...k.querySelectorAll(q)];
const ANAHTAR = "bit-pazari:v3";
const tl = (n) => M.yaz(n) + " ₺";
const ondalik = (x) => (x < 100 ? x.toFixed(1).replace(".0", "").replace(".", ",") : M.yaz(x));
const buyuk = (x) => x[0].toLocaleUpperCase("tr") + x.slice(1);
const yuzde = (x) => `%${(x * 100).toFixed(1).replace(".0", "").replace(".", ",")}`;
const sureYaz = (sn) => {
  sn = Math.max(0, Math.ceil(sn));
  const sa = Math.floor(sn / 3600), dk = Math.floor((sn % 3600) / 60);
  return sa ? `${sa} sa ${dk} dk` : dk ? `${dk}:${String(sn % 60).padStart(2, "0")}` : `${sn} sn`;
};
const yaz = (el, m) => { if (el && el.textContent !== m) el.textContent = m; };
/** İçeriği yalnızca değiştiyse yeniler; klavye odağını korur. */
function koy(el, h) {
  if (!el || el._h === h) return false;
  const odak = el.contains(document.activeElement) && document.activeElement.dataset.is, kay = $$("[data-kay]", el).map((x) => x.scrollLeft);
  el._h = h;
  el.innerHTML = h;
  $$("[data-kay]", el).forEach((x, i) => (x.scrollLeft = kay[i] ?? 0));
  if (odak) $(`[data-is="${CSS.escape(odak)}"]`, el)?.focus();
  return true;
}
const az = matchMedia("(prefers-reduced-motion: reduce)");

let s, sekme = "dukkan", bulutYaz = null, basili = false;

// ---------- Ses ve titreşim ----------
let ctx, hisirti;
function sesAc() { ctx ??= new AudioContext(); ctx.resume(); return ctx; }
function ses(...notalar) {
  if (!s.ses) return;
  try {
    sesAc();
    for (const [f, t = 0, sure = 0.1, tip = "triangle", v = 0.12, f2] of notalar) {
      const o = ctx.createOscillator(), g = ctx.createGain(), b = ctx.currentTime + t;
      o.type = tip; o.frequency.setValueAtTime(f, b);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, b + sure);
      g.gain.setValueAtTime(0.0001, b); g.gain.exponentialRampToValueAtTime(v, b + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, b + sure);
      o.connect(g).connect(ctx.destination);
      o.start(b); o.stop(b + sure);
    }
  } catch { /* ses yoksa oyun sessiz sürer */ }
}
function hisir(sure, f, v) {
  if (!s.ses) return;
  try {
    sesAc();
    if (!hisirti) {
      hisirti = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const d = hisirti.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const k = ctx.createBufferSource(), sz = ctx.createBiquadFilter(), g = ctx.createGain(), b = ctx.currentTime;
    k.buffer = hisirti; sz.type = "bandpass"; sz.frequency.value = f; sz.Q.value = 0.8;
    g.gain.setValueAtTime(v, b); g.gain.exponentialRampToValueAtTime(0.0001, b + sure);
    k.connect(sz).connect(g).connect(ctx.destination);
    k.start(b, Math.random() * 0.3, sure);
  } catch { /* sessiz */ }
}
const titre = (...d) => { if (s.ses && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(d); } catch { /* yok */ } };
const GAM = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
let zincir = 0, zincirT = 0;
const SES = {
  tik: () => ses([420, 0, 0.05, "triangle", 0.06]),
  para: () => ses([988, 0, 0.07, "square", 0.03], [1319, 0.07, 0.22, "square", 0.035]),
  al: () => ses([330, 0, 0.07], [494, 0.06, 0.12]),
  hayir: () => ses([170, 0, 0.14, "square", 0.04, 120]),
  sil: () => hisir(0.09, 1500 + Math.random() * 1200, 0.09),
  kilit: () => { hisir(0.12, 700, 0.35); ses([110, 0, 0.18, "square", 0.08, 60]); },
  acil: () => { hisir(0.5, 500, 0.3); ses([196, 0, 0.5, "triangle", 0.12, 392], [294, 0.1, 0.5, "triangle", 0.1, 587]); },
  // Ne kadar değerliyse o kadar uzun ve yükselen bir ezgi
  cik: (d) => ses(...GAM.slice(d, d + 1 + Math.min(5, d + 1)).map((f, i) => [f, i * 0.075, 0.16 + d * 0.06, "triangle", 0.13])),
  birles: () => {
    zincir = performance.now() - zincirT < 2500 ? Math.min(zincir + 1, 6) : 0; zincirT = performance.now();
    ses([GAM[zincir], 0.3, 0.12], [GAM[zincir + 1], 0.38, 0.12], [GAM[zincir + 3], 0.46, 0.4, "triangle", 0.15]);
  },
  sevinc: () => ses([523, 0, 0.14], [659, 0.1, 0.14], [784, 0.2, 0.14], [1047, 0.32, 0.5, "triangle", 0.16], [1319, 0.36, 0.5, "triangle", 0.09]),
};

// ---------- Tost ve parçacıklar ----------
const ustKat = () => ["#kutla", "#acilis", "#levha"].map((q) => $(q)).find((d) => d.open) ?? document.body;
const tostEl = $("#tost"), ef = $("#efekt"), ec = ef.getContext("2d");
let tostZ;
function tost(m) {
  if (tostEl.parentNode !== ustKat()) ustKat().append(tostEl);
  tostEl.textContent = m;
  tostEl.classList.add("var");
  clearTimeout(tostZ);
  tostZ = setTimeout(() => tostEl.classList.remove("var"), 2600);
}
let zerre = [], donuyor = false;
const RENK = ["#f4b82e", "#e8566d", "#2fb5ad", "#fff6df", "#a874d6"];
const TUR = {
  toz: () => ({ vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 40, g: 20, r: 2 + Math.random() * 5, o: 0.7, renk: Math.random() < 0.5 ? "#b9a893" : "#8f7f70" }),
  para: () => ({ vx: (Math.random() - 0.5) * 320, vy: -260 - Math.random() * 260, g: 900, r: 6 + Math.random() * 4, o: 1, renk: "#f4b82e", para: true }),
  pir: () => { const a = Math.random() * 6.28, h = 60 + Math.random() * 260; return { vx: Math.cos(a) * h, vy: Math.sin(a) * h, g: 60, r: 3 + Math.random() * 6, o: 1, renk: Math.random() < 0.6 ? "#ffe9a0" : "#f4b82e", yildiz: true }; },
  konfeti: () => ({ vx: (Math.random() - 0.5) * 620, vy: -300 - Math.random() * 480, g: 720, r: 5 + Math.random() * 5, o: 1.8, renk: RENK[Math.floor(Math.random() * 5)], kagit: true }),
};
function sac(x, y, n, tur) {
  if (az.matches) return;
  if (ef.parentNode !== ustKat()) ustKat().append(ef);
  if (ef.width !== innerWidth || ef.height !== innerHeight) { ef.width = innerWidth; ef.height = innerHeight; }
  for (let i = 0; i < n && zerre.length < 260; i++) zerre.push({ x, y, t: 0, d: Math.random() * 6, ...TUR[tur]() });
  if (!donuyor) { donuyor = true; let son = performance.now(); requestAnimationFrame(function kare(t) {
    const dt = Math.min(0.05, Math.max(0, (t - son) / 1000)); son = t;
    ec.clearRect(0, 0, ef.width, ef.height);
    zerre = zerre.filter((z) => (z.t += dt) < z.o);
    for (const z of zerre) {
      z.vy += z.g * dt; z.x += z.vx * dt; z.y += z.vy * dt;
      ec.globalAlpha = Math.min(1, (1 - z.t / z.o) * 1.8); ec.fillStyle = z.renk;
      const w = Math.cos(z.t * 9 + z.d);
      ec.beginPath();
      if (z.yildiz) { const r = z.r * (1 - z.t / z.o); ec.moveTo(z.x, z.y - r * 2); ec.quadraticCurveTo(z.x, z.y, z.x + r * 2, z.y); ec.quadraticCurveTo(z.x, z.y, z.x, z.y + r * 2); ec.quadraticCurveTo(z.x, z.y, z.x - r * 2, z.y); ec.quadraticCurveTo(z.x, z.y, z.x, z.y - r * 2); }
      else if (z.kagit) ec.rect(z.x - z.r * w, z.y - z.r / 2, z.r * 2 * w, z.r);
      else ec.ellipse(z.x, z.y, z.para ? Math.abs(z.r * w) + 1 : z.r, z.r, 0, 0, 7);
      ec.fill();
    }
    ec.globalAlpha = 1;
    if (zerre.length) requestAnimationFrame(kare); else donuyor = false;
  }); }
}
const orta = (el) => { const r = el?.getBoundingClientRect(); return r?.width ? [r.left + r.width / 2, r.top + r.height / 2] : [innerWidth / 2, innerHeight / 2]; };
const sacEl = (el, n, tur) => sac(...orta(el), n, tur);

// ---------- Ortak parçalar ----------
const fiyat = (id, cls = "") => `<i class="etiket ${cls}" data-f="${id}"></i>`;
const gorunur = (k) => k.takim < M.acikTakim(s.sv);
const nd = (id) => `n${KALEM[id].nadir}`;
const kucuk = (id) => `<span class="kutu ${nd(id)}">${esya(id)}</span>`;
const secenek = (o, sec) => o.map(([v, t]) => `<option value="${v}"${String(v) === String(sec) ? " selected" : ""}>${t}</option>`).join("");
const altSekme = (ad, secili, o) => `<div class="alts" role="group">${o.map(([id, t]) => `<button data-is="alt:${ad}:${id}" aria-pressed="${id === secili}">${t}</button>`).join("")}</div>`;
const alt = { depo: "parca", pazar: "al" };
function cizgi(v) {
  if (v.length < 3) return "";
  const a = Math.min(...v), b = Math.max(...v), y = (x) => (30 - ((x - a) / (b - a || 1)) * 26).toFixed(1);
  return `<svg class="cizgi" viewBox="0 0 120 34" preserveAspectRatio="none" role="img" aria-label="Son dakikalarda en ucuz ilan: ${tl(v[0])} iken ${tl(v.at(-1))}"><path d="M${v.map((x, i) => `${((i / (v.length - 1)) * 120).toFixed(1)} ${y(x)}`).join("L")}" fill="none" stroke="currentColor" stroke-width="2.500" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}

// ---------- Dükkân ----------
const GOREV_YOL = { sandik: "sandik", vitrin: "dukkan", musteri: "dukkan", alis: "pazar", birlesim: "depo", satis: "depo", topla: "pazar", karli: "pazar", takas: "depo", takim: "dukkan", muzelik: "depo" };
function gorevHtml() {
  const g = M.gorevDurum(s);
  if (!g) return "";
  return `<button class="gorev ${g.tamam ? "tamam" : ""}" data-is="${g.tamam ? "gorev" : `sekme:${GOREV_YOL[g.say]}`}">${sandik(g.odul)}<span>${g.metin}<small>${g.tamam ? "Tamam! Dokun, ödülünü al" : `${g.simdi} / ${g.hedef}, ödül: ${SANDIKLAR[g.odul].ad.toLocaleLowerCase("tr")}`}</small></span></button>`;
}
function musteriHtml() {
  return `<div class="musteriler" data-kay>${s.musteri.map((m, i) => {
    if (!m.ist) return `<div class="mus bos"><p>${s.sayac.sandik ? "Kapıdan biri giriyor" : "Önce bir kutu aç, müşteri gelsin"}</p></div>`;
    const hazir = M.musteriHazir(s, m), [ad, yuz] = MUSTERILER[m.kim];
    return `<article class="mus ${hazir ? "hazir" : ""}"><div class="kim">${portre(yuz, m.kim)}</div><p class="balon"><b>${ad}</b> ${m.soz}</p>
<div class="ister">${m.ist.map(([id, n]) => `<button data-is="bak:${id}" class="${M.adet(s, id) >= n ? "var" : ""}" aria-label="${buyuk(kalemAdi(id))}, ${Math.min(n, M.adet(s, id))} / ${n}">${kucuk(id)}<b>${Math.min(n, M.adet(s, id))}/${n}</b></button>`).join("")}</div>
<div class="verir">${sandik(m.odul)}<span>${SANDIKLAR[m.odul].ad}<br><b>+ ${tl(m.para)}</b></span></div>
${hazir ? `<button class="dg sari" data-is="ver:${i}">Ver, sandığı al</button>` : `<button class="dg sade" data-is="gonder:${i}">Başka müşteri</button>`}</article>`;
  }).join("")}</div>`;
}
function kasaHtml() {
  const g = M.gelir(s);
  return `<div class="kasa"><svg viewBox="0 0 90 76" aria-hidden="true"><path d="M22 6H68V26H22Z" fill="#2d1533"/><path d="M27 10H63V22H27Z" fill="#aef0dc"/><path d="M12 26H78L86 60H4Z" fill="#e8566d"/><path d="M62 26H78L86 60H66Z" fill="#b8344f"/><path d="M2 58H88V74H2Z" fill="#f4b82e"/><path d="M36 63H54V68H36Z" fill="#8f5f12"/><g fill="#fffaf4"><circle cx="24" cy="36" r="4"/><circle cx="37" cy="36" r="4"/><circle cx="50" cy="36" r="4"/><circle cx="22" cy="48" r="4"/><circle cx="36" cy="48" r="4"/><circle cx="50" cy="48" r="4"/></g><circle cx="68" cy="42" r="6" fill="#f4b82e"/></svg>
<p><b data-kasa></b><small>${g ? `Vitrin dakikada ${ondalik(g)} ₺ kazandırıyor` : "Vitrine parça koyunca para birikir"}</small></p><button class="dg sari" data-is="kasa" id="kasadg">Topla</button></div>`;
}
function vitrinHtml() {
  const oneri = M.vitrinOneri(s), n = M.acikTakim(s.sv), iyi = Object.fromEntries(oneri.map((id) => [KALEM[id].p, id]));
  const raflar = TAKIMLAR.slice(0, n).map((t, ti) => {
    const hal = M.takimHali(s, ti), var_ = t.parca.filter(([p]) => s.vitrin[p]).length;
    return `<section class="raf ${hal ? "tam" : ""}"><header><h3>${t.ad}</h3><span>${hal ? `${HAL[hal]} takım, ×${1 + hal}` : `${var_} / 5`}</span><b>${ondalik(M.takimGeliri(s, ti))} ₺/dk</b></header><div class="gozler">${t.parca.map(([p, ad]) => {
      const c = s.vitrin[p], y = iyi[p];
      if (y) return `<button class="goz yeni" data-is="vitrine:${y}" aria-label="${ad}, vitrine çıkar">${esya(y)}<em>${c ? "Yenile" : "Koy"}</em></button>`;
      return c ? `<button class="goz" data-is="bak:${p}.${c}" aria-label="${buyuk(kalemAdi(`${p}.${c}`))}">${esya(`${p}.${c}`)}</button>` : `<button class="goz bosg" data-is="bak:${p}.1" aria-label="${ad}, eksik">${esya(`${p}.2`)}<em>${ad}</em></button>`;
    }).join("")}</div></section>`;
  }).join("");
  const sonra = TAKIMLAR[n];
  return `<div class="basl"><h2>Vitrin</h2>${oneri.length > 1 ? `<button class="dg sari" data-is="hepsivitrin">${oneri.length} parçayı diz</button>` : ""}</div>${raflar}${sonra ? `<p class="kilitli">${SIMGE.kilit}<span><b>${sonra.ad}</b> rafı ${sonra.sv}. seviyede açılır</span></p>` : ""}`;
}

// ---------- Depo ----------
const sirali = () => KALEMLER.filter((k) => M.adet(s, k.id)).sort((a, b) => (M.adet(s, b.id) >= 3 && !!M.ustu(b.id)) - (M.adet(s, a.id) >= 3 && !!M.ustu(a.id)) || b.deger - a.deger);
const birlesir = () => KALEMLER.filter((k) => M.adet(s, k.id) >= 3 && M.ustu(k.id));
/** Müşterinin beklediği parçayı "hepsini birleştir" yutmasın */
const beklenen = (id) => s.musteri.reduce((n, m) => n + (m.ist?.find((x) => x[0] === id)?.[1] ?? 0), 0);
const topluBirlesir = () => birlesir().filter((k) => M.adet(s, k.id) - beklenen(k.id) >= 3);
function depoHtml() {
  const L = sirali();
  if (!L.length) return `<div class="bosluk"><p>Depon boş. Bir sandık aç ya da pazara uğra.</p><button class="dg sari" data-is="sekme:sandik">Sandıklara git</button></div>`;
  const tb = topluBirlesir().length;
  return `${tb > 1 ? `<button class="dg sari genis" data-is="hepsibirles">${tb} üçlüyü birleştir</button>` : ""}<div class="izgara">${L.map((k) => {
    const n = M.adet(s, k.id), ol = n >= 3 && M.ustu(k.id), bek = beklenen(k.id);
    return `<div class="parca ${nd(k.id)} ${ol ? "olur" : ""}"><button data-is="bak:${k.id}">${esya(k.id)}<strong>${buyuk(kalemAdi(k.id))}</strong>${fiyat(k.id)}</button><i class="say">${n}</i>${bek ? `<i class="bek">Bekleyen var</i>` : ""}${ol ? `<button class="dg sari" data-is="birles:${k.id}">Birleştir</button>` : ""}</div>`;
  }).join("")}</div>`;
}
let pota = {};
const potaListe = () => Object.entries(pota).flatMap(([id, n]) => Array(Math.min(n, M.adet(s, id))).fill(id));
function takasHtml() {
  const L = potaListe(), d = M.takasDurum(s, L), kalan = sirali().filter((k) => M.adet(s, k.id) > (pota[k.id] ?? 0)), hedef = d.sonra ?? d.tip;
  return `<div class="takas"><div class="hedef">${sandik(d.tip ?? hedef)}<div><b>${d.tip ? `${SANDIKLAR[d.tip].ad} hazır` : `${SANDIKLAR[hedef].ad} için ekle`}</b><div class="cubuk"><i style="width:${(d.oran * 100).toFixed(0)}%"></i></div><small>${d.tip && d.sonra ? `Biraz daha eklersen ${SANDIKLAR[d.sonra].ad.toLocaleLowerCase("tr")} olur` : d.tip ? "En büyük sandığa yetiyor" : "Eskici verdiklerini tartar, karşılığında sandık verir"}</small></div></div>
<div class="pota">${L.length ? Object.entries(pota).filter(([id]) => M.adet(s, id)).map(([id, n]) => `<button data-is="cikar:${id}" aria-label="${buyuk(kalemAdi(id))}, geri al">${kucuk(id)}<b>${Math.min(n, M.adet(s, id))}</b></button>`).join("") : "<p>Fazla parçalarına dokun, buraya gelsin</p>"}</div>
<div class="iki"><button class="dg sade" data-is="fazla">Fazlaları ekle</button><button class="dg sari" data-is="takas" ${d.tip ? "" : "disabled"}>${d.tip ? "Sandığı al" : "Yetmiyor"}</button></div></div>
<div class="izgara dar">${kalan.map((k) => `<div class="parca ${nd(k.id)}"><button data-is="ekle:${k.id}">${esya(k.id)}<strong>${buyuk(kalemAdi(k.id))}</strong></button><i class="say">${M.adet(s, k.id) - (pota[k.id] ?? 0)}</i></div>`).join("")}</div>`;
}

// ---------- Pazar ----------
const suz = { takim: "", hal: "", sira: "yarar", kac: 24 };
const oranF = (k) => { const f = M.alinacak(s, k.id); return f === null ? 9 : f / s.pazar.ort[k.id]; };
const SIRA = {
  yarar: (a, b) => M.neden(s, b.id).length - M.neden(s, a.id).length || a.deger - b.deger,
  firsat: (a, b) => oranF(a) - oranF(b),
  ucuz: (a, b) => (M.alinacak(s, a.id) ?? 1e12) - (M.alinacak(s, b.id) ?? 1e12),
  pahali: (a, b) => (M.alinacak(s, b.id) ?? 0) - (M.alinacak(s, a.id) ?? 0),
};
let pazarSira = null;
function pazarListe() {
  pazarSira ??= KALEMLER.filter((k) => gorunur(k) && (suz.takim === "" || k.takim === +suz.takim) && (suz.hal === "" || k.c === +suz.hal)).sort(SIRA[suz.sira]);
  return `<div class="satirlar">${pazarSira.slice(0, suz.kac).map((k) => `<div class="sr"><button class="ana" data-is="bak:${k.id}">${kucuk(k.id)}<span><strong>${buyuk(kalemAdi(k.id))}</strong><small data-n="${k.id}"></small></span></button><button class="al" data-is="hizlial:${k.id}" aria-label="${buyuk(kalemAdi(k.id))} al">${fiyat(k.id)}<small>Al</small></button></div>`).join("")}</div>${pazarSira.length > suz.kac ? `<button class="dg koyu genis" data-is="dahafazla">Daha fazla göster</button>` : ""}`;
}
/** Dalgın satıcının ucuza bıraktığı ilan; botlar da peşindedir */
function kelepir() {
  let iyi = null, o = 0.66;
  for (const k of KALEMLER) { if (!gorunur(k)) continue; const f = M.alinacak(s, k.id); if (f && f > 3 && f <= s.para && oranF(k) < o) { o = oranF(k); iyi = k; } }
  return iyi;
}
let kelepirId = null;
function kelepirHtml() {
  if (!kelepirId || !KALEM[kelepirId] || oranF(KALEM[kelepirId]) > 0.72 || M.alinacak(s, kelepirId) > s.para) kelepirId = kelepir()?.id ?? null;
  if (!kelepirId) return "";
  return `<div class="kelepir">${esya(kelepirId)}<p><b>Kelepir!</b> ${buyuk(kalemAdi(kelepirId))}<small>Genelde ${tl(P.yuvarla(s.pazar.ort[kelepirId]))}. Başkası kapmadan al</small></p><button class="dg" data-is="hizlial:${kelepirId}">${fiyat(kelepirId)}</button></div>`;
}
const ilanSay = (id) => { const n = P.ilanlar(s.pazar, id).length, y = M.neden(s, id)[0]; return `${n ? `${n} ilan` : "İlan yok"}${y ? `. ${y.metin}` : ""}`; };
function ilanlarimHtml() {
  const L = M.ilanlarim(s);
  return `<p class="acik">${M.ilanYeri(s.sv)} ilan yerinin ${L.length} tanesi dolu. İlanın satılana ya da sen çekene kadar durur.</p>${L.length ? `<div class="satirlar">${L.map((x) => {
    const on = P.ilanlar(s.pazar, x.id).findIndex((i) => i.n === x.n), low = M.enUcuz(s, x.id);
    return `<div class="sr ilan"><button class="ana" data-is="bak:${x.id}">${kucuk(x.id)}<span><strong>${buyuk(kalemAdi(x.id))}</strong><small>${on ? `Önünde ${on} ilan var, en ucuzu ${tl(low)}` : "Sırada ilk sensin"}</small></span><i class="etiket">${tl(x.f)}</i></button><div class="iki"><button class="dg sade" data-is="cek:${x.id}:${x.n}">Geri çek</button><button class="dg" data-is="esitle:${x.id}:${x.n}" ${on && low < x.f ? "" : "disabled"}>En ucuza eşitle</button></div></div>`;
  }).join("")}</div>` : `<div class="bosluk"><p>Şu an ilanın yok. Depondaki bir parçaya dokun, fiyatını sen koy.</p><button class="dg sari" data-is="sekme:depo">Depoya git</button></div>`}`;
}
function satilanHtml() {
  return s.defter.length ? `<p class="acik">Al satla toplam kârın: <b>${tl(s.sayac.kar)}</b></p><div class="satirlar">${s.defter.map((d) => `<div class="sr"><button class="ana" data-is="bak:${d.id}">${kucuk(d.id)}<span><strong>${buyuk(kalemAdi(d.id))}</strong><small>${tl(d.f)}'ye satıldı</small></span></button>${d.kar == null ? "" : `<b class="${d.kar >= 0 ? "art" : "eks"}">${d.kar >= 0 ? "+" : ""}${tl(d.kar)}</b>`}</div>`).join("")}</div>` : `<div class="bosluk"><p>Daha bir şey satmadın.</p></div>`;
}

// ---------- Sandıklar ----------
function gunHtml() {
  if (s.gun.son === M.gunAnahtari()) return "";
  const g = s.gun.say % 7;
  return `<div class="gun"><div class="yedi">${M.GUNLUK.map((t, i) => `<span class="${i < g ? "gecti" : i === g ? "bugun" : ""}">${sandik(t)}</span>`).join("")}</div><button class="dg sari" data-is="gunluk">Bugünün sandığını al</button></div>`;
}
const bedavaHtml = () => s.bedava ? `<div class="bedava"><p><b>${s.bedava} bedava kutu</b><small>${s.bedava < M.BEDAVA_TAVAN ? `Sonraki <span data-z="bedava"></span> sonra` : "Yer kalmadı, al ki yenisi gelsin"}</small></p><button class="dg" data-is="bedava">Al ve aç</button></div>` : `<div class="bedava bekle"><p><b>Bedava kutu yolda</b><small><span data-z="bedava"></span> sonra kapında</small></p></div>`;
function eldekiHtml() {
  const L = SANDIK_SIRA.filter((t) => s.sandik[t]);
  return `<h2>Sandıkların</h2>${L.length ? `<div class="eldeki">${L.map((t) => `<button data-is="ac:${t}">${sandik(t)}<b>${SANDIKLAR[t].ad}</b><i class="say">${s.sandik[t]}</i></button>`).join("")}</div>` : `<p class="acik">Açılmamış sandığın yok. Müşteriler, görevler ve takas sandık kazandırır.</p>`}<p class="acik">${s.torpil < TORPIL - 1 ? `En geç ${TORPIL - s.torpil} sandık içinde nadir ya da efsane bir parça çıkar.` : "Sıradaki sandıkta nadir ya da efsane bir parça kesin!"}</p>`;
}
const satilikHtml = () => `<h2>Eskiciden al</h2><div class="satirlar">${SANDIK_SIRA.map((t) => {
  const S = SANDIKLAR[t], acik = M.sandikAcik(s, t), f = M.sandikFiyati(s, t);
  return `<div class="satilik ${acik ? "" : "kapali"}">${sandik(t)}<div><h3>${S.ad}</h3><p>${S.adet} parça</p><dl>${S.nadir.map((x, i) => (x ? `<div class="n${i}"><dt>${NADIRLIK[i]}</dt><dd>${yuzde(x)}</dd></div>` : "")).join("")}</dl></div>${acik ? `<button class="dg" data-is="sandikal:${t}" ${s.para < f ? "disabled" : ""}>${tl(f)}</button>` : `<p class="kilitli">${SIMGE.kilit}<span>${S.sv}. seviyede</span></p>`}</div>`;
}).join("")}</div><p class="acik dip">Oranlar parça başınadır. Sandıklar yalnızca oyun parasıyla alınır.</p>`;

// ---------- Ekran çerçevesi ----------
const modaHtml = () => `<p class="moda">${SIMGE.moda}<span><b>Moda: ${TAKIMLAR[s.moda.simdi].ad}</b> <span data-z="moda"></span> daha</span><span>Sırada ${TAKIMLAR[s.moda.sonra].ad}</span></p>`;
const suzHtml = () => `<div class="suz"><select data-suz="takim" aria-label="Takım">${secenek([["", "Her takım"], ...TAKIMLAR.slice(0, M.acikTakim(s.sv)).map((t, i) => [i, t.ad])], suz.takim)}</select><select data-suz="hal" aria-label="Hâl">${secenek([["", "Her hâl"], ...[1, 2, 3, 4, 5].map((c) => [c, HAL[c]])], suz.hal)}</select><select data-suz="sira" aria-label="Sıralama">${secenek([["yarar", "İşine yarayan"], ["firsat", "Fırsatlar"], ["ucuz", "Önce ucuz"], ["pahali", "Önce pahalı"]], suz.sira)}</select></div>`;
const EKRAN = {
  dukkan: () => ({ gorev: gorevHtml(), musteri: musteriHtml(), kasa: kasaHtml(), vitrin: vitrinHtml() }),
  depo: () => ({ alts: altSekme("depo", alt.depo, [["parca", "Parçalar"], ["takas", "Takas"]]), ic: alt.depo === "takas" ? takasHtml() : depoHtml() }),
  pazar: () => ({
    alts: altSekme("pazar", alt.pazar, [["al", "Pazar"], ["ilan", `İlanlarım`], ["satilan", "Satılanlar"]]),
    ...(alt.pazar === "al" ? { moda: modaHtml(), kelepir: kelepirHtml(), suz: suzHtml(), ic: pazarListe() } : { ic: alt.pazar === "ilan" ? ilanlarimHtml() : satilanHtml() }),
  }),
  sandik: () => ({ gun: gunHtml(), bedava: bedavaHtml(), eldeki: eldekiHtml(), satilik: satilikHtml() }),
};
const SEKMELER = [["dukkan", "Dükkân"], ["depo", "Depo"], ["pazar", "Pazar"], ["sandik", "Sandıklar"]];
let kurulu = "";
function ekranCiz() {
  const e = EKRAN[sekme](), a = sekme + Object.keys(e);
  if (kurulu !== a) { kurulu = a; $("#ana").innerHTML = Object.keys(e).map((k) => `<div id="b-${k}"></div>`).join(""); }
  for (const k in e) koy($(`#b-${k}`), e[k]);
}
function sekmeKur(id = sekme) {
  sekme = id; kurulu = ""; pazarSira = null; suz.kac = 24;
  for (const b of $$("#gezin button")) b.dataset.is === `sekme:${id}` ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  ekranCiz(); canli();
  $("#ana").scrollTop = 0;
}
const rozet = (id, n) => { const e = $(`#r-${id}`); yaz(e, String(n)); e.hidden = !n; };
let paraG = null; // ekranda sayan para
function paraSay() {
  if (paraG === null || az.matches) paraG = s.para;
  const f = s.para - paraG;
  paraG = Math.abs(f) < 1 ? s.para : paraG + f * 0.22;
  yaz($("#para"), tl(Math.round(paraG)));
  if (paraG !== s.para) requestAnimationFrame(paraSay);
}
/** Sık değişen sayılar: fiyatlar, süreler, kasa. Sayfayı yeniden kurmadan yazılır. */
function canli() {
  const z = { moda: s.moda.kalan, bedava: s.bedavaKalan };
  for (const e of $$("[data-z]")) yaz(e, sureYaz(z[e.dataset.z]));
  for (const e of $$("[data-f]")) {
    const id = e.dataset.f, f = M.alinacak(s, id) ?? M.enUcuz(s, id), m = f === null ? "yok" : tl(f);
    if (e.textContent === m) continue;
    if (e._f && f) { e.classList.remove("cikti", "indi"); void e.offsetWidth; e.classList.add(f > e._f ? "cikti" : "indi"); }
    e._f = f; e.textContent = m;
  }
  for (const e of $$("[data-n]")) yaz(e, ilanSay(e.dataset.n));
  yaz($("[data-kasa]"), tl(s.kasa));
  const kd = $("#kasadg"); if (kd) kd.disabled = s.kasa < 1;
}
function taze() {
  if (basili) return;
  const o = !$("#acilis").open;
  if (o) ekranCiz();
  if ($("#levha").open) levhaTaze();
  canli();
  if (paraG !== s.para) paraSay();
  const sv = $("#seviye"); yaz($("b", sv), String(s.sv)); sv.style.setProperty("--d", `${Math.min(100, (s.xp / M.xpGerek(s.sv)) * 100).toFixed(1)}%`);
  sv.setAttribute("aria-label", `Seviye ${s.sv}`);
  rozet("dukkan", s.musteri.filter((m) => M.musteriHazir(s, m)).length + M.vitrinOneri(s).length);
  rozet("depo", topluBirlesir().length);
  rozet("sandik", SANDIK_SIRA.reduce((t, k) => t + s.sandik[k], 0) + s.bedava + (s.gun.son !== M.gunAnahtari()));
  if (o && !$("#kutla").open) {
    if (sira.length) kutlaAc(sira.shift());
    else for (const x of M.seviyeBak(s)) sira.push(seviyeKutla(x));
  }
}

// ---------- Kutlamalar ----------
const sira = [];
const seviyeKutla = (x) => ({ ust: `<div class="madalya">${x.sv}</div>`, ad: `${x.sv}. seviye!`, ic: `${x.yeni.length ? `<ul>${x.yeni.map((y) => `<li>${y}</li>`).join("")}</ul>` : ""}<p>Hediyen: ${SANDIKLAR[x.odul].ad.toLocaleLowerCase("tr")}</p>`, ac: x.odul });
function kutlaAc(k) {
  const d = $("#kutla");
  d.innerHTML = `<div class="isin"></div><div class="ic">${k.ust}<h2>${k.ad}</h2>${k.ic}${k.ac && s.sandik[k.ac] ? `<button class="dg sari" data-is="kutlaac:${k.ac}">Sandığı aç</button><button class="dg cam" data-is="kutlakapat">Sonra</button>` : `<button class="dg sari" data-is="kutlakapat">${k.dugme ?? "Devam"}</button>`}</div>`;
  d.showModal();
  SES.sevinc(); titre(30, 40, 60);
  if (!k.sakin) for (const x of [0.2, 0.5, 0.8]) sac(innerWidth * x, innerHeight * 0.45, 40, "konfeti");
}
function takimKutla(r) {
  sira.push({
    ust: `<div class="takimsira">${TAKIMLAR[r.takim].parca.map(([p]) => esya(`${p}.${s.vitrin[p]}`)).join("")}</div>`,
    ad: r.hal === 1 ? `${TAKIMLAR[r.takim].ad} tamam!` : `${TAKIMLAR[r.takim].ad} artık ${HAL[r.hal].toLocaleLowerCase("tr")}!`,
    ic: `<p>Bu rafın geliri ${1 + r.hal} katına çıktı. Hediyen: ${SANDIKLAR[r.odul].ad.toLocaleLowerCase("tr")}</p>`, ac: r.odul,
  });
}

// ---------- Levha (alttan açılan sayfa) ----------
let levha = null, satF = null;
const baslik = (ad) => `<div class="lbas"><h2>${ad}</h2><button class="yuvarlak" data-is="kapat" aria-label="Kapat">${SIMGE.kapat}</button></div>`;
const LEVHA = {
  kalem(id) {
    const k = KALEM[id], p = PARCA[k.p], n = M.adet(s, id), B = P.basamaklar(s.pazar, id), f = M.alinacak(s, id), u = M.ustu(id), ned = M.neden(s, id);
    const ilk = B.find((b) => b.adet > b.benim), top = ilk ? ilk.adet - ilk.benim : 0, yet = f ? Math.min(top, Math.floor(s.para / f)) : 0, enk = Math.max(1, ...B.slice(0, 5).map((b) => b.adet));
    const mal = s.maliyet[id];
    return {
      bas: baslik(buyuk(kalemAdi(id))),
      ust: `<div class="vit ${nd(id)}"><div class="res">${esya(id)}</div><div>${fiyat(id, "buyuk")}<p>${f ? "şu an en ucuz ilan" : "şu an satan yok"}</p><p><b>${NADIRLIK[p.nadir]}</b>, ${TAKIMLAR[p.takim].ad}</p>${cizgi(s.pazar.gecmis[id])}</div></div>${ned.length ? `<p class="neden">${ned.map((x) => `<span>${x.metin}</span>`).join("")}</p>` : ""}`,
      hal: `<div class="haller">${[1, 2, 3, 4, 5].map((c) => `<button data-is="bak:${k.p}.${c}" aria-pressed="${c === k.c}">${esya(`${k.p}.${c}`)}<small>${HAL[c]}</small><b data-f="${k.p}.${c}"></b></button>`).join("")}</div>`,
      elde: `<div class="elde"><p><b>Depoda ${n} tane</b>${mal ? `<small>Tanesine ortalama ${tl(mal.t / mal.n)} verdin</small>` : ""}</p>${u ? `<div class="uclu">${[0, 1, 2].map((i) => `<i class="${i < n ? "dolu" : ""}"></i>`).join("")}</div>` : ""}</div>
<div class="iki">${u ? `<button class="dg sari" data-is="birles:${id}" ${n < 3 ? "disabled" : ""}>Birleştir<small>${n < 3 ? `${3 - n} tane daha lazım` : `${HAL[k.c + 1]} olur`}</small></button>` : ""}<button class="dg" data-is="vitrine:${id}" ${n && k.c > (s.vitrin[k.p] ?? 0) ? "" : "disabled"}>Vitrine koy<small>${s.vitrin[k.p] ? (s.vitrin[k.p] >= k.c ? "Vitrinde iyisi var" : `Şimdiki: ${HAL[s.vitrin[k.p]].toLocaleLowerCase("tr")}`) : `+${ondalik(M.parcaGeliri(k.p, k.c))} ₺/dk`}</small></button></div>`,
      al: `<h3>İlan defteri</h3>${B.length ? `<div class="defter">${B.slice(0, 5).map((b) => `<div class="${b.benim ? "ben" : ""}"><b>${tl(b.f)}</b><i style="width:${((b.adet / enk) * 100).toFixed(0)}%"></i><span>${b.adet} ilan${b.benim ? ", sen de varsın" : b.satici.length === 1 ? `, ${SATICILAR[b.satici[0]]}` : ""}</span></div>`).join("")}${B.length > 5 ? `<p>Üstünde ${B.slice(5).reduce((t, b) => t + b.adet, 0)} ilan daha</p>` : ""}</div>` : `<p class="not">Kimse satmıyor. İlk ilanı koyan fiyatı belirler.</p>`}
${f ? `<div class="iki"><button class="dg sari" data-is="al:${id}:${f}" ${s.para < f ? "disabled" : ""}>1 tane al<small>${tl(f)}</small></button>${top > 1 ? `<button class="dg" data-is="topla:${id}:${f}" ${yet < 2 ? "disabled" : ""}>${yet < top && yet > 1 ? `${yet} ilanı topla` : `${top} ilanın hepsini al`}<small>${tl((yet > 1 ? yet : top) * f)}</small></button>` : ""}</div>` : ""}`,
      sat: n ? `<h3>Sat</h3><div class="fkoy"><button class="dg sade" data-is="fiyat:-1" aria-label="Azalt">−</button><input id="satf" inputmode="numeric" aria-label="Satış fiyatı" autocomplete="off"><button class="dg sade" data-is="fiyat:1" aria-label="Artır">+</button></div><p class="not" id="satnot"></p><div class="iki"><button class="dg sade" data-is="hurda:${id}">Hurdacıya ver<small>hemen ${tl(hurda(k))}</small></button><button class="dg sari" data-is="ilan:${id}">İlana koy<small id="satel"></small></button></div>` : "",
    };
  },
  ayar: () => ({ bas: baslik("Ayarlar"), ic: `<div class="ayarsr"><p><b>Ses ve titreşim</b></p><button class="dg ${s.ses ? "" : "sade"}" data-is="ses">${s.ses ? "Açık" : "Kapalı"}</button></div>
<p class="not">Pazardaki öteki alıcı ve satıcılar şimdilik bot. Seninle aynı ilanları kullanırlar; fiyatı yine ilanlar belirler.</p><p class="not">Sen yokken vitrin çeyrek hızla ve en çok 8 saat kazandırır.</p>
<dl class="sayilar"><div><dt>Açılan sandık</dt><dd>${M.yaz(s.sayac.sandik)}</dd></div><div><dt>Sevinen müşteri</dt><dd>${M.yaz(s.sayac.musteri)}</dd></div><div><dt>Birleştirme</dt><dd>${M.yaz(s.sayac.birlesim)}</dd></div><div><dt>Al sat kârı</dt><dd>${tl(s.sayac.kar)}</dd></div></dl><button class="dg sade genis" data-is="sifirsor">Baştan başla</button>` }),
  sifir: () => ({ bas: baslik("Baştan başlansın mı?"), ic: `<p>Dükkânın, paran ve bütün parçaların silinir. Geri alınamaz.</p><div class="iki"><button class="dg sade" data-is="kapat">Vazgeç</button><button class="dg kirmizi" data-is="sifirla">Sil ve başla</button></div>` }),
  seviye: () => { const t = TAKIMLAR.find((x) => x.sv > s.sv), k = SANDIK_SIRA.find((x) => SANDIKLAR[x].sv > s.sv); return { bas: baslik(`${s.sv}. seviye`), ic: `<div class="cubuk"><i style="width:${Math.min(100, (s.xp / M.xpGerek(s.sv)) * 100)}%"></i></div><p>Sonraki seviyeye ${Math.max(0, M.xpGerek(s.sv) - s.xp)} ustalık kaldı. Sandık açmak, birleştirmek, vitrin dizmek ve müşteri sevindirmek ustalık kazandırır.</p>${t ? `<p>${t.sv}. seviyede <b>${t.ad}</b> takımı gelir.</p>` : ""}${k ? `<p>${SANDIKLAR[k].sv}. seviyede <b>${SANDIKLAR[k].ad.toLocaleLowerCase("tr")}</b> satışa çıkar.</p>` : ""}` }; },
};
function levhaTaze() {
  const e = LEVHA[levha[0]](levha[1]);
  for (const k in e) koy($(`#l-${k}`), e[k]);
  satYaz();
}
function levhaAc(ad, id) {
  const d = $("#levha"), ayni = d.open && levha?.[0] === ad;
  levha = [ad, id]; satF = null;
  if (!ayni) { d.innerHTML = Object.keys(LEVHA[ad](id)).map((k) => `<div id="l-${k}"></div>`).join(""); d.scrollTop = 0; }
  levhaTaze(); canli();
  if (!d.open) d.showModal();
}
const satFiyat = () => satF ?? M.tahmini(s, levha[1]);
function satYaz() {
  const g = $("#satf");
  if (!g) return;
  const f = satFiyat(), id = levha[1], low = M.enUcuz(s, id), mal = s.maliyet[id];
  if (document.activeElement !== g || satF === null) g.value = String(f);
  const e = P.eleGecen(f), on = P.ilanlar(s.pazar, id).filter((x) => x.f <= f).length;
  yaz($("#satel"), `eline ${tl(e)}`);
  yaz($("#satnot"), M.ilanlarim(s).length >= M.ilanYeri(s.sv) ? "İlan yerin kalmadı, önce birini çek ya da satılmasını bekle." : low && f < low * 0.8 ? `En ucuz ilan ${tl(low)}, bu fiyat çok altında.` : `${on ? `Önünde ${on} ilan olur` : "Sırada ilk sen olursun"}${mal ? Math.abs(e - mal.t / mal.n) < 1 ? ", verdiğin para geri gelir" : `, satılırsa ${e > mal.t / mal.n ? "kârın" : "zararın"} ${tl(Math.abs(e - mal.t / mal.n))}` : ""}.`);
}

// ---------- Sandık açma: kapağı aç, tozu sil ----------
let acan = null;
const TOZ = 150;
let tozResmi;
function tozCiz() {
  if (tozResmi) return tozResmi;
  const c = (tozResmi = document.createElement("canvas")), x = c.getContext("2d");
  c.width = c.height = TOZ;
  x.fillStyle = "#9c8b79"; x.fillRect(0, 0, TOZ, TOZ);
  for (let i = 0; i < 90; i++) { x.fillStyle = ["#b3a28e", "#857565", "#a89782"][i % 3]; x.globalAlpha = 0.35; x.beginPath(); x.ellipse(Math.random() * TOZ, Math.random() * TOZ, 8 + Math.random() * 22, 5 + Math.random() * 12, Math.random() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 700; i++) { x.fillStyle = i % 2 ? "#d4c6b2" : "#6b5d50"; x.globalAlpha = 0.5; x.fillRect(Math.random() * TOZ, Math.random() * TOZ, 1.6, 1.6); }
  return c;
}
function acilisBaslat(tip) {
  const parca = M.sandikAc(s, tip);
  if (!parca) return;
  acan = { tip, parca, goz: [], kalan: parca.length, el: null };
  const d = $("#acilis");
  d.innerHTML = `<div class="isin"></div><div class="sahne"><button class="kapali-s" data-is="kapak" aria-label="Sandığı aç">${sandik(tip)}</button></div><div class="altb"><p>${SANDIKLAR[tip].ad}</p><p class="ip">Açmak için dokun</p></div>`;
  if (!d.open) d.showModal();
}
function kapakAc() {
  const e = $(".kapali-s");
  if (!e || e.classList.contains("sars")) return;
  e.classList.add("sars");
  SES.kilit(); titre(20, 40, 20);
  setTimeout(() => {
    if (!acan || !e.isConnected) return;
    e.classList.add("acil"); SES.acil(); titre(50);
    sacEl(e, 34, "toz"); sacEl(e, 16, "pir");
    setTimeout(tepsiKur, az.matches ? 0 : 420);
  }, az.matches ? 0 : 380);
}
const deger = (id) => Math.min(4, KALEM[id].nadir + (KALEM[id].c - 1));
function tepsiKur() {
  if (!acan) return;
  const L = acan.parca;
  $(".sahne").innerHTML = `<div class="tepsi k${L.length}">${L.map(({ id }, i) => `<button class="gz ${nd(id)} d${deger(id)}" style="--s:${i}" data-is="silbir:${i}" aria-label="Tozlu parça ${i + 1}"><span class="yer">${esya(id)}<canvas width="${TOZ}" height="${TOZ}"></canvas></span><span class="yazi"></span></button>`).join("")}</div>`;
  $(".altb").innerHTML = `<p>Parmağınla tozunu sil</p><button class="dg cam" data-is="hepsisil">Hepsini sil</button>`;
  $$(".gz").forEach((el, i) => { const c = $("canvas", el), x = c.getContext("2d"); x.drawImage(tozCiz(), 0, 0); x.globalCompositeOperation = "destination-out"; x.lineCap = "round"; x.lineWidth = 46; acan.goz[i] = { el, c, x, nokta: new Set(), acik: false }; });
}
let sonSil = 0;
/** Ekrandaki bir çizgi boyunca bütün tozlu gözleri siler */
function silCiz(x0, y0, x1, y1) {
  let degdi = false;
  acan.goz.forEach((g, i) => {
    if (g.acik) return;
    const r = g.c.getBoundingClientRect(), o = TOZ / r.width, a = [(x0 - r.left) * o, (y0 - r.top) * o], b = [(x1 - r.left) * o, (y1 - r.top) * o];
    if (Math.max(a[0], b[0]) < -20 || Math.min(a[0], b[0]) > TOZ + 20 || Math.max(a[1], b[1]) < -20 || Math.min(a[1], b[1]) > TOZ + 20) return;
    degdi = true;
    g.x.beginPath(); g.x.moveTo(...a); g.x.lineTo(b[0] + 0.1, b[1]); g.x.stroke();
    const dx = b[0] - a[0], dy = b[1] - a[1], uz = dx * dx + dy * dy || 1;
    for (let n = 0; n < 36; n++) {
      const px = ((n % 6) + 0.5) * TOZ / 6, py = (Math.floor(n / 6) + 0.5) * TOZ / 6, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / uz));
      if (Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy) < 24) g.nokta.add(n);
    }
    if (g.nokta.size >= 20) gozAc(i);
  });
  if (degdi && performance.now() - sonSil > 55) { sonSil = performance.now(); SES.sil(); sac(x1, y1, 3, "toz"); }
}
function gozAc(i) {
  const g = acan?.goz[i];
  if (!g || g.acik) return;
  g.acik = true;
  const { id, yeni } = acan.parca[i], d = deger(id), ned = M.neden(s, id)[0], b = M.adet(s, id) >= 3 && M.ustu(id);
  g.el.classList.add("acik");
  g.el.setAttribute("aria-label", buyuk(kalemAdi(id)));
  $(".yazi", g.el).innerHTML = `<strong>${buyuk(kalemAdi(id))}</strong><b>${tl(M.tahmini(s, id))}</b>${yeni || b || ned ? `<em>${yeni ? "Yeni!" : b ? "Üçlendi!" : ned.metin}</em>` : ""}`;
  SES.cik(d); titre(...(d > 2 ? [40, 40, 90] : [12 + d * 12]));
  sacEl(g.el, 6 + d * 14, d ? "pir" : "toz");
  if (d >= 3) { $("#acilis").classList.remove("coskun"); void $("#acilis").offsetWidth; $("#acilis").classList.add("coskun"); sac(innerWidth / 2, innerHeight * 0.4, 70, "konfeti"); }
  if (!--acan.kalan) setTimeout(acilisSon, 350);
}
function acilisSon() {
  if (!acan) return;
  const t = acan.parca.reduce((x, { id }) => x + M.tahmini(s, id), 0), sonra = s.sandik[acan.tip] ? acan.tip : SANDIK_SIRA.findLast((k) => s.sandik[k]);
  $(".altb").innerHTML = `<p>Hepsi ${tl(t)} ediyor</p>${sonra ? `<button class="dg sari" data-is="ac:${sonra}">Bir sandık daha aç<small>${SANDIKLAR[sonra].ad}, ${s.sandik[sonra]} tane</small></button>` : ""}<button class="dg ${sonra ? "cam" : "sari"}" data-is="acilisbitti">Depoya koy</button>`;
}

// ---------- Birleştirme gösterisi ----------
function birlesGoster(id, u) {
  const e = document.createElement("div");
  e.className = "birlesme";
  e.innerHTML = `<div class="halka"></div>${[0, 1, 2].map((i) => `<div class="uc" style="--a:${i * 120}deg">${esya(id)}</div>`).join("")}<div class="son">${esya(u)}<b>${buyuk(kalemAdi(u))}</b></div>`;
  ustKat().append(e);
  setTimeout(() => { sac(innerWidth / 2, innerHeight * 0.42, 16 + KALEM[u].c * 8, "pir"); titre(35); }, 320);
  setTimeout(() => e.remove(), 1250);
}

// ---------- Eylemler ----------
const kapildi = () => { SES.hayir(); tost("Bu ilanı başkası kaptı"); };
function parcaAl(id, tavan, el) {
  if ((M.alinacak(s, id) ?? 0) > s.para) { SES.hayir(); return tost("Paran yetmiyor"); }
  const f = M.satinAl(s, id, tavan);
  if (!f) return kapildi();
  SES.al(); titre(10); sacEl(el, 8, "pir");
  tost(M.adet(s, id) >= 3 && M.ustu(id) ? `${buyuk(kalemAdi(id))} üçlendi, birleştirebilirsin!` : `${buyuk(kalemAdi(id))} senin, ${tl(f)}`);
}
function vitrine(id, el) {
  const r = M.vitrineKoy(s, id);
  if (!r) return SES.hayir();
  SES.cik(KALEM[id].c - 1); sacEl(el, 14, "pir"); titre(15);
  if (r.takim !== undefined) takimKutla(r);
}
const IS = {
  sekme: (_, id) => { $("#levha").close(); sekmeKur(id); SES.tik(); },
  alt: (_, ad, id) => { alt[ad] = id; sekmeKur(); SES.tik(); },
  ayar: () => levhaAc("ayar"), seviye: () => levhaAc("seviye"), sifirsor: () => levhaAc("sifir"),
  kapat: () => $("#levha").close(),
  ses: () => { s.ses = !s.ses; SES.para(); },
  sifirla: () => { const n = s.nesil + 1, o = s.ses; s = M.yeniOyun(); s.nesil = n; s.ses = o; paraG = null; pota = {}; $("#levha").close(); sekmeKur("dukkan"); kaydet(true); karsila(); },
  bak: (_, id) => { levhaAc("kalem", id); SES.tik(); },
  gorev: (el) => { sacEl(el, 24, "konfeti"); const o = M.gorevAl(s); if (o) { SES.sevinc(); acilisBaslat(o); } },
  ver: (el, i) => { const m = M.musteriyeVer(s, +i); if (!m) return; SES.para(); titre(20, 30, 20); sacEl(el, 22, "para"); tost(`${MUSTERILER[m.kim][0]} çok sevindi, ${tl(m.para)} ve bir ${SANDIKLAR[m.odul].ad.toLocaleLowerCase("tr")} verdi`); setTimeout(() => { if (ustKat() === document.body) acilisBaslat(m.odul); taze(); }, az.matches ? 0 : 650); },
  gonder: (_, i) => { M.musteriyiGonder(s, +i); SES.tik(); },
  kasa: (el) => { const n = M.kasaTopla(s); if (!n) return; SES.para(); titre(15); sacEl(el, Math.min(40, 8 + Math.floor(Math.log2(n) * 3)), "para"); },
  vitrine: (el, id) => vitrine(id, el),
  hepsivitrin: () => { for (const id of M.vitrinOneri(s)) { const r = M.vitrineKoy(s, id); if (r?.takim !== undefined) takimKutla(r); } SES.cik(2); sac(innerWidth / 2, innerHeight / 2, 30, "pir"); },
  birles: (_, id) => { const u = M.birlestir(s, id); if (!u) return SES.hayir(); SES.birles(); birlesGoster(id, u); if ($("#levha").open) setTimeout(() => { if ($("#levha").open && levha[1] === id) { levhaAc("kalem", u); } }, 700); },
  hepsibirles: () => { let n = 0, son; for (const k of topluBirlesir()) while (M.adet(s, k.id) - beklenen(k.id) >= 3) { son = [k.id, M.birlestir(s, k.id)]; n++; } if (n) { SES.birles(); birlesGoster(...son); tost(`${n} birleştirme yaptın`); } },
  ekle: (_, id) => { if ((pota[id] ?? 0) < M.adet(s, id)) { pota[id] = (pota[id] ?? 0) + 1; SES.tik(); } },
  cikar: (_, id) => { if (!--pota[id]) delete pota[id]; SES.tik(); },
  fazla: () => { let n = 0; for (const k of KALEMLER) { const f = M.adet(s, k.id) - beklenen(k.id); if (f > 0 && k.c <= (s.vitrin[k.p] ?? 0) && f > (pota[k.id] ?? 0)) { pota[k.id] = f; n++; } } SES.tik(); if (!n) tost("Eklenecek fazla parça yok"); },
  takas: (el) => { const t = M.takasYap(s, potaListe()); if (!t) return SES.hayir(); pota = {}; sacEl(el, 20, "pir"); acilisBaslat(t); },
  hizlial: (el, id) => parcaAl(id, el._f ?? $("[data-f]", el)?._f, el),
  al: (el, id, f) => parcaAl(id, +f, el),
  topla: (el, id, f) => {
    if (M.alinacak(s, id) !== +f) return kapildi();
    const r = M.basamakTopla(s, id), y = M.alinacak(s, id);
    if (!r.adet) return kapildi();
    SES.al(); SES.para(); titre(15, 30, 15); sacEl(el, 26, "pir");
    tost(y && y > r.f ? `${r.adet} ilanı topladın, en ucuzu artık ${tl(y)}` : `${r.adet} ilanı topladın`);
  },
  fiyat: (_, y) => { const f = satFiyat(); satF = +y > 0 ? f + P.kademe(f) : P.altKademe(f); SES.tik(); document.activeElement?.blur?.(); satYaz(); },
  ilan: (el, id) => { const f = P.yuvarla(satFiyat()); if (!M.ilanKoy(s, id, f)) { SES.hayir(); return tost(M.adet(s, id) ? "İlan yerin kalmadı" : "Bu parçadan kalmadı"); } satF = null; SES.al(); sacEl(el, 8, "pir"); tost(`${tl(f)}'ye ilana koydun`); },
  hurda: (el, id) => { const f = M.hurdayaVer(s, id); if (f) { SES.para(); sacEl(el, 8, "para"); } },
  cek: (_, id, n) => { M.ilanCek(s, id, +n); SES.tik(); },
  esitle: (_, id, n) => { const f = M.enUcuz(s, id); if (M.ilanCek(s, id, +n)) M.ilanKoy(s, id, f); SES.tik(); },
  dahafazla: () => { suz.kac += 24; },
  gunluk: (el) => { sacEl(el, 30, "konfeti"); const o = M.gunlukAl(s); if (o) acilisBaslat(o); },
  bedava: () => { if (M.bedavaAl(s)) acilisBaslat("karton"); },
  sandikal: (el, t) => { if (!M.sandikAl(s, t)) return SES.hayir(); SES.al(); acilisBaslat(t); },
  ac: (_, t) => acilisBaslat(t),
  kapak: kapakAc,
  silbir: (_, i, ev) => { if (ev.detail === 0) gozAc(+i); }, // klavye ve ekran okuyucu; parmak silerek açar
  hepsisil: (el) => { el.disabled = true; acan.goz.forEach((g, i) => !g.acik && setTimeout(() => gozAc(i), i * (az.matches ? 0 : 190))); },
  acilisbitti: () => $("#acilis").close(),
  kutlakapat: () => $("#kutla").close(),
  kutlaac: (_, t) => { $("#kutla").close(); acilisBaslat(t); },
};
document.addEventListener("click", (ev) => {
  if (ev.target.id === "levha") { const r = ev.target.getBoundingClientRect(); if (ev.clientY < r.top || ev.clientX < r.left || ev.clientX > r.right || ev.clientY > r.bottom) ev.target.close(); return; }
  const el = ev.target.closest("[data-is]");
  if (!el || el.disabled) return;
  const [ad, ...a] = el.dataset.is.split(":");
  s.hamle++;
  IS[ad](el, ...a, ev);
  basili = false;
  taze();
});
document.addEventListener("change", (ev) => { const k = ev.target.dataset.suz; if (k) { suz[k] = ev.target.value; suz.kac = 24; pazarSira = null; taze(); $("#b-suz")._h = suzHtml(); } });
document.addEventListener("input", (ev) => { if (ev.target.id === "satf") { satF = Math.max(1, parseInt(ev.target.value.replace(/\D/g, ""), 10) || 1); satYaz(); } });
let iz = null;
addEventListener("pointerdown", (ev) => {
  basili = true;
  if (acan?.goz.length && ev.target.closest(".sahne")) { iz = [ev.clientX, ev.clientY]; silCiz(...iz, ...iz); }
});
addEventListener("pointermove", (ev) => { if (iz && acan) { silCiz(...iz, ev.clientX, ev.clientY); iz = [ev.clientX, ev.clientY]; } });
for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => { iz = null; setTimeout(() => (basili = false), 60); });
$("#acilis").addEventListener("close", () => { if (!$("#acilis").open) { acan = null; $("#acilis").innerHTML = ""; $("#acilis").classList.remove("coskun"); kaydet(); taze(); } });
$("#levha").addEventListener("close", () => { if (!$("#levha").open) { document.activeElement?.blur?.(); } });
// İçinde toz ya da tost duran bir pencere boşaltılırken onları kaybetmemek için
for (const q of ["#acilis", "#kutla", "#levha"]) new MutationObserver(() => { for (const e of [tostEl, ef]) if (!e.isConnected) ustKat().append(e); }).observe($(q), { childList: true, attributes: true, attributeFilter: ["open"] });

function olaylar(o) {
  for (const x of o) {
    if (x.tip === "satildi") {
      SES.para(); if (ustKat() === document.body) sacEl($("#para"), 14, "para");
      if (!$("#acilis").open) tost(`${buyuk(kalemAdi(x.id))} satıldı, eline ${tl(P.eleGecen(x.f))} geçti${x.kar > 0 ? `, ${tl(x.kar)} kâr!` : ""}`);
    } else if (x.tip === "moda" && !$("#acilis").open && s.sayac.alis) tost(`Yeni moda: ${TAKIMLAR[s.moda.simdi].ad}. Fiyatlar oynayacak`);
  }
}

// ---------- Kayıt ----------
function kaydet(hemen) {
  try { localStorage.setItem(ANAHTAR, M.kayitYaz(s)); } catch { /* depolama kapalı */ }
  bulutYaz?.(hemen);
}
const ileride = (a, b) => (a.nesil !== b.nesil ? a.nesil > b.nesil : a.hamle !== b.hamle ? a.hamle > b.hamle : a.t > b.t);
function donus(r) {
  if (r.gecen < 120) return;
  sira.push({
    sakin: true, ust: `<div class="takimsira">${sandik("karton")}</div>`, ad: "Dükkânın çalıştı", dugme: "Dükkâna gir",
    ic: `<dl class="sayilar"><div><dt>Kasada biriken</dt><dd>${tl(r.vitrin)}</dd></div>${r.satis.length ? `<div><dt>${r.satis.length} ilanın satıldı</dt><dd>${tl(r.satisTutar)}</dd></div>` : ""}${r.bedava ? `<div><dt>Bedava kutu</dt><dd>${r.bedava}</dd></div>` : ""}</dl><p>${sureYaz(r.gecen)} yoktun${r.gecen > r.sure ? ", vitrin ilk 8 saat kazandırdı" : ""}.</p>`,
  });
}
function karsila() {
  sira.push({ sakin: true, ust: `<div class="takimsira">${esya("cezve.1")}${esya("gramofon.1")}${esya("calar.1")}</div>`, ad: "Dedenin dükkânı artık senin", ic: "<p>İçerisi tozlu ama bu kutulardan hazine çıkabilir. Tozu sil, ne bulduğuna bak.</p>", ac: "karton" });
}
function devral(o) {
  s = o; paraG = null;
  const r = M.yetis(s, Date.now());
  $("#acilis").close(); $("#levha").close();
  sekmeKur(); donus(r);
}
async function bulut() {
  const [db, user] = await Promise.all([window.claude?.use?.("db"), window.claude?.use?.("user")]);
  const kim = await user?.id();
  if (!db || !kim) return;
  const belge = db.doc(`data/users/${kim}/kayit3`);
  let okundu = false, mesgul = false, sonra = 0;
  const oku = async () => {
    const k = await belge.get();
    if (k.metadata?.fromCache) return;
    okundu = true;
    const o = k.exists && M.kayitOku(k.data().veri);
    if (o && ileride(o, s) && !acan) { sira.length = 0; $("#kutla").close(); devral(o); }
  };
  const yazici = async (hemen) => {
    if (!okundu || mesgul || (!hemen && Date.now() < sonra)) return;
    mesgul = true;
    sonra = Date.now() + 60e3;
    try { await belge.set({ veri: M.kayitYaz(s, true) }); } catch { /* sonraki turda yeniden denenir */ } finally { mesgul = false; }
  };
  await oku().catch(() => {});
  bulutYaz = yazici;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) oku().catch(() => {}); });
  setInterval(() => { if (!okundu) oku().catch(() => {}); }, 20e3);
}

// ---------- Başlangıç ----------
function basla(sicak) {
  let yerel = null;
  try { yerel = M.kayitOku(localStorage.getItem(ANAHTAR)); } catch { /* depolama kapalı */ }
  const onceki = sicak?.s ? M.kayitOku(sicak.s) : null;
  const eski = yerel && onceki ? (ileride(onceki, yerel) ? onceki : yerel) : yerel ?? onceki;
  $("#ayarac").innerHTML = SIMGE.ayar;
  $("#gezin").innerHTML = SEKMELER.map(([id, ad]) => `<button data-is="sekme:${id}">${SIMGE[id]}${ad}<i id="r-${id}" hidden></i></button>`).join("");
  if (eski) devral(eski);
  else { s = M.yeniOyun(); sekmeKur(); karsila(); }
  taze();

  let son = performance.now(), kayit = 0;
  setInterval(() => {
    const t = performance.now(), dt = (t - son) / 1000;
    son = t;
    if (Date.now() - s.t > 30e3) donus(M.yetis(s, Date.now()));
    else { olaylar(M.adim(s, Math.min(dt, 30))); s.t = Date.now(); }
    if ((kayit += dt) >= 10) { kayit = 0; kaydet(); }
    if (!document.hidden) taze();
  }, 500);
  document.addEventListener("visibilitychange", () => { if (document.hidden) kaydet(true); });
  addEventListener("pagehide", () => kaydet(true));
  bulut().catch(() => {});
}
const hot = window.claude?.hot;
hot?.snapshot(() => ({ s: s ? M.kayitYaz(s) : null }));
if (hot?.ready) hot.ready(basla); else basla(hot?.data ?? {});
