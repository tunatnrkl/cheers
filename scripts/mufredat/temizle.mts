// Müfredat metin temizliği (iskelet prompt'u, bölüm 8.4). Tek seferlik dönüştürücü; kurallar
// saf fonksiyonlarda ve testli (src/lib/mufredat/temizle.test.ts).
//
// 1. İç ders ve ünite kodları ("c5-d4'te", "(o3-d4)", "o4'te", "(t7)") ders ya da ünite adına çevrilir:
//    “Açılış boyutu” dersinde, (“Pozisyon” ünitesi). Ekler: -de/-te → dersinde, -e/-a/-ye/-ya → dersine,
//    -den/-ten → dersinden, -i/-ı/-u/-ü → dersini, -in/-nin → dersinin, -deki/-teki → dersindeki.
// 2. Silinen özelliklere atıflar: "sitenin Range aracındaki" → "Cheers'ın", "(src/data/ranges.json)" silinir,
//    "sözlükteki push/fold sınırının" → "push/fold tanımındaki sınırın", "sitedeki spotlarda" →
//    "derslerdeki spotlarda" (ve "Sitedeki" ile başlayan iki eşi), "sitenin/Sitenin" → "Cheers'ın".
//
// Kullanım: node scripts/mufredat/temizle.mts            # icerik/*.json dosyalarını yazar (t5, t6 hariç)
//           node scripts/mufredat/temizle.mts --kontrol  # yazmaz; değişecek alan varsa 1 ile çıkar
// Sonra: python3 scripts/mufredat/iskelet.py
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

export type Adlar = { ders: Map<string, string>; unite: Map<string, string> };

const KOD = String.raw`[oct]\d{1,2}(?:-(?:d\d+|k|t|r))?`;
// Bir ya da daha çok kod ("o3-d2, o3-d3", "o3 ve o4"), ardından isteğe bağlı kesme işaretli ek.
const GRUP = new RegExp(String.raw`(?<![\p{L}\p{N}\-/])(${KOD}(?:(?:,\s*|\s+ve\s+)${KOD})*)(?:['’](\p{L}+))?(?![\p{L}\p{N}\-])`, "gu");

const EKLER: [RegExp, string][] = [
  [/^(?:deki|daki|teki|taki)$/u, "ndeki"],
  [/^(?:de|da|te|ta)$/u, "nde"],
  [/^(?:den|dan|ten|tan)$/u, "nden"],
  [/^(?:nin|nın|nun|nün|in|ın|un|ün)$/u, "nin"],
  [/^(?:ye|ya|e|a)$/u, "ne"],
  [/^(?:yi|yı|yu|yü|i|ı|u|ü)$/u, "ni"],
];

/** "dersi"/"ünitesi" (tekil) ya da "dersleri"/"üniteleri" (çoğul) + ek. Bilinmeyen ek hata fırlatır. */
export function adEki(tur: "ders" | "unite", cogul: boolean, ek: string | undefined): string {
  const kok = tur === "ders" ? (cogul ? "dersleri" : "dersi") : cogul ? "üniteleri" : "ünitesi";
  if (!ek) return kok;
  const e = EKLER.find(([rx]) => rx.test(ek.toLocaleLowerCase("tr")));
  if (!e) throw new Error(`bilinmeyen ek: '${ek}'`);
  return kok + e[1];
}

const tirnak = (s: string) => `“${s}”`;
function liste(adlar: string[]): string {
  const q = adlar.map(tirnak);
  return q.length === 1 ? q[0] : `${q.slice(0, -1).join(", ")} ve ${q.at(-1)}`;
}

/** İç kodları adlarla değiştirir. Bilinmeyen kod (ör. spot kimliği) olduğu gibi kalır. */
export function kodlariCevir(metin: string, ad: Adlar): string {
  return metin.replace(GRUP, (tum, grup: string, ek: string | undefined) => {
    const kodlar = grup.split(/,\s*|\s+ve\s+/);
    const ders = kodlar.every((k) => k.includes("-"));
    const unite = kodlar.every((k) => !k.includes("-"));
    if (!ders && !unite) return tum;
    const tablo = ders ? ad.ders : ad.unite;
    const adlar = kodlar.map((k) => tablo.get(k));
    if (adlar.some((a) => !a)) return tum;
    return `${liste(adlar as string[])} ${adEki(ders ? "ders" : "unite", kodlar.length > 1, ek)}`;
  });
}

const ATIFLAR: [RegExp, string][] = [
  [/\s*\(src\/data\/ranges\.json\)/g, ""],
  [/[Ss]itenin Range aracındaki /g, "Cheers'ın "],
  [/sözlükteki push\/fold sınırının/g, "push/fold tanımındaki sınırın"],
  [/sitedeki spotlarda/g, "derslerdeki spotlarda"],
  [/Sitedeki pot odds spotlarında/g, "Derslerdeki pot odds spotlarında"],
  [/Sitedeki aralıkları/g, "Cheers'ın aralıklarını"],
  [/(?<![\p{L}])[Ss]itenin(?![\p{L}])/gu, "Cheers'ın"],
];

