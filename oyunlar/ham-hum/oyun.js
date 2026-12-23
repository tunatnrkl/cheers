{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const up = s => s.toLocaleUpperCase('tr')
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const wait = ms => new Promise(r => setTimeout(r, ms))
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches

const RUTBE = [ // puan eşiği, ad, deri, gölge
  [0, 'Lokmacı', '#1fbfae', '#159a8c'], [400, 'Atıştıran', '#ffb52e', '#e08e0b'], [1500, 'İştahlı', '#8fc93a', '#6fa524'],
  [3500, 'Obur', '#ff8552', '#e0622d'], [7000, 'Dişli', '#6db3ff', '#438ee0'], [12000, 'Silip Süpüren', '#ff93c4', '#e56ba4'],
  [20000, 'Kelime Canavarı', '#b79cff', '#9375e6'], [32000, 'Lügat Yutan', '#ffd84a', '#e5b512']]
const SURE = 90, GUNLUK = 5

/* ---------- kayıt ---------- */
const KEY = 'hamhum:v1'
const S = Object.assign({ xp: 0, best: 0, eaten: [], recent: [], games: 0, sound: true, taught: false, daily: null, dstreak: 0, dlast: '' }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } })())
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
const rankOf = xp => RUTBE.findLastIndex(r => xp >= r[0])
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`
const dun = () => { const d = new Date(); d.setDate(d.getDate() - 1); return day(d) }

/* ---------- ses ---------- */
let ac
const tone = (f, t = .12, type = 'triangle', v = .16, at = 0, to = f) => {
  if (!S.sound) return
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)()
    if (ac.state === 'suspended') ac.resume()
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + t)
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + t)
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + t + .02)
  } catch {}
}
const GAM = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175]
const sfx = {
  tap: n => tone(GAM[n % 12], .11),
  back: () => tone(240, .08, 'triangle', .1, 0, 180),
  piece: () => [523, 659, 784].forEach((f, i) => tone(f, .13, 'triangle', .16, i * .06)),
  no: () => tone(170, .22, 'sawtooth', .07, 0, 90),
  gulp: () => { tone(420, .2, 'sine', .3, 0, 90); tone(140, .16, 'sine', .3, .2, 300) },
  chomp: () => { tone(110, .1, 'square', .14, 0, 50); tone(1500, .03, 'square', .05, .02) },
  jack: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .16, 'triangle', .17, i * .075)),
  burp: () => { for (let i = 0; i < 9; i++) tone(95 - i * 3 + (i % 2) * 22, .06, 'sawtooth', .13, i * .045) },
  tick: () => tone(900, .04, 'square', .04)
}
const buzz = p => { try { S.sound && navigator.vibrate?.(p) } catch {} }

/* ---------- yüz ---------- */
const face = $('#face'), mouth = $('#mouth')
let moodT
const mood = (m, ms = 900) => { face.className = m; clearTimeout(moodT); moodT = setTimeout(() => face.className = R?.mode === 'av' && R.time < 15 ? 'scared' : '', ms) }
const look = (x, y) => $$('.eye').forEach(e => {
  const r = e.getBoundingClientRect(), dx = x - r.x - r.width / 2, dy = y - r.y - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(r.width * .2, d / 6)
  e.firstChild.style.transform = `translate(${dx / d * k}px,${dy / d * k}px)`
})
addEventListener('pointermove', e => look(e.clientX, e.clientY), { passive: true })
addEventListener('pointerdown', e => look(e.clientX, e.clientY), { passive: true })
setInterval(() => { if (!face.className && !calm) { face.className = 'blink'; setTimeout(() => face.className === 'blink' && (face.className = ''), 130) } }, 3400)
$$('.jaw div').forEach(d => d.innerHTML = '<u></u>'.repeat(9))
const skin = () => { const r = RUTBE[rankOf(S.xp)], s = document.documentElement.style; s.setProperty('--skin', r[2]); s.setProperty('--skin2', r[3]) }

const crumbs = (el, n = 16, col = ['#ffc928', '#fff6e2', '#ff6d93']) => {
  if (calm) return
  const r = el.getBoundingClientRect()
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'), s = 6 + Math.random() * 11, a = Math.random() * 6.3, d = 60 + Math.random() * 170
    c.className = 'crumb'
    c.style.cssText = `left:${r.x + Math.random() * r.width}px;top:${r.y + r.height / 2}px;width:${s}px;height:${s}px;background:${col[i % col.length]}`
    document.body.append(c)
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 70}px) rotate(${a * 90}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * d * 1.3}px,${Math.sin(a) * d + 160}px) rotate(${a * 200}deg)`, opacity: 0 }], { duration: 650 + Math.random() * 450, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => c.remove()
  }
}
const plus = (el, t) => {
  const r = el.getBoundingClientRect(), c = document.createElement('div')
  c.className = 'plus'; c.textContent = t; c.style.left = r.x + r.width / 2 - 30 + 'px'; c.style.top = r.y - 6 + 'px'
  document.body.append(c)
  c.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'translateY(-16px) scale(1.2)', opacity: 1, offset: .25 }, { transform: 'translateY(-64px)', opacity: 0 }], { duration: 950 }).onfinish = () => c.remove()
}
const toastQ = []; let toasting
const toast = async t => {
  toastQ.push(t); if (toasting) return; toasting = 1
  while (toastQ.length) { $('#toast').textContent = toastQ.shift(); $('#toast').className = 'on'; await wait(2300); $('#toast').className = ''; await wait(350) }
  toasting = 0
}
const shut = async (big, small) => {
  mouth.classList.remove('open'); mouth.classList.add('shut'); sfx.chomp(); buzz(25)
  if (big) {
    const s = $('#shout'); s.innerHTML = `<b>${big}</b>${small ? `<small>${small}</small>` : ''}`
    if (big.length > 5) s.firstChild.style.fontSize = 'clamp(44px,13.5vw,100px)'
    s.className = ''; void s.offsetWidth; s.className = 'on'; await wait(820); s.className = ''
  } else await wait(230)
}
const open = () => { mouth.classList.remove('shut'); mouth.classList.add('open') }

