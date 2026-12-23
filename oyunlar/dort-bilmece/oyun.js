{
/* ================= ORTAK ================= */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const bekle = ms => new Promise(r => setTimeout(r, ms)), U = s => s.toLocaleUpperCase('tr'), fmt = n => n.toLocaleString('tr')
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const kar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches

const KEY = 'dortbilmece:v1'
const S = Object.assign({ ses: true, limon: 0, cift: 0, burun: 0, burunY: 0, kim: {}, gor: { limon: [], cift: [] } }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } })())
const yaz = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }

let ac
const nota = (f, t = .12, tip = 'triangle', v = .16, at = 0, to = f) => {
  if (!S.ses) return
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume()
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at
    o.type = tip; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + t)
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + t)
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + t + .02)
  } catch {}
}
const GAM = [392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047]
const ses = {
  tik: () => nota(520, .05, 'triangle', .1), harf: n => nota(GAM[n % 11], .06, 'triangle', .09),
  dogru: (n = 0) => { const f = GAM[Math.min(n, 10)]; nota(f, .12); nota(f * 1.26, .12, 'triangle', .15, .07); nota(f * 1.5, .22, 'triangle', .16, .14) },
  yanlis: () => nota(190, .2, 'sawtooth', .07, 0, 100), mesaj: () => { nota(880, .06, 'sine', .14); nota(1175, .1, 'sine', .14, .07) },
  sov: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, .16, 'triangle', .16, i * .08)), son: () => nota(900, .04, 'square', .03)
}
const titre = p => { try { S.ses && navigator.vibrate?.(p) } catch {} }
const RENK = ['#ff2e7e', '#17142b', '#ffffff', '#12b76a', '#ffb800', '#1b45d8']
const patla = (el, n = 18) => {
  if (sakin || !el) return
  const r = el.getBoundingClientRect()
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'), b = 7 + Math.random() * 10, a = Math.random() * 6.3, d = 60 + Math.random() * 170
    c.className = 'kir'; c.style.cssText = `left:${r.x + Math.random() * r.width}px;top:${r.y + r.height / 2}px;width:${b}px;height:${b * .6}px;background:${RENK[i % 6]}`
    document.body.append(c)
    c.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 70}px) rotate(${a * 90}deg)`, offset: .45, opacity: 1 }, { transform: `translate(${Math.cos(a) * d * 1.3}px,${Math.sin(a) * d + 190}px) rotate(${a * 220}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => c.remove()
  }
}
const arti = (el, t) => {
  const r = el.getBoundingClientRect(), c = document.createElement('div'); c.className = 'arti'; c.textContent = t
  document.body.append(c); c.style.left = Math.max(8, Math.min(innerWidth - c.offsetWidth - 8, r.x + r.width / 2 - c.offsetWidth / 2)) + 'px'; c.style.top = Math.max(60, r.y - 52) + 'px'
  c.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.12)', opacity: 1, offset: .25 }, { transform: 'translateY(-58px)', opacity: 0 }], { duration: 900 }).onfinish = () => c.remove()
}
const salla = el => { el.classList.remove('salla'); void el.offsetWidth; el.classList.add('salla') }
const duyur = t => $('#duyuru').textContent = t

