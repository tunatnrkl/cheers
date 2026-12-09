// Müfredat alıştırmalarının olgusal cevaplarını BAĞIMSIZ olarak yeniden hesaplar.
// El sıralaması, kazanan, en iyi beş kart ve nuts soruları projedeki el değerlendiriciyle
// (src/lib/poker/evaluator.ts), pot ve sayı soruları yeniden toplamayla denetlenir. Pozisyon soruları
// 6-max koltuk modeliyle, başlangıç eli soruları (yazım, kombinasyon, matris, aralık yüzdesi) 52 kartlık
// destenin bütün iki kartlık ellerini sayarak denetlenir. Açılış soruları src/data/ranges.json'daki yaklaşık
// çalışma aralıklarına göre (solver çıktısı değil), kenar payı bırakılarak denetlenir; gereken equity
// formülle, aralığa karşı equity sabit tohumlu Monte Carlo ile yeniden hesaplanır. Turnuva hesapları (ante'li pot,
// M oranı, blind artışında BB erimesi, ortalama stack, ödül payları) girdileri senaryodan elle girilerek yeniden yapılır.
// Cash c7–c8: bloker kombinasyonları, outs ve kazandıran kartlar (kartlar tek tek denenir), 2 ve 4 kuralı ile kesin
// tutma olasılığı, el ele equity (öğretim örneği), implied odds başabaşı ve o-… spotlarının fiyatı.
// Cash c9: board dokusu (monoton, çiftli, floş ve kent çekişi; c9-d1'deki tanımlarla) ve bahis boyutunun pota oranından
// başabaş fold oranı ile gereken equity eşleştirmeleri.
// Alıştırmadaki `denetim` alanı neyin hesaplanacağını söyler; cevap `dogru` ile karşılaştırılır.
//
// Çalıştırma: node scripts/mufredat/denetle.mts   (hata varsa 1 ile çıkar)
// Test: src/lib/mufredat/denetle.test.ts aynı işlevi `npm test` içinde çağırır.
import { readFileSync } from "node:fs";
import { evaluate7, cardFromString } from "../../src/lib/poker/evaluator.ts";
import { matrixLabel } from "../../src/lib/poker/cards.ts";

type Al = {
  kimlik: string;
  tip: string;
  soru: string;
  secenekler?: unknown[];
  dogru?: unknown;
  neden?: string;
  spotKimlik?: string;
  /** Soruyla çizilen açık kartlar, kısa yazım ("AhKh") */
  kartlar?: { el?: string; board?: string; eller?: [string, string][] };
  denetim?: Record<string, unknown> & { tur: string };
};
type Ders = { kimlik: string; alistirmalar: Al[] };
type Mufredat = { uniteler: { dersler: Ders[] }[] };

export const KATEGORI = ["Yüksek kart", "Per", "İki per", "Üçlü", "Kent", "Floş", "Full house", "Kare", "Sıralı floş", "Royal floş"];
const kucuk = (s: string) => s.trim().toLocaleLowerCase("tr");
const katSira = (ad: string) => {
  const i = KATEGORI.findIndex((k) => kucuk(k) === kucuk(ad));
  if (i < 0) throw new Error(`bilinmeyen el çeşidi "${ad}"`);
  return i;
};

const SIMGE: Record<string, string> = { "♠": "s", "♥": "h", "♦": "d", "♣": "c" };
/** "A♠ K♦" → ["A♠", "K♦"] (yazıldığı gibi) */
const jetonlar = (s: string) => s.trim().split(/\s+/).filter(Boolean);
/** "A♠ K♦" → kart numaraları */
function kartlar(s: string): number[] {
  return jetonlar(s).map((j) => {
    if (!/^[2-9TJQKA][♠♥♦♣]$/.test(j)) throw new Error(`geçersiz kart yazımı "${j}"`);
    return cardFromString(j[0] + SIMGE[j[1]]);
  });
}
const KAT_TABAN = 16 ** 5;
const ROYAL = 8 * KAT_TABAN + 12 * 16 ** 4;
/** Değerlendirici sayısından el çeşidi sırası (royal floş ayrı) */
const kategori = (v: number) => (v === ROYAL ? 9 : Math.floor(v / KAT_TABAN));
const deger = (k: number[]) => evaluate7(k);

function benzersiz(k: number[], ne: string) {
  if (new Set(k).size !== k.length) throw new Error(`${ne}: aynı kart iki kez kullanılmış`);
}
function* kombinasyon<T>(dizi: T[], n: number, bas = 0, sec: T[] = []): Generator<T[]> {
  if (sec.length === n) {
    yield sec.slice();
    return;
  }
  for (let i = bas; i <= dizi.length - (n - sec.length); i++) {
    sec.push(dizi[i]);
    yield* kombinasyon(dizi, n, i + 1, sec);
    sec.pop();
  }
}
const DESTE = Array.from({ length: 52 }, (_, i) => i);
/** Board'a eklenebilecek her iki kartlık el için en yüksek değer */
function nutsDegeri(board: number[]): number {
  const kalan = DESTE.filter((c) => !board.includes(c));
  let en = -1;
  for (const el of kombinasyon(kalan, 2)) en = Math.max(en, deger([...el, ...board]));
  return en;
}
/** Seçenekteki ilk sayı, Türkçe yazımla (src/lib/ogren/alistirma.ts `sayiCoz` ile aynı kural):
 *  virgül ondalık; nokta yalnızca gruplar tam üçer haneliyse binlik ("20.000", "1.250,5"). */
export const sayiOku = (s: unknown) => {
  if (typeof s === "number") return s;
  const m = String(s).match(/-?\d{1,3}(?:\.\d{3})+(?:,\d+)?(?!\d)|-?\d+(?:,\d+)?/);
  if (!m) throw new Error(`seçenekte sayı yok: "${s}"`);
  return Number(m[0].replace(/\./g, "").replace(",", "."));
};
const esit = (a: number, b: number) => Math.abs(a - b) < 1e-9;

const HARF: Record<string, string> = { s: "♠", h: "♥", d: "♦", c: "♣" };
/** Kısa yazım ("AhKh") → simgeli yazım ("A♥ K♥") */
export const simgeli = (s: string) => (s.match(/../g) ?? []).map((k) => k[0] + HARF[k[1]]).join(" ");
/** Açık kartların (kartlar alanı) hepsi, simgeli yazımla */
const acikKartlar = (a: Al): string[] =>
  a.kartlar ? [a.kartlar.el ?? "", a.kartlar.board ?? "", ...(a.kartlar.eller ?? []).map((x) => x[1])].filter(Boolean).flatMap((x) => jetonlar(simgeli(x))) : [];

/** Denetimdeki her kart, alıştırmanın görünen metninde (soru + seçenekler) ya da soruyla çizilen açık kartlarda geçmeli. */
function gorunurMu(a: Al, kartMetinleri: string[]) {
  // Genel bir kuralı soran sorularda (ör. "Üçlü, iki peri yener.") denetim temsilî bir örnek taşır.
  if (a.denetim?.ornek === true) return;
  const tum = [a.soru, JSON.stringify(a.secenekler ?? []), ...acikKartlar(a)].join(" ");
  for (const km of kartMetinleri) for (const j of jetonlar(km)) if (!tum.includes(j)) throw new Error(`denetimdeki ${j} kartı soruda ya da seçeneklerde görünmüyor`);
}

// ── 6-max koltuk modeli: butondan saat yönünde (sola doğru) ──
export const KOLTUK = ["BTN", "SB", "BB", "UTG", "HJ", "CO"];
const koltukNo = (p: string) => {
  const i = KOLTUK.indexOf(p);
  if (i < 0) throw new Error(`bilinmeyen koltuk "${p}"`);
  return i;
};
/** Konuşma sırası: preflop BB'nin solundan (UTG) başlar, postflop butonun solundan (SB). */
function konusmaSirasi(sokak: string, oyuncular?: string[]): string[] {
  const bas = sokak === "preflop" ? 3 : sokak === "postflop" ? 1 : NaN;
  if (Number.isNaN(bas)) throw new Error(`bilinmeyen sokak "${sokak}"`);
  const tam = KOLTUK.map((_, i) => KOLTUK[(bas + i) % 6]);
  if (oyuncular) oyuncular.forEach(koltukNo);
  return oyuncular ? tam.filter((p) => oyuncular.includes(p)) : tam;
}

// ── Başlangıç elleri: destenin bütün 1326 iki kartlık eli sayılarak ──
const DEGER = "AKQJT98765432";
/** İki karttan el adı: büyük değer önce; çiftse "77", aynı renkse "s", değilse "o". */
function elAdi(c1: number, c2: number): string {
  const [y, d] = (c1 >> 2) >= (c2 >> 2) ? [c1, c2] : [c2, c1];
  const r = (c: number) => "23456789TJQKA"[c >> 2];
  if (y >> 2 === d >> 2) return r(y) + r(d);
  return r(y) + r(d) + ((y & 3) === (d & 3) ? "s" : "o");
}
const IKILILER: [number, number][] = [...kombinasyon(Array.from({ length: 52 }, (_, i) => i), 2)] as [number, number][];
const KOMBO = new Map<string, number>();
for (const [a, b] of IKILILER) KOMBO.set(elAdi(a, b), (KOMBO.get(elAdi(a, b)) ?? 0) + 1);
function kombo(ad: string): number {
  const n = KOMBO.get(ad);
  if (n === undefined) throw new Error(`geçersiz el adı "${ad}" (büyük değer önce: AKs, 77, T9o)`);
  return n;
}
const elListesi = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
/** Matris hücresi: satır ve sütun A'dan 2'ye; satır sütundan büyükse suited (köşegenin üstü). */
function matrisHucre(satir: string, sutun: string): string {
  const i = DEGER.indexOf(satir), j = DEGER.indexOf(sutun);
  if (i < 0 || j < 0) throw new Error("matris satır/sütunu geçersiz");
  const kendi = i === j ? satir + sutun : i < j ? satir + sutun + "s" : sutun + satir + "o";
  // Sitenin matris bileşeniyle aynı yerleşim olmalı.
  if (kendi !== matrixLabel(i, j)) throw new Error(`matris yerleşimi sitenin matrisinden farklı (${kendi} / ${matrixLabel(i, j)})`);
  return kendi;
}
type RangeKurali = { tip: "cift" | "suited" | "offsuit"; yuksek?: string; min?: string; bosluk?: number };
function kuralaUyan(k: RangeKurali): string[] {
  const sira = (c: string) => "23456789TJQKA".indexOf(c);
  return [...KOMBO.keys()].filter((ad) => {
    const tip = ad.length === 2 ? "cift" : ad[2] === "s" ? "suited" : "offsuit";
    if (tip !== k.tip) return false;
    if (k.yuksek && ad[0] !== k.yuksek) return false;
    if (k.min && Math.min(sira(ad[0]), sira(ad[1])) < sira(k.min)) return false;
    if (k.bosluk !== undefined && sira(ad[0]) - sira(ad[1]) !== k.bosluk) return false;
    return true;
  });
}
/** "12.000 chip" → 12000, "2,5 BB" → 2.5 (Türkçe yazım: nokta binlik, virgül ondalık) */
const trSayi = (s: unknown) => {
  if (typeof s === "number") return s;
  const m = String(s).match(/\d[\d.]*(,\d+)?/);
  if (!m) throw new Error(`sayı okunamadı: "${s}"`);
  return Number(m[0].replace(/\./g, "").replace(",", "."));
};