/* ---------- ekranlar ---------- */
let view = 'menu', busy = false, paused = false, R = null
const VIEWS = ['menu', 'play', 'over', 'belly', 'how', 'pause']
const show = v => {
  view = v
  VIEWS.forEach(x => $('#' + x).hidden = x !== v)
  mouth.classList.toggle('menu', v === 'menu')
  const p = v === 'play'
  for (const id of ['a-sil', 'a-ipucu', 'a-pas', 'a-dur']) $('#' + id).hidden = !p
  hud()
}
const go = async v => { if (busy) return; busy = true; await shut(); show(v); open(); busy = false }
const fmt = n => n.toLocaleString('tr')

const hud = () => {
  const play = R && (view === 'play' || view === 'pause'), r = rankOf(S.xp), sc = $('#score'), t = play ? fmt(R.score) : RUTBE[r][1]
  if (sc.textContent !== t && play) { sc.className = ''; void sc.offsetWidth; sc.className = 'bump' }
  sc.textContent = t; sc.style.fontSize = play ? '' : 'clamp(20px,6vw,34px)'
  $('#bar').hidden = !(play && R.mode === 'av'); $('#pips').style.display = play ? '' : 'none'
  $('#sub').textContent = play
    ? (R.mode === 'gun' ? `Tabak ${Math.min(R.n + 1, GUNLUK)}/${GUNLUK}` : R.mult > 1 ? `Çarpan x${R.mult}` : R.score && R.score < S.best && R.mode === 'av' ? `Rekor ${fmt(S.best)}` : 'Ham yap!')
    : RUTBE[r + 1] ? `${fmt(RUTBE[r + 1][0] - S.xp)} puan sonra ${RUTBE[r + 1][1]}` : `${fmt(S.xp)} puan`
  if (play) { const k = R.streak % 3; $$('#pips span').forEach((e, i) => e.className = i < k ? 'on' : '') }
}
const menu = () => {
  const d = S.daily?.d === day() ? S.daily : null
  $('#t-av').textContent = S.best ? `Rekorun ${fmt(S.best)}` : `${SURE} saniyeyle başla, yedikçe uzat`
  $('#t-gun').textContent = d ? `Bugünkü tamam, ${fmt(d.score)} puan` : S.dstreak && S.dlast === dun() ? `Beş bilmece, ${S.dstreak} gündür tamam` : 'Herkese aynı beş bilmece'
  $('#b-mide').textContent = `Midem ${S.eaten.length}/${BULMACALAR.length}`
  $('#sx').style.display = S.sound ? 'none' : ''; $('#sw').style.display = S.sound ? '' : 'none'
  skin()
}

