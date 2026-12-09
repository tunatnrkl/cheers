// Bir spotun düz metin özeti. Rakip eli sızıntı testi (ONAY-AJANI.md, değişmez) bu metni denetler:
// cevap verilmeden önce rakip kartı, önerilen hamle ya da gerekçe içermez.
// Kaynak: eski koç bağlamı (src/lib/server/ai.ts), koç silinince buraya taşındı.
import { GAMES, STREETS, type Hand } from "@/data/hands";
import { describeSeq, fmt, replay, type Entry, type Replay } from "./replay";

export function describeHand(h: Hand, reveal: boolean): string {
  const r = replay(h);
  const lines = [
    `El: ${h.title} (${GAMES[h.game]}, ${STREETS[h.street]})`,
    h.note ? `Durum: ${h.note}` : null,
    `Kahraman: ${h.heroPos}, kartlar ${h.hero}, efektif stack ${h.stackBB} BB${h.ante ? `, toplam ante ${h.ante} BB` : ""}`,
    h.board ? `Board: ${h.board}` : null,
    `Aksiyonlar: ${describeSeq(r)}`,
    `Karar anı: pot ${fmt(r.pot)} BB${r.toCall > 0 ? `, görmek için ${fmt(r.toCall)} BB` : ""}`,
    `Seçenekler: ${h.options.join(" | ")}`,
  ];
  if (reveal) {
    lines.push(`Önerilen hamle: ${h.options[h.correct]}`, `Gerekçe: ${h.reasoning}`);
  }
  return lines.filter(Boolean).join("\n");
}

// ───────────── S15 · Spot masasının metin özeti ─────────────
// Masanın altında görünen ve masa kapsayıcısının `aria-label`'ı olan tek metin. Yalnızca `replay()` çıktısı,
// kahramanın koltuğu ve kendi kartları kullanılır; rakip kartı alanı okunmaz.

const RENK_SIMGE: Record<string, string> = { s: "♠", h: "♥", d: "♦", c: "♣" };
/** "Kh9h3c" → "K♥ 9♥ 3♣" (10 için "10") */
export function kartMetni(s: string): string {
  return (s.replace(/\s+/g, "").match(/../g) ?? []).map((k) => (k[0] === "T" ? "10" : k[0]) + (RENK_SIMGE[k[1]] ?? k[1])).join(" ");
}

/** Koltukta olmak: "Sen CO'dasın" (kısaltmanın okunuşuna göre ünlü uyumu: "si-o" → a, diğerleri e) */
const KONUM: Record<string, string> = {
  UTG: "UTG'desin",
  HJ: "HJ'desin",
  CO: "CO'dasın",
  BTN: "BTN'desin",
  SB: "SB'desin",
  BB: "BB'desin",
};
const SOKAK: Record<string, string> = { flop: "Flop", turn: "Turn", river: "River" };

/** "UTG, HJ ve CO" */
function liste(x: string[]): string {
  return x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} ve ${x[x.length - 1]}`;
}

type Eylem = Extract<Entry, { kind: "act" }>;

/** Tek oyuncunun eylemi; `sen` doğruysa ikinci tekil şahıs ("call ettin"). */
function eylemMetni(e: Eylem, acilis: boolean, sen: boolean): string {
  const ek = sen ? "tin" : "ti";
  const tutar = e.amount !== undefined ? fmt(e.amount) : "";
  switch (e.act) {
    case "fold":
    case "check":
    case "call":
    case "limp":
      return `${e.act} et${ek}`;
    case "raise":
      return acilis ? `${tutar} BB aç${sen ? "tın" : "tı"}` : `${tutar} BB'ye raise et${ek}`;
    case "bet":
      return `${tutar} BB bet et${ek}`;
    case "allin":
      return `all-in yap${sen ? "tın" : "tı"} (${tutar} BB)`;
  }
}

export function spotOzeti(h: Pick<Hand, "heroPos" | "hero">, r: Replay): string {
  const cumleler: string[] = [];
  // Sokak başlığı + o sokaktaki eylemler
  let baslik = "Preflop";
  let parcalar: string[] = [];
  let grup: { kisiler: string[]; fiil: string } | null = null;
  let preflopAcildi = false;
  let sadeceFold = true;
  let preflopEylemVar = false;
  const grubuKapat = () => {
    if (grup) parcalar.push(`${liste(grup.kisiler)} ${grup.fiil}`);
    grup = null;
  };
  const sokagiKapat = () => {
    grubuKapat();
    if (baslik === "Preflop" && preflopEylemVar && sadeceFold && r.street === "preflop") cumleler.push("Preflop: herkes sana kadar fold etti.");
    else if (parcalar.length) cumleler.push(`${baslik}: ${parcalar.join("; ")}.`);
    else cumleler.push(`${baslik}.`);
    parcalar = [];
  };
  for (const e of r.entries) {
    if (e.kind === "street") {
      sokagiKapat();
      baslik = `${SOKAK[e.street]} ${kartMetni(e.cards)} (pot ${fmt(e.pot)} BB)`;
      continue;
    }
    const sen = e.pos === h.heroPos;
    const acilis = baslik === "Preflop" && e.act === "raise" && !preflopAcildi && !oncekiLimp(r.entries, e);
    if (baslik === "Preflop") {
      preflopEylemVar = true;
      if (e.act !== "fold") sadeceFold = false;
      if (e.act === "raise" || e.act === "allin") preflopAcildi = true;
    }
    const fiil = eylemMetni(e, acilis, sen);
    // Tutarsız ve kahramana ait olmayan eylemler aynı fiille art arda gelirse birleştirilir: "UTG ve HJ fold etti".
    const birlesir = !sen && e.amount === undefined && ["fold", "check"].includes(e.act);
    if (birlesir && grup && grup.fiil === fiil) grup.kisiler.push(e.pos);
    else {
      grubuKapat();
      if (birlesir) grup = { kisiler: [e.pos], fiil };
      else parcalar.push(`${sen ? "sen" : e.pos} ${fiil}`);
    }
  }
  sokagiKapat();
  // Preflop'ta kimse konuşmadıysa ("Preflop.") ilk konuşan kahramandır.
  if (cumleler[0] === "Preflop.") cumleler[0] = "Preflop: ilk konuşan sensin.";
  cumleler.push(`Sen ${KONUM[h.heroPos] ?? h.heroPos}, kartların ${kartMetni(h.hero)}.`);
  cumleler.push(`Pot ${fmt(r.pot)} BB${r.toCall > 0 ? `, call için ${fmt(r.toCall)} BB` : ""}. Sıra sende.`);
  return cumleler.join(" ");
}

function oncekiLimp(entries: Entry[], e: Eylem): boolean {
  for (const x of entries) {
    if (x === e || x.kind === "street") return false;
    if (x.act === "limp") return true;
  }
  return false;
}
