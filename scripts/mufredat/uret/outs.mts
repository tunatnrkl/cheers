// S12 · "Outs sayma: kartlarla" dersi (c8-d7). Kartlar sabit tohumla seçilir; her sorunun cevabı, görülmeyen kartların
// (52 − el − board) her biri sıradaki kart olarak eklenip projedeki değerlendiriciyle tek tek denenerek bulunur.
// scripts/mufredat/denetle.mts'teki `outs` denetimi aynı sayıyı ve geri bildirimdeki kart listesini bağımsız olarak yeniden hesaplar.
// Rakip eli hiçbir yerde yok: out, yalnızca kahramanın elini hedef el çeşidine çıkaran karttır (soru bunu açıkça söyler).
//
// Çalıştırma: node scripts/mufredat/uret/outs.mts            (icerik/c8.json'a "c8-d7" yazar)
//             node scripts/mufredat/uret/outs.mts --kontrol  (yazmaz; güncel değilse 1 ile çıkar)
// Ardından: python3 scripts/mufredat/iskelet.py
import { writeFileSync } from "node:fs";
import { KATEGORI, RENK_ADI, anahtarYaz, degerle, deger, icerikMetni, ICERIK, kartCek, kategori, kisaDizi, okunur, renk, simgeDizi, tohumlu } from "./ortak.mts";

export const TOHUM = "outs-2026-12";
export const DERS = "c8-d7";

type Tur = "flos" | "kentIki" | "gutshot" | "ciftGut" | "set" | "combo" | "comboGut" | "uclu";
type Plan = { tur: Tur; sokak: "flop" | "turn"; tip: "sayi" | "secmeli" | "dogruYanlis"; zorluk: number; yalan?: boolean };

// Sıra kolaydan zora; zorluk ders içinde azalmaz.
export const PLAN: Plan[] = [
  { tur: "flos", sokak: "flop", tip: "sayi", zorluk: 1 },
  { tur: "kentIki", sokak: "flop", tip: "sayi", zorluk: 1 },
  { tur: "gutshot", sokak: "flop", tip: "sayi", zorluk: 2 },
  { tur: "flos", sokak: "turn", tip: "dogruYanlis", zorluk: 2 },
  { tur: "set", sokak: "flop", tip: "secmeli", zorluk: 2 },
  { tur: "kentIki", sokak: "turn", tip: "sayi", zorluk: 3 },
  { tur: "ciftGut", sokak: "flop", tip: "sayi", zorluk: 3 },
  { tur: "gutshot", sokak: "turn", tip: "dogruYanlis", zorluk: 3, yalan: true },
  { tur: "combo", sokak: "flop", tip: "sayi", zorluk: 4 },
  { tur: "comboGut", sokak: "flop", tip: "secmeli", zorluk: 4 },
  { tur: "uclu", sokak: "turn", tip: "sayi", zorluk: 5 },
];

const KENT = KATEGORI.indexOf("Kent");
const FLOS = KATEGORI.indexOf("Floş");
const UCLU = KATEGORI.indexOf("Üçlü");
const PER = KATEGORI.indexOf("Per");
const HEDEF: Record<Tur, number> = { flos: FLOS, kentIki: KENT, gutshot: KENT, ciftGut: KENT, set: UCLU, combo: KENT, comboGut: KENT, uclu: UCLU };

type Analiz = { el: number[]; board: number[]; gorunmeyen: number[]; outs: number[]; hedef: number; flos: number[]; kent: number[] };

/** Görülmeyen her kartı sıradaki kart olarak dener. */
export function analiz(el: number[], board: number[], hedef: number): Analiz {
  const gorunmeyen = Array.from({ length: 52 }, (_, i) => i).filter((c) => !el.includes(c) && !board.includes(c));
  const kat = (c: number) => kategori(degerle([...el, ...board, c]));
  const outs = gorunmeyen.filter((c) => kat(c) >= hedef);
  // Bileşenler (yalnızca açıklama metni için): o kart gelince elde floş var mı, kent var mı (ikisi birden olabilir).
  const flosVar = (c: number) => [0, 1, 2, 3].some((r) => [...el, ...board, c].filter((x) => renk(x) === r).length >= 5);
  const kentGelir = (c: number) => kentVar([...el, ...board, c].map(deger));
  return { el, board, gorunmeyen, outs, hedef, flos: outs.filter(flosVar), kent: outs.filter(kentGelir) };
}