/* ---------- tur ---------- */
const kelimeler = s => up(s).split(/[^A-ZÇĞİÖŞÜÂÎÛ]+/).filter(Boolean)
const sizar = (t, k) => kelimeler(t).some(x => k.length > 3 ? x.startsWith(k) : x === k)
const ipucu = (k, b, rnd) => { const l = IPUCU[k].filter(t => ![b.w, b.h, b.p].some(x => sizar(t, x))); return l[Math.floor(rnd() * l.length)] }
const tier = b => b.w.length < 6 ? 0 : b.w.length < 7 ? 1 : 2
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const seed = s => [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261)
const mix = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

const gunSec = d => { const r = rng(seed('hamhum' + d)), by = t => mix(BULMACALAR.filter(b => tier(b) === t), r); const [a, b, c] = [by(0), by(1), by(2)]; return [a[0], a[1], b[0], b[1], c[0]].map(x => x.w) }
const pick = () => {
  if (R.mode === 'gun') return gunSec(R.day)[R.n]
  if (!S.taught && !R.n) return 'KÖPEK'
  const n = R.n, u = Math.random(), t = n < 3 ? 0 : n < 7 ? (u < .6 ? 0 : 1) : u < .35 ? 0 : u < .7 ? 1 : 2
  const free = BULMACALAR.filter(b => !R.list.some(x => x.w === b.w)), old = free.filter(b => !S.recent.includes(b.w))
  for (const l of [old.filter(b => tier(b) === t && !S.eaten.includes(b.w)), old.filter(b => tier(b) === t), old.filter(b => !S.eaten.includes(b.w)), old, free, BULMACALAR]) if (l.length) return l[Math.floor(Math.random() * l.length)].w
}
let B // sıradaki bulmaca
const load = w => B = BULMACALAR.find(b => b.w === w)

const deal = () => {
  const w = pick(), rnd = R.mode === 'gun' ? rng(seed(R.day + w)) : Math.random
  load(w)
  let l; do l = mix(B.w, rnd).join(''); while (l === B.w || l.startsWith(B.h) || l.startsWith(B.p))
  Object.assign(R, { w, letters: l, used: [], buf: [], h: false, p: false, hint: [0, 0], hinted: false, wrong: false, stage: 'spell', gold: R.mode !== 'gun' && R.n > 1 && Math.random() < .13, ch: ipucu(B.h, B, rnd), cp: ipucu(B.p, B, rnd) })
  if (R.mode !== 'gun') { S.recent.push(w); S.recent = S.recent.slice(-60) }
  draw()
}
const word = () => R.buf.map(i => R.letters[i]).join('')