export function atiflariTemizle(metin: string): string {
  return ATIFLAR.reduce((s, [rx, yeni]) => s.replace(rx, yeni), metin);
}

// Kod aralığı ("temel üniteler (o1–o4)") ad listesine çevrilmez; zaten adı geçen grubu tekrarlar.
const ARALIK = /\s*\([oct]\d{1,2}–[oct]\d{1,2}\)/g;

export const metniTemizle = (metin: string, ad: Adlar) => atiflariTemizle(kodlariCevir(metin.replace(ARALIK, ""), ad));

/** Görünen metin olmayan alanlar: kimlikler, spot bağlantısı, betikli denetim parametreleri, sözlük adları. */
const ATLA = new Set(["kimlik", "spotKimlik", "tip", "denetim", "spot", "terimler", "onkosul"]);

export function nesneyiTemizle<T>(v: T, ad: Adlar): T {
  if (typeof v === "string") return metniTemizle(v, ad) as T;
  if (Array.isArray(v)) return v.map((x) => nesneyiTemizle(x, ad)) as T;
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ATLA.has(k) ? x : nesneyiTemizle(x, ad)])) as T;
  return v;
}

type M = { uniteler: { kimlik: string; baslik: string; dersler: { kimlik: string; baslik: string }[] }[] };
export function adlarKur(m: M): Adlar {
  const ders = new Map<string, string>();
  const unite = new Map<string, string>();
  for (const u of m.uniteler) {
    unite.set(u.kimlik, u.baslik);
    for (const d of u.dersler) ders.set(d.kimlik, d.baslik);
  }
  return { ders, unite };
}

// Paralelde Onay Ajanı düzeltmeleriyle güncellenen dosyalar: temizliği o iş kolu uygular.
export const BEKLEYEN = ["t5.json", "t6.json"];

/** Değişen metin değerlerini topla (eski → yeni). */
function degisenler(eski: unknown, yeni: unknown, out: [string, string][]): void {
  if (typeof eski === "string") {
    if (eski !== yeni) out.push([eski, yeni as string]);
  } else if (Array.isArray(eski)) eski.forEach((x, i) => degisenler(x, (yeni as unknown[])[i], out));
  else if (eski && typeof eski === "object")
    for (const k of Object.keys(eski)) degisenler((eski as Record<string, unknown>)[k], (yeni as Record<string, unknown>)[k], out);
}

/**
 * Kaynak dosyanın biçimine (girinti, sayı yazımı) dokunmadan yalnızca değişen metin değerlerini
 * ham metinde değiştirir. Aynı metin bir de kimlik gibi atlanan bir alanda geçiyorsa hata verir.
 */
function hamDegistir(ham: string, ciftler: [string, string][]): string {
  const sayi = new Map<string, number>();
  for (const [e] of ciftler) sayi.set(e, (sayi.get(e) ?? 0) + 1);
  let s = ham;
  for (const [e, y] of new Map(ciftler)) {
    const eskiJ = JSON.stringify(e);
    const adet = s.split(eskiJ).length - 1;
    if (adet !== sayi.get(e)) throw new Error(`ham metinde ${adet} kez bulundu, ${sayi.get(e)} bekleniyordu: ${e.slice(0, 60)}`);
    s = s.split(eskiJ).join(JSON.stringify(y));
  }
  return s;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const kok = path.resolve(import.meta.dirname, "../..");
  const ad = adlarKur(JSON.parse(readFileSync(path.join(kok, "src/data/mufredat.json"), "utf8")));
  const dizin = path.join(kok, "scripts/mufredat/icerik");
  const kontrol = process.argv.includes("--kontrol");
  let degisen = 0;
  for (const f of readdirSync(dizin).filter((x) => x.endsWith(".json")).sort()) {
    if (BEKLEYEN.includes(f)) continue;
    const eski = readFileSync(path.join(dizin, f), "utf8");
    const veri = JSON.parse(eski);
    const ciftler: [string, string][] = [];
    degisenler(veri, nesneyiTemizle(veri, ad), ciftler);
    const yeni = hamDegistir(eski, ciftler);
    if (yeni !== eski) {
      degisen++;
      if (!kontrol) writeFileSync(path.join(dizin, f), yeni);
      console.log(`${kontrol ? "değişecek" : "yazıldı"}: ${f}`);
    }
  }
  if (kontrol && degisen) process.exit(1);
  console.log(`${degisen} dosya ${kontrol ? "temizlenmeyi bekliyor" : "temizlendi"}`);
}
