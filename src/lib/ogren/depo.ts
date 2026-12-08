"use client";

// Öğrenme yolu deposu: ilerlemeyi localStorage'da sürümlü anahtarda tutar (hesap gerekmez).
// Anahtar "cheers:ogren:v2". v2 yoksa (ya da bozuksa) "cheers:ogren:v1" yalnızca OKUNUR ve v2'ye
// çevrilir; v1'e ve eski pd-… anahtarlarına hiçbir koşulda yazılmaz, silinmez. Bozuk v2 kaydı
// ":yedek" anahtarına kopyalanır. Bütün kurallar ilerleme.ts'teki saf fonksiyonlardadır.
import { useEffect, useState } from "react";
import { ANAHTAR, type Durum, bosDurum, depoYukle } from "./ilerleme";

export type DepoDurumu = {
  hazir: boolean;
  durum: Durum;
  /** Kayıt okunamadı, yedeklenip sıfırlandı */
  bozukNot: boolean;
  /** Tarayıcı depoya yazmaya izin vermiyor (gizli sekme, dolu depo) */
  yazilamadi: boolean;
};

/** Depoya erişim (test için dışarıdan verilebilir). */
export type DepoErisimi = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type Depo = { s: DepoDurumu; dinleyenler: Set<() => void>; yuklendi: boolean };
const depolar = new Map<string, Depo>();
const SUNUCU: DepoDurumu = { hazir: false, durum: bosDurum(), bozukNot: false, yazilamadi: false };

/** v2 anahtarının geçiş kaynağı olan v1 anahtarı ("cheers:ogren:v2:ornek" → "cheers:ogren:v1:ornek"). */
export const eskiAnahtar = (anahtar: string): string => anahtar.replace(/^cheers:ogren:v2/, "cheers:ogren:v1");

function depo(anahtar: string): Depo {
  let d = depolar.get(anahtar);
  if (!d) depolar.set(anahtar, (d = { s: SUNUCU, dinleyenler: new Set(), yuklendi: false }));
  return d;
}

function yay(d: Depo, yama: Partial<DepoDurumu>) {
  d.s = { ...d.s, ...yama };
  d.dinleyenler.forEach((l) => l());
}

function erisim(): DepoErisimi | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Depodan okur. v1 anahtarı için yalnızca getItem çağrılır. Yazılan tek şey, v2 okunamadığında
 * ham v2 metninin ":yedek" kopyası ve bozuk v2'nin kaldırılmasıdır.
 */
export function depodanYukle(st: DepoErisimi | null, anahtar: string): { durum: Durum; bozukNot: boolean } {
  let v2: string | null = null;
  let v1: string | null = null;
  try {
    v2 = st?.getItem(anahtar) ?? null;
  } catch {}
  try {
    v1 = st?.getItem(eskiAnahtar(anahtar)) ?? null;
  } catch {}
  const y = depoYukle(v2, v1);
  if (y.yedekle && v2 !== null && st) {
    try {
      st.setItem(`${anahtar}:yedek`, v2);
      st.removeItem(anahtar);
    } catch {}
  }
  return { durum: y.durum, bozukNot: y.not };
}

function yukle(anahtar: string) {
  const d = depo(anahtar);
  const { durum, bozukNot } = depodanYukle(erisim(), anahtar);
  d.yuklendi = true;
  yay(d, { hazir: true, durum, bozukNot });
}

export function useOgren(anahtar: string = ANAHTAR): DepoDurumu {
  const d = depo(anahtar);
  // Sunucuda ve ilk istemci çiziminde "hazır değil"; abonelik kurulduktan SONRA yüklenir,
  // böylece yükleme bildirimi hiçbir koşulda kaçmaz.
  const [s, setS] = useState<DepoDurumu>(SUNUCU);
  useEffect(() => {
    const guncel = () => setS(d.s);
    d.dinleyenler.add(guncel);
    if (!d.yuklendi) yukle(anahtar);
    guncel();
    // Başka sekmede yapılan değişiklik bu sekmeye de yansır.
    const dinle = (e: StorageEvent) => {
      if (e.key === anahtar || e.key === null) yukle(anahtar);
    };
    window.addEventListener("storage", dinle);
    return () => {
      d.dinleyenler.delete(guncel);
      window.removeEventListener("storage", dinle);
    };
  }, [anahtar, d]);
  return s;
}

/** Durumu günceller ve kaydeder (yalnızca v2 anahtarına). Güncelleyici saf olmalıdır. Yeni durumu döndürür. */
export function ogrenGuncelle(anahtar: string, guncelle: (d: Durum) => Durum): Durum {
  const d = depo(anahtar);
  if (!d.yuklendi) yukle(anahtar);
  const yeni = guncelle(d.s.durum);
  if (yeni === d.s.durum) return yeni;
  yay(d, { durum: yeni, yazilamadi: !yaz(anahtar, yeni) });
  return yeni;
}

function yaz(anahtar: string, durum: Durum): boolean {
  try {
    window.localStorage.setItem(anahtar, JSON.stringify(durum));
    return true;
  } catch {
    return false;
  }
}

/**
 * Sıfırlama: v2'ye boş durum YAZILIR (silinmez). Silinseydi bir sonraki açılışta v1'den yeniden
 * geçiş yapılır ve sıfırlanan ilerleme geri gelirdi. v1'e dokunulmaz.
 */
export function ogrenSifirla(anahtar: string) {
  const d = depo(anahtar);
  const bos = bosDurum();
  d.yuklendi = true;
  yay(d, { hazir: true, durum: bos, bozukNot: false, yazilamadi: !yaz(anahtar, bos) });
}

export function bozukNotuKapat(anahtar: string) {
  yay(depo(anahtar), { bozukNot: false });
}
