// S11 · "Masada karar" setleri: derslerde kullanılmayan, betikle doğrulanmış spotlardan ünite başına en fazla 10 spot.
//
// Kural (docs/gelistirme/dalga-4.md, karar 1–4):
// - Kaynak yalnızca drills.json'daki üretilmiş spotlar. Her birinin doğru cevabı betikle yeniden hesaplanabilir:
//   açılış (r-…) ranges.json cash aralığıyla, push (p…-…) push aralığıyla, all-in'e call (s…-…) aralığa karşı
//   Monte Carlo equity ile, pot odds (o-…) nottaki aralığa karşı tam sayımla. Elle yazılmış spotlar (c…, t…)
//   kullanılmaz.
// - Ünite eşlemesi spotun konu etiketinden (topic) ve oyunundan gelir: c5 açılış, c8 pot odds, t5 push/fold,
//   t6 all-in'e call. Diğer üniteler (c6, c7, c9, c10, t3, t4) için drills.json'da konu etiketi uyan spot yok.
// - Elenenler: müfredatın herhangi bir dersinde zaten kullanılan spot; aralık kenarındaki ("sınırda") el;
//   eşiğe 3,5 puandan yakın ya da cevabı aralık varsayımına duyarlı spot (gerekçesi "rakibin aralığı belirliyor");
//   kahramanı BTN açılış aralığı dışındaki bir elle açmış görünen pot odds spotu. Eleme, alıştırmanın denetimini
//   scripts/mufredat/denetle.mts ile çalıştırarak yapılır: denetimden hatasız geçmeyen spot seçilmez.
// - Seçim sabit tohumla (TOHUM) yapılır; aynı girdi aynı seçimi verir. Fold ve diğer cevaplar sırayla alınır.
// - Doğru cevap ve gerekçe spotun kendi `correct` ve `reasoning` alanlarıdır; yeni sayı ya da yeni gerekçe yazılmaz.
//
// Çalıştırma: node scripts/mufredat/spotSec.mts            (icerik/<ünite>.json dosyalarına "<ünite>-m" yazar)
//             node scripts/mufredat/spotSec.mts --kontrol  (yazmaz; güncel değilse 1 ile çıkar)
// Ardından: python3 scripts/mufredat/iskelet.py
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { alistirmaDenetle } from "./denetle.mts";
import { anahtarYaz } from "./uret/ortak.mts";

export const TOHUM = "masada-karar-2026-12";
export const EN_FAZLA = 10;
/** Bundan az uygun spotu olan üniteye düğüm eklenmez (tekrar düğümlerinin alt sınırı: dogrula.ts, 8 alıştırma). */
export const EN_AZ = 8;

type Drill = { id: string; title: string; game: string; topic: string; heroPos: string; stackBB: number; hero: string; options: string[]; correct: number; reasoning: string; level: number };
type Al = Record<string, unknown> & { kimlik: string; tip: string; soru: string; spotKimlik?: string };

/** Ünite → (konu, oyun, kimlik öneki, denetim kurucu, tipik yanılgı) */
export const ESLEME: Record<string, { topic: string; game: string; onek: RegExp; yanilgi: string; denetim: (h: Drill) => Record<string, unknown> }> = {
  c5: {
    topic: "acilis",
    game: "cash",
    onek: /^r-/,
    yanilgi: "Bir eli her koltukta aynı oynamak: aynı el geç pozisyonda açılabilir, erken pozisyonda fold edilebilir.",
    denetim: (h) => ({ tur: "acilis", poz: h.heroPos, el: h.id.split("-")[2] }),
  },
  c8: {
    topic: "odds",
    game: "cash",
    onek: /^o-/,
    yanilgi: "Çekişin equity'sini fiyatla karşılaştırmadan karar vermek: call, ancak aralığa karşı equity gereken equity'nin üstündeyse kârlıdır.",
    denetim: (h) => ({ tur: "potOddsSpot", spot: h.id }),
  },
  t5: {
    topic: "pushfold",
    game: "turnuva",
    onek: /^p\d+-/,
    yanilgi: "Kısa stack'te koltuğu ve stack'i hesaba katmadan aynı eli her yerde itmek ya da her yerde fold etmek.",
    denetim: (h) => ({ tur: "push", stack: h.stackBB, poz: h.heroPos, el: h.id.split("-")[2] }),
  },
  t6: {
    topic: "callshove",
    game: "turnuva",
    onek: /^s\d+-/,
    yanilgi: "All-in'e yalnızca elin gücüne bakarak karar vermek: fiyat (gereken equity) ile rakibin itme aralığına karşı equity birlikte düşünülür.",
    denetim: (h) => ({ tur: "callShove", spot: h.id }),
  },
};
/** Planın istediği ama uygun spotu olmayan üniteler (rapor için) */
export const PLAN_UNITELERI = ["c5", "c6", "c7", "c8", "c9", "c10", "t3", "t4", "t5", "t6"];

