// Ekran, girdi, ses ve kayıt. Kurallar motor.js'te, ilan defteri ve botlar pazar.js'te, çizimler cizim.js'te.
import * as M from "./motor.js";
import * as P from "./pazar.js";
import { KARTLAR, KART, MESLEKLER, MESLEK_ID, MEMLEKETLER, RUTBELER, PAKETLER, SATILAN, SABIT_KKG, SATICILAR, bozdur } from "./veri.js";
import { kasa, kucuk, portre, paket, kartArkasi, SIMGE } from "./cizim.js";

const $ = (q, k = document) => k.querySelector(q);
const $$ = (q, k = document) => [...k.querySelectorAll(q)];
const ANAHTAR = "serbest-pazar:v2";
const tl = (n) => M.yaz(n) + " ₺";
const kucukHarf = (x) => x.toLocaleLowerCase("tr");
const sureYaz = (sn) => {
  sn = Math.max(0, Math.ceil(sn));
  const sa = Math.floor(sn / 3600), dk = Math.floor((sn % 3600) / 60);
  return sa ? `${sa} sa ${dk} dk` : dk ? `${dk} dk ${String(sn % 60).padStart(2, "0")} sn` : `${sn} sn`;
};
const yaz = (el, m) => { if (el && el.textContent !== m) el.textContent = m; };
const koy = (el, h) => { if (el && el._h !== h) { el._h = h; el.innerHTML = h; } };

let s, sekme = "pazar", bulutYaz = null;

// ---------- Ses ve bildirim ----------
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
  tamam: () => ses([520], [660, 0.05], [780, 0.1, 0.14]),
  hayir: () => ses([160, 0, 0.12, "square", 0.05]),
  yirt: () => ses([200, 0, 0.18, "sawtooth", 0.06], [120, 0.05, 0.2, "sawtooth", 0.05]),
  kart: (n) => ses(...[[523], [659, 0.07], [784, 0.14], [1047, 0.21, 0.3], [1319, 0.28, 0.4]].slice(0, n + 2)),
};
const tostEl = $("#tost");
let tostZ;
function tost(m) {
  // Açık bir levha varken tost onun içinde görünmeli: levha her şeyin üstünde çizilir
  const t = tostEl, ust = $("#acilis").open ? $("#acilis") : $("#levha").open ? $("#levha") : document.body;
  if (t.parentNode !== ust) ust.append(t);
  t.textContent = m;
  t.classList.add("var");
  clearTimeout(tostZ);
  tostZ = setTimeout(() => t.classList.remove("var"), 2800);
}
function ucur(dugme, m) {
  const r = dugme.getBoundingClientRect(), e = document.createElement("div");
  e.className = "ucan el";
  e.textContent = m;
  e.style.left = `${r.left + 6}px`;
  e.style.top = `${r.top - 20}px`;
  (dugme.closest("dialog") ?? document.body).append(e);
  setTimeout(() => e.remove(), 900);
}

// ---------- Ortak parçalar ----------
const resimler = {};
const resim = (k) => (resimler[k.id] ??= portre(k.portre, MESLEK_ID[k.meslek], k.rutbe === 3));
const yerAdi = (k) => `${MESLEKLER[k.meslek]}, ${MEMLEKETLER[k.memleket]}`;
const kartHtml = (id, say = "") => {
  const k = KART[id];
  return `<div class="kart r${k.rutbe}">${say ? `<span class="say">${say}</span>` : ""}<em><b>${k.guc}</b>${kucuk(MESLEK_ID[k.meslek])}</em><div class="res">${resim(k)}</div><strong>${k.ad}</strong><small>${MEMLEKETLER[k.memleket]}</small></div>`;
};
const mini = (id) => `<div class="mini r${KART[id].rutbe}">${resim(KART[id])}<b>${KART[id].guc}</b></div>`;
/** data-fiyat taşıyan etiketler kendiliğinden güncel en ucuz ilanı gösterir */
const etiket = (id) => `<i class="etiket" data-fiyat="${id}"></i>`;
function fiyatlar(kok) {
  for (const e of $$("[data-fiyat]", kok)) {
    const f = P.enUcuz(s.pazar, e.dataset.fiyat), once = +e.dataset.f || 0;
    if (once === (f ?? 0) && e.textContent) continue;
    e.textContent = f === null ? "İlan yok" : tl(f);
    e.dataset.f = f ?? 0;
    if (once && f) { e.classList.remove("cikti", "indi"); void e.offsetWidth; e.classList.add(f > once ? "cikti" : "indi"); }
  }
  for (const e of $$("[data-alf]", kok)) {
    const f = M.alinacak(s, e.dataset.alf);
    yaz($("small", e), f === null ? "İlan yok" : tl(f));
    e.dataset.f = f ?? 0;
    e.disabled = f === null || s.para < f;
  }
}
function cizgi(svg, veri) {
  const W = svg.clientWidth, H = svg.clientHeight;
  if (!W || veri.length < 2) return;
  const en = Math.max(...veri), az = Math.min(...veri), a = (en - az || en * 0.2) * 1.0;
  const y = (v) => H - 4 - ((v - az) / a) * (H - 26), x = (i) => (i / (veri.length - 1)) * (W - 6);
  const yol = veri.map((v, i) => (i ? `H${x(i).toFixed(1)}V${y(v).toFixed(1)}` : `M${x(0)} ${y(v).toFixed(1)}`)).join("");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  koy(svg, `<path d="${yol}V${H}H0Z" fill="#dbe6fa"/><path d="${yol}" fill="none" stroke="#1650b8" stroke-width="3" stroke-linejoin="round"/><circle cx="${x(veri.length - 1)}" cy="${y(veri.at(-1))}" r="5" fill="#d42a24"/><text x="0" y="13" font-size="13" fill="#55607a">En çok ${tl(en)}, en az ${tl(az)}</text>`);
}
const secenek = (o, sec) => o.map(([v, t]) => `<option value="${v}"${String(v) === String(sec) ? " selected" : ""}>${t}</option>`).join("");
const say = (n, ad) => `${n} ${ad}`;