const parts = () => {
  for (const [k, sel, w, c, hi] of [['h', '.hunter', B.h, R.ch, 0], ['p', '.prey', B.p, R.cp, 1]]) {
    const el = $(sel); el.classList.toggle('done', R[k]); el.classList.toggle('long', w.length > 5)
    el.children[0].innerHTML = [...w].map((x, i) => `<s>${R[k] || i < R.hint[hi] ? x : ''}</s>`).join('')
    el.children[1].textContent = c
  }
}
const tongue = () => {
  const W = $('#word'); W.className = ''
  if (R.stage === 'bite') {
    W.className = B.h.length > 6 ? 'xt' : B.h.length > 4 ? 'tight' : ''; W.style.setProperty('--n', B.h.length)
    W.innerHTML = [...B.h].map((x, i) => (i ? `<button class="gap" data-g="${i}" aria-label="${i}. aralık"></button>` : '') + `<span class="slot full">${x}</span>`).join('')
  } else {
    W.style.setProperty('--n', B.w.length)
    const s = word()
    while (W.children.length !== B.w.length || W.querySelector('.gap,.in')) { W.innerHTML = '<button class="slot" tabindex="-1"></button>'.repeat(B.w.length) }
    ;[...W.children].forEach((e, i) => { e.className = 'slot' + (s[i] ? ' full' : ''); if (e.textContent !== (s[i] || '')) e.textContent = s[i] || '' })
  }
}
const teeth = () => {
  const T = $('#teeth')
  if (R.stage === 'bite') { T.className = ''; T.innerHTML = `<div class="morsel">${B.p}</div>`; return }
  const n = R.letters.length, two = n > 7; T.className = two ? 'two' : ''; T.style.setProperty('--c', two ? Math.ceil(n / 2) : n)
  T.innerHTML = [...R.letters].map((x, i) => `<button class="tooth${R.used.includes(i) || R.buf.includes(i) ? ' off' : ''}" data-t="${i}">${x}</button>`).join('')
}
const say = t => $('#msg').textContent = t
const coach = () => {
  if (R.stage === 'bite') return say(`${B.h} nereden açılsın da ${B.p} içeri girsin?`)
  if (!S.taught) return say(R.h || R.p ? 'Oldu! Kalan harflerden ötekini yaz.' : 'Alttaki iki küçük bilmeceden birini yaz.')
  say(R.n < 5 && !R.h && !R.p && S.games < 4 ? 'Büyük kelimeyi bildiysen doğrudan yaz: 2 kat puan.' : '')
}
const draw = () => {
  $('#play').classList.toggle('gold', R.gold); $('#goldtag').hidden = !R.gold
  $('#cluet').textContent = B.c
  parts(); tongue(); teeth(); coach(); hud()
}

/* ---------- hamleler ---------- */
const live = () => R && view === 'play' && !busy && !paused
const tap = i => {
  if (!live() || R.stage !== 'spell' || R.used.includes(i) || R.buf.includes(i)) return
  R.buf.push(i); sfx.tap(R.buf.length - 1); buzz(8)
  $(`[data-t="${i}"]`).classList.add('off'); tongue()
  const s = word()
  if (s === B.w) return win(true)
  if (!R.h && s === B.h) return piece('h')
  if (!R.p && s === B.p) return piece('p')
  if (R.buf.length === R.letters.length - R.used.length) {
    sfx.no(); mood('sad', 500); shake()
    const b = R.buf; setTimeout(() => { if (R && R.buf === b) { R.buf = []; teeth(); tongue() } }, 330)
  }
}
const shake = () => { const t = $('#tongue'); t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake') }
const undo = i => {
  if (!live() || R.stage !== 'spell' || !R.buf.length) return
  R.buf.splice(i ?? R.buf.length - 1, 1); sfx.back(); teeth(); tongue()
}
const add = (n, el) => { R.score += n; plus(el, '+' + n); hud() }
const piece = k => {
  R[k] = true; R.used.push(...R.buf); R.buf = []
  sfx.piece(); mood('happy', 500); buzz(15)
  const el = $(k === 'h' ? '.hunter' : '.prey')
  parts(); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); crumbs(el, 8); add(5, el)
  if (R.h && R.p) R.stage = 'bite'
  tongue(); teeth(); coach()
}
const bite = g => {
  if (!live() || R.stage !== 'bite') return
  if (B.h.slice(0, g) + B.p + B.h.slice(g) === B.w) return win(false, g)
  const b = $(`[data-g="${g}"]`); if (!b || b.disabled) return
  b.disabled = true; R.wrong = true; R.streak = 0; R.mult = 1; if (R.mode === 'av') R.time = Math.max(1, R.time - 3)
  sfx.no(); mood('sad'); shake(); hud(); say(R.mode === 'av' ? 'Dişine takıldı, 3 saniye gitti. Başka aralığı dene.' : 'Dişine takıldı. Başka aralığı dene.')
}
const hint = () => {
  if (!live()) return
  if (R.stage === 'bite') return say('Bilmeceye bak: iki kelime birleşince ne çıkıyor?')
  const k = !R.h && R.hint[0] < B.h.length ? 0 : !R.p && R.hint[1] < B.p.length ? 1 : -1
  if (k < 0) return
  R.hint[k]++; R.hinted = true; if (R.mode === 'av') { R.time = Math.max(1, R.time - 4); plus($('#bar'), '−4 sn') }
  sfx.back(); parts(); say('')
}
// Belirtme hâli eki: EN'i, KUŞ'u, PARA'yı
const eki = w => { const v = [...w].findLast(c => 'AIOUEİÖÜ'.includes(c)); return ("AIOUEİÖÜ".includes(w.at(-1)) ? 'y' : '') + { A: 'ı', I: 'ı', O: 'u', U: 'u', E: 'i', İ: 'i', Ö: 'ü', Ü: 'ü' }[v] }
const cut = b => { for (let i = 1; i < b.h.length; i++) if (b.h.slice(0, i) + b.p + b.h.slice(i) === b.w) return i }
const reveal = g => {
  const W = $('#word'), n = B.w.length; W.className = ''; W.style.setProperty('--n', n)
  W.innerHTML = [...B.w].map((x, i) => `<span class="slot full ${i >= g && i < g + B.p.length ? 'in' : 'wave'}">${x}</span>`).join('')
  $('#teeth').innerHTML = ''; R.h = R.p = true; parts()
}
let skipWait
const pauseFor = ms => new Promise(r => { skipWait = r; setTimeout(r, ms) })