// ── Açılış aralıkları (src/data/ranges.json) ──
type Ranges = { equity: Record<string, number>; cash: Record<string, string[]>; push: Record<string, Record<string, string[]>> };
const RANGES: Ranges = JSON.parse(readFileSync(new URL("../../src/data/ranges.json", import.meta.url), "utf8"));
/** Kenar payı: aralığın son ~%4'ü (53 kombinasyon) "sınırda" sayılır. */
const PAY = 53;
const listeKombo = (l: string[]) => l.reduce((t, e) => t + kombo(e), 0);
/** Sınırdaki eller karışık oynanabilir: suited connector/tek boşluklu, suited A, suited K (geç pozisyonda), SB'de her suited el. */
function karisik(el: string, poz: string): boolean {
  if (el.length === 2 || el[2] !== "s") return false;
  if (poz === "SB") return true;
  const sira = (c: string) => "23456789TJQKA".indexOf(c);
  if (sira(el[0]) - sira(el[1]) - 1 <= 1) return true;
  if (el[0] === "A") return true;
  return el[0] === "K" && poz !== "UTG" && poz !== "HJ";
}
/**
 * 169 elin açılış sıralaması: ranges.json'ın yöntem notundaki kural (rastgele ele karşı equity +
 * oynanabilirlik düzeltmesi; scripts/generate-ranges.mts openScore) burada yeniden kurulur. Aralığın
 * dışındaki ellerin aralık sınırına ne kadar uzak olduğunu ölçmek için kullanılır.
 */
function acilisPuani(el: string): number {
  const sira = (c: string) => "23456789TJQKA".indexOf(c);
  let p = RANGES.equity[el];
  if (el.length === 2) return p + 0.06;
  const y = sira(el[0]), d = sira(el[1]), bosluk = y - d - 1;
  p += el.endsWith("s") ? 0.045 : -0.015;
  if (bosluk === 0) p += 0.035;
  else if (bosluk === 1) p += 0.022;
  else if (bosluk === 2) p += 0.01;
  else if (bosluk >= 4 && y !== 12) p -= 0.03;
  if (y === 12 && el.endsWith("s") && d <= 3) p += 0.012;
  return p;
}
const SIRALI = [...KOMBO.keys()].sort((x, y) => acilisPuani(y) - acilisPuani(x));
const BASLANGIC = new Map<string, number>();
{
  let n = 0;
  for (const e of SIRALI) {
    BASLANGIC.set(e, n);
    n += kombo(e);
  }
}
/** Herkes fold ettiğinde bu koltuktan bu el: aç, fold ya da sınırda (kenar payı içinde ya da karışık oynanan el). */
export function acilisDurumu(poz: string, el: string): "ac" | "fold" | "sinir" {
  const liste = RANGES.cash[poz];
  if (!liste) throw new Error(`açılış aralığı yok: ${poz}`);
  kombo(el);
  const toplam = listeKombo(liste);
  const i = liste.indexOf(el);
  if (i >= 0) return listeKombo(liste.slice(0, i + 1)) <= toplam - PAY ? "ac" : "sinir";
  if (karisik(el, poz)) return "sinir";
  return BASLANGIC.get(el)! >= toplam + PAY ? "fold" : "sinir";
}
// ── Push aralıkları (ranges.json "push": 6, 10, 15 BB; pozisyon başına) ──
// Üretici (scripts/generate-ranges.mts) push sıralamasında oynanabilirlik düzeltmesini yarıya indirir:
// pushScore = equity + (openScore − equity) × 0,5. Aynı sıralama burada yeniden kurulur ve açılıştaki gibi
// aralığın son ~%4'ü (53 kombinasyon) ya da hemen dışı "sınırda" sayılır. Bu aralıklar temkinli, yaklaşık
// çalışma aralıklarıdır; Nash tablosu ya da solver çıktısı değildir. Betik aralıkları doğrulamaz, yalnızca okur.
const pushPuani = (el: string) => RANGES.equity[el] + (acilisPuani(el) - RANGES.equity[el]) * 0.5;
const PUSH_BASLANGIC = new Map<string, number>();
{
  let n = 0;
  for (const e of [...KOMBO.keys()].sort((x, y) => pushPuani(y) - pushPuani(x))) {
    PUSH_BASLANGIC.set(e, n);
    n += kombo(e);
  }
}
export function pushListesi(stack: unknown, poz: string): string[] {
  const l = RANGES.push[String(stack)]?.[poz];
  if (!l) throw new Error(`push aralığı yok: ${stack} BB ${poz} (yalnızca 6, 10, 15 BB; UTG, HJ, CO, BTN, SB)`);
  return l;
}
/** Herkes fold ettiğinde bu stack ve koltukta bu el: push, fold ya da sınırda (kenar payı içinde). */
export function pushDurumu(stack: unknown, poz: string, el: string): "push" | "fold" | "sinir" {
  const liste = pushListesi(stack, poz);
  kombo(el);
  const toplam = listeKombo(liste);
  const i = liste.indexOf(el);
  if (i >= 0) return listeKombo(liste.slice(0, i + 1)) <= toplam - PAY ? "push" : "sinir";
  return PUSH_BASLANGIC.get(el)! >= toplam + PAY ? "fold" : "sinir";
}
export const pushYuzdesi = (stack: unknown, poz: string) => (listeKombo(pushListesi(stack, poz)) / IKILILER.length) * 100;

// drills.json'daki üretilmiş spotlar (o-… pot odds spotlarının fiyatı, s-… all-in'e call spotları için)
type DrillSpot = {
  id: string; potBB: number; options: string[]; hero: string; correct: number; reasoning: string; topic?: string;
  heroPos?: string; stackBB?: number; board?: string; note?: string; seq?: string[]; game?: string;
};
const DRILLS = new Map<string, DrillSpot>(
  (JSON.parse(readFileSync(new URL("../../src/data/drills.json", import.meta.url), "utf8")) as DrillSpot[]).map((h) => [h.id, h]),
);
/** Kahramanın iki kartı ("AhKd") → el adı ("AKo") */
const kartElAdi = (hero: string) => elAdi(cardFromString(hero.slice(0, 2)), cardFromString(hero.slice(2, 4)));
/**
 * Spot alıştırması drills.json'daki bir spota bağlıysa denetimdeki koltuk, el ve stack o spotunkiyle, seçenekler ve
 * cevap da spotunkilerle aynı olmalı: denetlenen el, masada çizilen eldir.
 */
function spotBagi(a: Al, poz: string, el: string, stack?: unknown): string[] {
  if (a.tip !== "spot" || !a.spotKimlik) return [];
  const h = DRILLS.get(a.spotKimlik);
  if (!h) return [];
  const h2: string[] = [];
  if (h.heroPos !== poz) h2.push(`${a.spotKimlik}: koltuk ${h.heroPos}, denetimde ${poz}`);
  if (kartElAdi(h.hero) !== el) h2.push(`${a.spotKimlik}: el ${kartElAdi(h.hero)}, denetimde ${el}`);
  if (stack !== undefined && h.stackBB !== Number(stack)) h2.push(`${a.spotKimlik}: stack ${h.stackBB} BB, denetimde ${stack}`);
  if (JSON.stringify(a.secenekler) !== JSON.stringify(h.options) || a.dogru !== h.correct) h2.push(`${a.spotKimlik}: seçenek ya da cevap spotla aynı değil`);
  return h2;
}
export const aralikYuzdesi =(poz: string) => (listeKombo(RANGES.cash[poz]) / IKILILER.length) * 100;