/** FNV-1a: tohum + kimlik → sıra anahtarı */
export function sira(kimlik: string, tohum = TOHUM): number {
  let h = 2166136261;
  for (const c of tohum + "/" + kimlik) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

const kok = new URL("../../", import.meta.url);
const oku = (yol: string) => JSON.parse(readFileSync(new URL(yol, kok), "utf8"));
const ICERIK = "scripts/mufredat/icerik/";

/** İçerik dosyaları: ünite → { ders kimliği → içerik } */
export function icerikOku(): Record<string, Record<string, { alistirmalar: Al[] }>> {
  const s: Record<string, Record<string, { alistirmalar: Al[] }>> = {};
  for (const f of readdirSync(new URL(ICERIK, kok)).filter((x) => x.endsWith(".json")).sort()) s[f.replace(/\.json$/, "")] = oku(ICERIK + f);
  return s;
}

/**
 * Derse ayrılmış spotlar: bugün hiçbir derste değil ama bir derse taşınacak; masada karar setine girmez.
 * Emekli "Fiyat: gereken equity" dersinin iki all-in'e call spotu "BB'den call" dersine yeni kimlikle taşınacak
 * (docs/poker-uzman/tasarim.md 2.4, t6-d4). Ayrılmasa t6-m seçimi değişirdi; t6-m aynen kalır.
 */
export const AYRILMIS = new Set(["s6-SB-33", "s10-BTN-J7o"]);

/** Masada karar düğümleri dışında, müfredatta kullanılan (ya da bir derse ayrılmış) spot kimlikleri */
export function kullanilanSpotlar(icerik = icerikOku()): Set<string> {
  const k = new Set<string>(AYRILMIS);
  for (const dersler of Object.values(icerik))
    for (const [kim, d] of Object.entries(dersler)) if (!kim.endsWith("-m")) for (const a of d.alistirmalar) if (a.spotKimlik) k.add(a.spotKimlik);
  return k;
}

/** Spottan alıştırma: seçenek, cevap ve gerekçe spotun kendisinden. */
export function alistirma(h: Drill, n: number, unite: string): Al {
  const e = ESLEME[unite];
  return {
    kimlik: `m${n}`,
    tip: "spot",
    zorluk: Math.min(5, h.level + 1),
    soru: h.title.trim().endsWith("?") ? h.title.trim() : `${h.title.trim()}. Hamlen?`,
    secenekler: h.options,
    dogru: h.correct,
    neden: h.reasoning,
    yanilgi: e.yanilgi,
    dogrulamaGerekli: false,
    spotKimlik: h.id,
    denetim: e.denetim(h),
  };
}

export type Secim = { unite: string; aday: number; uygun: number; secilen: string[]; elenen: Record<string, number> };

/** Bütün ünitelerin seçimi. Deterministik: drills.json, içerik dosyaları ve TOHUM aynıysa sonuç aynıdır. */
export function sec(icerik = icerikOku()): { secimler: Secim[]; dugumler: Record<string, { alistirmalar: Al[] }> } {
  const drills = oku("src/data/drills.json") as Drill[];
  const kullanilan = kullanilanSpotlar(icerik);
  const secimler: Secim[] = [];
  const dugumler: Record<string, { alistirmalar: Al[] }> = {};
  for (const unite of PLAN_UNITELERI) {
    const e = ESLEME[unite];
    if (!e) {
      secimler.push({ unite, aday: 0, uygun: 0, secilen: [], elenen: {} });
      continue;
    }
    const aday = drills.filter((h) => h.topic === e.topic && h.game === e.game && e.onek.test(h.id));
    const elenen: Record<string, number> = {};
    const say = (neden: string) => (elenen[neden] = (elenen[neden] ?? 0) + 1);
    const uygun: Drill[] = [];
    for (const h of aday) {
      if (kullanilan.has(h.id)) {
        say("derslerde kullanılıyor");
        continue;
      }
      const hatalar = alistirmaDenetle(alistirma(h, 0, unite) as never);
      if (hatalar.length) {
        const m = hatalar.join(" ");
        say(/kenarında|sınırda/.test(m) ? "sınırda" : /duyarlı/.test(m) ? "aralığa duyarlı" : /3,5/.test(m) ? "eşiğe yakın" : /açılış aralığı dışındaki/.test(m) ? "preflop tutarsız" : "denetim hatası");
        continue;
      }
      uygun.push(h);
    }
    uygun.sort((x, y) => sira(x.id) - sira(y.id) || (x.id < y.id ? -1 : 1));
    // Fold ve diğer cevaplar sırayla: set tek bir cevaba yığılmasın.
    const fold = uygun.filter((h) => h.options[h.correct].startsWith("Fold"));
    const diger = uygun.filter((h) => !h.options[h.correct].startsWith("Fold"));
    const secilen: Drill[] = [];
    for (let i = 0; secilen.length < EN_FAZLA && (i < fold.length || i < diger.length); i++) {
      if (i < diger.length) secilen.push(diger[i]);
      if (secilen.length < EN_FAZLA && i < fold.length) secilen.push(fold[i]);
    }
    secimler.push({ unite, aday: aday.length, uygun: uygun.length, secilen: secilen.map((h) => h.id), elenen });
    if (secilen.length >= EN_AZ) {
      // Kolaydan zora; eşitlikte seçim sırası.
      const sirali = secilen.map((h, i) => ({ h, i })).sort((x, y) => x.h.level - y.h.level || x.i - y.i);
      dugumler[`${unite}-m`] = { alistirmalar: sirali.map(({ h }, i) => alistirma(h, i + 1, unite)) };
    }
  }
  return { secimler, dugumler };
}

/** İçerik dosyalarının yeni hâli: "<ünite>-m" anahtarı eklenir, güncellenir ya da (uygun spot kalmadıysa) kaldırılır. */
export function icerikYaz(dugumler: Record<string, unknown>): Record<string, string> {
  const cikti: Record<string, string> = {};
  for (const unite of PLAN_UNITELERI) {
    const yol = `${ICERIK}${unite}.json`;
    let metin: string;
    try {
      metin = readFileSync(new URL(yol, kok), "utf8");
    } catch {
      continue;
    }
    cikti[yol] = anahtarYaz(metin, `${unite}-m`, dugumler[`${unite}-m`] ?? null);
  }
  return cikti;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const kontrol = process.argv.includes("--kontrol");
  const icerik = icerikOku();
  const { secimler, dugumler } = sec(icerik);
  for (const s of secimler)
    console.log(
      `${s.unite.padEnd(4)} aday ${String(s.aday).padStart(3)}, uygun ${String(s.uygun).padStart(3)}, seçilen ${s.secilen.length}${s.secilen.length < EN_AZ ? " (düğüm yok)" : ""}` +
        (Object.keys(s.elenen).length ? `; elenen: ${Object.entries(s.elenen).map(([k, v]) => `${k} ${v}`).join(", ")}` : ""),
    );
  const dosyalar = icerikYaz(dugumler);
  const eski = Object.entries(dosyalar).filter(([y, m]) => readFileSync(new URL(y, kok), "utf8") !== m);
  if (kontrol) {
    for (const [y] of eski) console.log("güncel değil:", y);
    process.exit(eski.length ? 1 : 0);
  }
  for (const [y, m] of eski) writeFileSync(new URL(y, kok), m);
  console.log(`${eski.length} içerik dosyası yazıldı. Sonra: python3 scripts/mufredat/iskelet.py`);
}