/* ---- kabuk ---- */
let G = null, O = null, tur = 0 // G: düz oyun durumu, O: çalışan oyun, tur: eski zamanlayıcıları geçersiz kılar
const skor = (n, alt) => { const e = $('#skor'), t = typeof n === 'number' ? fmt(n) : n; if (e.textContent !== t) { e.textContent = t; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump') } $('#alt').textContent = alt ?? '' }
const sahne = h => { $('#sahne').innerHTML = h; return $('#sahne') }
const sesIkon = () => { $('#s1').style.display = S.ses ? '' : 'none'; $('#s0').style.display = S.ses ? 'none' : '' }
const YIL = d => `<svg viewBox="0 0 24 24" class="y${d[1]}"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z" fill="${d[0] ? '#17142b' : '#17142b22'}"/></svg>`
const bas = (ad, d) => {
  O = OYUN[ad]; tur++; G = { ad, puan: 0, seri: 0, ...d }
  $('#hub').hidden = true; $('#oyun').hidden = false; $('#oyun').className = O.koyu ? 'koyu' : ''
  $('#oyun').style.setProperty('--bg', O.renk); document.body.style.background = O.renk
  $('#kural').textContent = O.kural; $('#kural').hidden = false; $('#sure').hidden = !O.sure
  if (O.sure) { G.sure ??= O.sure; G.dur = false }
  O.basla(); scrollTo(0, 0)
}
const kapak = () => {
  G = O = null; tur++; $('#oyun').hidden = true; $('#hub').hidden = false; document.body.style.background = ''
  const k = Object.keys(S.kim).length, t = { kim: k ? `${k}/${GRUPLAR.length} grup bitti` : `${GRUPLAR.length} grup`, limon: S.limon ? `Rekorun ${fmt(S.limon)}` : '60 saniyelik turlar', burun: S.burun ? `${S.burun}/${SAKLI.length} bulundu` : `${SAKLI.length} bilmece`, cift: S.cift ? `Rekorun ${fmt(S.cift)}` : '60 saniyelik turlar' }
  $$('.band').forEach(b => b.querySelector('small').textContent = t[b.dataset.git])
}
const rekorSonu = (ad, ek) => {
  const eski = S[ad], p = G.puan, yeni = p > eski, fark = eski - p; if (yeni) S[ad] = p; yaz(); G.bitti = true
  $('#kural').hidden = true; $('#sure').hidden = true; skor(O.ad)
  sahne(`<div id="son"><h2>${yeni && eski ? 'Yeni rekor!' : !yeni && fark <= Math.max(40, eski * .25) && p ? `Rekora ${fmt(fark || 1)} kaldı!` : 'Süre bitti'}</h2><div class="dev">${fmt(p)}</div><p>${ek}</p>
    <button class="ana" data-tekrar>Bir daha</button><button class="iki" data-kapak>Diğer oyunlar</button></div>`)
  if (yeni) { ses.sov(); patla($('.dev'), 44) } else ses.yanlis()
}
// Süreli oyunların ortak kazanç/kayıp hesabı
const kazan = (el, taban, sn) => {
  G.seri++; const k = Math.min(6, 1 + Math.floor(G.seri / 3)), p = taban * k
  G.puan += p; G.sure = Math.min(O.sure, G.sure + sn); ses.dogru(G.seri); titre(20); patla(el, 14 + k * 5); arti(el, '+' + p)
  if (G.seri % 3 === 0 && k <= 6) { nota(1319, .2, 'triangle', .12, .28) }
  skor(G.puan, k > 1 ? `Seri ${G.seri}, puan x${k}` : S[G.ad] && G.puan < S[G.ad] ? `Rekor ${fmt(S[G.ad])}` : `Seri ${G.seri}`)
}
const kaybet = (el, sn = 3) => { G.seri = 0; G.sure -= sn; ses.yanlis(); titre([30, 40, 30]); salla(el); skor(G.puan, `−${sn} saniye`) }
let son = 0, sonS = 0
const dongu = t => {
  const dt = Math.min(.25, (t - son) / 1000); son = t
  if (G && O.sure && !G.bitti) {
    if (!G.dur) G.sure -= dt
    const s = Math.ceil(G.sure); if (s < 9 && s !== sonS && s > 0 && !G.dur) ses.son(); sonS = s
    $('#sure i').style.transform = `scaleX(${Math.max(0, G.sure / O.sure)})`; $('#sure').classList.toggle('az', G.sure < 12)
    if (G.sure <= 0 && !G.dur) { tur++; O.bit() }
  }
  requestAnimationFrame(dongu)
}
// Son görülenleri sona atarak sırala
const taze = (ad, n) => { const g = S.gor[ad], a = kar([...Array(n).keys()]); return [...a.filter(i => !g.includes(i)), ...a.filter(i => g.includes(i)).sort((x, y) => g.indexOf(x) - g.indexOf(y))] }
const gordu = (ad, i, n) => { S.gor[ad] = [...S.gor[ad].filter(x => x !== i), i].slice(-Math.floor(n * .7)) }

const OYUN = {}

/* ================= 1. KİM YAZDI? ================= */
const UR = ['#d61f69', '#0f766e', '#1b45d8', '#b45309', '#7c2bd9', '#15803d', '#c2261c']
const RED = ['Ben yazmadım.', 'Benimle ne alakası var?', 'İftira!', 'Karıştırdın galiba.', 'Ben o sırada uyuyordum.', 'Keşke ben yazsaydım.', 'Adımı karıştırmayın.']
OYUN.kim = {
  ad: 'Kim Yazdı?', renk: '#cbb8ff', kural: 'Bu mesajı kim yazdı?',
  basla() {
    G.g ??= Math.max(0, GRUPLAR.findIndex(g => !(g.ad in S.kim))); G.m ??= 0; G.hata ??= 0
    const g = GRUPLAR[G.g]
    this.sira = kar(g.uye)
    sahne(`<div id="akis" tabindex="0" aria-label="Sohbet"></div><div id="uyeler">${this.sira.map(u => `<button data-uye="${esc(u)}"><i style="background:${UR[g.uye.indexOf(u)]}">${u[0]}</i>${esc(u)}</button>`).join('')}</div>`)
    for (let i = 0; i < G.m; i++) this.balon(g.msj[i][0], g.msj[i][1])
    this.yeni()
  },
  balon(k, m, ek = '') {
    const g = GRUPLAR[G.g], a = $('#akis'), d = document.createElement('div')
    d.className = 'msj ' + ek
    d.innerHTML = k ? `<div class="av" style="background:${UR[g.uye.indexOf(k)]}">${k[0]}</div><div class="bal"><b style="color:${UR[g.uye.indexOf(k)]}">${esc(k)}</b>${m}</div>` : `<div class="av">?</div><div class="bal">${m}</div>`
    a.append(d); a.scrollTop = a.scrollHeight; return d
  },
  async yeni() {
    const t = tur, g = GRUPLAR[G.g]; this.mesgul = true
    skor(g.ad, `${G.m + 1}/${g.msj.length}` + (G.seri > 1 ? `, ${G.seri} üst üste` : ''))
    const y = this.balon('', '<div class="nokta"><i></i><i></i><i></i></div>'); await bekle(G.m ? 650 : 350); if (t !== tur) return
    y.remove(); this.son = this.balon('', esc(g.msj[G.m][1]), 'yeni'); duyur(g.msj[G.m][1]); ses.mesaj(); this.mesgul = false; this.ilk = true
    $$('#uyeler button').forEach(b => b.disabled = false)
  },
  async tikla(b) {
    const u = b.dataset.uye; if (!u || this.mesgul) return
    const g = GRUPLAR[G.g], [k, m] = g.msj[G.m], t = tur
    if (u !== k) {
      b.disabled = true; ses.yanlis(); titre(40); G.seri = 0; if (this.ilk) G.hata++; this.ilk = false
      this.balon(u, RED[Math.floor(Math.random() * RED.length)], 'kucuk'); salla(this.son); return
    }
    this.mesgul = true; if (this.ilk) G.seri++
    ses.dogru(G.seri); titre(20)
    const s = this.son, c = UR[g.uye.indexOf(k)]
    s.firstChild.textContent = k[0]; s.firstChild.style.background = c
    s.lastChild.innerHTML = `<b style="color:${c}">${esc(k)}</b>${esc(m)}`; $('#akis').scrollTop = 1e6
    s.classList.remove('yeni'); void s.offsetWidth; s.classList.add('yeni'); patla(s.lastChild, this.ilk ? 18 : 6); if (this.ilk) arti(b, G.seri > 2 ? `${G.seri} üst üste!` : 'Bildin!')
    await bekle(850); if (t !== tur) return
    s.classList.remove('yeni'); G.m++
    if (G.m < g.msj.length) return this.yeni()
    this.bitir()
  },
  bitir() {
    const g = GRUPLAR[G.g], y = G.hata === 0 ? 3 : G.hata < 3 ? 2 : 1; S.kim[g.ad] = Math.max(S.kim[g.ad] || 0, y); yaz(); ses.sov()
    let n = GRUPLAR.findIndex((x, i) => i > G.g && !(x.ad in S.kim)); if (n < 0) n = GRUPLAR.findIndex(x => !(x.ad in S.kim)); const hepsi = n < 0; if (hepsi) n = (G.g + 1) % GRUPLAR.length
    skor('Kim Yazdı?'); $('#kural').hidden = true
    sahne(`<div id="son"><div class="yil" aria-label="3 üzerinden ${y} yıldız">${[0, 1, 2].map(i => YIL([i < y, i])).join('')}</div><h2>${G.hata ? `${g.ad} grubunu çözdün` : `${g.ad} grubunda hiç yanılmadın`}</h2>
      <p>${hepsi ? 'Bütün gruplar bitti. Eksik yıldızları toplayabilirsin.' : `Sırada ${GRUPLAR[n].ad} var.`}</p><button class="ana" data-grup="${n}">${GRUPLAR[n].ad} grubuna gir</button>
      <div class="liste">${GRUPLAR.map((x, i) => `<button data-grup="${i}" class="${x.ad in S.kim ? 'bitti' : ''}">${x.ad}${S.kim[x.ad] ? ` ${S.kim[x.ad]}/3` : ''}</button>`).join('')}</div><button class="iki" data-kapak>Diğer oyunlar</button></div>`)
    $('#son').style.justifyContent = 'safe center'; patla($('.yil'), 40); G.bitti = true
  }
}

/* ================= 2. LİMONA YANAŞTI ================= */
OYUN.limon = {
  ad: 'Limona Yanaştı', renk: '#ffe23a', sure: 60, kural: 'Bir kelimede tek harf yanlış. Ona dokun.',
  basla() { G.n ??= 0; skor(G.puan, S.limon ? `Rekor ${fmt(S.limon)}` : ''); this.d = taze('limon', MANSET.length); sahne('<div id="mans"></div><div id="harf"></div>'); this.yeni() },
  yeni() {
    G.dur = false; this.i = this.d[G.n % this.d.length]; const m = this.m = MANSET[this.i]; this.asama = 0
    const w = s => s ? s.split(' ').map(x => `<button data-kel>${esc(x)}</button>`).join('') : ''
    $('#mans').innerHTML = `<p>${w(m.once)}<button data-kel="1">${esc(m.yanlis)}</button>${w(m.sonra)}</p>`; $('#harf').innerHTML = ''; $('#kural').textContent = this.kural
  },
  async tikla(b) {
    const m = this.m, k = [...m.yanlis].findIndex((c, i) => c !== m.dogru[i])
    if ('kel' in b.dataset && !this.asama) {
      if (!b.dataset.kel) { kaybet(b, 2); return }
      this.asama = 1; ses.tik(); titre(12); b.className = 'kotu'
      b.innerHTML = `${m.yanlis.slice(0, k)}<span class="bos"></span>${m.yanlis.slice(k + 1)}`; b.setAttribute('aria-label', 'Eksik harfli kelime'); this.b = b
      const h = kar([...'AEIİOUÖÜKLMNRSTYBDZÇŞG'].filter(c => c !== m.dogru[k] && c !== m.yanlis[k])).slice(0, 3)
      $('#harf').innerHTML = kar([m.dogru[k], ...h]).map(c => `<button data-harf="${c}">${c}</button>`).join(''); $('#kural').textContent = 'Doğru harfi koy.'
    } else if (b.dataset.harf && this.asama === 1) {
      if (b.dataset.harf !== m.dogru[k]) { b.disabled = true; kaybet($('#mans')); return }
      this.asama = 2; const t = tur; G.dur = true
      this.b.className = 'iyi'; this.b.innerHTML = `${m.dogru.slice(0, k)}<u>${m.dogru[k]}</u>${m.dogru.slice(k + 1)}`; $('#harf').innerHTML = ''; $('#kural').textContent = 'Düzeldi!'
      G.n++; gordu('limon', this.i, MANSET.length); kazan(this.b, 10, 4)
      await bekle(800); if (t === tur) this.yeni()
    }
  },
  bit() { rekorSonu('limon', G.n ? `${G.n} manşet düzelttin.` : 'Yanlış kelime, cümleyi saçma yapan kelimedir.') }
}

/* ================= 3. BURNUNUN DİBİNDE ================= */
OYUN.burun = {
  ad: 'Burnunun Dibinde', renk: '#1b45d8', koyu: true, kural: 'Cümle neyi anlatıyor? Cevabın harfleri cümlede yan yana.',
  basla() { G.i ??= S.burun % SAKLI.length; this.yeni() },
  yeni() {
    const [c, s] = SAKLI[G.i]; this.c = c; this.ipu = 0; this.capa = null; this.sec = null; this.oldu = false; this.t0 = performance.now()
    skor(`${G.i + 1}/${SAKLI.length}`, G.seri > 1 ? `${G.seri} tane ipucusuz` : '')
    let n = 0; const H = this.H = []
    sahne(`<div id="cumle">${s.split(' ').map(w => `<span>${[...U(w)].map(x => /[A-ZÇĞİÖŞÜ]/.test(x) ? (H.push(x), `<button data-h="${n++}">${x}</button>`) : `<em>${esc(x)}</em>`).join('')}</span>`).join('')}</div><div id="yuva" aria-label="${c.length} harfli cevap">${'<i></i>'.repeat(c.length)}</div><div id="dug"><button data-ipu>İpucu</button><button data-gec>Geç</button></div>`)
    this.yer = H.join('').indexOf(c); duyur(s)
    const C = $('#cumle'), al = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-h]')
    let bas = null
    C.onpointerdown = e => { const b = al(e); if (!b || this.oldu) return; e.preventDefault(); bas = +b.dataset.h; C.setPointerCapture(e.pointerId); if (this.capa === null) { this.boya(bas, bas); ses.harf(0) } }
    C.onpointermove = e => { if (bas === null) return; const b = al(e); if (b && +b.dataset.h !== this.sec?.[1] && (+b.dataset.h !== bas || this.sec)) { if (+b.dataset.h !== bas) this.capa = null; if (this.capa === null) { this.boya(bas, +b.dataset.h); ses.harf(Math.abs(+b.dataset.h - bas)) } } }
    C.onpointerup = C.onpointercancel = e => { if (bas === null) return; const b0 = bas; bas = null; if (e.type === 'pointercancel') return this.sil(); if (this.sec && this.sec[0] !== this.sec[1]) this.dene(); else this.dokun(b0) }
  },
  dokun(i) { // sürüklemek yerine ilk ve son harfe dokunma
    if (this.oldu) return
    if (this.capa === null || this.capa === i) { this.capa = this.capa === i ? null : i; this.capa === null ? this.sil() : this.boya(i, i) } else { this.boya(this.capa, i); this.capa = null; this.dene() }
  },
  boya(a, b) { this.sec = [a, b]; const x = Math.min(a, b), y = Math.max(a, b); $$('#cumle [data-h]').forEach((e, i) => { e.classList.toggle('sec', i >= x && i <= y); e.classList.toggle('bas', i === x); e.classList.toggle('son', i === y) }) },
  sil() { this.sec = this.capa = null; $$('#cumle [data-h]').forEach(e => e.classList.remove('sec', 'bas', 'son')) },
  dene() {
    const [a, b] = this.sec, x = Math.min(a, b), y = Math.max(a, b)
    if (this.H.slice(x, y + 1).join('') === this.c) return this.bul(true)
    ses.yanlis(); salla($('#cumle')); const t = tur; setTimeout(() => t === tur && !this.oldu && this.sil(), 260)
  },
  async bul(kendi) {
    this.oldu = true; const t = tur, i = this.yer, sn = (performance.now() - this.t0) / 1000
    this.boya(i, i + this.c.length - 1); $('#cumle').classList.add('oldu'); $('#dug').style.visibility = 'hidden'
    if (kendi && !this.ipu) G.seri++; else G.seri = 0
    ;[...this.c].forEach((h, k) => setTimeout(() => { if (t !== tur) return; const e = $$('#yuva i')[k]; e.textContent = h; e.className = 'd'; ses.harf(k + 2) }, 90 * k))
    await bekle(90 * this.c.length + 60); if (t !== tur) return
    duyur(`Cevap ${this.c}`); $('#kural').textContent = kendi ? (sn < 6 ? 'Göz açıp kapayana kadar!' : this.ipu ? 'Buldun!' : 'Burnunun dibindeydi!') : 'Burnunun dibindeydi.'
    if (kendi) { ses.dogru(G.seri); titre(25); patla($('#yuva'), 26); if (G.seri > 2) arti($('#yuva'), `${G.seri} üst üste!`) }
    G.i++; S.burun = Math.max(S.burun, G.i); yaz()
    await bekle(kendi ? 1150 : 1700); if (t !== tur) return
    $('#kural').textContent = this.kural
    if (G.i % 10 === 0 || G.i >= SAKLI.length) return this.durak()
    this.yeni()
  },
  durak() {
    const b = G.i >= SAKLI.length; skor(this.ad); $('#kural').hidden = true; ses.sov()
    sahne(`<div id="son"><h2>${b ? 'Hepsini buldun!' : 'On bilmece daha bitti'}</h2><div class="dev">${G.i}</div><p>${b ? 'Baştan başlayabilirsin.' : `Geriye ${SAKLI.length - G.i} tane kaldı. Cümleler uzuyor.`}</p><button class="ana" data-surdur>${b ? 'Baştan başla' : 'Devam'}</button><button class="iki" data-kapak>Diğer oyunlar</button></div>`); patla($('.dev'), 44); G.bitti = true
    if (b) { S.burun = SAKLI.length; G.i = 0 }
  },
  tikla(b, klavye) {
    if ('surdur' in b.dataset) { $('#kural').hidden = false; G.bitti = false; return this.yeni() }
    if (this.oldu) return
    if ('ipu' in b.dataset) { if (this.ipu < this.c.length - 1) { $$('#cumle [data-h]')[this.yer + this.ipu].classList.add('ipu'); const e = $$('#yuva i')[this.ipu]; e.textContent = this.c[this.ipu]; this.ipu++; ses.tik() } else this.bul(false) }
    else if ('gec' in b.dataset) this.bul(false)
    else if (b.dataset.h && klavye) this.dokun(+b.dataset.h)
  }
}

/* ================= 4. ÇİFTE KAVRULMUŞ ================= */
OYUN.cift = {
  ad: 'Çifte Kavrulmuş', renk: '#ff6a5c', sure: 60, kural: 'Aynı kelimeyi anlatan iki kartı seç.',
  basla() { G.n ??= 0; G.w ??= 0; skor(G.puan, S.cift ? `Rekor ${fmt(S.cift)}` : ''); this.d = taze('cift', CIFT.length); this.k = 0; this.yeni() },
  yeni() {
    G.dur = false; const n = [2, 3, 3, 4, 4][G.w] ?? 5; this.kalan = n; this.a = null; this.kilit = false
    const l = Array.from({ length: n }, () => this.d[this.k++ % this.d.length])
    sahne(`<div id="tahta">${kar(l.flatMap(i => [[i, 1], [i, 2]])).map(([i, y]) => `<button data-c="${i}">${esc(CIFT[i][y])}</button>`).join('')}</div>`)
  },
  async tikla(b) {
    if (!b.dataset.c || this.kilit || b.matches('.tut,.git')) return
    if (!this.a) { this.a = b; b.classList.add('sec'); ses.tik(); return }
    const a = this.a; this.a = null; a.classList.remove('sec'); if (a === b) return
    if (a.dataset.c !== b.dataset.c) { salla(a); kaybet(b); return }
    const i = +a.dataset.c, t = tur; G.n++; gordu('cift', i, CIFT.length); this.kalan--
    for (const e of [a, b]) { e.textContent = CIFT[i][0]; e.classList.add('tut') } duyur(CIFT[i][0])
    if (CIFT[i][0].length > 5) for (const e of [a, b]) e.style.fontSize = 'clamp(22px,6.5vw,38px)'
    kazan(b, 10, 3); patla(a, 10)
    const bos = !this.kalan; if (bos) { G.dur = true; G.w++; G.puan += 20; G.sure = Math.min(this.sure, G.sure + 4); ses.sov() }
    await bekle(bos ? 900 : 620); if (t !== tur) return
    for (const e of [a, b]) { e.classList.add('git'); e.tabIndex = -1 }
    if (bos) { skor(G.puan, 'Tahta temiz, +20'); this.yeni() }
  },
  bit() { rekorSonu('cift', G.n ? `${G.n} çift, ${G.w} tahta.` : 'İki kart da aynı kelimeyi anlatmalı. Mesela "ince belli bardakta" ile "küçük akarsu": ÇAY.') }
}

/* ================= GİRDİ VE AÇILIŞ ================= */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return
  const d = b.dataset
  if (d.git) { ses.tik(); location.hash = d.git; if (!G) bas(d.git); return }
  if (b.id === 'geri' || 'kapak' in d) { kapak(); history.replaceState(null, '', '#oyunlar'); return }
  if (b.id === 'ses') { S.ses = !S.ses; yaz(); sesIkon(); ses.tik(); return }
  if ('tekrar' in d) return bas(G.ad)
  if (d.grup) return bas('kim', { g: +d.grup, seri: G.seri })
  O?.tikla(b, e.detail === 0)
})
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (OYUN[h]) { if (G?.ad !== h) bas(h) } else if (G) kapak() })
addEventListener('keydown', e => { if (e.key === 'Escape' && G) $('#geri').click() })
window.claude?.hot?.snapshot?.(() => G && !G.bitti ? { G } : {})
const ac0 = d => {
  sesIkon(); kapak()
  const h = location.hash.slice(1), g = d?.G
  if (g && OYUN[g.ad]) bas(g.ad, g); else if (OYUN[h]) bas(h)
  requestAnimationFrame(dongu)
}
window.claude?.hot?.ready ? window.claude.hot.ready(ac0) : ac0(window.claude?.hot?.data)
}
