// İçerik denetimi: node oyunlar/dort-bilmece/denetle.mjs
import { readFileSync } from 'node:fs'
const { GRUPLAR, MANSET, SAKLI, CIFT } = new Function('module', readFileSync(new URL('./veri.js', import.meta.url), 'utf8') + ';return module.exports')({})
const h = [], U = s => s.toLocaleUpperCase('tr'), harf = s => U(s).replace(/[^A-ZÇĞİÖŞÜÂÎÛ]/g, ''), kel = s => U(s).split(/[^A-ZÇĞİÖŞÜÂÎÛ]+/).filter(Boolean)
const tekrar = (ad, a) => a.forEach((x, i) => a.indexOf(x) !== i && h.push(`${ad}: iki kez ${x}`))
for (const g of GRUPLAR) {
  if (g.uye.length !== 7) h.push(`${g.ad}: ${g.uye.length} üye`)
  for (const [k, m] of g.msj) {
    if (!g.uye.includes(k)) h.push(`${g.ad}: ${k} üye değil`)
    for (const p of kel(k)) if (kel(m).some(x => p.length > 3 ? x.startsWith(p) : x === p)) h.push(`${g.ad}: "${m}" adını söylüyor`)
  }
  for (const u of g.uye) if (!g.msj.some(m => m[0] === u)) h.push(`${g.ad}: ${u} hiç yazmıyor`)
}
for (const m of MANSET) {
  const f = [...m.yanlis].filter((c, i) => c !== m.dogru[i]).length
  if (m.yanlis.length !== m.dogru.length || f !== 1) h.push(`Manşet: ${m.yanlis}/${m.dogru} tek harf değil`)
}
for (const [c, s] of SAKLI) {
  const i = harf(s).indexOf(c)
  if (i < 0) h.push(`Saklı: ${c} cümlede yok: ${s}`)
  if (kel(s).some(k => k.includes(c))) h.push(`Saklı: ${c} tek kelimenin içinde`)
}
for (const [k, a, b, x] of CIFT) {
  if (!a || !b || x) h.push(`Çift: ${k} eksik/fazla`)
  for (const t of [a, b]) { if (kel(t).some(y => k.length > 3 ? y.startsWith(k) : y === k)) h.push(`Çift: ${k} ipucunda geçiyor`); if (t.length > 32) h.push(`Çift: uzun (${t.length}) ${t}`) }
}
tekrar('Saklı', SAKLI.map(x => x[0])); tekrar('Çift', CIFT.map(x => x[0])); tekrar('Manşet', MANSET.map(x => x.once + x.sonra))
console.log(`${GRUPLAR.length} grup ${GRUPLAR.reduce((a, g) => a + g.msj.length, 0)} mesaj, ${MANSET.length} manşet, ${SAKLI.length} saklı cevap, ${CIFT.length} çift`)
if (h.length) { console.error(h.join('\n')); process.exit(1) }
console.log('Temiz.')
