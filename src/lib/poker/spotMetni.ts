// Bir spotun düz metin özeti. Rakip eli sızıntı testi (ONAY-AJANI.md, değişmez) bu metni denetler:
// cevap verilmeden önce rakip kartı, önerilen hamle ya da gerekçe içermez.
// Kaynak: eski koç bağlamı (src/lib/server/ai.ts), koç silinince buraya taşındı.
import { GAMES, STREETS, type Hand } from "@/data/hands";
import { describeSeq, fmt, replay } from "./replay";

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
