// Dalga 4 üreticilerinin ortak parçaları: tohumlu rastgele sayı, kart yazımı, en iyi beşli ve içerik dosyasına yazma.
// Üreticiler (outs.mts, showdown.mts) yalnızca kartları seçer; her cevap projedeki el değerlendiricisiyle
// (src/lib/poker/evaluator.ts) hesaplanır ve scripts/mufredat/denetle.mts aynı cevabı bağımsız olarak yeniden hesaplar.
import { readFileSync } from "node:fs";
import { evaluate7 } from "../../../src/lib/poker/evaluator.ts";
import { KATEGORI } from "../denetle.mts";

/** mulberry32, metin tohumdan */
export function tohumlu(tohum: string): () => number {
  let h = 2166136261;
  for (const c of tohum) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let t = h >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** n farklı kart (0..51), tohumlu */
export function kartCek(rnd: () => number, n: number): number[] {
  const deste = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(rnd() * (52 - i));
    [deste[i], deste[j]] = [deste[j], deste[i]];
  }
  return deste.slice(0, n);
}

export const deger = (c: number) => c >> 2;
export const renk = (c: number) => c & 3;
const DEGER_HARF = "23456789TJQKA";
const RENK_HARF = "shdc";
const RENK_SIMGE = "♠♥♦♣";
export const RENK_ADI = ["maça", "kupa", "karo", "sinek"];

/** Kısa yazım: "Ah" */
export const kisa = (c: number) => DEGER_HARF[deger(c)] + RENK_HARF[renk(c)];
export const kisaDizi = (k: number[]) => k.map(kisa).join("");
/** Simgeli yazım (denetim alanı): "A♥", "T♥" */
export const simge = (c: number) => DEGER_HARF[deger(c)] + RENK_SIMGE[renk(c)];
export const simgeDizi = (k: number[]) => k.map(simge).join(" ");
/** Görünen metin: "A♥", "10♥" */
export const okunur = (c: number) => (deger(c) === 8 ? "10" : DEGER_HARF[deger(c)]) + RENK_SIMGE[renk(c)];

const KAT_TABAN = 16 ** 5;
const ROYAL = 8 * KAT_TABAN + 12 * 16 ** 4;
/** Değerlendirici sayısından el çeşidi sırası (KATEGORI; royal floş 9) */
export const kategori = (v: number) => (v === ROYAL ? 9 : Math.floor(v / KAT_TABAN));
export const katAdi = (v: number) => KATEGORI[kategori(v)];
export { KATEGORI };
export const degerle = evaluate7;

/** Yedi (ya da daha az) karttan en iyi beşli; okunur sırada (önce çift/üçlü, sonra yüksekten alçağa; A-5 kentinde as sonda). */
export function enIyiBes(kartlar: number[]): { kartlar: number[]; deger: number } {
  let en: number[] = [];
  let ev = -1;
  const n = kartlar.length;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++)
        for (let d = c + 1; d < n; d++)
          for (let e = d + 1; e < n; e++) {
            const bes = [kartlar[a], kartlar[b], kartlar[c], kartlar[d], kartlar[e]];
            const v = evaluate7(bes);
            if (v > ev) [ev, en] = [v, bes];
          }
  const say = new Map<number, number>();
  for (const k of en) say.set(deger(k), (say.get(deger(k)) ?? 0) + 1);
  const teker = new Set(en.map(deger)).size === 5;
  const kentMi = [4, 8].includes(Math.floor(ev / KAT_TABAN)) || ev === ROYAL;
  const tekerlek = kentMi && teker && en.some((k) => deger(k) === 12) && en.some((k) => deger(k) === 3) && !en.some((k) => deger(k) === 11);
  const sirali = [...en].sort((x, y) => {
    const dx = tekerlek && deger(x) === 12 ? -1 : deger(x);
    const dy = tekerlek && deger(y) === 12 ? -1 : deger(y);
    return say.get(deger(y))! - say.get(deger(x))! || dy - dx || renk(x) - renk(y);
  });
  return { kartlar: sirali, deger: ev };
}

/** En iyi beşlilerin (aynı değerde birden çok olabilir) her birinde `el` kartlarından kaç tane var: olası sayıların kümesi */
export function kullanimlar(el: number[], board: number[]): Set<number> {
  const yedi = [...el, ...board];
  const en = evaluate7(yedi);
  const sonuc = new Set<number>();
  const n = yedi.length;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++)
        for (let d = c + 1; d < n; d++)
          for (let e = d + 1; e < n; e++) {
            const bes = [yedi[a], yedi[b], yedi[c], yedi[d], yedi[e]];
            if (evaluate7(bes) === en) sonuc.add(bes.filter((k) => el.includes(k)).length);
          }
  return sonuc;
}

/**
 * İçerik dosyasına (scripts/mufredat/icerik/<ünite>.json) bir ders girdisini METİN olarak yazar. Girdi varsa yerinde
 * değiştirilir, yoksa sona eklenir; dosyanın geri kalanı bayt bayt korunur (girinti genişliği, sayı yazımı, son satır).
 * `deger` null ise girdi kaldırılır.
 */
export function anahtarYaz(metin: string, anahtar: string, deger: unknown | null): string {
  const girinti = metin.match(/^\{\n( +)"/)?.[1] ?? " ";
  const isaret = `,\n${girinti}"${anahtar}": `;
  const yeni = deger === null ? "" : isaret + JSON.stringify(deger, null, girinti.length).replace(/\n/g, `\n${girinti}`);
  const bas = metin.indexOf(isaret);
  if (bas >= 0) {
    // Girdinin sonu: aynı girintideki bir sonraki üst düzey anahtar ya da dosyanın kapanışı.
    const sonraki = metin.indexOf(`,\n${girinti}"`, bas + isaret.length);
    const son = sonraki >= 0 ? sonraki : metin.search(/\n\}\n?$/);
    return metin.slice(0, bas) + yeni + metin.slice(son);
  }
  const kapanis = metin.search(/\n\}\n?$/);
  if (kapanis < 0) throw new Error(`beklenmeyen içerik dosyası sonu (${anahtar})`);
  return metin.slice(0, kapanis) + yeni + metin.slice(kapanis);
}

export const ICERIK = new URL("../icerik/", import.meta.url);
export const icerikMetni = (unite: string) => readFileSync(new URL(`${unite}.json`, ICERIK), "utf8");
