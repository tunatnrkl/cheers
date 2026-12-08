// Statik derleme sonrası bağlantı taraması: node scripts/baglanti-tara.mjs [out]
// 1. Sayfalardaki <a href> iç bağlantıları out/ içinde var olan bir sayfaya gider (kırık bağlantı 0).
// 2. Kaldırılan adreslere (alıştırma, range, araçlar, sözlük, blog, rehberler, yapay zeka) <a href> yok;
//    bu adreslerin yalnızca yönlendirme sayfaları vardır ve /ogren/'e meta refresh taşırlar.
// 3. Çalışma anında harici kaynak yok: <script src>, <link href> (stylesheet, font, ön yükleme) ve
//    CSS url() yalnızca site içinden.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const KOK = path.resolve(process.argv[2] ?? "out");
const BASE = "/cheers";
const SILINEN = ["alistirma", "range", "araclar", "sozluk", "blog", "cash", "turnuva", "yapay-zeka"];

function dosyalar(d, uzanti) {
  const out = [];
  for (const f of readdirSync(d)) {
    const p = path.join(d, f);
    if (statSync(p).isDirectory()) out.push(...dosyalar(p, uzanti));
    else if (p.endsWith(uzanti)) out.push(p);
  }
  return out;
}

const hatalar = [];
const sayfalar = dosyalar(KOK, ".html");
let baglanti = 0;
for (const f of sayfalar) {
  const html = readFileSync(f, "utf8");
  const yer = path.relative(KOK, f);
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
    const h = m[1];
    if (!h.startsWith("/")) continue;
    baglanti++;
    const yol = h.split(/[?#]/)[0];
    if (!yol.startsWith(BASE)) {
      hatalar.push(`${yer}: basePath dışı bağlantı ${h}`);
      continue;
    }
    const ic = yol.slice(BASE.length).replace(/^\/|\/$/g, "");
    if (SILINEN.includes(ic.split("/")[0])) hatalar.push(`${yer}: kaldırılan adrese bağlantı ${h}`);
    const hedef = ic ? path.join(KOK, ic, "index.html") : path.join(KOK, "index.html");
    if (!existsSync(hedef)) hatalar.push(`${yer}: kırık bağlantı ${h}`);
  }
  for (const m of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="(https?:)?\/\/([^"/]+)[^"]*"[^>]*>/g)) {
    if (/rel="canonical"/.test(m[0])) continue;
    hatalar.push(`${yer}: harici kaynak ${m[2]}`);
  }
}
for (const f of dosyalar(KOK, ".css"))
  for (const m of readFileSync(f, "utf8").matchAll(/url\((["']?)(https?:)?\/\/[^)]*\)/g)) hatalar.push(`${path.relative(KOK, f)}: harici url() ${m[0]}`);

const yonlendirme = [...SILINEN.map((s) => `${s}/index.html`), "index.html"];
for (const y of yonlendirme) {
  const p = path.join(KOK, y);
  if (!existsSync(p)) {
    hatalar.push(`yönlendirme sayfası yok: ${y}`);
    continue;
  }
  const html = readFileSync(p, "utf8");
  if (!/<meta http-equiv="refresh" content="0; url=(\.\.\/)*ogren\/"/.test(html)) hatalar.push(`${y}: meta refresh /ogren/'e gitmiyor`);
  if (!html.includes(">Öğrenme yoluna git<")) hatalar.push(`${y}: görünür bağlantı yok`);
}

console.log(`${sayfalar.length} sayfa, ${baglanti} iç bağlantı tarandı; ${hatalar.length} hata.`);
for (const h of hatalar) console.log(`  ${h}`);
process.exit(hatalar.length ? 1 : 0);
