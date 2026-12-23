// Bulmaca verisini denetler: node oyunlar/ham-hum/denetle.mjs
import { readFileSync } from 'node:fs'
const kod = readFileSync(new URL('./veri.js', import.meta.url), 'utf8')
const { BULMACALAR, IPUCU } = new Function('module', kod + ';return module.exports')({})
const hata = [], gor = new Set(), kul = new Set()
const kelimeler = s => s.toLocaleUpperCase('tr').split(/[^A-ZÇĞİÖŞÜÂÎÛ]+/).filter(Boolean)
const sizar = (metin, k) => kelimeler(metin).some(x => k.length > 3 ? x.startsWith(k) : x === k)
for (const { w, h, p, c } of BULMACALAR) {
  const yer = []
  for (let i = 1; i < h.length; i++) if (h.slice(0, i) + p + h.slice(i) === w) yer.push(i)
  if (!yer.length) hata.push(`${w}: ${h} + ${p} bu kelimeyi vermiyor`)
  // Otomatik tanıma yüzünden: bütünü yazarken yolda yutan ya da yutulan tamamlanmamalı
  if (w.startsWith(h) || w.startsWith(p) || h.startsWith(p) || p.startsWith(h)) hata.push(`${w}: önek çakışması`)
  if (gor.has(w)) hata.push(`${w}: iki kez var`)
  gor.add(w)
  if (!c) hata.push(`${w}: bilmecesi yok`)
  for (const k of [w, h, p]) if (sizar(c, k)) hata.push(`${w}: bilmece "${k}" kelimesini ele veriyor`)
  for (const k of [h, p]) {
    kul.add(k)
    if (!IPUCU[k]) { hata.push(`${w}: ${k} için ipucu yok`); continue }
    if (!IPUCU[k].some(t => ![w, h, p].some(x => sizar(t, x)))) hata.push(`${w}: ${k} ipuçlarının hepsi cevap sızdırıyor`)
  }
}
for (const [k, v] of Object.entries(IPUCU)) {
  if (!kul.has(k)) hata.push(`${k}: ipucu kullanılmıyor`)
  for (const t of v) if (sizar(t, k)) hata.push(`${k}: ipucu kendini ele veriyor: ${t}`)
}
const say = n => BULMACALAR.filter(b => n(b.w.length)).length
console.log(`${BULMACALAR.length} bulmaca (5 harf: ${say(n => n === 5)}, 6: ${say(n => n === 6)}, 7+: ${say(n => n > 6)})`)
if (hata.length) { console.error(hata.join('\n')); process.exit(1) }
console.log('Temiz.')