// ── Aralığa karşı equity: sabit tohumlu Monte Carlo ──
function tohumlu(t: number) {
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const etiketIkilileri = (ad: string) => IKILILER.filter(([a, b]) => elAdi(a, b) === ad);
/** Bir el adının (bütün kombinasyonları eşit ağırlıkla) ya da somut iki kartın ([kart, kart]) bir el listesine karşı
 *  yaklaşık equity'si, yüzde. */
export function equityAraliga(el: string | [number, number], rakip: string[], deneme = 40000, tohum = 20261113): number {
  const rnd = tohumlu(tohum);
  const benim = typeof el === "string" ? etiketIkilileri(el) : [el];
  const onun = rakip.flatMap(etiketIkilileri);
  let puan = 0;
  const deste: number[] = [];
  for (let t = 0; t < deneme; t++) {
    const h = benim[Math.floor(rnd() * benim.length)];
    let v: [number, number];
    do v = onun[Math.floor(rnd() * onun.length)];
    while (v[0] === h[0] || v[0] === h[1] || v[1] === h[0] || v[1] === h[1]);
    deste.length = 0;
    for (let c = 0; c < 52; c++) if (c !== h[0] && c !== h[1] && c !== v[0] && c !== v[1]) deste.push(c);
    for (let i = 0; i < 5; i++) {
      const j = i + Math.floor(rnd() * (deste.length - i));
      [deste[i], deste[j]] = [deste[j], deste[i]];
    }
    const b = deste.slice(0, 5);
    const x = evaluate7([h[0], h[1], ...b]), y = evaluate7([v[0], v[1], ...b]);
    puan += x > y ? 1 : x === y ? 0.5 : 0;
  }
  return (puan / deneme) * 100;
}

// ── Board dokusu (cash c9). Tanımlar c9-d1 anlatımıyla aynıdır; yalnızca flop (3 kart) sınıflanır. ──
// Monoton: üç kart aynı renk. Çiftli: iki kart aynı değerde. Floş çekişi: tam iki kart aynı renk.
// Kent çekişi: bazı iki kartlık eller bu board'da kent ya da en az 8 out'luk kent çekişi yapabiliyor
// (değerler üzerinden tek tek denenir; yalnızca turn + river ile oluşan backdoor çekişler sayılmaz).
// Sınıf: Monoton > Çiftli > Kuru (gökkuşağı ve kent çekişi yok) / Islak (floş çekişi ve kent çekişi var) / Ara (ikisi arası).
const KENT_PENCERE = Array.from({ length: 10 }, (_, i) => Array.from({ length: 5 }, (_, k) => (i - 1 + k + 13) % 13));
// i = 0 → A-2-3-4-5 (A = 12, 2 = 0); i = 9 → T-J-Q-K-A
const kentVar = (s: Set<number>) => KENT_PENCERE.some((w) => w.every((r) => s.has(r)));
export type BoardDokusu = { monoton: boolean; ciftli: boolean; floşCekisi: boolean; kentCekisi: boolean; kural: boolean; sinif: "Monoton" | "Çiftli" | "Kuru" | "Islak" | "Ara" };
export function boardDokusu(metin: string): BoardDokusu {
  const k = kartlar(metin);
  benzersiz(k, "board");
  if (k.length !== 3) throw new Error("board dokusu yalnızca flop (3 kart) için sınıflanır");
  const deg = k.map((c) => c >> 2), renk = k.map((c) => c & 3);
  const renkSayisi = new Set(renk).size;
  const monoton = renkSayisi === 1, ciftli = new Set(deg).size < 3, floşCekisi = renkSayisi === 2;
  let kentCekisi = false;
  for (let a = 0; a < 13 && !kentCekisi; a++)
    for (let b = a; b < 13 && !kentCekisi; b++) {
      const s = new Set([...deg, a, b]);
      if (kentVar(s)) kentCekisi = true;
      else if (Array.from({ length: 13 }, (_, x) => x).filter((x) => kentVar(new Set([...s, x]))).length >= 2) kentCekisi = true;
    }
  // Derste verilen pratik kural: as dışındaki iki farklı değer arasında en fazla 3 fark.
  const asDisi = [...new Set(deg.filter((d) => d !== 12))];
  const kural = asDisi.some((x, i) => asDisi.some((y, j) => j > i && Math.abs(x - y) <= 3));
  const sinif = monoton ? "Monoton" : ciftli ? "Çiftli" : renkSayisi === 3 && !kentCekisi ? "Kuru" : floşCekisi && kentCekisi ? "Islak" : "Ara";
  return { monoton, ciftli, floşCekisi, kentCekisi, kural, sinif };
}
/** Soruda kullanılacak board: kent çekişi değerlerle tek tek bulunur ve dersteki pratik kuralla aynı çıkmalıdır. */
function netBoard(metin: string): BoardDokusu {
  const b = boardDokusu(metin);
  if (b.kural !== b.kentCekisi) throw new Error(`${metin}: pratik kural (${b.kural}) ile sayım (${b.kentCekisi}) farklı; bu board tanımla net ayrılmıyor`);
  return b;
}
const BOARD_OZELLIK = ["sinif", "monoton", "ciftli", "floşCekisi", "kentCekisi"] as const;
/** "1/3 pot" → 1/3, "Pot kadar" → 1 */
function potKesri(s: string): number {
  if (/^pot kadar/i.test(s.trim())) return 1;
  const m = s.match(/^(\d+)\/(\d+) pot/);
  if (!m) throw new Error(`boyut okunamadı: "${s}"`);
  return Number(m[1]) / Number(m[2]);
}

/**
 * Bir eldeki toplam ante. anteTuru "bb" (varsayılan): BB oyuncusu masanın tamamı için TEK bir ante öder.
 * "klasik": masadaki her oyuncu ante öder (ante × oyuncu).
 */
function toplamAnte(d: Record<string, unknown>): number {
  const ante = Number(d.ante ?? 0), tur = (d.anteTuru as string | undefined) ?? "bb";
  if (tur === "bb") return ante;
  if (tur !== "klasik") throw new Error(`bilinmeyen ante türü "${tur}"`);
  if (!(Number.isInteger(d.oyuncu) && (d.oyuncu as number) >= 2)) throw new Error("klasik ante için oyuncu sayısı gerekli");
  return ante * (d.oyuncu as number);
}

/** Bir alıştırmanın denetimi; hata yoksa boş dizi. */
export function alistirmaDenetle(a: Al): string[] {
  const d = a.denetim;
  if (!d) return [];
  const h: string[] = [];
  const hata = (m: string) => h.push(m);
  const sec = (a.secenekler ?? []) as unknown[];
  const dogru = a.dogru;
  const tekCevap = (beklenen: (i: number) => boolean, ne: string) => {
    if (a.tip !== "secmeli") return hata(`${ne}: seçmeli soru bekleniyordu`);
    const uyan = sec.map((_, i) => i).filter(beklenen);
    if (uyan.length !== 1 || uyan[0] !== dogru) hata(`${ne}: hesaplanan doğru seçenek ${JSON.stringify(uyan)}, veride ${dogru}`);
  };
  const iddiaDY = (gercek: boolean) => {
    if (a.tip !== "dogruYanlis") return hata("iddia yalnızca doğru/yanlış sorusunda kullanılır");
    if (dogru !== gercek) hata(`hesaplanan cevap ${gercek}, veride ${dogru}`);
  };
  /**
   * Hesaplanan sayıyı cevapla karşılaştırır. pay: yuvarlama payı (sayı sorusunda tolerans bundan büyük olamaz).
   * iddia: doğru/yanlış ("iddia" sayısı hesaplanana eşit mi). sayi: |dogru − r| ≤ pay.
   * secmeli: `degerler` (yoksa seçeneklerdeki ilk sayı, Türkçe yazımla) içinde r'ye pay kadar yakın TEK seçenek.
   */
  const sayiKarsila = (r: number, ne: string, pay: number) => {
    const yakin = (x: number) => Math.abs(x - r) <= pay + 1e-9;
    if ("iddia" in d!) return iddiaDY(yakin(d!.iddia as number));
    if (a.tip === "sayi") {
      const tol = (a as { tolerans?: number }).tolerans ?? 0;
      if (!yakin(dogru as number) || tol > Math.max(pay, 0.1)) hata(`${ne}: hesaplanan ${r}, veride ${dogru} (tolerans ${tol})`);
      return;
    }
    const degerler = (d!.degerler as number[] | undefined) ?? sec.map(trSayi);
    if (degerler.length !== sec.length) return hata("degerler seçeneklerle aynı uzunlukta olmalı");
    tekCevap((i) => yakin(degerler[i]), `${ne} ${r}`);
  };
  try {
    if (a.kartlar && (d.tur === "kategori" || d.tur === "kapaliKullanim") && a.kartlar.eller) {
      // İki elli masada tek oyuncunun eli sorulur: denetlenen yedi kart, board + soruda adı geçen oyuncunun eli olmalı.
      const yedi = d.tur === "kategori" ? (d.kartlar as string) : `${d.el} ${d.board}`;
      const dk = [...new Set(jetonlar(yedi))].sort().join();
      const ad = a.kartlar.eller.find(([ad, el]) => a.soru.includes(ad) && [...new Set(jetonlar(simgeli(a.kartlar!.board + el)))].sort().join() === dk);
      if (!ad) hata("kategori denetimi board + soruda adı geçen oyuncunun eli olmalı");
    } else if (a.kartlar) {
      // Çizilen kartlar ile hesaplanan kartlar birebir aynı olmalı: ekranda görülen, denetlenendir.
      const dk = [d.el, d.board, d.kartlar, ...Object.values((d.eller as Record<string, string> | undefined) ?? {})]
        .filter((x): x is string => typeof x === "string")
        .flatMap(jetonlar);
      const ak = acikKartlar(a);
      if ([...new Set(dk)].sort().join() !== [...new Set(ak)].sort().join()) hata(`çizilen kartlar (${ak.join(" ")}) denetimdeki kartlarla (${dk.join(" ")}) aynı değil`);
      for (const [ad, el] of a.kartlar.eller ?? [])
        if ((d.eller as Record<string, string> | undefined)?.[ad] !== simgeli(el)) hata(`${ad}: çizilen el denetimdeki elle aynı değil`);
    }
    switch (d.tur) {
      case "kategori": {
        const k = kartlar(d.kartlar as string);
        benzersiz(k, "kartlar");
        gorunurMu(a, [d.kartlar as string]);
        const c = kategori(deger(k));
        if ("iddia" in d) iddiaDY(c === katSira(d.iddia as string));
        else tekCevap((i) => katSira(String(sec[i])) === c, `el çeşidi ${KATEGORI[c]}`);
        break;
      }
      case "kapaliKullanim": {
        // Oyuncunun en iyi beşlisinde kendi kapalı kartlarından kaç tanesi var? Aynı değerde birden çok beşli varsa
        // hepsinde aynı sayı çıkmalı; yoksa soru belirsizdir.
        const el = kartlar(d.el as string);
        const board = kartlar(d.board as string);
        benzersiz([...el, ...board], "el ve board");
        gorunurMu(a, [d.el as string, d.board as string]);
        const en = deger([...el, ...board]);
        const say = new Set<number>();
        for (const bes of kombinasyon([...el, ...board], 5)) if (deger(bes) === en) say.add(bes.filter((k) => el.includes(k)).length);
        if (say.size !== 1) hata(`en iyi beşliler farklı sayıda kapalı kart kullanıyor (${[...say].join(", ")}): soru belirsiz`);
        else if (a.tip !== "sayi" || dogru !== [...say][0] || ((a as { tolerans?: number }).tolerans ?? 0) !== 0) hata(`hesaplanan ${[...say][0]}, veride ${dogru}`);
        break;
      }
      case "kazanan": {
        const eller = d.eller as Record<string, string>;
        const board = d.board ? kartlar(d.board as string) : [];
        const adlar = Object.keys(eller);
        benzersiz([...board, ...adlar.flatMap((x) => kartlar(eller[x]))], "eller ve board");
        gorunurMu(a, [...Object.values(eller), ...(d.board ? [d.board as string] : [])]);
        const v = adlar.map((x) => deger([...kartlar(eller[x]), ...board]));
        const en = Math.max(...v);
        const kazananlar = adlar.filter((_, i) => v[i] === en);
        const etiket = kazananlar.length === 1 ? kazananlar[0] : kazananlar.length === adlar.length ? "Beraberlik" : kazananlar.join("+");
        if ("iddia" in d) iddiaDY(etiket === d.iddia);
        else {
          const etiketler = (d.degerler as string[] | undefined) ?? [...adlar, "Beraberlik"];
          if (etiketler.length !== sec.length) hata("degerler seçeneklerle aynı uzunlukta olmalı");
          tekCevap((i) => etiketler[i] === etiket, `kazanan ${etiket}`);
        }
        break;
      }
      case "enIyiBes": {
        const yedi = [...kartlar(d.el as string), ...kartlar(d.board as string)];
        benzersiz(yedi, "el ve board");
        gorunurMu(a, [d.el as string, d.board as string]);
        const en = deger(yedi);
        tekCevap((i) => {
          const k = kartlar(String(sec[i]));
          if (k.length !== 5 || k.some((c) => !yedi.includes(c))) throw new Error(`seçenek ${i} yedi karttan seçilmiş beş kart değil`);
          return deger(k) === en;
        }, "en iyi beş kart");
        break;
      }
      case "cepKartSayisi": {
        const el = kartlar(d.el as string);
        const yedi = [...el, ...kartlar(d.board as string)];
        benzersiz(yedi, "el ve board");
        gorunurMu(a, [d.el as string, d.board as string]);
        const en = deger(yedi);
        const sayilar = new Set<number>();
        for (const bes of kombinasyon(yedi, 5)) if (deger(bes) === en) sayilar.add(bes.filter((c) => el.includes(c)).length);
        if (sayilar.size !== 1) hata(`en iyi beşli birden çok biçimde kurulabiliyor (kapalı kart sayıları: ${[...sayilar].join(", ")}); soru belirsiz`);
        else if (a.tip !== "sayi" || dogru !== [...sayilar][0]) hata(`hesaplanan ${[...sayilar][0]}, veride ${dogru}`);
        break;
      }
      case "nuts": {
        const board = kartlar(d.board as string);
        gorunurMu(a, [d.board as string]);
        const en = nutsDegeri(board);
        tekCevap((i) => {
          const el = kartlar(String(sec[i]));
          benzersiz([...el, ...board], `seçenek ${i}`);
          return deger([...el, ...board]) === en;
        }, "nuts eli");
        break;
      }
      case "nutsKategori": {
        gorunurMu(a, [d.board as string]);
        const c = kategori(nutsDegeri(kartlar(d.board as string)));
        tekCevap((i) => katSira(String(sec[i])) === c, `nuts çeşidi ${KATEGORI[c]}`);
        break;
      }
      case "nutsEsleme": {
        for (const [b, ad] of sec as [string, string][]) {
          const c = kategori(nutsDegeri(kartlar(b)));
          if (c !== katSira(ad)) hata(`${b}: nuts ${KATEGORI[c]}, veride ${ad}`);
        }
        break;
      }
      case "yenen": {
        const board = kartlar(d.board as string);
        const hero = deger([...kartlar(d.el as string), ...board]);
        gorunurMu(a, [d.el as string, d.board as string]);
        tekCevap((i) => {
          const el = kartlar(String(sec[i]));
          benzersiz([...el, ...kartlar(d.el as string), ...board], `seçenek ${i}`);
          return deger([...el, ...board]) > hero;
        }, "kahramanı yenen el");
        break;
      }
      case "mumkun": {
        const board = kartlar(d.board as string);
        gorunurMu(a, [d.board as string]);
        const hedef = katSira(d.kategori as string);
        const kalan = DESTE.filter((c) => !board.includes(c));
        let var_ = false;
        for (const el of kombinasyon(kalan, 2)) if (kategori(deger([...el, ...board])) === hedef) { var_ = true; break; }
        if (a.tip !== "dogruYanlis" || dogru !== var_) hata(`${d.kategori} mümkün mü: hesaplanan ${var_}, veride ${dogru}`);
        break;
      }
      case "kategoriSirasi": {
        const s = (sec as string[]).map(katSira);
        const artan = d.yon !== "azalan";
        if (s.some((v, i) => i > 0 && (artan ? v <= s[i - 1] : v >= s[i - 1]))) hata(`sıralama ${artan ? "artan" : "azalan"} değil: ${sec.join(", ")}`);
        break;
      }
      case "kategoriEsleme": {
        for (const [el, ad] of sec as [string, string][]) {
          const k = kartlar(el);
          benzersiz(k, el);
          const c = kategori(deger(k));
          if (c !== katSira(ad)) hata(`${el}: hesaplanan ${KATEGORI[c]}, veride ${ad}`);
        }
        break;
      }
      case "elSirasi": {
        const v = (sec as string[]).map((x) => {
          const k = kartlar(x);
          benzersiz(k, x);
          return deger(k);
        });
        if (v.some((x, i) => i > 0 && x <= v[i - 1])) hata("eller güçsüzden güçlüye kesin artan sırada değil");
        break;
      }
      case "enGucluKategori": {
        const s = (sec as string[]).map(katSira);
        tekCevap((i) => s[i] === Math.max(...s), "en güçlü el çeşidi");
        break;
      }
      case "royalSayisi": {
        // Royal floş yalnızca T-A kartlarından kurulur: 20 kart, C(20, 5) beşli.
        const yuksek = DESTE.filter((c) => c >> 2 >= 8);
        let n = 0;
        for (const bes of kombinasyon(yuksek, 5)) if (deger(bes) === ROYAL) n++;
        if (a.tip !== "sayi" || dogru !== n) hata(`hesaplanan ${n}, veride ${dogru}`);
        break;
      }
      case "toplam":
      case "carpim":
      case "bolum": {
        const t = d.terimler as number[];
        const r = d.tur === "toplam" ? t.reduce((x, y) => x + y, 0) : d.tur === "carpim" ? t.reduce((x, y) => x * y, 1) : t[0] / t[1];
        if ("iddia" in d) iddiaDY(esit(r, d.iddia as number));
        else if (a.tip === "sayi") {
          // Yuvarlanmış cevap (ör. "bir ondalık basamak") yalnızca tolerans ≤ 0,1 ile kabul edilir.
          const tol = (a as { tolerans?: number }).tolerans ?? 0;
          if (tol > 0.1 || Math.abs(r - (dogru as number)) > tol + 1e-9) hata(`hesaplanan ${r}, veride ${dogru} (tolerans ${tol})`);
        } else {
          const degerler = (d.degerler as number[] | undefined) ?? sec.map(sayiOku);
          tekCevap((i) => esit(degerler[i], r), `hesaplanan ${r}`);
        }
        break;
      }
      case "konusmaSirasi": {
        const sira = konusmaSirasi(d.sokak as string, d.oyuncular as string[] | undefined);
        const soru = d.soru as string | undefined;
        if (!soru) {
          if (a.tip !== "siralama" || JSON.stringify(sec) !== JSON.stringify(sira)) hata(`hesaplanan sıra ${sira.join(", ")}, veride ${sec.join(", ")}`);
        } else if (soru === "ilk" || soru === "son") {
          const r = soru === "ilk" ? sira[0] : sira[sira.length - 1];
          if ("iddia" in d) iddiaDY(r === d.iddia);
          else tekCevap((i) => sec[i] === r, `${soru} konuşan ${r}`);
        } else if (soru === "sonraki" || soru === "onceki") {
          const i = sira.indexOf(d.poz as string);
          if (i < 0) throw new Error(`${d.poz} bu oyuncular arasında yok`);
          const n = soru === "sonraki" ? sira.length - 1 - i : i;
          if (a.tip !== "sayi" || dogru !== n) hata(`hesaplanan ${n}, veride ${dogru}`);
        } else hata(`bilinmeyen konuşma sırası sorusu "${soru}"`);
        break;
      }
      case "koltuk":
      case "sonrakiEl": {
        // koltuk: butonun n solundaki koltuk. sonrakiEl: buton bir koltuk sola kayınca aynı oyuncunun yeni koltuğu.
        const r = d.tur === "koltuk" ? KOLTUK[(d.butondanSola as number) % 6] : KOLTUK[(koltukNo(d.poz as string) + 5) % 6];
        tekCevap((i) => sec[i] === r, `koltuk ${r}`);
        break;
      }
      case "efektif": {
        const st = (d.stackler as number[]).map(trSayi);
        const r = Math.min(...st) / ((d.bb as number | undefined) ?? 1);
        if (a.tip === "sayi") {
          if (!esit(r, dogru as number)) hata(`hesaplanan ${r}, veride ${dogru}`);
        } else tekCevap((i) => esit(trSayi(sec[i]), r), `efektif stack ${r}`);
        break;
      }
      case "bolumEsleme": {
        for (const [sol, sag] of sec as [string, string][]) {
          const r = trSayi(sol) / (d.bb as number);
          if (!esit(r, trSayi(sag))) hata(`${sol} / ${d.bb} = ${r}, veride ${sag}`);
        }
        break;
      }
      case "yazim": {
        const k = kartlar(d.kartlar as string);
        gorunurMu(a, [d.kartlar as string]);
        const r = elAdi(k[0], k[1]);
        tekCevap((i) => sec[i] === r, `el adı ${r}`);
        break;
      }
      case "yazimEsleme": {
        for (const [el, ad] of sec as [string, string][]) {
          const k = kartlar(el);
          benzersiz(k, el);
          if (elAdi(k[0], k[1]) !== ad) hata(`${el}: hesaplanan ${elAdi(k[0], k[1])}, veride ${ad}`);
        }
        break;
      }
      case "kombo":
      case "yuzde": {
        const toplam = (d.eller as string[]).reduce((x, e) => x + kombo(e), 0);
        if (new Set(d.eller as string[]).size !== (d.eller as string[]).length) throw new Error("aynı el adı iki kez sayılmış");
        if (d.tur === "kombo") {
          if ("iddia" in d) iddiaDY(toplam === d.iddia);
          else if (a.tip === "sayi") {
            if (dogru !== toplam) hata(`hesaplanan ${toplam} kombinasyon, veride ${dogru}`);
          } else tekCevap((i) => trSayi(sec[i]) === toplam, `${toplam} kombinasyon`);
        } else {
          const r = (toplam / IKILILER.length) * 100;
          const tol = (a as { tolerans?: number }).tolerans ?? 0;
          if (a.tip !== "sayi" || Math.abs((dogru as number) - r) > 0.05 || tol > 0.1) hata(`hesaplanan %${r.toFixed(3)}, veride ${dogru} (tolerans ${tol})`);
        }
        break;
      }
      case "toplamKombo":
        if (a.tip !== "sayi" || dogru !== IKILILER.length) hata(`hesaplanan ${IKILILER.length}, veride ${dogru}`);
        break;
      case "elAdiSayisi":
        if (a.tip !== "sayi" || dogru !== KOMBO.size) hata(`hesaplanan ${KOMBO.size}, veride ${dogru}`);
        break;
      case "matris": {
        const r = matrisHucre(d.satir as string, d.sutun as string);
        tekCevap((i) => sec[i] === r, `hücre ${r}`);
        break;
      }
      case "matrisSay": {
        let n = 0;
        for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) {
          const ad = matrisHucre(DEGER[i], DEGER[j]);
          const tip = ad.length === 2 ? "kosegen" : ad.endsWith("s") ? "ust" : "alt";
          if (tip === d.bolge) n++;
        }
        if (a.tip !== "sayi" || dogru !== n) hata(`hesaplanan ${n}, veride ${dogru}`);
        break;
      }
      case "rangeKume": {
        const beklenen = new Set((d.kurallar as RangeKurali[]).flatMap(kuralaUyan));
        const veri = new Set(dogru as string[]);
        const eksik = [...beklenen].filter((x) => !veri.has(x)), fazla = [...veri].filter((x) => !beklenen.has(x));
        if (a.tip !== "range" || eksik.length || fazla.length || veri.size !== (dogru as string[]).length)
          hata(`aralık uyuşmuyor; eksik: ${eksik.join(" ") || "—"}, fazla: ${fazla.join(" ") || "—"}`);
        break;
      }
      case "enCokKombo": {
        const n = sec.map((x) => elListesi(String(x)).reduce((t, e) => t + kombo(e), 0));
        tekCevap((i) => n[i] === Math.max(...n), `en çok kombinasyon (${n.join("/")})`);
        break;
      }
      case "acilis": {
        spotBagi(a, d.poz as string, d.el as string).forEach(hata);
        const durum = acilisDurumu(d.poz as string, d.el as string);
        const yumusak = (a as { dogrulamaGerekli?: boolean }).dogrulamaGerekli === true || ((a as { kabulEdilebilir?: number[] }).kabulEdilebilir ?? []).length > 0;
        if (durum === "sinir") {
          if (!d.sinir) hata(`${d.poz} ${d.el} aralığın kenarında; soruda sınır: true, dogrulamaGerekli ya da kabulEdilebilir gerekli`);
          else if (!yumusak) hata(`${d.poz} ${d.el} sınırda; dogrulamaGerekli: true ya da kabulEdilebilir kullanılmalı`);
          break;
        }
        if (d.sinir) hata(`${d.poz} ${d.el} sınırda değil (${durum}); sınır işareti kaldırılmalı`);
        if ("iddia" in d) iddiaDY(durum === d.iddia);
        else if (a.tip === "secmeli" || a.tip === "spot") {
          const fold = String(sec[dogru as number] ?? "").startsWith("Fold");
          if (fold !== (durum === "fold")) hata(`${d.poz} ${d.el}: aralığa göre ${durum === "ac" ? "aç" : "fold"}, veride "${sec[dogru as number]}"`);
        } else hata("açılış denetimi seçmeli, spot ya da doğru/yanlış sorusunda kullanılır");
        break;
      }
      case "kosulluSec": {
        // Seçenekler el adı; koşulların hepsini sağlayan tek seçenek doğru cevaptır. kosul: [[koltuk, durum], ...]
        const kosul = d.kosul as [string, string][];
        tekCevap((i) => kosul.every(([poz, durum]) => acilisDurumu(poz, String(sec[i])) === durum), `koşul ${JSON.stringify(kosul)}`);
        break;
      }
      case "acilisCoklu": {
        // Doğru/yanlış: kontroller [[koltuk, el, durum], ...] hepsi tutuyorsa ifade doğrudur. Sınırdaki el kullanılamaz.
        const k = d.kontroller as [string, string, string][];
        const durumlar = k.map(([poz, el]) => acilisDurumu(poz, el));
        if (durumlar.includes("sinir")) hata(`sınırdaki el kullanılmış: ${k.filter((_, i) => durumlar[i] === "sinir").map((x) => x.slice(0, 2).join(" ")).join(", ")}`);
        else iddiaDY(k.every(([, , durum], i) => durumlar[i] === durum));
        break;
      }
      case "acilisEsleme": {
        // Eşleştirme: sol "KOLTUK EL", sağ etiket; etiketler {metin: durum}
        const et = d.etiketler as Record<string, string>;
        for (const [sol, sag] of sec as [string, string][]) {
          const [poz, el] = sol.replace(/'(de|da|te|ta)\b/, "").split(/[\s:]+/);
          const r = acilisDurumu(poz, el);
          if (et[sag] !== r) hata(`${sol}: hesaplanan ${r}, veride "${sag}"`);
        }
        break;
      }
      case "aralikKapsar": {
        const dar = RANGES.cash[d.dar as string], genis = new Set(RANGES.cash[d.genis as string]);
        iddiaDY(dar.every((e) => genis.has(e)));
        break;
      }
      case "acilisAraligi": {
        if (a.tip !== "range") throw new Error("acilisAraligi yalnızca range sorusunda");
        const veri = new Set(dogru as string[]);
        for (const el of sec as string[]) {
          const durum = acilisDurumu(d.poz as string, el);
          if (durum === "sinir") hata(`${d.poz} ${el} sınırda; range sorusunun seçeneklerinde olmamalı`);
          else if ((durum === "ac") !== veri.has(el)) hata(`${d.poz} ${el}: aralığa göre ${durum === "ac" ? "işaretli" : "işaretsiz"} olmalı`);
        }
        for (const el of veri) if (!(sec as string[]).includes(el)) hata(`${el} seçeneklerde yok`);
        break;
      }
      case "aralikYuzde": {
        const r = aralikYuzdesi(d.poz as string);
        if (a.tip === "sayi") {
          const tol = (a as { tolerans?: number }).tolerans ?? 0;
          if (Math.abs((dogru as number) - r) > Math.max(tol, 0.05) || tol > 1) hata(`${d.poz} aralığı %${r.toFixed(2)}, veride ${dogru} (tolerans ${tol})`);
        } else tekCevap((i) => Math.abs(trSayi(sec[i]) - r) < 0.6, `${d.poz} aralığı %${r.toFixed(1)}`);
        break;
      }
      case "gerekenEquity": {
        // gereken equity = ödenecek / (call öncesi pot + ödenecek)
        const call = d.call as number, pot = d.pot as number;
        const r = (call / (pot + call)) * 100;
        if ("iddia" in d) iddiaDY(Math.abs(r - (d.iddia as number)) < 0.6);
        else if (a.tip === "sayi") {
          const tol = (a as { tolerans?: number }).tolerans ?? 0;
          if (Math.abs((dogru as number) - r) > Math.max(tol, 0.05) || tol > 1) hata(`gereken equity %${r.toFixed(2)}, veride ${dogru}`);
        } else tekCevap((i) => Math.abs(trSayi(sec[i]) - r) < 0.6, `gereken equity %${r.toFixed(1)}`);
        break;
      }
      case "equityAraliga": {
        // Monte Carlo (40.000 deneme, sabit tohum); metindeki "yaklaşık" değer en fazla 1,5 puan sapabilir.
        // Rakip: poz (cash açılış aralığı), itme: [stack, poz] (push aralığı) ya da rakip (el listesi).
        const rakip = d.poz ? RANGES.cash[d.poz as string] : d.itme ? pushListesi(...(d.itme as [string, string])) : (d.rakip as string[]);
        const r = equityAraliga(d.el as string, rakip);
        if (Math.abs(r - (d.yaklasik as number)) > 1.5) hata(`${d.el} equity'si yaklaşık %${r.toFixed(1)}, metinde %${d.yaklasik}`);
        if (a.tip === "secmeli") tekCevap((i) => Math.abs(trSayi(sec[i]) - r) <= 1.5, `${d.el} equity'si %${r.toFixed(1)}`);
        else if (a.tip === "sayi") hata("Monte Carlo equity'si sayı sorusunda kullanılmaz; seçmeli yaz");
        break;
      }
      case "gerekliPay": {
        // Call'un kârlı olması için ham equity'nin ne kadarı kullanılmalı: gereken equity / ham equity.
        // Bu bir aritmetik oranıdır; elin gerçekte ne kadar gerçekleştirdiği (realization) iddiası değildir.
        const gereken = ((d.call as number) / ((d.pot as number) + (d.call as number))) * 100;
        const ham = equityAraliga(d.el as string, RANGES.cash[d.poz as string]);
        const r = (gereken / ham) * 100;
        if (a.tip === "sayi") {
          const tol = (a as { tolerans?: number }).tolerans ?? 0;
          if (Math.abs((dogru as number) - r) > tol || tol > 3) hata(`gerekli pay %${r.toFixed(1)}, veride ${dogru} (tolerans ${tol})`);
        } else tekCevap((i) => Math.abs(trSayi(sec[i]) - r) < 4, `gerekli pay %${r.toFixed(1)}`);
        break;
      }
      // ── Turnuva hesapları (t1–t2). Girdiler senaryodan elle girilir; betik işlemi ve ante kuralını uygular. ──
      case "antePot": {
        // El başındaki pot: SB + BB + toplam ante (+ sonradan konanlar). BB ante: tek ante; klasik: oyuncu başına ante.
        sayiKarsila(Number(d.sb) + Number(d.bb) + toplamAnte(d) + ((d.ekler as number[] | undefined) ?? []).reduce((x, y) => x + y, 0), "pot", 0);
        break;
      }
      case "mOrani": {
        // M = stack / (SB + BB + bir eldeki toplam ante)
        sayiKarsila(trSayi(d.stack) / (Number(d.sb) + Number(d.bb) + toplamAnte(d)), "M", 0.05);
        break;
      }
      case "bbErime": {
        // Aynı stack, büyüyen BB: yeni = stack / yeniBb; kayip = stack / eskiBb − stack / yeniBb
        const st = trSayi(d.stack), eski = st / Number(d.eskiBb), yeni = st / Number(d.yeniBb);
        if (d.sonuc !== "yeni" && d.sonuc !== "kayip") throw new Error(`bbErime sonucu "yeni" ya da "kayip" olmalı`);
        sayiKarsila(d.sonuc === "yeni" ? yeni : eski - yeni, "BB", 0.05);
        break;
      }
      case "ortalamaStack": {
        // Ortalama stack = başlangıç stack'i × giriş sayısı / kalan oyuncu (BB verilirse BB cinsinden).
        // `stack` verilirse cevap, o stack'in ortalamanın yüzde kaçı olduğudur.
        const ort = (trSayi(d.baslangic) * Number(d.giris)) / Number(d.kalan);
        const r = d.stack !== undefined ? (trSayi(d.stack) / ort) * 100 : ort / ((d.bb as number | undefined) ?? 1);
        sayiKarsila(r, "ortalama stack", 0.05);
        break;
      }
      case "bolge": {
        // Müfredatın turnuva stack bölgeleri (yaklaşık, kaynağa göre değişir): derin ≥ 40 BB, orta 20–40 BB, kısa < 20 BB.
        const r = trSayi(d.stack) / Number(d.bb);
        const b = r >= 40 ? "Derin" : r >= 20 ? "Orta" : "Kısa";
        if ("iddia" in d) iddiaDY(b === d.iddia);
        else tekCevap((i) => String(sec[i]).startsWith(b), `${r} BB: ${b}`);
        break;
      }
      case "odul": {
        // Ödül payları (%): toplamı 100 olmalı ve sıra büyüdükçe pay artmamalı (kademeli yapı).
        const p = d.paylar as number[];
        if (Math.abs(p.reduce((x, y) => x + y, 0) - 100) > 1e-6) throw new Error(`ödül payları toplamı 100 değil (${p.reduce((x, y) => x + y, 0)})`);
        if (p.some((v, i) => i > 0 && v > p[i - 1])) throw new Error("ödül payları sıra büyüdükçe artıyor");
        const sira = (n: unknown) => {
          const v = p[Number(n) - 1];
          if (v === undefined) throw new Error(`${n}. sıra ödül almıyor`);
          return v;
        };
        const r = d.soru === "itm" ? p.length
          : d.soru === "pay" ? sira(d.sira)
          : d.soru === "fark" ? sira((d.siralar as number[])[0]) - sira((d.siralar as number[])[1])
          : d.soru === "toplam" ? (d.siralar as number[]).reduce((x, n) => x + sira(n), 0)
          : d.soru === "itmOrani" ? (p.length / Number(d.katilimci)) * 100
          : NaN;
        if (Number.isNaN(r)) throw new Error(`bilinmeyen ödül sorusu "${d.soru}"`);
        sayiKarsila(r, "ödül", d.soru === "itmOrani" ? 0.05 : 0);
        break;
      }
      // ── Turnuva strateji hesapları (t3–t4). Girdiler senaryodan elle girilir. ──
      case "basabasFold": {
        // Çalma ya da all-in'in, call edildiğinde hiç kazanmadığı varsayımıyla kâra geçmesi için rakiplerin
        // fold etmesi gereken en az oran: risk / (risk + mevcut pot) × 100
        const risk = Number(d.risk), pot = Number(d.pot);
        sayiKarsila((risk / (risk + pot)) * 100, "başabaş fold oranı", 0.06);
        break;
      }
      case "oranYuzde": {
        // a / b × 100 (ör. açılışın stack'e oranı)
        const [x, y] = (d.terimler as unknown[]).map(trSayi);
        sayiKarsila((x / y) * 100, "oran", 0.06);
        break;
      }
      case "spr": {
        // SPR = efektif stack (preflop'tan sonra kalan) / flop'taki pot
        const st = (d.stackler as unknown[]).map(trSayi);
        sayiKarsila(Math.min(...st) / Number(d.pot), "SPR", 0.06);
        break;
      }
      case "flopTutma": {
        // Cep çiftiyle flop'ta en az bir aynı değerli kart (set ya da daha iyisi) gelme ihtimali:
        // kalan 50 karttan bütün üçlü flop'lar tek tek sayılır.
        const cep = d.cep as string;
        if (!/^([2-9TJQKA])\1$/.test(cep)) throw new Error(`cep çifti "AA" biçiminde olmalı: ${cep}`);
        const deger = "23456789TJQKA".indexOf(cep[0]);
        const kalan = DESTE.filter((c) => c >> 2 !== deger || (c & 3) >= 2); // iki kart elde: aynı değerden 2 kart kalır
        let tutan = 0, toplam = 0;
        for (const f of kombinasyon(kalan, 3)) {
          toplam++;
          if (f.some((c) => c >> 2 === deger)) tutan++;
        }
        const r = d.sonuc === "oran" ? (toplam - tutan) / tutan : (tutan / toplam) * 100;
        sayiKarsila(r, d.sonuc === "oran" ? "tutmama/tutma oranı" : "flop'ta tutma yüzdesi", 0.06);
        break;
      }
      // ── Cash c7–c8: blokerler, outs, 2 ve 4 kuralı, el ele equity, implied odds, spot fiyatı ──
      case "blokerKombo": {
        // Elindeki kart(lar) görülürken rakibin bu el adlarından kaç kombinasyonu kalır (kartlar tek tek sayılır).
        const benim = kartlar(d.kartlar as string);
        benzersiz(benim, "kartlar");
        gorunurMu(a, [d.kartlar as string]);
        const adlar = d.eller as string[];
        if (new Set(adlar).size !== adlar.length) throw new Error("aynı el adı iki kez sayılmış");
        adlar.forEach(kombo);
        const n = IKILILER.filter(([x, y]) => adlar.includes(elAdi(x, y)) && !benim.includes(x) && !benim.includes(y)).length;
        sayiKarsila(n, "kalan kombinasyon", 0);
        break;
      }
      case "outs": {
        // Görülmeyen kartlardan (52 − el − board) hangileri sıradaki kartta eli en az `hedef` el çeşidine çıkarır.
        // Eli zaten hedefteyse soru anlamsızdır (hata). Kartlar evaluator ile tek tek denenir.
        const el = kartlar(d.el as string), board = kartlar(d.board as string);
        benzersiz([...el, ...board], "el ve board");
        if (board.length < 3 || board.length > 4) throw new Error("outs için board 3 ya da 4 kart olmalı");
        gorunurMu(a, [d.el as string, d.board as string]);
        const hedef = katSira(d.hedef as string);
        if (kategori(deger([...el, ...board])) >= hedef) throw new Error(`el zaten ${d.hedef} ya da daha iyisi`);
        const kalan = DESTE.filter((c) => !el.includes(c) && !board.includes(c));
        const outs = kalan.filter((c) => kategori(deger([...el, ...board, c])) >= hedef);
        sayiKarsila(outs.length, "outs", 0);
        if (d.liste) {
          // Geri bildirimdeki tamamlayan kart listesi, tek tek denenerek bulunan kartlarla aynı olmalı.
          const yaz = (c: number) => "23456789TJQKA"[c >> 2] + "♠♥♦♣"[c & 3];
          const gorulen = new Set([...el, ...board].map(yaz));
          const listede = [...new Set((a.neden ?? "").match(/(?:10|[2-9TJQKA])[♠♥♦♣]/g) ?? [])].map((k) => k.replace("10", "T")).filter((k) => !gorulen.has(k));
          const beklenen = outs.map(yaz);
          if (listede.sort().join() !== [...beklenen].sort().join()) hata(`gerekçedeki kart listesi (${listede.join(" ")}) tamamlayan kartlarla (${beklenen.join(" ")}) aynı değil`);
        }
        break;
      }
      case "kazandiranKart": {
        // ÖĞRETİM ÖRNEĞİ (rakip eli açıkça verilmiş): turn board'unda river'da kahramanı rakibin önüne geçiren kart sayısı.
        // Kahraman şu an geride olmalı; berabere bitiren kart sayılmaz.
        const el = kartlar(d.el as string), rakip = kartlar(d.rakip as string), board = kartlar(d.board as string);
        benzersiz([...el, ...rakip, ...board], "eller ve board");
        if (board.length !== 4) throw new Error("kazandiranKart için board 4 kart (turn) olmalı");
        gorunurMu(a, [d.el as string, d.rakip as string, d.board as string]);
        if (deger([...el, ...board]) >= deger([...rakip, ...board])) throw new Error("kahraman turn'de geride değil");
        const kalan = DESTE.filter((c) => ![...el, ...rakip, ...board].includes(c));
        const n = kalan.filter((c) => deger([...el, ...board, c]) > deger([...rakip, ...board, c])).length;
        sayiKarsila(n, "kazandıran river kartı", 0);
        break;
      }
      case "tutma": {
        // Outs'tan tutma yüzdesi. Görülmeyen kart: flop'ta 47, turn'de 46.
        // gercek: flop'tan river'a (iki kart) 1 − C(47−outs, 2) / C(47, 2); tek kart outs / görülmeyen.
        // kural: iki kart outs × 4, tek kart outs × 2. fark: kural − gercek (puan).
        const o = Number(d.outs), sokak = d.sokak as string, kart = Number(d.kart ?? (sokak === "flop" ? 2 : 1));
        if (!Number.isInteger(o) || o < 0 || o > 20) throw new Error(`outs sayısı geçersiz: ${d.outs}`);
        if (!(sokak === "flop" || (sokak === "turn" && kart === 1)) || ![1, 2].includes(kart)) throw new Error("tutma: sokak flop (1 ya da 2 kart) ya da turn (1 kart) olmalı");
        const gorulmeyen = sokak === "flop" ? 47 : 46;
        const C2 = (n: number) => (n * (n - 1)) / 2;
        const gercek = kart === 2 ? (1 - C2(47 - o) / C2(47)) * 100 : (o / gorulmeyen) * 100;
        const kural = o * (kart === 2 ? 4 : 2);
        const r = d.sonuc === "kural" ? kural : d.sonuc === "fark" ? kural - gercek : d.sonuc === "gercek" ? gercek : NaN;
        if (Number.isNaN(r)) throw new Error(`tutma sonucu "gercek", "kural" ya da "fark" olmalı`);
        sayiKarsila(r, `tutma (${d.sonuc})`, 0.06);
        break;
      }
      case "tutmaKart": {
        // Flop'tan river'a bütün C(47, 2) = 1081 turn–river ikilisi sayılarak eli en az `hedef` çeşide çıkaran oran (%).
        const el = kartlar(d.el as string), board = kartlar(d.board as string);
        benzersiz([...el, ...board], "el ve board");
        if (board.length !== 3) throw new Error("tutmaKart için board 3 kart (flop) olmalı");
        gorunurMu(a, [d.el as string, d.board as string]);
        const hedef = katSira(d.hedef as string);
        const kalan = DESTE.filter((c) => !el.includes(c) && !board.includes(c));
        let tutan = 0, toplam = 0;
        for (const [t, rv] of kombinasyon(kalan, 2)) {
          toplam++;
          if (kategori(deger([...el, ...board, t, rv])) >= hedef) tutan++;
        }
        sayiKarsila((tutan / toplam) * 100, "tutma yüzdesi", 0.06);
        break;
      }
      case "equityEle": {
        // ÖĞRETİM ÖRNEĞİ: iki somut elin birbirine karşı equity'si (%; beraberlik yarım).
        // Board 3 ya da 4 kartsa kalan kartlar tek tek sayılır (kesin); board yoksa sabit tohumlu Monte Carlo
        // (40.000 deneme) ve metindeki "yaklaşık" değer en fazla 1,5 puan sapabilir.
        const el = kartlar(d.el as string), rakip = kartlar(d.rakip as string), board = d.board ? kartlar(d.board as string) : [];
        benzersiz([...el, ...rakip, ...board], "eller ve board");
        gorunurMu(a, [d.el as string, d.rakip as string, ...(d.board ? [d.board as string] : [])]);
        const kalan = DESTE.filter((c) => ![...el, ...rakip, ...board].includes(c));
        let puan = 0, n = 0;
        const say = (b: number[]) => {
          const x = deger([...el, ...b]), y = deger([...rakip, ...b]);
          puan += x > y ? 1 : x === y ? 0.5 : 0;
          n++;
        };
        if (board.length === 3 || board.length === 4) for (const ek of kombinasyon(kalan, 5 - board.length)) say([...board, ...ek]);
        else if (board.length === 0) {
          const rnd = tohumlu(20261113), deste = kalan.slice();
          for (let t = 0; t < 40000; t++) {
            for (let i = 0; i < 5; i++) {
              const j = i + Math.floor(rnd() * (deste.length - i));
              [deste[i], deste[j]] = [deste[j], deste[i]];
            }
            say(deste.slice(0, 5));
          }
        } else throw new Error("equityEle için board 0, 3 ya da 4 kart olmalı");
        const r = (puan / n) * 100;
        if (board.length === 0) {
          if (Math.abs(r - (d.yaklasik as number)) > 1.5) hata(`equity yaklaşık %${r.toFixed(1)}, metinde %${d.yaklasik}`);
          if (a.tip === "secmeli") tekCevap((i) => Math.abs(trSayi(sec[i]) - r) <= 1.5, `equity %${r.toFixed(1)}`);
          else if ("iddia" in d) iddiaDY(Math.abs(r - (d.iddia as number)) <= 1.5);
          else if (a.tip === "sayi") hata("Monte Carlo equity'si sayı sorusunda kullanılmaz; seçmeli yaz");
        } else sayiKarsila(r, "equity", 0.06);
        break;
      }
      case "impliedBasabas": {
        // Call'un başabaş olması için çekiş tuttuğunda SONRADAN kazanılması gereken en az miktar (BB):
        // X = call × (1 / eq − 1) − pot. pot: call öncesi pot (rakibin bahsi dahil). eq: tutma oranı;
        // `eq` (%) verilir ya da outs'tan tek kart için hesaplanır (flop'ta outs / 47, turn'de outs / 46).
        // Türetme: eq × (pot + X) − (1 − eq) × call = 0. Tutunca hep kazanıp, tutmayınca hep kaybetme varsayımı.
        const call = Number(d.call), pot = Number(d.pot);
        const eq = d.eq !== undefined ? Number(d.eq) / 100 : Number(d.outs) / (d.sokak === "flop" ? 47 : d.sokak === "turn" ? 46 : NaN);
        if (!(eq > 0 && eq < 1)) throw new Error("impliedBasabas: eq ya da outs + sokak gerekli");
        sayiKarsila(call * (1 / eq - 1) - pot, "gereken ek kazanç", 0.06);
        break;
      }
      case "spotFiyat": {
        // drills.json'daki bir spotun fiyatı: gereken equity = call / (spot potu + call). Spot potu rakibin bahsini içerir;
        // call miktarı spotun "Call (… BB)" seçeneğinden okunur. Metindeki değer (gereken, bir ondalık) en fazla 0,06 puan sapabilir.
        const h = DRILLS.get(d.spot as string);
        if (!h) throw new Error(`drills.json'da spot yok: ${d.spot}`);
        const callSec = h.options.find((o) => o.startsWith("Call"));
        if (!callSec) throw new Error(`${d.spot}: call seçeneği yok`);
        const call = trSayi(callSec.replace(/^[^(]*\(/, ""));
        const r = (call / (h.potBB + call)) * 100;
        if (Math.abs(r - Number(d.gereken)) > 0.06) hata(`${d.spot}: gereken equity %${r.toFixed(1)}, metinde %${d.gereken}`);
        if (a.tip === "spot" && a.secenekler && JSON.stringify(a.secenekler) !== JSON.stringify(h.options)) hata(`${d.spot}: seçenekler spotla aynı değil`);
        break;
      }
      // ── Cash c9: board dokusu ve bahis boyutu ──
      case "boardDoku": {
        // ozellik: sinif | monoton | ciftli | floşCekisi | kentCekisi. Seçmeli: seçenek metni sınıf adıyla başlar.
        // Doğru/yanlış: iddia (sınıf adı ya da true/false) hesaplananla aynıysa ifade doğrudur.
        const oz = (d.ozellik as string | undefined) ?? "sinif";
        if (!(BOARD_OZELLIK as readonly string[]).includes(oz)) throw new Error(`bilinmeyen board özelliği "${oz}"`);
        gorunurMu(a, [d.board as string]);
        const b = netBoard(d.board as string);
        const r = b[oz as keyof BoardDokusu];
        if (oz === "sinif" && r === "Ara" && !("iddia" in d)) throw new Error(`${d.board} kuru ya da ıslak diye net ayrılmıyor (ara)`);
        if ("iddia" in d) iddiaDY(r === d.iddia);
        else tekCevap((i) => String(sec[i]).startsWith(String(r)), `${d.board}: ${oz} = ${r}`);
        break;
      }
      case "boardSec": {
        // Seçenekler board; ozellik değeri `deger` olan TEK board doğru cevaptır.
        const oz = (d.ozellik as string | undefined) ?? "sinif";
        if (!(BOARD_OZELLIK as readonly string[]).includes(oz)) throw new Error(`bilinmeyen board özelliği "${oz}"`);
        const dokular = sec.map((x) => netBoard(String(x)));
        tekCevap((i) => dokular[i][oz as keyof BoardDokusu] === d.deger, `${oz} = ${d.deger}`);
        break;
      }
      case "boardDokuEsleme": {
        for (const [board, ad] of sec as [string, string][]) {
          const b = netBoard(board);
          if (b.sinif === "Ara") hata(`${board} net bir sınıfa girmiyor (ara)`);
          else if (b.sinif !== ad) hata(`${board}: hesaplanan ${b.sinif}, veride ${ad}`);
        }
        break;
      }
      case "boyutEsleme": {
        // Eşleştirme: sol "1/3 pot" gibi boyut, sağ yüzde. formul "basabas": b / (1 + b) (blöfün başabaş fold oranı);
        // "gereken": b / (1 + 2b) (call edenin gereken equity'si). Sağdaki değer en fazla 0,06 puan sapabilir.
        for (const [sol, sag] of sec as [string, string][]) {
          const b = potKesri(sol);
          const r = (d.formul === "basabas" ? b / (1 + b) : d.formul === "gereken" ? b / (1 + 2 * b) : NaN) * 100;
          if (Number.isNaN(r)) throw new Error(`boyutEsleme formülü "basabas" ya da "gereken" olmalı`);
          if (Math.abs(trSayi(sag) - r) > 0.06) hata(`${sol}: hesaplanan %${r.toFixed(2)}, veride ${sag}`);
        }
        break;
      }
      // ── Turnuva t5–t6: push aralıkları (ranges.json) ve all-in'e call ──
      case "push": {
        // Herkes fold ettiğinde: stack (6, 10, 15 BB), koltuk, el → push ya da fold. Sınırdaki el yalnızca
        // sinir: true ile ve dogrulamaGerekli ya da kabulEdilebilir taşıyan soruda kullanılabilir.
        // stack bir dizi olabilir (ör. 8 BB'lik spot için [6, 10]): bütün stack'lerde aynı karar çıkmalı.
        const stackler = Array.isArray(d.stack) ? (d.stack as unknown[]) : [d.stack];
        if (!Array.isArray(d.stack)) spotBagi(a, d.poz as string, d.el as string, d.stack).forEach(hata);
        const durumlar = stackler.map((st) => pushDurumu(st, d.poz as string, d.el as string));
        const durum = durumlar.includes("sinir") ? "sinir" : durumlar[0];
        if (durum !== "sinir" && durumlar.some((x) => x !== durum)) throw new Error(`${d.poz} ${d.el}: ${stackler.join(" ve ")} BB'de karar farklı (${durumlar.join(", ")}); ara stack'te sorulamaz`);
        const yumusak = (a as { dogrulamaGerekli?: boolean }).dogrulamaGerekli === true || ((a as { kabulEdilebilir?: number[] }).kabulEdilebilir ?? []).length > 0;
        const ne = `${d.stack} BB ${d.poz} ${d.el}`;
        if (durum === "sinir") {
          if (!d.sinir) hata(`${ne} push aralığının kenarında; soruda sınır: true, dogrulamaGerekli ya da kabulEdilebilir gerekli`);
          else if (!yumusak) hata(`${ne} sınırda; dogrulamaGerekli: true ya da kabulEdilebilir kullanılmalı`);
          break;
        }
        if (d.sinir) hata(`${ne} sınırda değil (${durum}); sınır işareti kaldırılmalı`);
        if ("iddia" in d) iddiaDY(durum === d.iddia);
        else if (a.tip === "secmeli" || a.tip === "spot") {
          const fold = String(sec[dogru as number] ?? "").startsWith("Fold");
          if (fold !== (durum === "fold")) hata(`${ne}: push aralığına göre ${durum}, veride "${sec[dogru as number]}"`);
        } else hata("push denetimi seçmeli, spot ya da doğru/yanlış sorusunda kullanılır");
        break;
      }
      case "pushAraligi": {
        // Range sorusu: seçeneklerdeki ellerden push aralığında olanlar işaretli olmalı; sınırdaki el seçeneklerde olamaz.
        if (a.tip !== "range") throw new Error("pushAraligi yalnızca range sorusunda");
        const veri = new Set(dogru as string[]);
        for (const el of sec as string[]) {
          const durum = pushDurumu(d.stack, d.poz as string, el);
          if (durum === "sinir") hata(`${d.stack} BB ${d.poz} ${el} sınırda; range sorusunun seçeneklerinde olmamalı`);
          else if ((durum === "push") !== veri.has(el)) hata(`${d.stack} BB ${d.poz} ${el}: aralığa göre ${durum === "push" ? "işaretli" : "işaretsiz"} olmalı`);
        }
        for (const el of veri) if (!(sec as string[]).includes(el)) hata(`${el} seçeneklerde yok`);
        break;
      }
      case "pushKosul": {
        // Seçenekler el adı; koşulların hepsini sağlayan TEK seçenek doğru. kosul: [[stack, koltuk, durum], ...]
        const kosul = d.kosul as [string, string, string][];
        tekCevap((i) => kosul.every(([st, poz, durum]) => pushDurumu(st, poz, String(sec[i])) === durum), `koşul ${JSON.stringify(kosul)}`);
        break;
      }
      case "pushEsleme": {
        // Eşleştirme: sol "KOLTUK: EL" (stack denetimde) ya da "N BB KOLTUK: EL"; sağ etiket; etiketler {metin: durum}.
        const et = d.etiketler as Record<string, string>;
        for (const [sol, sag] of sec as [string, string][]) {
          const m = sol.match(/^(?:(\d+) BB )?([A-Z]+)(?:'[a-zıiüö]+)?:? (\S+)$/);
          if (!m) throw new Error(`eşleştirme solu okunamadı: "${sol}"`);
          const r = pushDurumu(m[1] ?? d.stack, m[2], m[3]);
          if (et[sag] !== r) hata(`${sol}: hesaplanan ${r}, veride "${sag}"`);
        }
        break;
      }
      case "pushYuzde": {
        // Push aralığının ellerin yüzde kaçı olduğu (kombinasyonlar / 1326).
        const r = pushYuzdesi(d.stack, d.poz as string);
        if (a.tip === "sayi") {
          const tol = (a as { tolerans?: number }).tolerans ?? 0;
          if (Math.abs((dogru as number) - r) > Math.max(tol, 0.05) || tol > 1) hata(`${d.stack} BB ${d.poz} push aralığı %${r.toFixed(2)}, veride ${dogru} (tolerans ${tol})`);
        } else if ("iddia" in d) iddiaDY(Math.abs(r - (d.iddia as number)) < 0.6);
        else tekCevap((i) => Math.abs(trSayi(sec[i]) - r) < 0.6, `${d.stack} BB ${d.poz} push aralığı %${r.toFixed(1)}`);
        break;
      }
      case "pushSirasi": {
        // Sıralama: öğeler dardan genişe. Öğe "KOLTUK" (stack denetimde) ya da "N BB" (koltuk denetimde) ya da "N BB KOLTUK".
        if (a.tip !== "siralama") throw new Error("pushSirasi yalnızca sıralama sorusunda");
        const n = (sec as string[]).map((x) => {
          const m = x.match(/^(?:(\d+) BB)?\s*([A-Z]+)?/);
          return listeKombo(pushListesi(m?.[1] ?? d.stack, m?.[2] ?? (d.poz as string)));
        });
        if (n.some((v, i) => i > 0 && v <= n[i - 1])) hata(`push aralıkları dardan genişe değil (${n.join(" / ")} kombinasyon)`);
        break;
      }
      case "pushKapsar": {
        // Doğru/yanlış: dar aralığın bütün elleri geniş aralıkta mı? dar, genis: [stack, koltuk]
        const dar = pushListesi(...(d.dar as [string, string])), genis = new Set(pushListesi(...(d.genis as [string, string])));
        iddiaDY(dar.every((e) => genis.has(e)));
        break;
      }
      case "equitySirasi": {
        // Sıralama: el adları rakip aralığına karşı equity'si artan sırada (Monte Carlo). Komşu iki el arasında
        // en az 3 puan fark aranır; daha yakın eller Monte Carlo hatası içinde kalabileceği için sorulmaz.
        if (a.tip !== "siralama") throw new Error("equitySirasi yalnızca sıralama sorusunda");
        const rakip = d.poz ? RANGES.cash[d.poz as string] : d.itme ? pushListesi(...(d.itme as [string, string])) : (d.rakip as string[]);
        const e = (sec as string[]).map((x) => equityAraliga(x, rakip));
        if (e.some((v, i) => i > 0 && v - e[i - 1] < 3)) hata(`equity'ler artan sırada ve 3 puan aralıklı değil (${e.map((x) => x.toFixed(1)).join(" / ")})`);
        break;
      }
      case "equityEnIyi": {
        // Seçmeli: seçenekler el adı; rakip aralığına karşı en yüksek equity'li TEK el doğru. İkinciyle en az 3 puan fark aranır.
        const rakip = d.poz ? RANGES.cash[d.poz as string] : d.itme ? pushListesi(...(d.itme as [string, string])) : (d.rakip as string[]);
        const e = sec.map((x) => equityAraliga(String(x), rakip));
        const sirali = [...e].sort((x, y) => y - x);
        if (sirali[0] - sirali[1] < 3) hata(`en yüksek iki equity birbirine çok yakın (${e.map((x) => x.toFixed(1)).join(" / ")})`);
        tekCevap((i) => e[i] === sirali[0], `en yüksek equity ${String(sec[e.indexOf(sirali[0])])} %${sirali[0].toFixed(1)}`);
        break;
      }
      case "callShove": {
        // drills.json'daki s-… spotu (BB'de, all-in'e call ya da fold). Rakip aralığı kimlikteki stack ve koltuğun push
        // aralığıdır (s10-SB-… → ranges.json push 10 SB). Gereken equity = call / (spot potu + call); kahramanın somut
        // kartlarıyla Monte Carlo (40.000 deneme). Eşiğe 3,5 puandan yakın spot kullanılmaz; doğru cevap
        // (call: equity > gereken) ve seçenekler spotla aynı olmalı. Gerekçesi aralığa duyarlı spot yalnızca duyarli: true ile.
        const h = DRILLS.get(d.spot as string);
        if (!h || h.topic !== "callshove") throw new Error(`drills.json'da all-in'e call spotu yok: ${d.spot}`);
        if ((a as { spotKimlik?: string }).spotKimlik !== d.spot) hata("denetimdeki spot, spotKimlik ile aynı olmalı");
        const [, st, poz] = h.id.match(/^s(\d+)-([A-Z]+)-/) ?? [];
        const callSec = h.options.find((o) => o.startsWith("Call"));
        if (!callSec) throw new Error(`${d.spot}: call seçeneği yok`);
        const call = trSayi(callSec.replace(/^[^(]*\(/, ""));
        const gereken = (call / (h.potBB + call)) * 100;
        const kart = (x: string) => cardFromString(x);
        const eq = equityAraliga([kart(h.hero.slice(0, 2)), kart(h.hero.slice(2, 4))], pushListesi(st, poz));
        if (Math.abs(eq - gereken) < 3.5) hata(`${d.spot}: equity %${eq.toFixed(1)}, gereken %${gereken.toFixed(1)}; eşiğe 3,5 puandan yakın`);
        if ((eq > gereken ? 1 : 0) !== h.correct) hata(`${d.spot}: hesaplanan ${eq > gereken ? "call" : "fold"}, spotta ${h.options[h.correct]}`);
        if (a.tip !== "spot" || JSON.stringify(a.secenekler) !== JSON.stringify(h.options) || dogru !== h.correct) hata(`${d.spot}: seçenek ya da cevap spotla aynı değil`);
        if (/rakibin aralığı belirliyor/.test(h.reasoning) && d.duyarli !== true) hata(`${d.spot}: cevap aralık varsayımına duyarlı; duyarli: true olmadan kullanılmaz`);
        if (d.gereken !== undefined && Math.abs(gereken - Number(d.gereken)) > 0.06) hata(`${d.spot}: gereken equity %${gereken.toFixed(2)}, metinde %${d.gereken}`);
        if (d.yaklasik !== undefined && Math.abs(eq - Number(d.yaklasik)) > 1.5) hata(`${d.spot}: equity yaklaşık %${eq.toFixed(1)}, metinde %${d.yaklasik}`);
        break;
      }
      case "potOddsSpot": {
        // drills.json'daki o-… pot odds spotu (turn all-in'e call ya da fold). Rakip aralığı spotun NOT METNİNDEN kurulur
        // (eşik değerinde hazır eller, floş ve kent çekişleri; rakip BTN ise yalnızca ranges.json BTN açılış aralığı) ve
        // equity tam sayımla (aralıktaki her kombinasyon × kalan 44 river kartı) yeniden hesaplanır. Gereken equity
        // = call / (spot potu + call). Eşiğe 3,5 puandan yakın ya da cevabı aralık varsayımına duyarlı spot kullanılmaz.
        // Kahraman BTN'den açmış görünüyorsa eli BTN açılış aralığında olmalı (preflop'u tutarlı spot).
        const h = DRILLS.get(d.spot as string);
        if (!h || h.topic !== "odds" || !h.id.startsWith("o-")) throw new Error(`drills.json'da pot odds spotu yok: ${d.spot}`);
        if (a.spotKimlik !== d.spot) hata("denetimdeki spot, spotKimlik ile aynı olmalı");
        if (a.tip !== "spot" || JSON.stringify(a.secenekler) !== JSON.stringify(h.options) || dogru !== h.correct) hata(`${d.spot}: seçenek ya da cevap spotla aynı değil`);
        if (/rakibin aralığı belirliyor/.test(h.reasoning)) hata(`${d.spot}: cevap aralık varsayımına duyarlı`);
        const btnAcilis = new Set(RANGES.cash.BTN);
        if (h.heroPos === "BTN" && !btnAcilis.has(kartElAdi(h.hero))) hata(`${d.spot}: kahraman BTN açılış aralığı dışındaki bir elle (${kartElAdi(h.hero)}) açmış görünüyor`);
        const not = h.note ?? "";
        const poz = not.match(/^Pot odds alıştırması: (BTN|BB) turn'de all-in yaptı/)?.[1] ?? not.match(/^(BTN|BB) turn'de all-in yaptı/)?.[1];
        if (!poz) throw new Error(`${d.spot}: notta all-in yapan koltuk yok`);
        const m = not.match(/(?:üst çift|ikinci çift) \((10|[2-9JQKA])\) ve daha iyi her el|: (10|[2-9JQKA]) tutan eller ve daha iyi her el/);
        if (!m) throw new Error(`${d.spot}: notta hazır el eşiği yok`);
        const SIRA = "23456789TJQKA";
        const esikDeger = SIRA.indexOf((m[1] ?? m[2]).replace("10", "T"));
        const enAzKent = /iki uçlu kent çekişleri/.test(not) ? 2 : /kent çekişleri \(içten çekişler dahil\)/.test(not) ? 1 : 99;
        const flosla = /floş çekişleri/.test(not);
        const btnOnce = /açılış aralığındaki ellerden/.test(not);
        if (btnOnce !== (poz === "BTN")) throw new Error(`${d.spot}: ön eleme notla tutarsız`);
        const hero = [h.hero.slice(0, 2), h.hero.slice(2, 4)].map(cardFromString);
        const board = (h.board ?? "").match(/../g)!.map(cardFromString);
        if (board.length !== 4) throw new Error(`${d.spot}: board turn olmalı`);
        const deg = (c: number) => c >> 2;
        const kentMi = (r: Set<number>) => {
          for (let hi = 4; hi <= 12; hi++) if ([0, 1, 2, 3, 4].every((k) => r.has(hi - k))) return true;
          return [12, 0, 1, 2, 3].every((x) => r.has(x));
        };
        const kentDegerleri = (el: number[]) => {
          const hep = new Set([...el, ...board].map(deg));
          if (kentMi(hep)) return 0;
          const yalniz = new Set(board.map(deg));
          let n = 0;
          for (let r = 0; r < 13; r++) if (kentMi(new Set([...hep, r])) && !kentMi(new Set([...yalniz, r]))) n++;
          return n;
        };
        const flosCekisi = (el: number[]) => [0, 1, 2, 3].some((su) => el.some((c) => (c & 3) === su) && [...el, ...board].filter((c) => (c & 3) === su).length === 4);
        const bos = DESTE.filter((c) => !board.includes(c));
        let esik = Infinity;
        for (const c of bos) if (deg(c) === esikDeger) for (const e of bos) if (e !== c) esik = Math.min(esik, deger([c, e, ...board]));
        let puan = 0, n = 0;
        for (const [x, y] of kombinasyon(bos, 2)) {
          const v = [x, y];
          if (hero.includes(x) || hero.includes(y)) continue;
          if (btnOnce && !btnAcilis.has(elAdi(x, y))) continue;
          if (!(deger([...v, ...board]) >= esik || (flosla && flosCekisi(v)) || kentDegerleri(v) >= enAzKent)) continue;
          for (const c of bos) {
            if (hero.includes(c) || v.includes(c)) continue;
            const p = deger([...hero, ...board, c]), q = deger([...v, ...board, c]);
            puan += p > q ? 1 : p === q ? 0.5 : 0;
            n++;
          }
        }
        const eq = (puan / n) * 100;
        const callSec = h.options.find((o) => o.startsWith("Call"));
        if (!callSec) throw new Error(`${d.spot}: call seçeneği yok`);
        const call = trSayi(callSec.replace(/^[^(]*\(/, ""));
        const gereken = (call / (h.potBB + call)) * 100;
        const callDogru = h.options[h.correct].startsWith("Call");
        if (Math.abs(eq - gereken) < 3.5) hata(`${d.spot}: equity %${eq.toFixed(1)}, gereken %${gereken.toFixed(1)}; eşiğe 3,5 puandan yakın`);
        if (callDogru !== eq > gereken) hata(`${d.spot}: hesaplanan ${eq > gereken ? "call" : "fold"}, spotta ${h.options[h.correct]}`);
        break;
      }
      default:
        hata(`bilinmeyen denetim türü "${d.tur}"`);
    }
  } catch (e) {
    hata((e as Error).message);
  }
  return h;
}

export type Sonuc = { hatalar: string[]; denetlenen: number; dolu: number; alistirma: number; eksik: string[] };

/** Bütün dolu derslerin denetimi. `eksik`: board ya da kart karşılaştırması içeren ama denetimi olmayan sorular. */
export function denetle(m: Mufredat): Sonuc {
  const s: Sonuc = { hatalar: [], denetlenen: 0, dolu: 0, alistirma: 0, eksik: [] };
  for (const u of m.uniteler)
    for (const d of u.dersler) {
      if (!d.alistirmalar.length) continue;
      s.dolu++;
      for (const a of d.alistirmalar) {
        s.alistirma++;
        if (a.denetim) s.denetlenen++;
        else if (/Board:|Kim kazanır|Hangi el daha güçlü|hangi eldir/.test(a.soru)) s.eksik.push(`${d.kimlik} / ${a.kimlik}`);
        for (const m of alistirmaDenetle(a)) s.hatalar.push(`${d.kimlik} / ${a.kimlik}: ${m}`);
      }
    }
  return s;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const yol = new URL("../../src/data/mufredat.json", import.meta.url);
  const s = denetle(JSON.parse(readFileSync(yol, "utf8")));
  console.log(`${s.dolu} dolu ders, ${s.alistirma} alıştırma; ${s.denetlenen} tanesi betikle denetlendi.`);
  for (const e of s.eksik) console.log("denetimsiz kart sorusu:", e);
  for (const e of s.hatalar) console.log("HATA:", e);
  process.exit(s.hatalar.length || s.eksik.length ? 1 : 0);
}
