// Ders ekranının klavye kısayolları (S14; iskelet "klavye" bölümü). Karar saf fonksiyondadır:
// tarayıcı olayı burada sade bir tanıma çevrilip sınanır, DOM'a dokunan kısım DersEkrani'ndedir.

/** Tuşa basıldığında odakta olan öğenin tanımı. */
export type KisayolHedefi = {
  /** Etiket adı, büyük harfle ("INPUT", "BUTTON", "H2" …) */
  etiket: string;
  /** input'un türü ("text", "radio" …) */
  tur?: string;
  /** Öğe bir düğme, bağlantı, açılır başlık ya da matris hücresi içinde mi (kendi Enter davranışı var) */
  etkilesimli: boolean;
  /** contenteditable */
  duzenlenebilir?: boolean;
};

export type KisayolOlayi = { tus: string; ctrl?: boolean; meta?: boolean; alt?: boolean; hedef: KisayolHedefi | null };

/** sec: o sıradaki seçeneği seç (0'dan); ana: ana düğmeye bas (BAŞLA, KONTROL ET, DEVAM). */
export type KisayolKarari = { tur: "sec"; sira: number } | { tur: "ana" } | null;

/** Odak bir yazı alanında mı (rakamlar ve Enter alana aittir). Seçenek düğmeleri (radio) yazı alanı değildir. */
export function yaziAlaniMi(h: KisayolHedefi | null): boolean {
  if (!h) return false;
  if (h.duzenlenebilir || h.etiket === "TEXTAREA" || h.etiket === "SELECT") return true;
  return h.etiket === "INPUT" && h.tur !== "radio" && h.tur !== "checkbox";
}

/**
 * Kısayol kararı.
 * - Çıkış onayı açıkken (`kapali`) ya da Ctrl/Cmd/Alt basılıyken hiçbir şey yapılmaz.
 * - 1–9: odak yazı alanında değilse o sıradaki seçenek (doğru/yanlışta 1 = Doğru, 2 = Yanlış).
 * - Enter: odak yazı alanında ya da kendi Enter davranışı olan bir öğedeyse tarayıcıya bırakılır
 *   (yazı alanında Enter formu gönderir, düğme kendine basar); değilse ana düğme.
 */
export function kisayolKarari(o: KisayolOlayi, kapali = false): KisayolKarari {
  if (kapali || o.ctrl || o.meta || o.alt) return null;
  const yazi = yaziAlaniMi(o.hedef);
  if (/^[1-9]$/.test(o.tus)) return yazi ? null : { tur: "sec", sira: Number(o.tus) - 1 };
  if (o.tus === "Enter") {
    if (yazi || o.hedef?.etkilesimli) return null;
    return { tur: "ana" };
  }
  return null;
}