const kentVar = (degerler: number[]) => {
  const s = new Set(degerler);
  for (let hi = 4; hi <= 12; hi++) if ([0, 1, 2, 3, 4].every((k) => s.has(hi - k))) return true;
  return [12, 0, 1, 2, 3].every((r) => s.has(r));
};
/** Dört ardışık değer (iki uçlu kent çekişi) var mı: el + board değerlerinde, kahramanın en az bir kartı içinde. */
function dortArdisik(el: number[], board: number[]): boolean {
  const s = new Set([...el, ...board].map(deger));
  const e = new Set(el.map(deger));
  for (let lo = 0; lo <= 9; lo++) {
    const w = [lo, lo + 1, lo + 2, lo + 3];
    if (w.every((r) => s.has(r)) && w.some((r) => e.has(r)) && lo >= 1 && lo + 3 <= 11) return true;
  }
  return false;
}

/** Kartların bu plana uyup uymadığı. Koşullar soruyu tek anlamlı yapmak içindir; cevap her zaman `analiz`den gelir. */
function uyar(p: Plan, el: number[], board: number[]): Analiz | null {
  const hedef = HEDEF[p.tur];
  const simdi = kategori(degerle([...el, ...board]));
  if (simdi > PER) return null; // iki per ya da daha iyisi: soru dağılır
  if (new Set(board.map(deger)).size !== board.length) return null; // çiftli board yok
  const a = analiz(el, board, hedef);
  const kat = (c: number) => kategori(degerle([...el, ...board, c]));
  const kentDeg = new Set(a.kent.map(deger));
  const flosRenk = new Set(a.flos.map(renk));
  // Kenti board tek başına tamamlıyorsa soru dağılır: out kahramanın kartını kullanmalı.
  if (a.outs.some((c) => kentVar([...board, c].map(deger)))) return null;
  const elRenkli = (r: number) => el.some((c) => renk(c) === r);
  switch (p.tur) {
    case "flos":
      return simdi <= PER && a.outs.length && a.outs.every((c) => kat(c) === FLOS) && flosRenk.size === 1 && el.every((c) => renk(c) === [...flosRenk][0]) ? a : null;
    case "kentIki":
    case "gutshot":
    case "ciftGut": {
      if (!a.outs.length || !a.outs.every((c) => kat(c) === KENT)) return null;
      if (simdi !== 0 && p.tur !== "kentIki") return null;
      const iki = dortArdisik(el, board);
      if (p.tur === "kentIki") return kentDeg.size === 2 && iki ? a : null;
      if (p.tur === "gutshot") return kentDeg.size === 1 ? a : null;
      return kentDeg.size === 2 && !iki ? a : null;
    }
    case "set":
      return deger(el[0]) === deger(el[1]) && simdi === PER && a.outs.length && a.outs.every((c) => kat(c) === UCLU) && deger(el[0]) < Math.max(...board.map(deger)) ? a : null;
    case "uclu": {
      if (deger(el[0]) === deger(el[1]) || simdi !== PER) return null;
      const perDeger = el.map(deger).find((d) => board.some((b) => deger(b) === d));
      return perDeger !== undefined && a.outs.length && a.outs.every((c) => kat(c) === UCLU) ? a : null;
    }
    case "combo":
    case "comboGut": {
      if (simdi !== 0 || flosRenk.size !== 1 || !elRenkli([...flosRenk][0]) || !el.every((c) => renk(c) === [...flosRenk][0])) return null;
      const yalnizKent = a.kent.filter((c) => !a.flos.includes(c));
      if (!yalnizKent.length || !a.outs.every((c) => kat(c) >= KENT)) return null;
      const iki = dortArdisik(el, board);
      return p.tur === "combo" ? (kentDeg.size === 2 && iki ? a : null) : kentDeg.size === 1 ? a : null;
    }
  }
}

const HEDEF_YAZI: Record<number, string> = { [FLOS]: "floş", [KENT]: "kent", [UCLU]: "üçlü" };
const say = (k: number[]) => k.length;
const liste = (k: number[]) => [...k].sort((x, y) => deger(x) - deger(y) || renk(x) - renk(y)).map(okunur).join(", ");

