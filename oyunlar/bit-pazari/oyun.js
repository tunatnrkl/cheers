// Ekran, girdi, ses, sıralama ve kayıt. Kurallar motor.js'te, ilan defteri ve botlar pazar.js'te, çizimler cizim.js'te.
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { MALLAR, MAL, URUNLER, ANTIKALAR, RUTBE, RUTBE_KAR, FAB, SANDIKLAR, SANDIK_SIRA, MUSTERILER, SATICILAR, DERS } from "./veri.js";
import { esya, sandik, portre, fabrika, SIMGE } from "./cizim.js";

const $ = (q, k = document) => k.querySelector(q);
const $$ = (q, k = document) => [...k.querySelectorAll(q)];
const ANAHTAR = "bit-pazari:v4";
const tl = (n) => M.yaz(n) + " ₺";
const kucukH = (x) => x.toLocaleLowerCase("tr");
const buyuk = (x) => x[0].toLocaleUpperCase("tr") + x.slice(1);
const yuzde = (x) => `%${Math.round(x * 100)}`;
const temiz = (x) => String(x).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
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

let s, sekme = "pazar", bulutYaz = null, basili = false, ortak = null;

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
const ciz = (id) => esya(id, MAL[id].tip);
const renk = (id) => `n${{ ham: 0, urun: 1, antika: 3 }[MAL[id].tip]}`;
const kucuk = (id) => `<span class="kutu ${renk(id)}">${ciz(id)}</span>`;
const fiyat = (id, cls = "") => `<i class="etiket ${cls}" data-f="${id}"></i>`;
const acikMal = (m) => m.bolum <= s.rutbe;
const acikMallar = (tip) => MALLAR.filter((m) => m.tip === tip && acikMal(m));
/** Kâr yazısı: artı yeşil, eksi kırmızı */
const karYaz = (k) => `<b class="${k >= 0 ? "art" : "eks"}">${k >= 0 ? "+" : ""}${tl(k)}</b>`;
function cizgi(v) {
  if (v.length < 3) return "";
  const a = Math.min(...v), b = Math.max(...v), y = (x) => (30 - ((x - a) / (b - a || 1)) * 26).toFixed(1);
  return `<svg class="cizgi" viewBox="0 0 120 34" preserveAspectRatio="none" role="img" aria-label="Son dakikalarda en ucuz ilan: ${tl(v[0])} iken ${tl(v.at(-1))}"><path d="M${v.map((x, i) => `${((i / (v.length - 1)) * 120).toFixed(1)} ${y(x)}`).join("L")}" fill="none" stroke="currentColor" stroke-width="2.500" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}


// ---------- Üstteki hedef ----------
const sonrakiKar = () => RUTBE_KAR[s.rutbe + 1];
function hedefHtml() {
  const d = M.dersDurum(s);
  if (d) return `<div class="hedefk ders"><div class="adimlar" aria-label="${DERS.length} adımın ${d.no + 1}. adımı">${DERS.map((_, i) => `<i class="${i < d.no ? "bitti" : i === d.no ? "simdi" : ""}"></i>`).join("")}</div><h2>${d.ad}</h2><p>${d.metin}</p>${d.hedef > 1 ? `<b class="sayi">${d.simdi} / ${d.hedef}</b>` : ""}</div>`;
  const y = sonrakiKar();
  if (!y) return `<div class="hedefk"><h2>Çarşının kralı sensin</h2><p>Artık tek rakibin sıralamadakiler.</p></div>`;
  const once = RUTBE_KAR[s.rutbe], o = Math.max(0, Math.min(1, (s.kar - once) / (y - once)));
  return `<div class="hedefk"><h2>Hedef: ${RUTBE[s.rutbe + 1]} ol</h2><div class="cubuk"><i style="width:${(o * 100).toFixed(1)}%"></i></div><p><b>${tl(Math.max(1, y - s.kar))}</b> daha kâr et. Açılacaklar: ${URUNLER.filter((m) => m.bolum === s.rutbe + 1).map((m) => kucukH(m.ad)).join(", ")}</p></div>`;
}

// ---------- Dükkân ----------
function siparisHtml() {
  if (!M.siparisYeri(s)) return "";
  return `<h2>Siparişler</h2><div class="siparisler">${s.siparis.map((x, i) => {
    if (!x.id) return `<div class="sip bos">Yeni müşteri yolda</div>`;
    const n = Math.min(x.n, M.adet(s, x.id)), [ad, yuz] = MUSTERILER[x.kim];
    return `<article class="sip ${n >= x.n ? "hazir" : ""}"><div class="kim">${portre(yuz, x.kim)}</div><p><b>${ad}</b>${x.n} ${kucukH(MAL[x.id].ad)} istiyor. Tanesine <b class="ic">${tl(x.f)}</b> verecek.<small><span data-sip="${i}"></span> bekler</small></p><button data-is="bak:${x.id}" aria-label="${MAL[x.id].ad}">${kucuk(x.id)}<b>${n}/${x.n}</b></button>
<div class="iki"><button class="dg sade" data-is="siparisgec:${i}">Olmaz</button><button class="dg sari" data-is="siparisver:${i}" ${n >= x.n ? "" : "disabled"}>Teslim et<small>${tl(x.f * x.n)}</small></button></div></article>`;
  }).join("")}</div>`;
}
function satistaHtml() {
  const L = MALLAR.filter((m) => M.benimIlan(s, m.id).length);
  return `<h2>Satışta</h2>${L.length ? `<div class="satirlar">${L.map((m) => {
    const b = M.benimIlan(s, m.id), on = P.ilanlar(s.pazar, m.id).findIndex((x) => x.s === P.BEN);
    return `<div class="sr"><button class="ana" data-is="bak:${m.id}">${kucuk(m.id)}<span><strong>${b.length} ${kucukH(m.ad)}</strong><small class="${on ? "" : "art"}">${on ? `Önünde ${on} ucuz ilan var` : "En ucuzu sende, sırada ilksin"}</small></span><i class="etiket">${tl(b[0].f)}</i></button><button class="dg sade kck" data-is="cek:${m.id}">Geri al</button></div>`;
  }).join("")}</div>` : `<p class="acik">Şu an satışta malın yok. Aşağıdan bir mala dokun, fiyatını koy.</p>`}`;
}
function depoHtml() {
  const g = (tip, ad) => { const L = MALLAR.filter((m) => m.tip === tip && M.adet(s, m.id)); return L.length ? `<h2>${ad}</h2><div class="izgara">${L.map((m) => `<button class="parca ${renk(m.id)}" data-is="bak:${m.id}">${ciz(m.id)}<strong>${m.ad}</strong><i class="say">${M.adet(s, m.id)}</i></button>`).join("")}</div>` : ""; };
  const h = g("urun", "Depondaki mallar") + g("antika", "Antikalar") + g("ham", "Malzemeler");
  return h || `<h2>Depo</h2><p class="acik">Depon boş. Pazardan bir şey al.</p>`;
}
function sergiHtml() {
  const n = Object.keys(s.sergi).length;
  if (!n) return "";
  return `<h2>Antika vitrini</h2><p class="acik">${n} / ${ANTIKALAR.length} antika. Her biri bütün fabrikalarını %2 hızlandırır.</p><div class="gozler">${ANTIKALAR.map((m) => `<button class="goz ${s.sergi[m.id] ? "" : "bosg"}" data-is="bak:${m.id}" aria-label="${m.ad}${s.sergi[m.id] ? "" : ", eksik"}">${ciz(m.id)}</button>`).join("")}</div>`;
}
const defterHtml = () => s.defter.length ? `<h2>Son satışlar</h2><ul class="defterl">${s.defter.slice(0, 6).map((d) => `<li><span>${MAL[d.id].ad}, ${tl(d.f)}</span>${karYaz(d.kar)}</li>`).join("")}</ul>` : "";

// ---------- Pazar ----------
let tur = "urun";
const oranF = (id) => { const f = M.alinacak(s, id); return f === null ? 9 : f / s.pazar.ort[id]; };
function pazarListe() {
  return `<div class="satirlar">${acikMallar(tur).map((m) => `<div class="sr"><button class="ana" data-is="bak:${m.id}">${kucuk(m.id)}<span><strong>${m.ad}</strong><small data-n="${m.id}"></small></span></button><button class="al" data-is="hizlial:${m.id}" aria-label="${m.ad} al">${fiyat(m.id)}<small>Al</small></button></div>`).join("")}</div>${s.rutbe + 1 < RUTBE.length && s.ders >= DERS.length ? `<p class="kilitli">${SIMGE.kilit}<span>${RUTBE[s.rutbe + 1]} olunca yeni mallar gelir</span></p>` : ""}`;
}
let kelepirId = null;
function kelepirHtml() {
  if (s.ders < DERS.length) return "";
  if (!kelepirId || oranF(kelepirId) > 0.78 || M.alinacak(s, kelepirId) > s.para) kelepirId = MALLAR.filter((m) => m.tip !== "ham" && acikMal(m) && M.alinacak(s, m.id) <= s.para && oranF(m.id) < 0.74).sort((a, b) => b.deger - a.deger)[0]?.id ?? null;
  return kelepirId ? `<div class="kelepir">${ciz(kelepirId)}<p><b>Kelepir!</b> ${MAL[kelepirId].ad}<small>Genelde ${tl(P.yuvarla(s.pazar.ort[kelepirId]))}. Al, pahalıya sat</small></p><button class="dg" data-is="hizlial:${kelepirId}">${fiyat(kelepirId)}</button></div>` : "";
}
const turHtml = () => { const L = [["urun", "Mallar"], ["ham", "Malzeme"], ["antika", "Antika"]].filter(([t]) => (t === "urun" || (t === "ham" && (s.sayac.fabrika || s.ders >= 5)) || (t === "antika" && s.rutbe >= 1))); return L.length > 1 ? `<div class="alts" role="group">${L.map(([t, ad]) => `<button data-is="tur:${t}" aria-pressed="${t === tur}">${ad}</button>`).join("")}</div>` : ""; };
const malNotu = (id) => { const o = oranF(id), n = P.ilanlar(s.pazar, id).length; return !n ? "Satan yok" : o < 0.8 ? `${yuzde(1 - o)} ucuz, fırsat!` : o > 1.2 ? "Bu ara pahalı" : `${n} ilan`; };

// ---------- Fabrika ----------
const tarifHtml = (m) => `<div class="tarif">${Object.entries(m.tarif).map(([h, n]) => `<button data-is="bak:${h}" class="${M.adet(s, h) >= n ? "var" : ""}" aria-label="${MAL[h].ad}, ${n} gerekli, sende ${M.adet(s, h)}">${kucuk(h)}<b>${n} ${kucukH(MAL[h].ad)}</b><small>sende ${M.adet(s, h)}</small></button>`).join("")}<span class="okk">${SIMGE.ok}</span><span>${kucuk(m.id)}<b>1 ${kucukH(m.ad)}</b></span></div>`;
function hesapHtml(m) {
  const c = M.birimMaliyet(s, m.id), f = P.eleGecen(M.tahmini(s, m.id));
  return `<dl class="hesap"><div><dt>Malzeme</dt><dd>${tl(c)}</dd></div><div><dt>Satınca eline</dt><dd>${tl(f)}</dd></div><div><dt>Tanede kâr</dt><dd>${karYaz(f - c)}</dd></div></dl>`;
}
const MALZEME_KAT = 5;
function fabrikaHtml() {
  const L = acikMallar("urun").sort((a, b) => !!s.fab[b.id] - !!s.fab[a.id] || !!s.bilgi[b.id] - !!s.bilgi[a.id] || a.deger - b.deger);
  return L.filter((m) => s.ders >= 6 || m.id === "cay").map((m) => {
    const f = s.fab[m.id], n = M.adet(s, m.id), yf = M.fabrikaFiyat(s, m.id);
    if (!s.bilgi[m.id]) return `<article class="fab kapali"><div class="fbas">${kucuk(m.id)}<div><h3>${m.ad}</h3><p>Üretmek için önce ${M.OGREN} tanesini sök, nasıl yapıldığını öğren.</p></div></div><div class="iki">${n < M.OGREN ? `<button class="dg sade" data-is="bak:${m.id}">Pazarda bul<small>${n} / ${M.OGREN} var</small></button>` : ""}<button class="dg sari" data-is="ogren:${m.id}" ${n < M.OGREN ? "disabled" : ""}>Sök ve öğren<small>${M.OGREN} tane gider</small></button></div></article>`;
    if (!f) return `<article class="fab"><div class="fbas">${kucuk(m.id)}<div><h3>${m.ad} fabrikası</h3><p>Dakikada ${hizYaz(M.uretimHizi(s, m.id, 1))} tane üretir.</p></div></div>${tarifHtml(m)}${hesapHtml(m)}<button class="dg sari genis" data-is="kur:${m.id}" ${s.para < yf ? "disabled" : ""}>Fabrikayı kur<small>${tl(yf)}</small></button></article>`;
    const k = M.malzemeYeter(s, m.id), al = Object.entries(m.tarif).reduce((t, [h, a]) => t + Math.max(0, a * MALZEME_KAT - M.adet(s, h)) * M.tahmini(s, h), 0), y = FAB[f.sv + 1];
    return `<article class="fab"><div class="fbas"><div class="bina">${fabrika(f.sv, !f.dur)}</div><div><h3>${m.ad} fabrikası</h3><p>${f.sv}. seviye, dakikada ${hizYaz(M.uretimHizi(s, m.id))} tane</p><div class="cubuk"><i data-fab="${m.id}"></i></div><p class="durum ${f.dur ? "eks" : "art"}">${f.dur === "malzeme" ? "Durdu: malzeme bitti" : f.dur === "depo" ? "Durdu: depo doldu, mal sat" : "Çalışıyor"}</p></div></div>${tarifHtml(m)}${hesapHtml(m)}
<div class="iki">${f.sv < 2 ? `<button class="dg sari" data-is="malzeme:${m.id}" ${k >= MALZEME_KAT ? "disabled" : ""}>${k >= MALZEME_KAT ? "Malzemen yeter" : `${MALZEME_KAT} tanelik malzeme al`}<small>${k >= MALZEME_KAT ? `${k} tane çıkar` : `yaklaşık ${tl(al)}`}</small></button>` : ""}<button class="dg ${f.sv < 2 ? "" : "sari"}" data-is="bak:${m.id}" ${n ? "" : "disabled"}>Sat<small>depoda ${n}</small></button></div>
${y && s.ders >= DERS.length ? `<button class="dg sade genis" data-is="kur:${m.id}" ${s.para < yf ? "disabled" : ""}>Geliştir: ${kucukH(y.ne)}<small>${tl(yf)}</small></button>` : ""}</article>`;
  }).join("");
}
const hizYaz = (x) => x.toFixed(1).replace(".0", "").replace(".", ",");

// ---------- Sandık ----------
function sandikHtml() {
  const L = SANDIK_SIRA.filter((t) => s.sandik[t]);
  return `${s.gun !== M.gunAnahtari() ? `<div class="bedava"><p><b>Günün sandığı</b><small>Her gün bir tane bedava</small></p><button class="dg" data-is="gunluk">Aç</button></div>` : ""}${L.length ? `<h2>Sandıkların</h2><div class="eldeki">${L.map((t) => `<button data-is="ac:${t}">${sandik(t)}<b>${SANDIKLAR[t].ad}</b><i class="say">${s.sandik[t]}</i></button>`).join("")}</div>` : ""}<h2>Sandık al</h2><p class="acik">Sandık şans işidir, içindeki çoğu zaman ödediğinden az eder. Ama içinden antika çıkabilir.</p><div class="satirlar">${SANDIK_SIRA.map((t) => {
    const S = SANDIKLAR[t], a = S.bolum <= s.rutbe, f = M.sandikFiyati(t);
    return `<div class="satilik ${a ? "" : "kapali"}">${sandik(t)}<div><h3>${S.ad}</h3><p>3 parça. Her birinin antika olma şansı ${yuzde(S.antika)}</p></div>${a ? `<button class="dg" data-is="sandikal:${t}" ${s.para < f ? "disabled" : ""}>${tl(f)}</button>` : `<p class="kilitli">${SIMGE.kilit}<span>${RUTBE[S.bolum]} olunca</span></p>`}</div>`;
  }).join("")}</div>`;
}

// ---------- Sıralama ----------
// Gerçek oyuncular ortak veritabanından gelir; yanlarındaki bot esnaf listede bot diye yazar.
const RAKIP = SATICILAR.slice(0, 14).map((ad, i) => ({ ad, bot: true, servet: 180 * 2.6 ** i, rutbe: 0 }));
let oyuncular = [], skorSon = 0, skorEski = "", skorIs = false, skorHata = false;
const botServet = (b, i) => b.servet * (1 + 0.03 * ((Date.now() - s.bas) / 86400e3) * (1 + (i % 4)));
async function skorOku() {
  if (!ortak) return;
  try {
    const k = await ortak.db.collection("skor").orderBy("servet", "desc").limit(50).get();
    oyuncular = k.docs.filter((d) => d.id !== ortak.kim).map((d) => d.data()).filter((d) => typeof d.ad === "string" && Number.isFinite(d.servet)).map((d) => ({ ad: d.ad.slice(0, 20), servet: d.servet, rutbe: RUTBE[d.rutbe] ? d.rutbe : 0 }));
    skorHata = false;
  } catch { skorHata = true; }
}
async function skorGonder(hemen) {
  if (!ortak || !s.ad || skorIs || (!hemen && Date.now() - skorSon < 120e3)) return;
  const d = { ad: s.ad, servet: M.servet(s), rutbe: s.rutbe }, m = JSON.stringify(d);
  skorSon = Date.now();
  if (m === skorEski) return;
  skorIs = true;
  try { await ortak.db.doc(`skor/${ortak.kim}`).set(d); skorEski = m; } catch { /* yazma izni olmayabilir */ } finally { skorIs = false; }
}
function siraHtml() {
  const ben = { ad: s.ad || "Sen", servet: M.servet(s), rutbe: s.rutbe, ben: true };
  const L = [ben, ...oyuncular, ...RAKIP.map((b, i) => ({ ...b, servet: botServet(b, i) }))].sort((a, b) => b.servet - a.servet), n = L.indexOf(ben), ust = L[n - 1];
  return `<h2>Çarşının zenginleri</h2>${s.ad ? "" : `<form class="adkoy" id="adform"><label for="adg">Dükkânının adı ne olsun?</label><div><input id="adg" maxlength="20" autocomplete="off" required placeholder="Örneğin Köşe Antika"><button class="dg sari">Koy</button></div><small>Bu adı ve servetini oyunu açan herkes sıralamada görür.</small></form>`}
<p class="acik">${ust ? `${n + 1}. sıradasın. <b>${temiz(ust.ad)}</b> dükkânını geçmene ${tl(ust.servet - ben.servet + 1)} kaldı.` : "Zirvedesin!"}</p>
<ol class="sirala">${L.map((x, i) => `<li class="${x.ben ? "ben" : ""}"><b class="no">${i + 1}</b><span><strong>${temiz(x.ad)}</strong><small>${x.bot ? "bot" : RUTBE[x.rutbe]}</small></span><b>${tl(x.servet)}</b></li>`).join("")}</ol><p class="acik">Servet: paran, malların, antikaların ve fabrikalarının yarı değeri. ${skorHata || !ortak ? "Şu an öteki oyunculara ulaşılamıyor." : oyuncular.length ? "" : "Henüz başka oyuncu yok, şimdilik botlarla yarışıyorsun."}</p>`;
}

// ---------- Ekran çerçevesi ----------
const EKRAN = {
  dukkan: () => ({ hedef: hedefHtml(), siparis: siparisHtml(), satista: satistaHtml(), depo: depoHtml(), sergi: sergiHtml(), defter: defterHtml() }),
  pazar: () => ({ hedef: hedefHtml(), kelepir: kelepirHtml(), tur: turHtml(), ic: pazarListe() }),
  fabrika: () => ({ hedef: s.ders < DERS.length ? hedefHtml() : "", ic: fabrikaHtml() }),
  sandik: () => ({ ic: sandikHtml() }),
  sira: () => ({ ic: siraHtml() }),
};
const SEKMELER = [["pazar", "Pazar"], ["dukkan", "Dükkân"], ["fabrika", "Fabrika"], ["sandik", "Sandık"], ["kupa", "Sıralama"]].map(([i, a]) => [i === "kupa" ? "sira" : i, a]);
SIMGE.sira = SIMGE.kupa;
/** Ekranlar gerektikçe açılır; ilk oynayan yalnızca pazarı görür */
const sekmeAcik = { pazar: () => true, dukkan: () => s.sayac.alis >= 4, fabrika: () => s.ders >= 3, sandik: () => s.rutbe >= 1, sira: () => s.ders >= DERS.length };
let kurulu = "";
function ekranCiz() {
  const e = EKRAN[sekme]();
  if (kurulu !== sekme) { kurulu = sekme; $("#ana").innerHTML = Object.keys(e).map((k) => `<div id="b-${k}"></div>`).join(""); }
  for (const k in e) { const el = $(`#b-${k}`); if (k === "ic" && sekme === "sira" && el.contains(document.activeElement) && document.activeElement.id === "adg") continue; koy(el, e[k]); }
}
function sekmeKur(id = sekme) {
  if (!sekmeAcik[id]()) id = "pazar";
  sekme = id; kurulu = "";
  for (const b of $$("#gezin button")) b.dataset.is === `sekme:${id}` ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  ekranCiz(); canli();
  $("#ana").scrollTop = 0;
  if (id === "sira") { skorOku(); skorGonder(true); }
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
/** Sık değişen sayılar sayfayı yeniden kurmadan yazılır. */
function canli() {
  for (const e of $$("[data-sip]")) yaz(e, sureYaz(s.siparis[e.dataset.sip]?.kalan ?? 0));
  for (const e of $$("[data-fab]")) { const f = s.fab[e.dataset.fab]; if (f) e.style.width = `${f.m ? Math.max(4, f.i * 100) : 0}%`; }
  for (const e of $$("[data-f]")) {
    const id = e.dataset.f, f = M.alinacak(s, id) ?? M.enUcuz(s, id), m = f === null ? "yok" : tl(f);
    if (e.textContent === m) continue;
    if (e._f && f) { e.classList.remove("cikti", "indi"); void e.offsetWidth; e.classList.add(f > e._f ? "cikti" : "indi"); }
    e._f = f; e.textContent = m;
  }
  for (const e of $$("[data-n]")) yaz(e, malNotu(e.dataset.n));
}
/** Dersin şu anki adımında dokunulacak yeri gösterir */
const YOL = [
  ['[data-is^="topla:cay"], [data-is^="al:cay"]', 'pazar', '[data-is="bak:cay"]'], ['[data-is="ilan:cay"]', 'dukkan', '.parca[data-is="bak:cay"]'], [null, 'dukkan', null],
  ['[data-is="ogren:cay"]:not([disabled]), [data-is^="al:cay"]', 'fabrika', '[data-is="ogren:cay"]:not([disabled]), .fab [data-is="bak:cay"]'], [null, 'fabrika', '[data-is="kur:cay"]'], [null, 'fabrika', '[data-is="malzeme:cay"]:not([disabled])'], ['[data-is="ilan:cay"]', 'dukkan', '.parca[data-is="bak:cay"]'],
];
function goster() {
  let h = null;
  const y = YOL[s.ders], l = $("#levha");
  if (y && !$("#kutla").open && !$("#acilis").open) {
    if (l.open) h = (y[0] && $(y[0], l)) || $('[data-is="kapat"]', l);
    else if (sekme !== y[1]) h = $(`#g-${y[1]}:not([hidden])`);
    else h = y[2] && $(y[2]);
  }
  for (const e of $$(".goster")) if (e !== h) e.classList.remove("goster");
  h?.classList.add("goster");
}
function taze() {
  if (basili) return;
  const bos = !$("#acilis").open;
  while (M.dersBak(s)) {
    SES.sevinc(); sac(innerWidth / 2, innerHeight * 0.35, 40, "konfeti");
    if (s.ders === DERS.length) { s.sandik.karton++; sira.push({ ust: `<div class="takimsira">${fabrika(6, true)}</div>`, ad: "İşi kaptın!", ic: "<p>Ucuza al, üret, pahalıya sat. Fiyatları hep insanlar belirler: çok mal koyarsan düşer, az olursa çıkar.</p><p>Hediyen bir karton kutu.</p>", ac: "karton" }); }
  }
  if (bos) ekranCiz();
  if ($("#levha").open) levhaTaze();
  canli();
  if (paraG !== s.para) paraSay();
  const y = sonrakiKar(), sv = $("#seviye");
  yaz($("b", sv), String(s.rutbe + 1)); yaz($("#rutbe"), RUTBE[s.rutbe]);
  sv.style.setProperty("--d", `${y ? Math.max(0, Math.min(100, ((s.kar - RUTBE_KAR[s.rutbe]) / (y - RUTBE_KAR[s.rutbe])) * 100)).toFixed(1) : 100}%`);
  for (const [id] of SEKMELER) $(`#g-${id}`).hidden = !sekmeAcik[id]();
  rozet("dukkan", s.siparis.filter((x) => x.id && M.adet(s, x.id) >= x.n).length);
  rozet("fabrika", Object.values(s.fab).filter((f) => f.dur).length);
  rozet("sandik", s.rutbe ? SANDIK_SIRA.reduce((t, k) => t + s.sandik[k], 0) + (s.gun !== M.gunAnahtari()) : 0);
  if (bos && !$("#kutla").open) {
    if (!sira.length && s.ders >= DERS.length) { const r = M.rutbeBak(s); if (r) sira.push(rutbeKutla(r)); }
    if (sira.length) kutlaAc(sira.shift());
  }
  goster();
}

// ---------- Kutlamalar ----------
const sira = [];
const rutbeKutla = (r) => ({ ust: `<div class="madalya">${r.rutbe + 1}</div>`, ad: `Artık ${kucukH(RUTBE[r.rutbe])} oldun!`, ic: `<div class="takimsira">${r.mallar.map((m) => ciz(m.id)).join("")}</div><p>Yeni mallar: ${r.mallar.map((m) => kucukH(m.ad)).join(", ")}</p>${r.rutbe === 1 ? "<p>İnsanlar artık sana sipariş verecek. Dükkânına bak.</p>" : ""}<p>Hediyen: ${kucukH(SANDIKLAR[r.sandik].ad)}</p>`, ac: r.sandik });
function kutlaAc(k) {
  const d = $("#kutla");
  d.innerHTML = `<div class="isin"></div><div class="ic">${k.ust}<h2>${k.ad}</h2>${k.ic}${k.ac && s.sandik[k.ac] ? `<button class="dg sari" data-is="kutlaac:${k.ac}">Sandığı aç</button><button class="dg cam" data-is="kutlakapat">Sonra</button>` : `<button class="dg sari" data-is="kutlakapat">${k.dugme ?? "Devam"}</button>`}</div>`;
  d.showModal();
  if (k.sakin) return;
  SES.sevinc(); titre(30, 40, 60);
  for (const x of [0.2, 0.5, 0.8]) sac(innerWidth * x, innerHeight * 0.45, 40, "konfeti");
}

// ---------- Levha ----------
let levha = null, satF = null, satN = null;
const baslik = (ad) => `<div class="lbas"><h2>${ad}</h2><button class="yuvarlak" data-is="kapat" aria-label="Kapat">${SIMGE.kapat}</button></div>`;
const LEVHA = {
  mal(id) {
    const m = MAL[id], n = M.adet(s, id), B = P.basamaklar(s.pazar, id), f = M.alinacak(s, id), ders = s.ders < DERS.length;
    const ilk = B.find((b) => b.adet > b.benim), top = ilk ? ilk.adet - ilk.benim : 0, yet = f ? Math.min(top, Math.floor(s.para / f)) : 0, enk = Math.max(1, ...B.slice(0, 4).map((b) => b.adet));
    const c = M.maliyeti(s, id), kul = URUNLER.filter((u) => u.tarif?.[id] && acikMal(u));
    const al = `<h3>Satanlar</h3>${B.length ? `<div class="defter">${B.slice(0, 4).map((b) => `<div class="${b.benim ? "ben" : ""}"><b>${tl(b.f)}</b><i style="width:${((b.adet / enk) * 100).toFixed(0)}%"></i><span>${b.adet} tane${b.benim ? ", seninki de burada" : ""}</span></div>`).join("")}</div>` : `<p class="not">Kimse satmıyor. İlk koyan fiyatı belirler.</p>`}
${f ? `<div class="iki"><button class="dg ${top > 1 ? "sade" : "sari"}" data-is="al:${id}:${f}" ${s.para < f ? "disabled" : ""}>1 tane al<small>${tl(f)}</small></button>${top > 1 ? `<button class="dg sari" data-is="topla:${id}:${f}" ${yet < 2 ? "disabled" : ""}>${yet < 2 ? top : yet} tane al<small>${tl((yet < 2 ? top : yet) * f)}</small></button>` : ""}</div>` : ""}`;
    const sat = n ? `<h3>Sat</h3><div class="fkoy"><button class="dg sade" data-is="fiyat:-1" aria-label="Fiyatı azalt">−</button><input id="satf" inputmode="numeric" aria-label="Tanesinin fiyatı" autocomplete="off"><button class="dg sade" data-is="fiyat:1" aria-label="Fiyatı artır">+</button></div>${n > 1 ? `<div class="kac" role="group" aria-label="Kaç tane">${[...new Set([1, Math.ceil(n / 2), n])].map((k) => `<button data-is="kac:${k}" data-k="${k}">${k === n ? `Hepsi (${n})` : `${k} tane`}</button>`).join("")}</div>` : ""}<p class="not" id="satnot"></p><button class="dg sari genis" data-is="ilan:${id}">Satışa koy<small id="satel"></small></button>` : "";
    const ogr = m.tip === "urun" && !s.bilgi[id] && s.ders >= 3 && acikMal(m) ? `<div class="ogr"><p><b>Bunu üretmek ister misin?</b><small>${M.OGREN} tanesini sök, nasıl yapıldığını öğren. Sende ${n} var.</small></p><button class="dg ${n < M.OGREN ? "" : "sari"}" data-is="ogren:${id}" ${n < M.OGREN ? "disabled" : ""}>Sök, öğren</button></div>` : "";
    const srg = m.tip === "antika" && n && !s.sergi[id] ? `<div class="ogr"><p><b>Vitrine koyabilirsin</b><small>Fabrikaların hepsi %2 hızlanır. Geri alınmaz.</small></p><button class="dg sari" data-is="sergile:${id}">Vitrine koy</button></div>` : "";
    return {
      bas: baslik(m.ad),
      ust: `<div class="vit ${renk(id)}"><div class="res">${ciz(id)}</div><div>${fiyat(id, "buyuk")}<p>${f ? "en ucuz satan" : "satan yok"}${ders ? "" : `, genelde ${tl(P.yuvarla(s.pazar.ort[id]))}`}</p>${n ? `<p><b>Sende ${n} tane</b>${c ? `, tanesi sana ${tl(c)}` : ""}</p>` : ""}${ders ? "" : cizgi(s.pazar.gecmis[id])}</div></div>${kul.length && !ders ? `<p class="not">Şunlarda kullanılır: ${kul.map((u) => kucukH(u.ad)).join(", ")}</p>` : ""}`,
      bir: (ogr && n >= M.OGREN ? ogr : "") + srg, iki: n && s.ders !== 0 && !(s.ders === 3 && id === "cay") ? sat : al, uc: n && s.ders !== 0 && !(s.ders === 3 && id === "cay") ? al : "", dort: ogr && n < M.OGREN ? ogr : "",
    };
  },
  ayar: () => ({ bas: baslik("Ayarlar"), ic: `<div class="ayarsr"><p><b>Ses ve titreşim</b></p><button class="dg ${s.ses ? "" : "sade"}" data-is="ses">${s.ses ? "Açık" : "Kapalı"}</button></div>
<h3>Oyun nasıl işler?</h3><ul class="nasil"><li><b>Al, sat:</b> fiyatları satıcılar koyar. En ucuz hangisiyse fiyat odur.</li><li><b>Öğren:</b> bir maldan 3 tane sök, tarifini kap.</li><li><b>Üret:</b> fabrikanı kur, malzemesini al, ürettiğini sat.</li><li><b>Dikkat:</b> aynı maldan çok koyarsan fiyatı düşer. Farklı mallar üret.</li></ul>
<p class="not">Pazardaki öteki alıcı ve satıcılar şimdilik bot. Pazar payı satıştan %5. Sen yokken işler 8 saate kadar, beşte bir hızla sürer.</p><button class="dg sade genis" data-is="sifirsor">Baştan başla</button>` }),
  sifir: () => ({ bas: baslik("Baştan başlansın mı?"), ic: `<p>Paran, malların ve fabrikaların silinir. Geri alınamaz.</p><div class="iki"><button class="dg sade" data-is="kapat">Vazgeç</button><button class="dg kirmizi" data-is="sifirla">Sil ve başla</button></div>` }),
  rutbe: () => ({ bas: baslik("Rütben"), ic: `<ol class="rutbeler">${RUTBE.map((r, i) => `<li class="${i < s.rutbe ? "gecti" : i === s.rutbe ? "simdi" : ""}"><b>${i + 1}</b><span><strong>${r}</strong><small>${i ? `${tl(RUTBE_KAR[i])} kâr` : "Başlangıç"}. ${URUNLER.filter((m) => m.bolum === i).map((m) => kucukH(m.ad)).join(", ")}</small></span></li>`).join("")}</ol><p class="not">Şimdiye kadarki kârın: ${tl(s.kar)}</p>` }),
};
function levhaTaze() {
  const e = LEVHA[levha[0]](levha[1]);
  for (const k in e) { const el = $(`#l-${k}`); if (document.activeElement?.id === "satf" && el.contains(document.activeElement)) continue; koy(el, e[k]); }
  satYaz();
}
function levhaAc(ad, id) {
  const d = $("#levha");
  levha = [ad, id]; satF = satN = null;
  d.innerHTML = Object.keys(LEVHA[ad](id)).map((k) => `<div id="l-${k}"></div>`).join(""); d.scrollTop = 0;
  levhaTaze(); canli();
  if (!d.open) d.showModal();
}
const onerilen = (id) => M.onerilen(s, id);
const satFiyat = () => satF ?? onerilen(levha[1]);
const satAdet = () => Math.min(satN ?? 1e9, M.adet(s, levha[1]));
function satYaz() {
  const g = $("#satf");
  if (!g) return;
  const f = satFiyat(), id = levha[1], n = satAdet(), e = P.eleGecen(f), k = (e - M.maliyeti(s, id)) * n, on = P.ilanlar(s.pazar, id).filter((x) => x.s !== P.BEN && x.f <= f).length;
  if (document.activeElement !== g) g.value = String(f);
  for (const b of $$("[data-k]")) b.setAttribute("aria-pressed", +b.dataset.k === n);
  yaz($("#satel"), `${n} tane, eline ${tl(e * n)}`);
  const el = $("#satnot");
  yaz(el, M.benimIlan(s, id).length >= M.ILAN_SINIR ? `Aynı maldan en çok ${M.ILAN_SINIR} tane satışta durur.` : `${k >= 0 ? `Satılırsa ${tl(k)} kâr` : `Satılırsa ${tl(-k)} zarar`}. ${on ? `Senden önce ${on} ucuz ilan satılır.` : "En ucuz sensin, önce sen satarsın."}`);
  el.classList.toggle("zarar", k < 0);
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
  acan = { tip, parca, goz: [], kalan: parca.length };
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
const deger = (id) => (MAL[id].tip === "antika" ? 4 : Math.min(2, URUNLER.indexOf(MAL[id]) % 3));
function tepsiKur() {
  if (!acan) return;
  const L = acan.parca;
  $(".sahne").innerHTML = `<div class="tepsi k${L.length}">${L.map(({ id }, i) => `<button class="gz ${renk(id)} d${deger(id)}" style="--s:${i}" data-is="silbir:${i}" aria-label="Tozlu parça ${i + 1}"><span class="yer">${ciz(id)}<canvas width="${TOZ}" height="${TOZ}"></canvas></span><span class="yazi"></span></button>`).join("")}</div>`;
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
  const { id, yeni } = acan.parca[i], d = deger(id);
  g.el.classList.add("acik");
  g.el.setAttribute("aria-label", MAL[id].ad);
  $(".yazi", g.el).innerHTML = `<strong>${MAL[id].ad}</strong><b>${tl(M.tahmini(s, id))}</b>${d === 4 ? `<em>${yeni ? "Yeni antika!" : "Antika!"}</em>` : ""}`;
  SES.cik(d); titre(...(d > 2 ? [40, 40, 90] : [12 + d * 12]));
  sacEl(g.el, 6 + d * 14, d ? "pir" : "toz");
  if (d > 2) { $("#acilis").classList.add("coskun"); sac(innerWidth / 2, innerHeight * 0.4, 70, "konfeti"); }
  if (!--acan.kalan) setTimeout(acilisSon, 350);
}
function acilisSon() {
  if (!acan) return;
  const sonra = s.sandik[acan.tip] ? acan.tip : SANDIK_SIRA.findLast((k) => s.sandik[k]);
  $(".altb").innerHTML = `<p>Hepsi ${tl(acan.parca.reduce((x, { id }) => x + M.tahmini(s, id), 0))} ediyor</p>${sonra ? `<button class="dg sari" data-is="ac:${sonra}">Bir sandık daha aç<small>${SANDIKLAR[sonra].ad}, ${s.sandik[sonra]} tane</small></button>` : ""}<button class="dg ${sonra ? "cam" : "sari"}" data-is="acilisbitti">Depoya koy</button>`;
}

// ---------- Eylemler ----------
const olmadi = (m) => { SES.hayir(); tost(m); };
function malAl(id, tavan, el) {
  if ((M.alinacak(s, id) ?? 0) > s.para) return olmadi("Paran yetmiyor");
  const f = M.satinAl(s, id, tavan);
  if (!f) return olmadi("Bu ilanı başkası kaptı");
  SES.al(); titre(10); sacEl(el, 8, "pir"); tost(`${MAL[id].ad} senin, ${tl(f)}`);
}
const IS = {
  sekme: (_, id) => { sekmeKur(id); SES.tik(); }, tur: (_, t) => { tur = t; SES.tik(); },
  ayar: () => levhaAc("ayar"), rutbe: () => levhaAc("rutbe"), sifirsor: () => levhaAc("sifir"), kapat: () => $("#levha").close(),
  ses: () => { s.ses = !s.ses; SES.para(); },
  sifirla: () => { const { nesil, ses, ad } = s; s = M.yeniOyun(); Object.assign(s, { nesil: nesil + 1, ses, ad }); paraG = null; tur = "urun"; $("#levha").close(); sekmeKur("pazar"); kaydet(true); karsila(); },
  bak: (_, id) => { levhaAc("mal", id); SES.tik(); },
  hizlial: (el, id) => malAl(id, el._f ?? $("[data-f]", el)?._f, el), al: (el, id, f) => malAl(id, +f, el),
  topla: (el, id, f) => {
    if (M.alinacak(s, id) !== +f) return olmadi("Bu ilanı başkası kaptı");
    const r = M.basamakTopla(s, id), y = M.alinacak(s, id);
    if (!r.adet) return olmadi("Bu ilanı başkası kaptı");
    SES.al(); SES.para(); titre(15, 30, 15); sacEl(el, 26, "pir");
    tost(y > r.f ? `${r.adet} tane aldın, en ucuzu artık ${tl(y)}` : `${r.adet} tane aldın`);
    if (s.ders === 0 && s.sayac.alis >= 4) { $("#levha").close(); setTimeout(() => sekmeKur("dukkan"), 0); }
  },
  fiyat: (_, y) => { const f = satFiyat(); satF = +y > 0 ? f + P.kademe(f) : P.altKademe(f); SES.tik(); document.activeElement?.blur?.(); satYaz(); },
  kac: (_, k) => { satN = +k; SES.tik(); satYaz(); },
  ilan: (el, id) => { const f = P.yuvarla(satFiyat()), n = M.ilanKoy(s, id, f, satAdet()); if (!n) return olmadi("Şu an daha fazla koyamazsın"); SES.al(); sacEl(el, 10, "pir"); tost(`${n} ${kucukH(MAL[id].ad)} ${tl(f)}'den satışta`); $("#levha").close(); if (sekme === "pazar" || s.ders < DERS.length) sekmeKur("dukkan"); },
  cek: (_, id) => { M.ilanCek(s, id); SES.tik(); },
  ogren: (el, id) => { if (!M.ogren(s, id)) return SES.hayir(); $("#levha").close(); sekmeKur("fabrika"); SES.kilit(); setTimeout(() => SES.cik(3), 200); sac(innerWidth / 2, innerHeight / 2, 40, "pir"); tost(`${MAL[id].ad} yapmayı öğrendin!`); },
  kur: (el, id) => { const ilk = !s.fab[id]; if (!M.fabrikaYap(s, id)) return SES.hayir(); SES.kilit(); SES.sevinc(); titre(40, 40, 40); sacEl(el, 40, "konfeti"); tost(ilk ? `${MAL[id].ad} fabrikan hazır!` : buyuk(FAB[s.fab[id].sv].ne)); },
  malzeme: (el, id) => { const r = M.malzemeAl(s, id, MALZEME_KAT); if (!r.adet) return olmadi("Paran yetmiyor ya da satan yok"); SES.al(); sacEl(el, 12, "pir"); tost(`${r.adet} malzeme aldın, ${tl(r.tutar)}`); },
  siparisver: (el, i) => { const r = M.siparisVer(s, +i); if (!r) return; SES.para(); SES.sevinc(); titre(20, 30, 20); sacEl(el, 30, "para"); tost(`${MUSTERILER[r.kim][0]} ${tl(r.f * r.n)} ödedi, kârın ${tl(r.kar)}`); },
  siparisgec: (_, i) => { M.siparisGec(s, +i); SES.tik(); },
  sergile: (el, id) => { if (M.sergile(s, id)) { SES.cik(4); sacEl(el, 40, "pir"); tost("Vitrinine çok yakıştı"); $("#levha").close(); } },
  gunluk: () => { const t = M.gunlukAl(s); if (t) acilisBaslat(t); },
  sandikal: (el, t) => { if (!M.sandikAl(s, t)) return SES.hayir(); SES.al(); acilisBaslat(t); },
  ac: (_, t) => acilisBaslat(t), kapak: kapakAc,
  silbir: (_, i, ev) => { if (ev.detail === 0) gozAc(+i); }, // klavye ve ekran okuyucu; parmak silerek açar
  hepsisil: (el) => { el.disabled = true; acan.goz.forEach((g, i) => !g.acik && setTimeout(() => gozAc(i), i * (az.matches ? 0 : 190))); },
  acilisbitti: () => $("#acilis").close(), kutlakapat: () => $("#kutla").close(), kutlaac: (_, t) => { $("#kutla").close(); acilisBaslat(t); },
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
document.addEventListener("submit", (ev) => { ev.preventDefault(); const ad = $("#adg")?.value.trim().slice(0, 20); if (!ad) return; s.ad = ad; s.hamle++; document.activeElement?.blur(); SES.cik(2); kaydet(true); skorGonder(true); taze(); });
document.addEventListener("input", (ev) => { if (ev.target.id === "satf") { satF = Math.max(1, parseInt(ev.target.value.replace(/\D/g, ""), 10) || 1); satYaz(); } });
let iz = null;
addEventListener("pointerdown", (ev) => {
  basili = true;
  if (acan?.goz.length && ev.target.closest(".sahne")) { iz = [ev.clientX, ev.clientY]; silCiz(...iz, ...iz); }
});
addEventListener("pointermove", (ev) => { if (iz && acan) { silCiz(...iz, ev.clientX, ev.clientY); iz = [ev.clientX, ev.clientY]; } });
for (const t of ["pointerup", "pointercancel"]) addEventListener(t, () => { iz = null; setTimeout(() => (basili = false), 60); });
$("#acilis").addEventListener("close", () => { if (!$("#acilis").open) { acan = null; $("#acilis").innerHTML = ""; $("#acilis").classList.remove("coskun"); kaydet(); taze(); } });
// İçinde toz ya da tost duran bir pencere boşaltılırken onları kaybetmemek için
for (const q of ["#acilis", "#kutla", "#levha"]) new MutationObserver(() => { for (const e of [tostEl, ef]) if (!e.isConnected) ustKat().append(e); }).observe($(q), { childList: true, attributes: true, attributeFilter: ["open"] });


let birikS = null;
function olaylar(o) {
  for (const x of o) {
    if (x.tip === "borc") { tost("Komşu esnaf sana 60 ₺ borç verdi. Yeniden başla!"); continue; }
    // Art arda gelen satışlar tek bildirimde toplanır
    birikS ??= { n: 0, kar: 0, id: x.id, t: performance.now() };
    birikS.n++; birikS.kar += x.kar;
    if (birikS.id !== x.id) birikS.id = null;
  }
  if (birikS && performance.now() - birikS.t > (s.ders < DERS.length ? 0 : 2500)) {
    const b = birikS; birikS = null;
    if ($("#acilis").open || document.hidden) return;
    SES.para(); if (ustKat() === document.body) sacEl($("#para"), Math.min(24, 8 + b.n * 2), "para");
    tost(`${b.id ? `${b.n} ${kucukH(MAL[b.id].ad)}` : `${b.n} mal`} satıldı, ${b.kar >= 0 ? `${tl(b.kar)} kâr` : `${tl(-b.kar)} zarar`}`);
  }
}

// ---------- Kayıt ----------
function kaydet(hemen) {
  try { localStorage.setItem(ANAHTAR, M.kayitYaz(s)); } catch { /* depolama kapalı */ }
  bulutYaz?.(hemen);
}
const ileride = (a, b) => (a.nesil !== b.nesil ? a.nesil > b.nesil : a.hamle !== b.hamle ? a.hamle > b.hamle : a.t > b.t);
function donus(r) {
  if (r.gecen < 180 || !(r.satis || r.uretim)) return;
  sira.push({ sakin: true, ust: `<div class="takimsira">${fabrika(4, true)}</div>`, ad: "Sen yokken", dugme: "Dükkâna gir", ic: `<dl class="sayilar"><div><dt>Üretilen mal</dt><dd>${r.uretim}</dd></div><div><dt>Satılan mal</dt><dd>${r.satis}</dd></div><div><dt>Satıştan kâr</dt><dd>${tl(r.kar)}</dd></div></dl><p>${sureYaz(r.gecen)} yoktun.</p>` });
}
function karsila() {
  sira.push({ sakin: true, ust: `<div class="takimsira">${ciz("cay")}${fabrika(3, true)}${ciz("fincan")}</div>`, ad: "Cebinde 100 ₺ var", ic: "<p>Ucuza al, pahalıya sat. Sonra kendi fabrikanı kur ve çarşının kralı ol.</p>", dugme: "Pazara gir" });
}
function devral(o) {
  s = o; paraG = null;
  const r = M.yetis(s, Date.now());
  $("#acilis").close(); $("#levha").close();
  sekmeKur(s.ders < 1 ? "pazar" : "dukkan"); donus(r);
}
async function bulut() {
  const [db, user] = await Promise.all([window.claude?.use?.("db"), window.claude?.use?.("user")]);
  const kim = await user?.id();
  if (!db || !kim) return;
  ortak = { db, kim };
  const belge = db.doc(`data/users/${kim}/kayit4`);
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
  $("#gezin").innerHTML = SEKMELER.map(([id, ad]) => `<button data-is="sekme:${id}" id="g-${id}" hidden>${SIMGE[id]}${ad}<i id="r-${id}" hidden></i></button>`).join("");
  if (eski) devral(eski);
  else { s = M.yeniOyun(); sekmeKur("pazar"); karsila(); }
  taze();

  let son = performance.now(), kayit = 0;
  setInterval(() => {
    const t = performance.now(), dt = (t - son) / 1000;
    son = t;
    if (Date.now() - s.t > 30e3) donus(M.yetis(s, Date.now()));
    else { olaylar(M.adim(s, Math.min(dt, 30))); s.t = Date.now(); }
    if ((kayit += dt) >= 10) { kayit = 0; kaydet(); }
    if (!document.hidden) taze();
    skorGonder();
  }, 500);
  document.addEventListener("visibilitychange", () => { if (document.hidden) kaydet(true); });
  addEventListener("pagehide", () => kaydet(true));
  bulut().catch(() => {});
}
const hot = window.claude?.hot;
hot?.snapshot(() => ({ s: s ? M.kayitYaz(s) : null }));
if (hot?.ready) hot.ready(basla); else basla(hot?.data ?? {});