const win = async (one, g = cut(B)) => {
  busy = true
  const clean = !R.hinted && !R.wrong
  if (clean) { R.streak++; R.mult = Math.min(8, 1 + Math.floor(R.streak / 2)) }
  const sara = clean && R.streak % 3 === 0, n = B.w.length
  const pts = Math.round(n * 10 * R.mult * (one ? 2 : 1) * (R.gold ? 3 : 1) * (R.hinted ? .5 : 1)) + (sara ? 100 : 0)
  const sec = R.mode === 'av' ? Math.round([9, 12, 16][tier(B)] * Math.max(.55, 1 - R.n * .025)) + (sara ? 8 : 0) : 0
  reveal(g); sfx.gulp(); mood('happy', 1500); buzz([20, 60, 40])
  say(`${B.h}, ${B.p}'${eki(B.p)} yuttu!` + (sec ? ` +${sec} saniye` : ''))
  R.time = Math.min(SURE + 15, R.time + sec)
  R.list.push({ w: B.w, r: one ? 2 : clean ? 1 : 0 })
  const fresh = !S.eaten.includes(B.w); if (fresh) S.eaten.push(B.w)
  const r0 = rankOf(S.xp); S.xp += pts; S.taught = true; save()
  setTimeout(() => { crumbs($('#word'), sara || R.gold ? 40 : 20); add(pts, $('#word')) }, 330)
  if (sara) { hud(); $$('#pips span').forEach(e => e.className = 'on') }
  await pauseFor(1350)
  if (sara) { sfx.jack(); setTimeout(sfx.burp, 620) }
  const big = sara ? 'ŞARALOP!' : clean ? (R.streak % 3 === 1 ? 'HAM!' : 'HUM!') : 'YUTTU!'
  await shut(big, one ? 'Tek lokma, 2 kat puan' : sara ? '+100 puan' : R.gold ? 'Altın lokma' : '')
  if (rankOf(S.xp) > r0) { skin(); sfx.jack(); toast(`Deri değiştirdin: artık ${RUTBE[rankOf(S.xp)][1]}`) }
  if (fresh && S.eaten.length % 25 === 0) toast(`Midende ${S.eaten.length} kelime var`)
  next()
}
const pass = async () => {
  if (!live()) return
  busy = true; R.streak = 0; R.mult = 1; if (R.mode === 'av') R.time = Math.max(1, R.time - 5)
  R.list.push({ w: B.w, r: -1 }); sfx.no(); mood('sad', 1500)
  reveal(cut(B)); say(`Cevap ${B.w}`); hud()
  await pauseFor(1500); await shut(); next()
}
const next = () => {
  R.n++
  if (R.mode === 'gun' && R.n >= GUNLUK) return finish()
  deal(); open(); busy = false
}