function soruMetni(p: Plan, a: Analiz, iddia?: number): string {
  const sokak = p.sokak === "flop" ? "Flop açıldı." : "Turn açıldı.";
  const hedef = p.tur === "combo" || p.tur === "comboGut" ? "en az kent (kent, floş ya da daha güçlü bir el)" : `${HEDEF_YAZI[a.hedef]} (ya da daha güçlü bir el)`;
  if (p.tip === "dogruYanlis") return `${sokak} Sıradaki kartta elini ${hedef} yapan ${iddia} kart var.`;
  return `${sokak} Sıradaki kartta elini ${hedef} yapan kaç kart var?`;
}

function nedenMetni(p: Plan, a: Analiz): string {
  const n = say(a.gorunmeyen);
  const bas = `Görmediğin ${n} kart tek tek denendi (52 − ${a.el.length + a.board.length}).`;
  if (p.tur === "combo" || p.tur === "comboGut") {
    const ortak = a.flos.filter((c) => a.kent.includes(c));
    return `${bas} Floş yapan ${say(a.flos)}, kent yapan ${say(a.kent)} kart var; ${say(ortak)} kart ikisini birden yapar ve bir kez sayılır: ${say(a.flos)} + ${say(a.kent)} − ${say(ortak)} = ${say(a.outs)}. Elini en az kent yapan kartlar: ${liste(a.outs)}.`;
  }
  if (p.tur === "flos") {
    const r = renk(a.outs[0]);
    const gorunen = [...a.el, ...a.board].filter((c) => renk(c) === r).length;
    return `${bas} Görünen ${RENK_ADI[r]} kartı ${gorunen}; 13 − ${gorunen} = ${say(a.outs)}. Floş yapan kartlar: ${liste(a.outs)}.`;
  }
  return `${bas} Elini ${HEDEF_YAZI[a.hedef]} yapan ${say(a.outs)} kart var: ${liste(a.outs)}.`;
}

function yanilgiMetni(p: Plan, a: Analiz): string {
  switch (p.tur) {
    case "flos":
      return `Görünen ${RENK_ADI[renk(a.outs[0])]} kartlarını (elindekileri ve board'dakileri) düşmeden 13 kartın hepsini saymak.`;
    case "kentIki":
      return "Kenti tamamlayan iki değerden yalnızca birini saymak ya da her değerden dört kart olduğunu unutmak.";
    case "gutshot":
      return "İçten kent çekişini iki uçlu sanmak: bu kenti yalnızca tek bir değer tamamlar.";
    case "ciftGut":
      return "İki ayrı boşluğu görmeyip yalnızca bir değeri saymak.";
    case "set":
      return "Board'daki kartlarla per yapan kartları da out saymak: onlar elini üçlü yapmaz.";
    case "uclu":
      return "Elindeki diğer kartla per yapan kartları da saymak: onlar elini iki per yapar, üçlü değil.";
    default:
      return "Floş ve kent outs'larını ayrı ayrı toplayıp hem floş hem kent yapan kartları iki kez saymak.";
  }
}

/** Seçmeli soruda tuzak seçenekler: tipik yanılgının verdiği sayılar (her biri hesaplanır, doğru cevaptan farklı olmalı). */
function tuzaklar(p: Plan, a: Analiz): number[] {
  if (p.tur === "set") {
    // Board kartlarıyla per yapan kartlar da sayılırsa; dördünü de saymak
    const boardPer = a.gorunmeyen.filter((c) => a.board.some((b) => deger(b) === deger(c))).length;
    return [say(a.outs) + boardPer, 4];
  }
  // combo: ortak kartları iki kez saymak (floş + kent); yalnızca floş; yalnızca kent
  return [say(a.flos) + say(a.kent), say(a.flos), say(a.kent)];
}

export type Alistirma = Record<string, unknown>;

