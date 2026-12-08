// Önceki sürümün alıştırma masası kayıtları (pd-cevaplar, pd-kayitli). Masa kaldırıldı, ama
// veri kaybolmaz: anahtarlar yalnızca OKUNUR, hiçbir zaman yazılmaz ya da silinmez. Profilde
// "Eski alıştırma verini indir (JSON)" bağlantısı bu modülle çalışır.

export const ESKI_ANAHTARLAR = ["pd-cevaplar", "pd-kayitli"] as const;

/** localStorage'ın yalnızca okuma yüzü; testlerde sahte depo verilebilir. */
export type Okuyucu = { getItem(anahtar: string): string | null };

export type EskiVeri = { "pd-cevaplar": unknown; "pd-kayitli": unknown };

/** Bozuk JSON'u ham metin olarak korur: kullanıcının verisi atılmaz. */
function coz(ham: string): unknown {
  try {
    return JSON.parse(ham);
  } catch {
    return ham;
  }
}

/**
 * Eski anahtarlardan en az biri doluysa ikisini tek nesnede döndürür; ikisi de yoksa ya da boşsa null.
 * Depoya erişilemezse (gizli sekme, engelli depolama) de null; asla hata fırlatmaz.
 */
export function eskiVeriOku(depo: Okuyucu | null | undefined): EskiVeri | null {
  if (!depo) return null;
  const ham: Record<string, string | null> = {};
  for (const a of ESKI_ANAHTARLAR) {
    try {
      ham[a] = depo.getItem(a);
    } catch {
      ham[a] = null;
    }
  }
  const dolu = (v: string | null) => v !== null && v.trim() !== "" && v.trim() !== "[]";
  if (!ESKI_ANAHTARLAR.some((a) => dolu(ham[a]))) return null;
  return {
    "pd-cevaplar": ham["pd-cevaplar"] === null ? null : coz(ham["pd-cevaplar"]),
    "pd-kayitli": ham["pd-kayitli"] === null ? null : coz(ham["pd-kayitli"]),
  };
}

/** İndirilecek dosyanın içeriği. */
export function eskiVeriDosyasi(v: EskiVeri, simdi: Date): string {
  return JSON.stringify({ aciklama: "Cheers önceki sürüm alıştırma kayıtları", indirildi: simdi.toISOString(), ...v }, null, 2);
}