/* ---------- oturum ---------- */
const start = async mode => {
  if (busy) return
  if (mode === 'gun' && S.daily?.d === day()) { R = null; results(S.daily.res, S.daily.score, 'gun'); return go('over') }
  busy = true; tone(300, .05); await shut()
  R = { mode, day: day(), n: 0, score: 0, time: SURE, streak: 0, mult: 1, list: [] }
  paused = false; deal(); show('play'); open(); busy = false
}
const finish = () => { // ağız kapalıyken çağrılır
  const { mode, score, list } = R, old = S.best
  S.games++
  if (mode === 'av' && score > S.best) S.best = score
  if (mode === 'gun' && S.daily?.d !== R.day) { S.dstreak = S.dlast === dun() ? S.dstreak + 1 : 1; S.dlast = R.day; S.daily = { d: R.day, res: list, score } }
  save(); results(list, score, mode, old); R = null; paused = false; menu(); show('over'); open(); busy = false
  if (mode === 'av' && score > old && old) { sfx.jack(); mood('happy', 2500); crumbs($('#over .big'), 44) } else if (list.some(x => x.r >= 0)) sfx.burp()
}
const chip = (w, c = '') => { const b = BULMACALAR.find(x => x.w === w); if (!b) return ''; const g = cut(b); return `<li class="${c}">${b.w.slice(0, g)}<em>${b.p}</em>${b.w.slice(g + b.p.length)}</li>` }
let shareText = ''
const results = (list, score, mode, old = S.best) => {
  const ate = list.filter(x => x.r >= 0), r = rankOf(S.xp), a = RUTBE[r], b = RUTBE[r + 1], rec = mode === 'av' && score > old
  const fark = old - score
  const head = mode === 'gun' ? (ate.length === GUNLUK ? 'Tabak temiz' : 'Menü bitti') : mode === 'keyif' ? 'Afiyet olsun' : rec ? 'Yeni rekor!' : !ate.length ? 'Aç kaldın' : fark > 0 && fark <= old * .25 ? `Rekora ${fmt(fark)} kaldı` : 'Süre bitti'
  const pc = b ? (S.xp - a[0]) / (b[0] - a[0]) * 100 : 100
  shareText = `Ham Hum ${day().split('-').reverse().join('.')}\n${list.map(x => ({ 2: '🟡', 1: '🟢', 0: '🟠', '-1': '⚫' }[x.r])).join('')} ${fmt(score)} puan`
  $('#over').innerHTML = `<h2>${head}</h2><div class="big">${fmt(score)}</div>
    <p>${ate.length} kelime yuttun${ate.some(x => x.r === 2) ? `, ${ate.filter(x => x.r === 2).length} tanesi tek lokmada` : ''}.${mode === 'gun' ? ' Yeni menü gece yarısı.' : ''}</p>
    <div id="rank"><b>${a[1]}</b><div><i></i></div><span class="note">${b ? `${fmt(b[0] - S.xp)} puan sonra ${b[1]}, yeni deriyle` : 'En üst rütbedesin'}</span></div>
    <ul class="chips">${list.map(x => chip(x.w, x.r < 0 ? 'miss' : '')).join('')}</ul>
    <div class="stack"><button class="btn main" data-go="${mode === 'gun' ? 'av' : mode}">${mode === 'gun' ? 'Hâlâ açım' : 'Bir lokma daha'}</button>
    <div class="row">${mode === 'gun' ? '<button class="btn" id="b-share">Sonucu kopyala</button>' : `<button class="btn" data-go="gun">Günün menüsü</button>`}<button class="btn" data-menu>Ana ekran</button></div></div>`
  setTimeout(() => { const i = $('#rank i'); if (i) i.style.width = pc + '%' }, 60)
}
const starve = async () => {
  busy = true; R.list.push({ w: B.w, r: -1 }); sfx.no(); mood('sad', 2500)
  reveal(cut(B)); say(`Süre bitti. Cevap ${B.w}`); await pauseFor(1900); await shut(); finish()
}
const pause = async () => { if (!live()) return; paused = true; busy = true; await shut(); show('pause'); open(); busy = false }
const resume = async () => { if (busy) return; busy = true; await shut(); show('play'); open(); paused = false; busy = false }
const belly = () => {
  const E = new Set(S.eaten)
  $('#belly').innerHTML = `<h2>Midende ${S.eaten.length} kelime</h2><p>${E.size === BULMACALAR.length ? 'Hepsini yedin. Lügat bitti.' : `${BULMACALAR.length - E.size} tanesi hâlâ dışarıda. Pembe kısım yutulan kelime.`}</p>
    <ul class="chips">${BULMACALAR.map(b => E.has(b.w) ? chip(b.w) : `<li class="no">${'?'.repeat(b.w.length)}</li>`).join('')}</ul><div class="stack" style="padding-top:12px"><button class="btn main" data-menu>Kapat</button></div>`
}