/** Dersin alıştırmaları; deterministik. */
export function alistirmalar(tohum = TOHUM): Alistirma[] {
  const rnd = tohumlu(tohum);
  const kullanilan = new Set<string>();
  return PLAN.map((p, i) => {
    let a: Analiz | null = null;
    for (let deneme = 0; deneme < 2_000_000 && !a; deneme++) {
      const k = kartCek(rnd, p.sokak === "flop" ? 5 : 6);
      const el = k.slice(0, 2).sort((x, y) => deger(y) - deger(x) || renk(x) - renk(y));
      const board = k.slice(2);
      if (kullanilan.has(kisaDizi(el))) continue;
      a = uyar(p, el, board);
    }
    if (!a) throw new Error(`plan ${i + 1} (${p.tur}) için kart bulunamadı`);
    kullanilan.add(kisaDizi(a.el));
    const r = say(a.outs);
    const ortak = {
      kimlik: `a${i + 1}`,
      zorluk: p.zorluk,
      kartlar: { el: kisaDizi(a.el), board: kisaDizi(a.board) },
    };
    const denetim = { tur: "outs", el: simgeDizi(a.el), board: simgeDizi(a.board), hedef: KATEGORI[a.hedef], liste: true };
    const metin = { neden: nedenMetni(p, a), yanilgi: yanilgiMetni(p, a), dogrulamaGerekli: false };
    if (p.tip === "sayi") return { ...ortak, tip: "sayi", soru: soruMetni(p, a), dogru: r, tolerans: 0, birim: "out", ...metin, denetim };
    if (p.tip === "dogruYanlis") {
      // yalan: gutshot'ı iki uçlu sanmanın verdiği sayı (her değerden 4 kart, iki değer)
      const iddia = p.yalan ? new Set(a.outs.map(deger)).size * 8 : r;
      if (p.yalan && iddia === r) throw new Error("yanlış iddia doğru cevaba eşit");
      return { ...ortak, tip: "dogruYanlis", soru: soruMetni(p, a, iddia), dogru: iddia === r, ...metin, denetim: { ...denetim, iddia } };
    }
    const secenek = [...new Set([r, ...tuzaklar(p, a)])].sort((x, y) => x - y);
    if (secenek.length < 3) throw new Error(`plan ${i + 1}: yeterli farklı seçenek yok`);
    return { ...ortak, tip: "secmeli", soru: soruMetni(p, a), secenekler: secenek.map((x) => `${x} kart`), dogru: secenek.indexOf(r), ...metin, denetim };
  });
}

export const ANLATIM = [
  "Bu derste kartlar masadaki gibi çizilir: üstte kendi elin, altta board. Her soru hedef el çeşidini açıkça söyler; örneğin “elini floş ya da daha güçlü bir el yapan kaç kart var?” Out, görmediğin ve sıradaki kart olarak geldiğinde elini bu hedefe çıkaran karttır. Rakiplerin kartlarını bilmediğin için onlar da görmediğin kartların içinde sayılır.",
  "Saymanın en güvenli yolu: önce hedefi tamamlayan rengi ya da değerleri bul, sonra elinde ve board'da zaten görünen kartları düş. Hem floş hem kent çekişin varsa iki sayıyı toplamadan önce ikisini birden yapan kartları bir kez say. Board'daki bir kartla per yapan kart elini üçlü yapmaz; onu da sayma.",
  "Cevaptan sonra geri bildirimde tamamlayan kartların listesi yazar; kendi saydıklarınla karşılaştır. Burada yalnızca kendi elinin hedefe ulaşıp ulaşmadığı sayılır. Bir out'un rakibe daha iyi bir el verip vermediğini (kirli out) masada bilemezsin.",
];
export const TERIMLER = ["Outs", "Floş çekişi", "Çift uçlu kent çekişi (OESD)", "Gutshot", "Combo draw"];

export const ders = () => ({ anlatim: ANLATIM, terimler: TERIMLER, alistirmalar: alistirmalar() });

if (import.meta.url === `file://${process.argv[1]}`) {
  const eski = icerikMetni("c8");
  const yeni = anahtarYaz(eski, DERS, ders());
  if (process.argv.includes("--kontrol")) {
    if (eski !== yeni) console.log("güncel değil: scripts/mufredat/icerik/c8.json");
    process.exit(eski === yeni ? 0 : 1);
  }
  if (eski !== yeni) writeFileSync(new URL("c8.json", ICERIK), yeni);
  console.log(`${DERS}: ${PLAN.length} alıştırma${eski === yeni ? " (değişiklik yok)" : " yazıldı"}. Sonra: python3 scripts/mufredat/iskelet.py`);
}