// ---------- Pazar ----------
const suz = { meslek: "", memleket: "", rutbe: "", sira: "firsat", kac: 24 };
const SIRA = {
  ucuz: ["Ucuzdan pahalıya", (id) => M.tahmini(s, id)],
  pahali: ["Pahalıdan ucuza", (id) => -M.tahmini(s, id)],
  firsat: ["Fırsatlar önce", (id) => (P.enUcuz(s.pazar, id) ?? Infinity) / s.pazar.ort[id]],
  cikan: ["En çok yükselen", (id) => { const g = s.pazar.gecmis[id]; return g.length ? -(g.at(-1) / g[0]) : 0; }],
  guc: ["Güce göre", (id) => -KART[id].guc],
};
function pazarKur() {
  const sec = (ad, bas, liste) => `<select id="suz-${ad}" aria-label="${bas}">${secenek([["", bas], ...liste.map((x, i) => [i, x])], suz[ad])}</select>`;
  $("#ana").innerHTML = `<button class="gorev" id="gorev" data-is="gorev"></button>
    <div class="suz">${sec("meslek", "Her meslek", MESLEKLER)}${sec("memleket", "Her memleket", MEMLEKETLER)}${sec("rutbe", "Her rütbe", RUTBELER)}<select id="suz-sira" aria-label="Sıralama">${secenek(Object.entries(SIRA).map(([k, v]) => [k, v[0]]), suz.sira)}</select></div>
    <div class="sonsat"><span id="sonsat"></span><button data-is="yenile">Yenile</button></div>
    <div class="satirlar" id="satirlar"></div><div id="dahasi"></div>
    <p class="dip">Fiyat, o an duran en ucuz ilandır. İlanlar alındıkça yükselir, ucuza koyan oldukça düşer. Öteki alıcı ve satıcıları şimdilik botlar oynuyor.</p>`;
  pazarListe();
}
function pazarListe() {
  const l = KARTLAR.filter((k) => ["meslek", "memleket", "rutbe"].every((x) => suz[x] === "" || k[x] === +suz[x])).map((k) => [SIRA[suz.sira][1](k.id), k.id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  $("#satirlar").innerHTML = l.slice(0, suz.kac).map((id) => `<button class="sr" data-is="kart:${id}">${mini(id)}<span>${KART[id].ad}<small>${yerAdi(KART[id])}</small><small data-ilan="${id}"></small></span><div class="sag">${etiket(id)}</div></button>`).join("") || `<div class="boskutu">Bu süzgece uyan kart yok.</div>`;
  $("#dahasi").innerHTML = l.length > suz.kac ? `<button class="dg genis" data-is="daha">${l.length - suz.kac} kart daha göster</button>` : "";
  pazarTaze();
}
function pazarTaze() {
  for (const e of $$("[data-ilan]")) {
    const id = e.dataset.ilan, n = P.ilanlar(s.pazar, id).length, f = P.enUcuz(s.pazar, id), o = f === null ? 1 : f / s.pazar.ort[id], a = M.adet(s, id);
    const firsat = o < 0.75 && f < s.pazar.ort[id] - 1;
    yaz(e, firsat ? `Son satışlardan %${Math.round((1 - o) * 100)} ucuz` : `${say(n, "ilan")}${a ? `, sende ${a} tane` : ""}`);
    e.className = firsat ? "yk" : "";
  }
  const x = s.pazar.son;
  if (x) yaz($("#sonsat"), `${x.s === P.BEN ? "Sen sattın" : SATICILAR[x.s] + " sattı"}: ${KART[x.id].ad}, ${tl(x.f)}`);
  gorevTaze();
}
function gorevTaze() {
  const g = M.gorevDurum(s), e = $("#gorev");
  if (!e) return;
  e.hidden = !g;
  if (!g) return;
  e.classList.toggle("tamam", g.tamam);
  const od = kucukHarf(PAKETLER[g.odul].ad);
  koy(e, `${paket(g.odul, "")}<span>${g.metin}<small>${g.tamam ? `Tamam! Dokun, ${od} senin` : `${g.simdi} / ${g.hedef}, ödül: ${od}`}</small></span>`);
}
const GOREV_YOL = { paket: "paket", kadro: "tezgah", ilan: "kulup", satis: "kulup", kkg: "kkg", sureli: "kkg", cesit: "paket", efsane: "paket" };

// ---------- Kulüp ----------
let kulupSekme = "kart", kulupRutbe = "";
function kulupKur() {
  $("#ana").innerHTML = `<h2>Kulüp</h2><div class="sekme" role="group" aria-label="Kulüp bölümü">${[["kart", "Kartlarım"], ["ilan", "İlanlarım"], ["satilan", "Satılanlar"]].map(([k, t]) => `<button data-is="kulupsekme:${k}" aria-pressed="${kulupSekme === k}">${t}</button>`).join("")}</div><div id="kulupic"></div>`;
  const ic = $("#kulupic");
  if (kulupSekme === "kart") {
    const l = KARTLAR.filter((k) => M.adet(s, k.id) && (kulupRutbe === "" || k.rutbe === +kulupRutbe)).sort((a, b) => b.guc - a.guc);
    const fazla = Object.values(s.kulup).reduce((t, n) => t + Math.max(0, n - 1), 0);
    ic.innerHTML = `<div class="cesit">${KARTLAR.length} karttan ${s.bulunan.length} çeşidini buldun<div><i style="width:${(s.bulunan.length / KARTLAR.length) * 100}%"></i></div></div>
      <div class="suz" style="grid-template-columns:repeat(2,minmax(0,1fr))"><select id="kulup-rutbe" aria-label="Rütbe">${secenek([["", "Her rütbe"], ...RUTBELER.map((x, i) => [i, x])], kulupRutbe)}</select><button class="dg sari" data-is="fazla" ${fazla ? "" : "disabled"}>${fazla ? `${fazla} fazlalığı ilana koy` : "Fazlalık yok"}</button></div>
      ${l.length ? `<div class="kartlar">${l.map((k) => `<button data-is="kart:${k.id}">${kartHtml(k.id, M.adet(s, k.id) > 1 ? `×${M.adet(s, k.id)}` : "")}<span class="alt" data-tah="${k.id}"></span></button>`).join("")}</div>` : `<div class="boskutu">Burada boşta kart yok. Tezgâhta çalışanlar ve ilandakiler bu listede görünmez.<br><button class="dg sari" data-is="sekme:paket">Paketlere git</button></div>`}`;
  } else if (kulupSekme === "ilan") {
    const l = M.ilanlarim(s);
    ic.innerHTML = `<p class="cesit">${M.ILAN_YERI} ilan yerinin ${l.length} tanesi dolu. İlanlar sen çekene ya da satılana kadar durur.</p>` + (l.length ? `<div class="satirlar">${l.map((x) => `<div class="sr ilanim" data-n="${x.n}" data-id="${x.id}">${mini(x.id)}<span>${KART[x.id].ad}<small>Senin fiyatın ${tl(x.f)}</small><small class="durum"></small></span><div class="sag">${etiket(x.id)}</div><div class="ikili"><button class="dg sade" data-is="cek:${x.id}:${x.n}">Geri çek</button><button class="dg" data-is="esitle:${x.id}:${x.n}">En ucuza eşitle</button></div></div>`).join("")}</div>` : `<div class="boskutu">Henüz ilanın yok. Kartlarım bölümünden bir karta dokun, fiyatını yaz ve pazara koy.</div>`);
  } else
    ic.innerHTML = s.defter.length ? `<div class="satirlar">${s.defter.map((d) => `<button class="sr" data-is="kart:${d.id}">${mini(d.id)}<span>${KART[d.id].ad}<small>${sureYaz(s.pazar.t - d.t)} önce, eline ${tl(P.eleGecen(d.f))} geçti</small></span><div class="sag"><i class="etiket">${tl(d.f)}</i></div></button>`).join("")}</div>` : `<div class="boskutu">Satılan ilanların burada görünecek.</div>`;
}
function kulupTaze() {
  for (const e of $$("[data-tah]")) yaz(e, tl(M.tahmini(s, e.dataset.tah)));
  for (const e of $$(".ilanim")) {
    const L = P.ilanlar(s.pazar, e.dataset.id), i = L.findIndex((x) => x.n === +e.dataset.n);
    if (i < 0) return kulupKur(), taze();
    const once = L.slice(0, i).filter((x) => x.s !== P.BEN).length;
    yaz($(".durum", e), once ? `Önünde ${once} ilan var` : "Sıra sende: en ucuz ilan");
    $(".durum", e).className = `durum ${once ? "" : "yk"}`;
    $("[data-is^=esitle]", e).disabled = !once || L[0].f === L[i].f;
  }
}

// ---------- KKG ekranı ----------
const taslak = {}; // yarım kalan kadrolar; yalnızca bu oturumda
const kadroTaslak = (id) => { const k = M.kkgBul(s, id); return (taslak[M.kkgAnahtar(s, id)] ??= Array(k.n).fill(null)); };
const kuralListe = (k) => M.kkgDurum(k, []).map((d) => `<li>${d.metin}</li>`).join("");
function kkgKutu(id, k, sureli) {
  return `<article class="kkg ${sureli ? "one" : ""}"><div><h3>${k.ad}</h3><ul>${kuralListe(k)}</ul></div><div class="odul">${paket(k.odul, PAKETLER[k.odul].ad)}</div>${sureli ? '<p id="kkgs"></p>' : "<span></span>"}<button class="dg ${sureli ? "sat" : ""}" data-is="kkg:${id}" ${sureli && !s.kkg.hak ? "disabled" : ""}>${sureli && !s.kkg.hak ? "Hakkın bitti, yenisini bekle" : "Kadro kur"}</button></article>`;
}
function kkgKur() {
  $("#ana").innerHTML = `<h2>KKG</h2><p>Kadro kurma görevleri: istenen kartları ver, paketi al. Verdiğin kartlar gider, bu yüzden pazarda hep alıcıları vardır.</p>
    <div class="liste">${kkgKutu("sureli", M.sureli(s), true)}</div>
    <p class="duyum">Duyum: sıradaki süreli KKG ${M.siradaki(s).konu} isteyecekmiş. Şimdiden toplayan kazanır.</p>
    <div class="liste">${SABIT_KKG.map((k) => kkgKutu(k.id, k)).join("")}</div>`;
}
const kkgTaze = () => yaz($("#kkgs"), `${sureYaz(s.kkg.kalan)} kaldı, ${s.kkg.hak} hakkın var`);

// ---------- Paketler ----------
const yuzde1 = (x) => `%${(x * 100).toFixed(2).replace(/\.?0+$/, "").replace(".", ",")}`;
function paketKur() {
  const el = Object.keys(PAKETLER).filter((t) => s.paket[t]);
  $("#ana").innerHTML = `<h2>Paketler</h2>${el.length ? `<p>Açılmayı bekleyenler:</p><div class="eldeki">${el.map((t) => `<button data-is="ac:${t}">${paket(t, PAKETLER[t].ad)}<i>${s.paket[t]}</i>Aç</button>`).join("")}</div>` : "<p>Çıkan kartları tezgâhında çalıştır, KKG'ye ver ya da pazarda sat.</p>"}
    <div class="bedava"><span>Bedava kese<small id="bs"></small></span><button class="dg" data-is="bedava" id="bb"></button></div>
    <div class="liste">${SATILAN.map((t) => { const Q = PAKETLER[t]; return `<article class="urunp">${paket(t, Q.ad)}<div><h3>${Q.ad}</h3><p>${Q.metin}</p>
      <div class="oran">${RUTBELER.map((n, i) => (Q.oran[i] ? `<span>${n}</span><i class="r${i}" style="width:${Q.oran[i] * 100}%"></i><span>${yuzde1(Q.oran[i])}</span>` : "")).join("")}</div>
      <button class="dg" data-is="paketal:${t}">Satın al<small>${tl(Q.fiyat)}</small></button></div></article>`; }).join("")}</div>
    <p class="dip">Yüzdeler tek kart içindir. Paketler yalnızca oyun parasıyla alınır, gerçek para yoktur.</p>`;
}
function paketTaze() {
  yaz($("#bs"), s.bedava >= M.BEDAVA_TAVAN ? `${s.bedava} tane birikti, daha fazlası birikmez` : `${s.bedava ? `${s.bedava} tane hazır. ` : ""}Sıradaki: ${sureYaz(s.bedavaKalan)}`);
  $("#bb").disabled = s.bedava < 1;
  yaz($("#bb"), s.bedava ? "Al ve aç" : "Bekleniyor");
  for (const t of SATILAN) $(`[data-is="paketal:${t}"]`).disabled = s.para < PAKETLER[t].fiyat;
}

// ---------- Tezgâhlar ----------
const ondalik = (x) => (x < 0.05 ? "0" : x < 10 ? x.toFixed(1).replace(".", ",") : M.yaz(x));
function tezgahKur() {
  $("#ana").innerHTML = `<h2>Tezgâhların</h2><p>Buraya koyduğun esnaf sen yokken de kazanır (en çok 8 saat). Güçlü kart daha çok getirir; aynı memleketten her arkadaş gelirini %10 artırır.</p>
    <button class="dg sari genis" style="margin-top:0" data-is="dizilim">En iyi dizilimi kur</button>
    <div class="tezler">${s.kadro.map((id, y) => `<button class="tez ${id ? "" : "bos"}" data-is="yer:${y}"><div class="duz">${kasa(MESLEK_ID[y])}${id ? mini(id) : `<div>${SIMGE.arti}</div>`}</div>${id ? KART[id].ad : `${MESLEKLER[y]} tezgâhı`}<small>${id ? `Dakikada ${ondalik(M.yerGeliri(s.kadro, y))} ₺${M.kimya(s.kadro, y) ? `, kimya +%${Math.round(M.kimya(s.kadro, y) * 100)}` : ""}` : "Boş, esnaf koy"}</small></button>`).join("")}</div>
    <p class="dip">Her tezgâhta o mesleğin esnafı çalışır. Çarşı esnafı hepsinde çalışabilir.</p>`;
}

// ---------- Levhalar ----------
let yigin = [];
const ust = () => yigin.at(-1);
const baslik = (ad) => `<div class="lbas">${yigin.length > 1 ? `<button class="yuvarlak" data-is="geri" aria-label="Geri">${SIMGE.geri}</button>` : ""}<h2>${ad}</h2><button class="yuvarlak" data-is="kapat" aria-label="Kapat">${SIMGE.kapat}</button></div>`;
function levhaCiz(kay) {
  const l = ust(), d = $("#levha");
  if (!l) return d.close();
  const y = d.scrollTop;
  const tostta = d.contains(tostEl);
  d.innerHTML = LEVHA[l.tur].kur(l);
  if (tostta) d.append(tostEl);
  if (!d.open) d.showModal();
  d.scrollTop = kay ? y : 0;
  levhaTaze();
}
const ac = (l) => { yigin.push(l); levhaCiz(); };
function levhaTaze() {
  if (!ust() || !$("#levha").open) return;
  LEVHA[ust().tur].taze?.(ust());
  fiyatlar($("#levha"));
}
/** Kulüpten ya da pazardan kart seçme listesi */
function secListe(kulup, pz, is, bosMetin) {
  return `<h3>Kulübünde</h3>${kulup.length ? `<div class="satirlar">${kulup.map(([id, alt]) => `<button class="sr" data-is="${is}:${id}">${mini(id)}<span>${KART[id].ad}<small>${yerAdi(KART[id])}</small><small>${alt}</small></span></button>`).join("")}</div>` : `<p class="not">${bosMetin}</p>`}
    <h3>Pazarda</h3>${pz.length ? `<div class="satirlar">${pz.map(([id, alt]) => `<div class="sr">${mini(id)}<span>${KART[id].ad}<small>${yerAdi(KART[id])}</small><small>${alt}</small></span><button class="dg sat" data-is="${is}al:${id}" data-alf="${id}">Al, koy<small></small></button></div>`).join("")}</div>` : `<p class="not">Uygun ilan yok.</p>`}`;
}
const LEVHA = {
  kart: {
    kur(l) {
      const { id } = l, k = KART[id];
      return `${baslik(k.ad)}<div class="vitrin">${kartHtml(id)}<div>${etiket(id)}<p id="kd"></p><p id="ks"></p></div></div>
        ${l.sat ? '<div id="kb"></div>' : ""}<div class="alim"><button class="dg sat" id="k1" data-is="al:${id}">Bir tane al<small></small></button><button class="dg" id="k2" data-is="topla:${id}"></button></div>
        <h3>İlanlar</h3><div class="defter" id="kl"></div>
        ${l.sat ? "" : '<div id="kb"></div>'}
        <h3>En ucuz ilanın seyri</h3><svg class="kucukg" aria-hidden="true"></svg>
        <h3>Son satışlar</h3><ul class="gecti" id="kg"></ul>
        <h3>Ne işe yarar?</h3><p class="not" id="kn"></p>`;
    },
    taze(l) {
      const { id } = l, p = s.pazar, B = P.basamaklar(p, id), f = M.alinacak(s, id), a = M.adet(s, id), k = KART[id];
      yaz($("#kd"), `${P.ilanlar(p, id).length} ilan arasında en ucuzu. Son satışların ortalaması ${tl(Math.round(p.ort[id]))}.`);
      koy($("#ks"), `Sende <b>${a}</b> tane var`);
      const b1 = $("#k1"), b2 = $("#k2"), n = P.ilanlar(p, id).filter((x) => x.f === f && x.s !== P.BEN).length;
      b1.disabled = f === null || s.para < f;
      b1.dataset.f = b2.dataset.f = f ?? 0;
      yaz($("small", b1), f === null ? "İlan yok" : tl(f));
      b2.hidden = n < 2;
      b2.disabled = b1.disabled;
      koy(b2, `${tl(f ?? 0)}'lik ${n} ilanı topla<small>${tl((f ?? 0) * n)}</small>`);
      const cok = Math.max(1, ...B.slice(0, 7).map((b) => b.adet));
      koy($("#kl"), B.length ? B.slice(0, 7).map((b) => { const ad = [...(b.benim ? ["Sen"] : []), ...b.satici.map((x) => SATICILAR[x])]; return `<div><b>${tl(b.f)}</b><span><i style="transform:scaleX(${b.adet / cok})"></i>${b.adet} ilan: ${ad.slice(0, 2).join(", ")}${ad.length > 2 ? ` ve ${ad.length - 2} kişi` : ""}</span></div>`; }).join("") + (B.length > 7 ? `<p class="not">Daha pahalı ${B.slice(7).reduce((t, b) => t + b.adet, 0)} ilan var.</p>` : "") : `<p class="not">Şu an kimse satmıyor. İlk ilanı sen koyarsan fiyatı sen belirlersin.</p>`);
      cizgi($(".kucukg"), p.gecmis[id]);
      koy($("#kg"), p.satis[id].slice(0, 5).map(([x, t, sa]) => `<li><span>${sa === P.BEN ? "Sen" : SATICILAR[sa]}, ${sureYaz(p.t - t)} önce</span><b>${tl(x)}</b></li>`).join("") || "<li>Yakında satış olmadı.</li>");
      const kk = [["sureli", M.sureli(s)], ...SABIT_KKG.map((x) => [x.id, x])].filter(([, x]) => M.yereUyar(x, [], id)).map(([, x]) => x.ad);
      yaz($("#kn"), `Tezgâhta dakikada ${ondalik(M.kartGeliri(k))} ₺ kazanır. ${kk.length ? `Şu KKG'lere uyar: ${kk.join(", ")}.` : "Şu an uyduğu KKG yok."}`);
      // Satış bölümü yalnızca eldeki sayı ya da ilanlar değişince yeniden kurulur; yazılan fiyat silinmez
      const oneri = P.enUcuz(p, id) ?? P.yuvarla(p.ort[id] * 1.2);
      const benim = M.ilanlarim(s).filter((x) => x.id === id), im = `${a}|${benim.map((x) => x.n)}`;
      if ($("#kb").dataset.im !== im) {
        $("#kb").dataset.im = im;
        l.fiyat ??= oneri;
        $("#kb").innerHTML = `${a ? `<h3>Sat</h3><p>Fiyatı sen koyarsın.</p><div class="fiyatkoy"><button class="dg sade" data-is="fiyat:-1" aria-label="Fiyatı düşür">−</button><input type="number" id="fiyat" inputmode="numeric" min="1" value="${l.fiyat}" aria-label="İlan fiyatı, lira"><button class="dg sade" data-is="fiyat:1" aria-label="Fiyatı artır">+</button></div>
          <div class="hizli"><button data-is="fiyatkoy:alt">En ucuzun altı</button><button data-is="fiyatkoy:es">En ucuzla aynı</button><button data-is="fiyatkoy:ort">Ortalama</button></div>
          <p class="not" id="ky"></p><button class="dg sari genis" data-is="ilankoy:${id}">İlana koy</button><button class="dg sade genis" data-is="bozdur:${id}">Pazarı bekleme, bozdur<small>${tl(bozdur(k))}</small></button>` : ""}
          ${benim.length ? `<h3>Senin ilanların</h3><div class="satirlar">${benim.map((x) => `<div class="sr"><span>${tl(x.f)}</span><button class="dg sade" data-is="cek:${id}:${x.n}">Geri çek</button></div>`).join("")}</div>` : ""}`;
      }
      if (a) {
        if (!l.elle && l.fiyat !== oneri) $("#fiyat").value = l.fiyat = oneri; // oyuncu yazana kadar en ucuzu izler
        const ucuz = P.yuvarla(l.fiyat) < p.ort[id] * 0.6 && p.ort[id] > 4;
        $("#ky").classList.toggle("uyari", ucuz);
        const v = P.yuvarla(l.fiyat), once = P.ilanlar(p, id).filter((x) => x.f <= v && x.s !== P.BEN).length;
        yaz($("#ky"), `${ucuz ? `Çok ucuz: bu kart son satışlarda ortalama ${tl(p.ort[id])} etti. ` : ""}Satılırsa eline ${tl(P.eleGecen(v))} geçer (%5 pazar payı). ${once ? `Önünde ${once} ilan olur.` : "En ucuz ilan seninki olur."}`);
        yaz($("[data-is^=ilankoy]").firstChild, `${tl(v)}'ye ilana koy`);
      }
    },
  },
  kkg: {
    kur({ id }) {
      const k = M.kkgBul(s, id), t = kadroTaslak(id), tam = M.kkgTamam(k, t);
      return `${baslik(k.ad)}<div class="yerler">${t.map((x, i) => `<button data-is="${x ? "kkgcikar" : "kkgsec"}:${id}:${i}" aria-label="${x ? `${KART[x].ad}, çıkar` : `${i + 1}. yer boş, kart seç`}">${x ? kartHtml(x) : `<div class="bosyer">${SIMGE.arti}Kart seç</div>`}</button>`).join("")}</div>
        <ul class="kontrol">${M.kkgDurum(k, t).map((d) => `<li class="${d.tamam ? "tm" : ""}">${d.tamam ? SIMGE.tamam : SIMGE.yok}<span>${d.metin}</span>${d.simdi} / ${d.hedef}</li>`).join("")}</ul>
        <div class="ikidg"><button class="dg sade" data-is="kkgdoldur:${id}">Kulüpten doldur</button><button class="dg sade" data-is="kkgtemizle:${id}">Temizle</button></div>
        <button class="dg sat" data-is="kkgver:${id}" ${tam ? "" : "disabled"}>${tam ? `Kartları ver, ${kucukHarf(PAKETLER[k.odul].ad)} paketini al` : `Ödül: ${PAKETLER[k.odul].ad}, ${kucukHarf(PAKETLER[k.odul].metin)}`}</button>`;
    },
  },
  kkgsec: {
    kur({ id, yer }) {
      const k = M.kkgBul(s, id), t = kadroTaslak(id), uy = KARTLAR.filter((x) => M.yereUyar(k, t, x.id)).map((x) => x.id);
      const ucuz = (a, b) => M.tahmini(s, a) - M.tahmini(s, b);
      const kl = uy.filter((x) => M.adet(s, x) > t.filter((y) => y === x).length).sort(ucuz), pz = uy.filter((x) => M.alinacak(s, x) !== null).sort(ucuz).slice(0, 12);
      return `${baslik(`${yer + 1}. yer için kart`)}${secListe(kl.map((x) => [x, `${M.adet(s, x) - t.filter((y) => y === x).length} tane boşta`]), pz.map((x) => [x, `Güç ${KART[x].guc}`]), `kkgkoy:${id}:${yer}`, "Boştaki kartların arasında uyan yok.")}`;
    },
  },
  yer: {
    kur({ yer }) {
      const simdi = s.kadro[yer], g = (id) => { const k = [...s.kadro]; k[yer] = id; return M.gelir(s, k) - M.gelir(s); }, uy = KARTLAR.filter((k) => M.calisabilir(yer, k.id) && k.id !== simdi).map((k) => k.id);
      const fark = (id) => { const x = g(id); return `Gelir ${x < -0.05 ? "−" : "+"}${ondalik(Math.abs(x))} ₺/dk`; };
      const kl = uy.filter((x) => M.adet(s, x)).sort((a, b) => g(b) - g(a)), pz = uy.filter((x) => { const f = M.alinacak(s, x); return f !== null && f <= Math.max(s.para, 20) && g(x) > 0; }).sort((a, b) => g(b) - g(a)).slice(0, 8);
      return `${baslik(`${MESLEKLER[yer]} tezgâhı`)}${simdi ? `<div class="sr">${mini(simdi)}<span>${KART[simdi].ad}<small>Dakikada ${ondalik(M.yerGeliri(s.kadro, yer))} ₺ kazanıyor</small></span><button class="dg sade" data-is="yerkoy:${yer}:">Çıkar</button></div>` : ""}${secListe(kl.map((x) => [x, fark(x)]), pz.map((x) => [x, fark(x)]), `yerkoy:${yer}`, "Bu tezgâha uyan boşta kartın yok.")}`;
    },
  },
  ayar: {
    kur: () => `${baslik("Ayarlar")}
      <div class="satir"><span><b>Ses</b>Satış, KKG ve paket sesleri</span><button class="dg sade" data-is="ses" aria-pressed="${s.ses}">${s.ses ? "Açık" : "Kapalı"}</button></div>
      <div class="satir"><span><b>Öteki oyuncular</b>Şimdilik bot. Gerçek oyuncularla ortak pazar için sunucu gerekiyor.</span></div>
      <div class="satir"><span><b>Kayıt</b>${bulutYaz ? "Oyunun hesabına kaydediliyor; başka cihazdan da sürer." : "Oyunun bu tarayıcıda saklanıyor."}</span></div>
      <claude-share hidden><button class="dg">Oyunu paylaş</button></claude-share>
      <button class="dg sade" data-is="sifirsor">Baştan başla</button>`,
  },
  soru: { kur: (l) => `<div class="lbas"><h2>${l.baslik}</h2></div>${l.metin}<button class="dg sat" data-is="${l.is}">${l.dugme}</button>${l.vazgec ? `<button class="dg sade" data-is="kapat">${l.vazgec}</button>` : ""}` },
};
function donus(r) {
  if (r.gecen < 60 || (r.tezgah < 1 && !r.satis.length && !r.bedava)) return;
  const l = { tur: "soru", baslik: "Tekrar hoş geldin", is: "kapat", dugme: "Pazara dön", metin: `<p>${sureYaz(r.gecen)} yoktun${r.sure < r.gecen ? `, tezgâhların ilk ${sureYaz(r.sure)} çalıştı` : ""}.</p><h3>Bu arada</h3><dl><dt>Tezgâhlar kazandı</dt><dd>${tl(r.tezgah)}</dd>${r.satis.length ? `<dt>${r.satis.length} ilanın satıldı</dt><dd>${tl(r.satisTutar)}</dd>` : ""}${r.bedava ? `<dt>Bedava kese</dt><dd>${r.bedava}</dd>` : ""}</dl>` };
  yigin = [];
  ac(l);
}

// ---------- Paket açma ----------
let acan = null;
function acilisBaslat(tip) {
  const Q = PAKETLER[tip], ic = paket(tip, Q.ad), d = $("#acilis");
  acan = { tip };
  yigin = [];
  $("#levha").close();
  d.setAttribute("aria-label", `${Q.ad} açılıyor`);
  d.innerHTML = `<div class="isik"></div><div class="sahne"><div class="pk"><div class="alt">${ic}</div><div class="ustu">${ic}</div><div class="kopan">${ic}</div><div class="el-iz"></div></div></div>
    <div class="altbar"><p>Yırtmak için çizgi boyunca kaydır</p><button class="dg sari" data-is="yirt">Yırt</button></div>`;
  if (!d.open) d.showModal();
  const pk = $(".pk", d);
  let bas = null;
  const ilerle = (p) => { pk.style.setProperty("--p", `${p * 100}%`); pk.style.setProperty("--k", p); };
  pk.onpointerdown = (e) => { bas = e.clientX; pk.setPointerCapture(e.pointerId); pk.classList.add("tutuldu"); };
  pk.onpointermove = (e) => {
    if (bas === null || acan?.kartlar) return;
    const p = Math.min(1, Math.abs(e.clientX - bas) / (pk.clientWidth * 0.8));
    ilerle(p);
    if (p >= 1) yirt();
  };
  pk.onpointerup = pk.onpointercancel = () => { bas = null; if (!acan?.kartlar) { ilerle(0); pk.classList.remove("tutuldu"); } };
}
function yirt() {
  if (!acan || acan.kartlar) return;
  const benim = acan, kartlar = (acan.kartlar = M.paketAc(s, acan.tip));
  if (!kartlar) return $("#acilis").close();
  s.hamle++;
  kaydet();
  const pk = $(".pk");
  pk.style.setProperty("--p", "100%");
  pk.classList.add("tutuldu", "bitti");
  SES.yirt();
  setTimeout(() => {
    if (acan !== benim) return;
    $(".sahne").innerHTML = `<div class="cikan ${kartlar.length === 1 ? "tek" : ""}">${kartlar.map((k, i) => `<button class="cevir r${KART[k.id].rutbe} ${KART[k.id].rutbe > 1 ? "parlak" : ""}" style="--s:${i}" data-is="cevir:${i}" aria-label="Kapalı kart ${i + 1}"><div><div class="yuz">${kartHtml(k.id)}</div><div class="ters">${kartArkasi}</div></div><span class="not">${k.yeni ? "Yeni! " : ""}${tl(M.tahmini(s, k.id))}</span></button>`).join("")}</div>`;
    $(".altbar").innerHTML = `<p>Çevirmek için kartlara dokun</p><button class="dg sari" data-is="hepsicevir">Hepsini çevir</button>`;
    $(".cevir").focus({ preventScroll: true });
  }, 480);
}
function cevir(i) {
  const b = $$(".cevir")[i];
  if (!b || !acan?.kartlar) return;
  const id = acan.kartlar[i].id;
  if (b.classList.contains("acik")) return;
  b.classList.add("acik");
  b.setAttribute("aria-label", `${KART[id].ad}, güç ${KART[id].guc}, ${yerAdi(KART[id])}. ${$(".not", b).textContent}`);
  SES.kart(KART[id].rutbe);
  if (!$(".cevir:not(.acik)")) {
    const kalan = Object.keys(PAKETLER).filter((t) => s.paket[t]);
    $(".altbar").innerHTML = `${kalan.length ? `<button class="dg sari" data-is="ac:${kalan[0]}">Bir paket daha aç<small>${kalan.map((t) => `${s.paket[t]} ${kucukHarf(PAKETLER[t].ad)}`).join(", ")}</small></button>` : ""}<button class="dg" data-is="acilisbitti">Kulübe koy</button>`;
  }
}

// ---------- Eylemler ----------
const kapildi = () => { SES.hayir(); tost("Bu ilanı başkası kaptı"); };
function satinAl(id, d) {
  const f = M.enUcuzuAl(s, id, +d.dataset.f);
  if (!f) return kapildi(), 0;
  SES.al();
  ucur(d, `−${tl(f)}`);
  return f;
}
const IS = {
  sekme: (_, t) => { sekme = t; $("#levha").close(); sekmeKur(); },
  gorev: () => {
    const o = M.gorevAl(s);
    if (o) { SES.tamam(); return acilisBaslat(o); }
    const y = GOREV_YOL[M.gorevDurum(s)?.say];
    if (y) IS.sekme(null, y);
  },
  yenile: () => { pazarListe(); SES.al(); },
  daha: () => { suz.kac += 30; pazarListe(); },
  kart: (_, id) => ac({ tur: "kart", id, sat: sekme === "kulup" }),
  al: (d, id) => satinAl(id, d),
  topla: (d, id) => {
    if (M.alinacak(s, id) !== +d.dataset.f) return kapildi();
    const r = M.basamakTopla(s, id);
    if (!r.adet) return kapildi();
    SES.tamam();
    ucur(d, `−${tl(r.tutar)}`);
    const y = M.alinacak(s, id);
    tost(y === null ? `${r.adet} ilanı topladın, pazarda başka kalmadı` : y > r.f ? `${r.adet} ilanı topladın, en ucuzu artık ${tl(y)}` : `Paran ${r.adet} ilana yetti`);
  },
  fiyat: (_, y) => { const l = ust(), v = P.yuvarla(l.fiyat || 1); l.fiyat = +y > 0 ? v + P.kademe(v) : P.altKademe(v); $("#fiyat").value = l.fiyat; l.elle = true; },
  fiyatkoy: (_, t) => { const l = ust(), f = P.enUcuz(s.pazar, l.id), o = P.yuvarla(s.pazar.ort[l.id]); l.fiyat = t === "ort" || f === null ? o : t === "alt" ? P.altKademe(f) : f; $("#fiyat").value = l.fiyat; l.elle = true; },
  ilankoy: (_, id) => {
    const l = ust();
    if (!(l.fiyat >= 1)) return tost("Önce bir fiyat yaz");
    if (M.ilanlarim(s).length >= M.ILAN_YERI) return tost(`${M.ILAN_YERI} ilan yerinin hepsi dolu`);
    const x = M.ilanKoy(s, id, l.fiyat);
    if (!x) return SES.hayir();
    l.fiyat = x.f;
    l.elle = true;
    SES.tamam();
    tost(`${KART[id].ad} ${tl(x.f)} fiyatla pazarda`);
  },
  cek: (_, id, n) => { if (M.ilanCek(s, id, +n)) { SES.al(); tost("Kart kulübe döndü"); } else kapildi(); },
  esitle: (_, id, n) => { const f = P.enUcuz(s.pazar, id); if (M.ilanCek(s, id, +n)) { M.ilanKoy(s, id, f); SES.tamam(); kulupKur(); } },
  bozdur: (d, id) => { const f = M.bozdurKart(s, id); if (f) { SES.sat(); ucur(d, `+${tl(f)}`); } },
  kulupsekme: (_, k) => { kulupSekme = k; kulupKur(); },
  fazla: () => {
    let n = 0;
    for (const id of Object.keys(s.kulup)) while (M.adet(s, id) > 1 && M.ilanKoy(s, id, M.tahmini(s, id))) n++;
    if (n) SES.tamam(); else SES.hayir();
    tost(n ? `${n} kart en ucuz fiyattan ilana kondu` : "Boş ilan yerin yok");
    kulupKur();
  },
  kkg: (_, id) => ac({ tur: "kkg", id }),
  kkgsec: (_, id, yer) => ac({ tur: "kkgsec", id, yer: +yer }),
  kkgcikar: (_, id, yer) => { kadroTaslak(id)[yer] = null; levhaCiz(true); },
  kkgkoy: (_, id, yer, k) => { kadroTaslak(id)[yer] = k; yigin.pop(); levhaCiz(); },
  kkgtemizle: (_, id) => { kadroTaslak(id).fill(null); levhaCiz(true); },
  kkgdoldur: (_, id) => {
    const x = M.kkgDoldur(s, M.kkgBul(s, id));
    if (!x) { SES.hayir(); return tost("Boştaki kartların yetmiyor. Boş yere dokunup pazardan tamamla."); }
    taslak[M.kkgAnahtar(s, id)] = x;
    SES.tamam();
    levhaCiz(true);
  },
  kkgver: (_, id) => {
    const a = M.kkgAnahtar(s, id), o = M.kkgVer(s, id, taslak[a]);
    if (!o) { SES.hayir(); return tost("Bu kadro şu an verilemiyor"); }
    delete taslak[a];
    SES.tamam();
    acilisBaslat(o);
  },
  yer: (_, y) => ac({ tur: "yer", yer: +y }),
  yerkoy: (_, y, id) => { if (M.yerlestir(s, +y, id || null)) { SES.tamam(); $("#levha").close(); tezgahKur(); } },
  dizilim: () => { if (M.enIyiDizilim(s)) { SES.tamam(); tezgahKur(); tost("Tezgâhlar yeniden dizildi"); } else tost(s.kadro.some(Boolean) ? "Zaten en iyi dizilim bu" : "Boşta uygun kartın yok"); },
  bedava: () => { if (M.bedavaAl(s)) acilisBaslat("kese"); },
  paketal: (_, t) => { if (M.paketSatinAl(s, t)) { SES.al(); acilisBaslat(t); } },
  ac: (_, t) => { if (s.paket[t]) acilisBaslat(t); },
  yirt, cevir: (_, i) => cevir(+i),
  hepsicevir: () => acan.kartlar.forEach((_, i) => setTimeout(() => cevir(i), i * 170)),
  acilisbitti: () => $("#acilis").close(),
  geri: () => { yigin.pop(); levhaCiz(); },
  kapat: () => $("#levha").close(),
  ayar: () => ac({ tur: "ayar" }),
  ses: () => { s.ses = !s.ses; SES.sat(); levhaCiz(true); },
  sifirsor: () => ac({ tur: "soru", baslik: "Baştan başlansın mı?", metin: "<p>Kartların, paran ve ilanların silinir. Bu geri alınamaz.</p>", dugme: "Her şeyi sil ve başla", is: "sifirla", vazgec: "Vazgeç" }),
  sifirla: () => { const n = s.nesil + 1; s = M.yeniOyun(); s.nesil = n; $("#levha").close(); IS.sekme(null, "pazar"); kaydet(true); },
};
// "kkgkoy:<id>:<yer>al:<kart>" ve "yerkoy:<yer>al:<kart>": pazardan alıp doğrudan yerine koyar
document.addEventListener("click", (e) => {
  const d = e.target.closest("[data-is]");
  if (!d || d.disabled) { if (e.target.id === "levha") e.target.close(); return; }
  let kod = d.dataset.is;
  if (d.dataset.alf) {
    if (!satinAl(d.dataset.alf, d)) return;
    kod = kod.replace(/al:([^:]*)$/, ":$1");
  }
  s.hamle++;
  const [is, ...a] = kod.split(":");
  IS[is]?.(d, ...a);
  taze();
});
document.addEventListener("input", (e) => { if (e.target.id === "fiyat") { ust().fiyat = Math.max(0, Math.floor(+e.target.value || 0)); ust().elle = true; levhaTaze(); } });
document.addEventListener("change", (e) => {
  const [on, ad] = e.target.id.split("-");
  if (on === "suz") { suz[ad] = e.target.value; suz.kac = 24; pazarListe(); taze(); }
  if (e.target.id === "kulup-rutbe") { kulupRutbe = e.target.value; kulupKur(); taze(); }
  if (e.target.id === "fiyat" && ust().fiyat >= 1) e.target.value = ust().fiyat = P.yuvarla(ust().fiyat);
});
// close olayı gecikmeli gelir; bu arada levha yeniden açıldıysa dokunma
$("#levha").addEventListener("close", () => { if ($("#levha").open) return; yigin = []; if (!acan) { document.body.append(tostEl); sekmeKur(true); } });
$("#acilis").addEventListener("close", () => { if ($("#acilis").open) return; acan = null; if (!$("#levha").open) document.body.append(tostEl); sekmeKur(true); });

// ---------- Çerçeve ----------
const SEKMELER = [["pazar", "Pazar"], ["kulup", "Kulüp"], ["kkg", "KKG"], ["paket", "Paketler"], ["tezgah", "Tezgâh"]];
const KUR = { pazar: pazarKur, kulup: kulupKur, kkg: kkgKur, paket: paketKur, tezgah: tezgahKur };
const TAZE = { pazar: pazarTaze, kulup: kulupTaze, kkg: kkgTaze, paket: paketTaze, tezgah: () => {} };
function sekmeKur(yerinde) {
  const y = $("#ana").scrollTop;
  if (yerinde && sekme === "pazar" && $("#satirlar")) pazarTaze(); // sırası bozulmasın
  else KUR[sekme]();
  $("#ana").scrollTop = yerinde ? y : 0;
  $$("nav button").forEach((b, i) => (SEKMELER[i][0] === sekme ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  taze();
}
const rozet = (id, n) => { const e = $(`#r-${id}`); yaz(e, String(n)); e.hidden = !n; };
function taze() {
  yaz($("#para"), tl(s.para));
  koy($("#gelir"), `Tezgâhlar<b>${ondalik(M.gelir(s))} ₺/dk</b>`);
  const k = M.sureli(s);
  yaz($("#haber"), `Süreli KKG: ${k.ad}, ödül ${kucukHarf(PAKETLER[k.odul].ad)}, ${Math.max(1, Math.ceil(s.kkg.kalan / 60))} dk kaldı`);
  rozet("paket", s.bedava + Object.values(s.paket).reduce((a, b) => a + b, 0));
  rozet("tezgah", s.kadro.every(Boolean) ? 0 : s.kadro.filter((x, y) => !x && Object.keys(s.kulup).some((id) => KART[id].meslek === y)).length);
  TAZE[sekme]();
  fiyatlar($("#ana"));
  levhaTaze();
}
function olaylar(o) {
  const sat = o.filter((x) => x.tip === "satildi");
  if (sat.length) {
    SES.sat();
    tost(sat.length > 1 ? `${sat.length} ilanın satıldı` : `${KART[sat[0].id].ad} satıldı, +${tl(P.eleGecen(sat[0].f))}`);
    if (sekme === "kulup" && kulupSekme !== "kart") kulupKur();
  }
  if (o.some((x) => x.tip === "kkg")) {
    tost(`Yeni süreli KKG: ${M.sureli(s).ad}`);
    if (sekme === "kkg") kkgKur();
    if (yigin.some((l) => l.id === "sureli")) $("#levha").close();
  }
}

// ---------- Kayıt ----------
function kaydet(hemen) {
  s.t = Math.max(s.t, Date.now());
  try { localStorage.setItem(ANAHTAR, M.kayitYaz(s)); } catch { /* depolama kapalı olabilir */ }
  bulutYaz?.(hemen === true);
}
/** a kaydı b'den daha mı ileride? Önce baştan başlama sayısı, sonra oyuncunun hamle sayısı. */
const ileride = (a, b) => (a.nesil !== b.nesil ? a.nesil > b.nesil : a.hamle !== b.hamle ? a.hamle > b.hamle : a.t > b.t);
function devral(o) {
  s = o;
  const r = M.yetis(s, Date.now());
  $("#acilis").close();
  $("#levha").close();
  sekmeKur();
  donus(r);
}
async function bulut() {
  const [db, user] = await Promise.all([window.claude?.use?.("db"), window.claude?.use?.("user")]);
  const kim = await user?.id();
  if (!db || !kim) return;
  const belge = db.doc(`data/users/${kim}/kayit2`);
  let okundu = false, mesgul = false, sonra = 0;
  const oku = async () => {
    const k = await belge.get();
    if (k.metadata?.fromCache) return;
    okundu = true;
    const o = k.exists && M.kayitOku(k.data().veri);
    if (o && ileride(o, s) && !acan) devral(o);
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
  else { s = M.yeniOyun(); sekmeKur(); }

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