/* ---------- süre ---------- */
let last = performance.now(), lastS = 0
const loop = t => {
  const dt = Math.min(.25, (t - last) / 1000); last = t
  if (live() && R.mode === 'av') {
    if (S.taught) R.time -= dt // ilk, öğretici turda süre akmaz
    const s = Math.ceil(R.time), low = R.time < 15
    if (low && s !== lastS && s > 0) { sfx.tick(); if (!face.className) face.className = 'scared' }
    lastS = s
    if (R.time <= 0) { R.time = 0; starve() }
  }
  if (R?.mode === 'av') { const b = $('#bar'); b.firstChild.style.transform = `scaleX(${Math.min(1, R.time / SURE)})`; b.classList.toggle('low', R.time < 15) }
  requestAnimationFrame(loop)
}

/* ---------- girdiler ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (busy && skipWait) skipWait()
  if (!b) return
  const d = b.dataset
  if (d.t) tap(+d.t); else if (d.g) bite(+d.g)
  else if (b.matches('#word .slot')) { const i = [...b.parentNode.children].indexOf(b); if (R && i < R.buf.length) undo(i) }
  else if ('menu' in d) { menu(); go('menu') }
  else if (d.go) start(d.go)
  else ({
    'b-av': () => start('av'), 'b-gun': () => start('gun'), 'b-keyif': () => start('keyif'), 'b-how': () => go('how'), 'b-mide': () => { belly(); go('belly') },
    'a-sil': () => undo(), 'a-ipucu': hint, 'a-pas': pass, 'a-dur': pause, 'b-devam': resume,
    'b-bitir': async () => { if (busy) return; busy = true; await shut(); if (R.mode === 'gun') { R = null; paused = false; menu(); show('menu'); open(); busy = false } else finish() },
    'a-ses': () => { S.sound = !S.sound; save(); menu(); sfx.tap(4) },
    'b-share': async () => { try { await navigator.clipboard.writeText(shareText); b.textContent = 'Kopyalandı' } catch { b.textContent = 'Kopyalanamadı' } }
  }[b.id])?.()
})
const FOLD = { Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (view === 'pause' && e.key === 'Escape') return resume()
  if (!live()) return
  if (e.key === 'Escape') return pause()
  if (e.key === 'Backspace') { e.preventDefault(); return undo() }
  if (R.stage === 'bite') { if (/^[1-9]$/.test(e.key)) bite(+e.key); return }
  if (e.key.length !== 1) return
  const k = up(e.key), free = [...R.letters].map((x, i) => [x, i]).filter(([, i]) => !R.used.includes(i) && !R.buf.includes(i))
  const f = x => FOLD[x] || x, hit = free.find(([x]) => x === k) || free.find(([x]) => f(x) === f(k))
  if (hit) tap(hit[1])
})
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })

/* ---------- açılış ---------- */
window.claude?.hot?.snapshot?.(() => R && !['over', 'menu'].includes(view) ? { R: { ...R, buf: [] } } : {})
const boot = d => {
  menu()
  if (d?.R && BULMACALAR.some(b => b.w === d.R.w)) { R = d.R; load(R.w); draw(); paused = true; show('pause') } else show('menu')
  requestAnimationFrame(loop)
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data)
}
