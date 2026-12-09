// Öğrenme yolu ilerlemesi: ders durumu (kilit yok), ustalık, XP, günlük seri, seviye ve
// yerleştirme, hata defteri (S7), 1–3–7 tekrar zamanı (S8), mola notu, içe/dışa aktarma. Hepsi saf fonksiyon; saat dışarıdan
// verilir (test edilebilir).
// Kayıt: localStorage "cheers:ogren:v2" (bkz. depo.ts). v2 yoksa "cheers:ogren:v1" yalnızca
// okunur ve v2'ye çevrilir; v1'e ve eski pd-… anahtarlarına asla yazılmaz.
//
// Sabit kurallar (KARARLAR.md, karar 4): doğru cevap 10 XP, ders bitirme 20 XP.
// Rastgele ödül, çarpan, can, rozet yok. Seri koparsa yalnızca sayaç sıfırdan başlar.
import type { Alistirma, Ders } from "@/lib/mufredat/tipler";
import {
  type Dizin,
  type PistKimlik,
  etkinOnkosul,
  icerikVar,
  pistDersleri,
  pistUniteleri,
  tekrarHavuzu,
} from "./yol";

export const SURUM = 2;
export const ANAHTAR = "cheers:ogren:v2";
/** Dalga 1 ve öncesinin anahtarı: yalnızca okunur (geçiş kaynağı), hiç yazılmaz ve silinmez. */
export const ESKI_ANAHTAR = "cheers:ogren:v1";
/** Hata defterinin üst sınırı (S7): dolunca en eski kayıt düşer. */
export const HATA_SINIRI = 60;
/** "Hatalarım" oturumunda en fazla soru (S7/2). */
export const HATA_OTURUM = 10;
/** Hatalarım oturumunun sahte ders kimliği (müfredatta yok; ders kaydı açılmaz). */
export const HATA_KIMLIK = "_hata";
/**
 * Tekrar aralıkları (S8): kutu k'deki dersin bir sonraki vadesi ARALIK[k] gün sonradır.
 * Kutu 0 → 1 gün, 1 → 3, 2 → 7, 3 → 21; en üst kutu (4) 21 günde kalır.
 */
export const ARALIK = [1, 3, 7, 21, 21] as const;
export const KUTU_EN_FAZLA = ARALIK.length - 1;
/** Ana ekrandaki "Tekrar zamanı" kartında en fazla ders. */
export const TEKRAR_KART = 2;
/** Mola notu: aynı oturumda bu kadar ders bitince ya da oturum bu kadar dakika sürünce. */
export const MOLA_DERS = 4;
export const MOLA_DK = 25;
/** Bu kadar dakika etkinlik olmazsa yeni oturum başlar. */
export const OTURUM_ARA_DK = 30;
export const XP_DOGRU = 10;
export const XP_DERS = 20;
/** Aralıklı tekrar oturumundaki en fazla soru. */
export const TEKRAR_SORU = 6;
const SONUC_SINIRI = 40;
const GUN_MS = 86_400_000;

/** d: doğru, k: kabul edilebilir (hata sayılmaz, doğru da sayılmaz), y: yanlış */
export type Sonuc = "d" | "k" | "y";

export type DersKaydi = {
  /** İlk başlama anı (ISO) */
  basla?: string;
  /** İlk tamamlanma anı (ISO) */
  tamam?: string;
  /** Eski sürümde seviye testiyle geçildiyse true (yalnızca bilgi; kilit kalktı) */
  testle?: boolean;
  /** Son görülme anı (ISO) */
  son?: string;
  /** İlk denemelerin sonuçları, eskiden yeniye (en fazla 40) */
  sonuclar: Sonuc[];
  /** Son seferinde yanlış cevaplanan alıştırma kimlikleri */
  yanlis: string[];
  /** Bitirilen oturum sayısı */
  tur: number;
};

export type Durum = {
  surum: typeof SURUM;
  xp: number;
  /** Günlük hedef: gün başına ders (1–5) */
  hedef: number;
  seri: { gun: string | null; sayi: number };
  bugun: { gun: string; ders: number; xp: number };
  /** Aralıklı tekrarın en son yapıldığı gün */
  sonTekrar: string | null;
  dersler: Record<string, DersKaydi>;
  /** İlk kurulum (karşılama → pist → seviye → hedef) bitti mi */
  kurulum: { tamam: boolean };
  /** Pist başına seçilen seviye (1–10). null: seçilmedi, yol ilk üniteden başlar. */
  seviye: Record<PistKimlik, number | null>;
  /** Hata defteri (S7): ders, alıştırma, gün. İlk denemede yanlış cevaplanan sorular. */
  hata: HataKaydi[];
  /**
   * Aralıklı tekrar kutuları (S8): kutu 0–4 ve vade günü. Kaydı olmayan tamam ders kutu 0
   * sayılır (bkz. tekrarKaydi): Dalga 2 döneminde bitirilen dersler de tekrara girer.
   */
  tekrar: Record<string, TekrarKaydi>;
  /** Mola notu için oturum sayacı */
  oturum: OturumSayaci | null;
};

export type HataKaydi = { d: string; a: string; g: string };
export type TekrarKaydi = { kutu: number; vade: string };
export type OturumSayaci = { gun: string; basla: string; son: string; ders: number };

/** Kilit yok: "gecildi" seviyenin başlangıç ünitesinden önceki, bitmemiş derslerdir; açılır. */
export type DersDurumu = "yakinda" | "acik" | "devam" | "gecildi" | "tamam" | "usta";

// ───────────── Gün (yerel saat) ─────────────
const iki = (n: number) => String(n).padStart(2, "0");

/** Yerel saate göre gün anahtarı: "2026-11-12". Gün sınırı kullanıcının gece yarısıdır. */
export function gunAnahtari(d: Date): string {
  return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
}

function gunTarihi(anahtar: string): Date {
  const [y, a, g] = anahtar.split("-").map(Number);
  return new Date(y, a - 1, g);
}

export function oncekiGun(anahtar: string): string {
  const d = gunTarihi(anahtar);
  return gunAnahtari(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
}

/** Gün anahtarına n takvim günü ekler (yerel; yaz saati geçişinden etkilenmez). */
export function gunEkle(anahtar: string, n: number): string {
  const d = gunTarihi(anahtar);
  return gunAnahtari(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

/** İki an arasındaki takvim günü farkı (yerel). */
export function gunFarki(once: Date, sonra: Date): number {
  return Math.round((gunTarihi(gunAnahtari(sonra)).getTime() - gunTarihi(gunAnahtari(once)).getTime()) / GUN_MS);
}

// ───────────── Durum: boş, şema denetimi, aktarma ─────────────
export function bosDurum(): Durum {
  return {
    surum: SURUM,
    xp: 0,
    hedef: 1,
    seri: { gun: null, sayi: 0 },
    bugun: { gun: "", ders: 0, xp: 0 },
    sonTekrar: null,
    dersler: {},
    kurulum: { tamam: false },
    seviye: { cash: null, turnuva: null },
    hata: [],
    tekrar: {},
    oturum: null,
  };
}

const bosKayit = (): DersKaydi => ({ sonuclar: [], yanlis: [], tur: 0 });

/**
 * v1 → v2 (03-plan S6 şeması). Girdi denetlenmemiş ham v1 nesnesidir; dersler, xp, seri, bugün,
 * hedef ve sonTekrar aynen taşınır, alan denetimi v2 çözümünde yapılır. Yeni alanlar:
 * - kurulum.tamam: herhangi bir ders tamamsa true (kayıtlı kullanıcı karşılamayı görmez);
 * - seviye: null (başlangıç ilk ünite, yani eski davranış);
 * - hata: v1 `yanlis` listelerinden, dersin son görülme gününe göre en yeni 60;
 * - tekrar: tamam dersler kutu 0, vade son görülme (yoksa tamamlanma) + 1 gün.
 */
function v1denV2(eski: Record<string, unknown>): Record<string, unknown> {
  const dersler = nesne(eski.dersler) ? eski.dersler : {};
  const kayitlar = Object.entries(dersler).filter((x): x is [string, Record<string, unknown>] => nesne(x[1]));
  const gunu = (r: Record<string, unknown>): string | null => {
    const an = anMi(r.son) ? r.son : anMi(r.tamam) ? r.tamam : null;
    return an ? gunAnahtari(new Date(an)) : null;
  };
  const hata: (HataKaydi & { t: number })[] = [];
  const tekrar: Record<string, { kutu: number; vade: string }> = {};
  for (const [k, r] of kayitlar) {
    const g = gunu(r);
    if (Array.isArray(r.yanlis) && g) {
      const t = Date.parse((anMi(r.son) ? r.son : r.tamam) as string);
      for (const a of r.yanlis) if (typeof a === "string" && a.length <= 40) hata.push({ d: k, a, g, t });
    }
    if (anMi(r.tamam) && g) {
      const d = gunTarihi(g);
      tekrar[k] = { kutu: 0, vade: gunAnahtari(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) };
    }
  }
  // En yeni önce; aynı anda görülenler kayıt sırasını korur (sort kararlı).
  hata.sort((a, b) => b.t - a.t);
  return {
    ...eski,
    surum: 2,
    kurulum: { tamam: kayitlar.some(([, r]) => anMi(r.tamam)) },
    seviye: { cash: null, turnuva: null },
    hata: hata.slice(0, HATA_SINIRI).map(({ d, a, g }) => ({ d, a, g })),
    tekrar,
    oturum: null,
  };
}

/** Sürüm geçişleri: anahtar eski sürüm, değer bir sonraki sürüme çeviren fonksiyon. */
const GECISLER: Record<number, (eski: Record<string, unknown>) => Record<string, unknown>> = { 1: v1denV2 };

const nesne = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const sayma = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 1e9;
const GUN_RE = /^\d{4}-\d{2}-\d{2}$/;
const gunMu = (v: unknown): v is string => typeof v === "string" && GUN_RE.test(v);
const anMi = (v: unknown): v is string => typeof v === "string" && v.length <= 40 && !Number.isNaN(Date.parse(v));

/**
 * Ham veriyi (JSON'dan çözülmüş) denetler. Eksik alanlar varsayılanla dolar;
 * türü yanlış alan ya da tanınmayan sürüm hata döner. Asla istisna fırlatmaz.
 */
export function durumCoz(ham: unknown): { durum: Durum } | { hata: string } {
  try {
    if (!nesne(ham)) return { hata: "Kayıt bir nesne değil." };
    let v = ham;
    if (!sayma(v.surum) || v.surum < 1) return { hata: "Sürüm numarası yok." };
    if (v.surum > SURUM) return { hata: "Bu kayıt sitenin daha yeni bir sürümünden." };
    for (let s = v.surum as number; s < SURUM; s++) {
      const gec = GECISLER[s];
      if (!gec) return { hata: `Sürüm ${s} için geçiş tanımlı değil.` };
      v = gec(v);
    }
    const d = bosDurum();
    if (v.xp !== undefined) {
      if (!sayma(v.xp)) return { hata: "XP değeri geçersiz." };
      d.xp = v.xp;
    }
    if (v.hedef !== undefined) {
      if (!sayma(v.hedef) || v.hedef < 1 || v.hedef > 5) return { hata: "Günlük hedef geçersiz." };
      d.hedef = v.hedef;
    }
    if (v.seri !== undefined) {
      const s = v.seri;
      if (!nesne(s) || !(s.gun === null || gunMu(s.gun)) || !sayma(s.sayi)) return { hata: "Seri kaydı geçersiz." };
      d.seri = { gun: s.gun, sayi: s.gun === null ? 0 : s.sayi };
    }
    if (v.bugun !== undefined) {
      const b = v.bugun;
      if (!nesne(b) || !(b.gun === "" || gunMu(b.gun)) || !sayma(b.ders) || !sayma(b.xp)) return { hata: "Günlük sayaç geçersiz." };
      d.bugun = { gun: b.gun, ders: b.ders, xp: b.xp };
    }
    if (v.sonTekrar !== undefined) {
      if (!(v.sonTekrar === null || gunMu(v.sonTekrar))) return { hata: "Tekrar günü geçersiz." };
      d.sonTekrar = v.sonTekrar;
    }
    if (v.dersler !== undefined) {
      if (!nesne(v.dersler)) return { hata: "Ders kayıtları geçersiz." };
      const girdiler = Object.entries(v.dersler);
      if (girdiler.length > 5000) return { hata: "Ders kaydı sayısı beklenenden fazla." };
      for (const [k, r] of girdiler) {
        if (!k || k.length > 40 || !nesne(r)) return { hata: `Ders kaydı geçersiz: ${k.slice(0, 40)}` };
        const kayit = bosKayit();
        for (const alan of ["basla", "tamam", "son"] as const) {
          if (r[alan] === undefined) continue;
          if (!anMi(r[alan])) return { hata: `${k}: tarih geçersiz.` };
          kayit[alan] = r[alan] as string;
        }
        if (r.testle !== undefined) {
          if (typeof r.testle !== "boolean") return { hata: `${k}: test işareti geçersiz.` };
          if (r.testle) kayit.testle = true;
        }
        if (r.sonuclar !== undefined) {
          if (!Array.isArray(r.sonuclar) || !r.sonuclar.every((x) => x === "d" || x === "k" || x === "y")) return { hata: `${k}: sonuç listesi geçersiz.` };
          kayit.sonuclar = (r.sonuclar as Sonuc[]).slice(-SONUC_SINIRI);
        }
        if (r.yanlis !== undefined) {
          if (!Array.isArray(r.yanlis) || !r.yanlis.every((x) => typeof x === "string" && x.length <= 40)) return { hata: `${k}: yanlış listesi geçersiz.` };
          kayit.yanlis = [...new Set(r.yanlis as string[])].slice(0, 200);
        }
        if (r.tur !== undefined) {
          if (!sayma(r.tur)) return { hata: `${k}: oturum sayısı geçersiz.` };
          kayit.tur = r.tur;
        }
        d.dersler[k] = kayit;
      }
    }
    if (v.kurulum !== undefined) {
      if (!nesne(v.kurulum) || typeof v.kurulum.tamam !== "boolean") return { hata: "Kurulum kaydı geçersiz." };
      d.kurulum = { tamam: v.kurulum.tamam };
    }
    if (v.seviye !== undefined) {
      if (!nesne(v.seviye)) return { hata: "Seviye kaydı geçersiz." };
      for (const p of ["cash", "turnuva"] as const) {
        const n = v.seviye[p];
        if (n === undefined || n === null) continue;
        if (!sayma(n) || n < 1 || n > 10) return { hata: "Seviye kaydı geçersiz." };
        d.seviye[p] = n;
      }
    }
    if (v.hata !== undefined) {
      if (!Array.isArray(v.hata)) return { hata: "Hata defteri geçersiz." };
      for (const h of v.hata.slice(0, HATA_SINIRI)) {
        if (!nesne(h) || typeof h.d !== "string" || typeof h.a !== "string" || h.d.length > 40 || h.a.length > 40 || !gunMu(h.g))
          return { hata: "Hata defteri geçersiz." };
        d.hata.push({ d: h.d, a: h.a, g: h.g });
      }
    }
    if (v.tekrar !== undefined) {
      if (!nesne(v.tekrar)) return { hata: "Tekrar kaydı geçersiz." };
      for (const [k, t] of Object.entries(v.tekrar).slice(0, 5000)) {
        if (!k || k.length > 40 || !nesne(t) || !sayma(t.kutu) || t.kutu > 4 || !gunMu(t.vade)) return { hata: "Tekrar kaydı geçersiz." };
        d.tekrar[k] = { kutu: t.kutu, vade: t.vade };
      }
    }
    if (v.oturum !== undefined && v.oturum !== null) {
      const o = v.oturum;
      if (!nesne(o) || !gunMu(o.gun) || !anMi(o.basla) || !anMi(o.son) || !sayma(o.ders)) return { hata: "Oturum kaydı geçersiz." };
      d.oturum = { gun: o.gun, basla: o.basla, son: o.son, ders: o.ders };
    }
    return { durum: d };
  } catch {
    return { hata: "Kayıt okunamadı." };
  }
}

/** localStorage'daki metni okur. Bozuksa boş durumla başlar ve bunu bildirir (çağıran yedekler). */
export function depodanOku(metin: string | null): { durum: Durum; bozuk: boolean } {
  if (metin === null || metin === "") return { durum: bosDurum(), bozuk: false };
  let ham: unknown;
  try {
    ham = JSON.parse(metin);
  } catch {
    return { durum: bosDurum(), bozuk: true };
  }
  const s = durumCoz(ham);
  return "durum" in s ? { durum: s.durum, bozuk: false } : { durum: bosDurum(), bozuk: true };
}

export type Yukleme = {
  durum: Durum;
  /** v2 kaydı okunamadı: çağıran ham metni `:yedek` anahtarına kopyalar */
  yedekle: boolean;
  /** Kullanıcıya nötr "baştan başlıyor" notu gösterilir (kayıt vardı ama okunamadı, boş başlandı) */
  not: boolean;
  kaynak: "v2" | "v1" | "bos";
};

/**
 * v2 ve v1 metinlerinden başlangıç durumunu seçer (saf; depo.ts yalnızca getItem sonucunu verir).
 * v2 geçerliyse o. v2 yoksa ya da bozuksa v1 okunup v2'ye çevrilir. İkisi de yoksa boş durum.
 * v1 metni hiçbir koşulda değiştirilmez: bozuksa bile yedeği zaten kendisidir.
 */
export function depoYukle(v2: string | null, v1: string | null): Yukleme {
  const v2Okuma = depodanOku(v2);
  if (v2 !== null && v2 !== "" && !v2Okuma.bozuk) return { durum: v2Okuma.durum, yedekle: false, not: false, kaynak: "v2" };
  const yedekle = v2Okuma.bozuk;
  const v1Okuma = depodanOku(v1);
  if (v1 !== null && v1 !== "" && !v1Okuma.bozuk) return { durum: v1Okuma.durum, yedekle, not: false, kaynak: "v1" };
  return { durum: bosDurum(), yedekle, not: yedekle || v1Okuma.bozuk, kaynak: "bos" };
}

const DOSYA_TURU = "ogren-ilerleme";

export function disaAktar(durum: Durum, simdi: Date): string {
  return JSON.stringify({ uygulama: "cheers", tur: DOSYA_TURU, surum: SURUM, tarih: simdi.toISOString(), durum }, null, 2);
}

export function iceAktar(metin: string): { ok: true; durum: Durum } | { ok: false; hata: string } {
  if (metin.length > 2_000_000) return { ok: false, hata: "Dosya beklenenden büyük." };
  let ham: unknown;
  try {
    ham = JSON.parse(metin);
  } catch {
    return { ok: false, hata: "Dosya JSON biçiminde değil." };
  }
  if (!nesne(ham) || ham.uygulama !== "cheers" || ham.tur !== DOSYA_TURU) return { ok: false, hata: "Bu dosya bir Cheers öğrenme yolu kaydı değil." };
  const s = durumCoz(ham.durum);
  return "durum" in s ? { ok: true, durum: s.durum } : { ok: false, hata: s.hata };
}

// ───────────── Ustalık ve ders durumu ─────────────
/** Son N alıştırmadaki doğruluk. Kabul edilebilir cevaplar ne doğru ne yanlış sayılır. */
export function ustalikOrani(kayit: DersKaydi | undefined, ders: Pick<Ders, "ustalik">): { oran: number | null; n: number } {
  const pencere = (kayit?.sonuclar ?? []).slice(-Math.max(1, ders.ustalik.son));
  const d = pencere.filter((s) => s === "d").length;
  const y = pencere.filter((s) => s === "y").length;
  return { oran: d + y ? d / (d + y) : null, n: pencere.length };
}

/** Ustalık: ders tamamlanmış, pencere dolmuş (ya da dersteki bütün alıştırmalar görülmüş) ve oran eşiğin üstünde. */
export function ustaMi(kayit: DersKaydi | undefined, ders: Ders): boolean {
  if (!kayit?.tamam || ders.tur === "test" || ders.tur === "tekrar") return false;
  const { oran, n } = ustalikOrani(kayit, ders);
  const gereken = Math.min(ders.ustalik.son, Math.max(1, ders.alistirmalar.length));
  return n >= gereken && oran !== null && oran >= ders.ustalik.oran;
}

/**
 * Henüz tamamlanmamış etkin önkoşullar. Kilit değildir: balonda yalnızca bir öneri satırı
 * ("önce ona bakmak isteyebilirsin") için kullanılır.
 */
export function eksikOnkosullar(dz: Dizin, durum: Durum, kimlik: string): string[] {
  return etkinOnkosul(dz, kimlik).filter((o) => !durum.dersler[o]?.tamam);
}

/**
 * Ders durumu. Hiçbir ders kilitli değildir (S4). `pist` verilirse, o pistte seçilen seviyenin
 * başlangıç ünitesinden önceki bitmemiş dersler "gecildi" olur (açılır, tamam sayılmaz).
 * Öncelik: yakında → usta/tamam → devam → geçildi → açık.
 */
export function dersDurumu(dz: Dizin, durum: Durum, kimlik: string, pist?: PistKimlik | null): DersDurumu {
  const d = dz.dersler.get(kimlik);
  if (!d || !icerikVar(dz, d)) return "yakinda";
  const k = durum.dersler[kimlik];
  if (k?.tamam) return ustaMi(k, d) ? "usta" : "tamam";
  if (k?.basla) return "devam";
  if (pist && seviyeyleGecildi(dz, durum, pist, kimlik)) return "gecildi";
  return "acik";
}

/** İçeriği olan her ders açılır; kilit yok. */
export function acilabilir(dz: Dizin, durum: Durum, kimlik: string): boolean {
  return dersDurumu(dz, durum, kimlik) !== "yakinda";
}

// ───────────── Seviye ve yerleştirme (S6; iskelet §4) ─────────────
/** Seviye grup adları (1–10). */
export const SEVIYE_GRUBU: Record<number, string> = {
  1: "Yeni başlıyorum",
  2: "Yeni başlıyorum",
  3: "Temelleri biliyorum",
  4: "Temelleri biliyorum",
  5: "Düzenli oynuyorum",
  6: "Düzenli oynuyorum",
  7: "Deneyimliyim",
  8: "Deneyimliyim",
  9: "İleri seviye",
  10: "İleri seviye",
};

/** Ayrılma (-den) eki, iskelet §4: 1'den, 2'den, 3'ten, 4'ten, 5'ten, 6'dan, 7'den, 8'den, 9'dan, 10'dan. */
const AYRILMA: Record<number, string> = { 1: "den", 2: "den", 3: "ten", 4: "ten", 5: "ten", 6: "dan", 7: "den", 8: "den", 9: "dan", 10: "dan" };
export const ayrilmaEki = (n: number): string => AYRILMA[n] ?? "den";
/** "Seviye 5'ten" */
export const seviyeden = (n: number): string => `Seviye ${n}'${ayrilmaEki(n)}`;

/**
 * Serbest yazıdan seviye (iskelet §4; turnuva tasarımı 3.3/1). Sırayla:
 * 1. Süre: "2 yıldır", "bir senedir", "yıllardır" → 6; "6 aydır" → 3 (süredeki sayı seviye sayılmaz).
 * 2. 1–10 arası bir sayı geçiyorsa o.
 * 3. Anahtar kelime: "hiç/yeni/başla/acemi" → 1, "temel/kural" → 3, "orta/düzenli" → 5,
 *    kelime başında "iyi" (iyiyim, iyi oynuyorum) → 6, ama olumsuzsa ("iyi değilim", "pek iyi değil") değil,
 *    "deneyim" → 7, "ileri/uzman/pro" → 9.
 */
const SAYI_KELIME = "(?:\\d+|birkaç|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on)";
const SURE_YIL = new RegExp(`(?<![\\p{L}\\d])(?:${SAYI_KELIME}\\s*(?:yıl|sene)|yıllar|senelerdir)`, "u");
const SURE_AY = new RegExp(`(?<![\\p{L}\\d])${SAYI_KELIME}\\s*ay(?:d[ıi]r|l[ıi]k|[ıi])?(?!\\p{L})`, "u");
/** Kelime başında "iyi" (kelimenin tamamı alınır, geri dönülmez) ve ardından en fazla bir kelime içinde "değil" yoksa. */
const IYI = /(?<!\p{L})iyi(?=(\p{L}*))\1(?!(?:\s+\p{L}+)?\s+değil)/u;

export function seviyeOku(metin: string): number | null {
  const s = metin.toLocaleLowerCase("tr");
  if (SURE_YIL.test(s)) return 6;
  if (SURE_AY.test(s)) return 3;
  const m = s.match(/\d+/);
  if (m) {
    const n = Number(m[0]);
    if (n >= 1 && n <= 10) return n;
  }
  if (/hiç|yeni|başla|acemi/.test(s)) return 1;
  if (/temel|kural/.test(s)) return 3;
  if (/orta|düzenli/.test(s)) return 5;
  if (IYI.test(s)) return 6;
  if (/deneyim/.test(s)) return 7;
  if (/ileri|uzman|pro/.test(s)) return 9;
  return null;
}

/** Başlangıç ünitesi: pistin sırasında seviyesi ≥ N olan ilk ünite; yoksa son ünite. Seviye yoksa ilk ünite. */
export function baslangicSirasi(dz: Dizin, pist: PistKimlik, seviye: number | null): number {
  const us = pistUniteleri(dz, pist);
  if (!us.length || seviye === null) return 0;
  const i = us.findIndex((u) => u.seviye >= seviye);
  return i < 0 ? us.length - 1 : i;
}

/** Dersin bulunduğu ünite, pistin başlangıç ünitesinden önce mi ve ders bitmemiş mi? */
function seviyeyleGecildi(dz: Dizin, durum: Durum, pist: PistKimlik, kimlik: string): boolean {
  const seviye = durum.seviye[pist];
  if (seviye === null) return false;
  const us = pistUniteleri(dz, pist);
  const ui = us.findIndex((u) => u.kimlik === dz.dersUnite.get(kimlik));
  return ui >= 0 && ui < yerlestir(dz, durum, pist).gecildiSiniri && !durum.dersler[kimlik]?.tamam;
}

export type Yerlesim = {
  seviye: number | null;
  /** Başlangıç ünitesinin pistteki sırası (0'dan) */
  baslangic: number;
  baslangicUnite: string | null;
  /** Önerilen ders; hazır derslerin hepsi bittiyse null */
  oneri: string | null;
  /** Başlangıç ünitesinin içeriği henüz yok: "Seviye N üniteleri hazırlanıyor" uyarısı */
  hazirlaniyor: boolean;
  /**
   * Bu sıradan önceki ünitelerin bitmemiş dersleri "Seviyenle geçildi". Normalde başlangıç ünitesi;
   * öneri başlangıçtan önceki bir hazır üniteye düştüyse (hazırlanıyor) o ünite: "Şu anki ders"
   * durumu "geçildi"den önce gelir (iskelet §4.3), önerilen ders ve ünitesi geçilmiş görünmez.
   */
  gecildiSiniri: number;
};

/**
 * Yerleştirme kuralı (iskelet §4.1). Önerilen ders: içeriği olan, tamamlanmamış zorunlu ders
 * (ders ya da ünite kontrolü; isteğe bağlı tekrar ve ünite sonu testi öneri olmaz). Arama:
 * başlangıç ünitesinden ileri; yoksa geriye doğru en yakın hazır ünitenin İLK uygun dersi;
 * yoksa pistin başından. `haric` (ör. az önce bitirilen ders) öneri olmaz.
 */
export function yerlestir(dz: Dizin, durum: Durum, pist: PistKimlik, haric?: string): Yerlesim {
  const seviye = durum.seviye[pist] ?? null;
  const us = pistUniteleri(dz, pist);
  const bi = baslangicSirasi(dz, pist, seviye);
  const uygun = (d: Ders) => zorunluMu(d) && icerikVar(dz, d) && !durum.dersler[d.kimlik]?.tamam && d.kimlik !== haric;
  const sirali = us.flatMap((u, ui) => u.dersler.map((d) => ({ d, ui })));
  let oneri = sirali.find((x) => x.ui >= bi && uygun(x.d));
  if (!oneri) {
    const yakin = [...sirali].reverse().find((x) => x.ui < bi && uygun(x.d));
    oneri = (yakin && sirali.find((x) => x.ui === yakin.ui && uygun(x.d))) || sirali.find((x) => uygun(x.d));
  }
  const bu = us[bi];
  const oi = oneri ? oneri.ui : bi;
  return {
    seviye,
    baslangic: bi,
    baslangicUnite: bu?.kimlik ?? null,
    oneri: oneri?.d.kimlik ?? null,
    hazirlaniyor: seviye !== null && !!bu && !bu.dersler.some((d) => icerikVar(dz, d)),
    gecildiSiniri: seviye === null ? 0 : Math.min(bi, oi),
  };
}

/** Seviye kaydeder (tamamlanan dersler silinmez, iskelet §4.1/5). */
export function seviyeAyarla(durum: Durum, pist: PistKimlik, seviye: number): Durum {
  const n = Math.min(10, Math.max(1, Math.round(seviye) || 1));
  return { ...durum, seviye: { ...durum.seviye, [pist]: n } };
}

/**
 * Ana ekran yerine karşılama gösterilsin mi? Kurulum bitmedi ve hiç ders tamamlanmadı.
 * (Doğrudan ders adresinden gelip ders bitiren kullanıcı karşılamaya geri itilmez.)
 */
export function kurulumGerekli(durum: Durum): boolean {
  return !durum.kurulum.tamam && !Object.values(durum.dersler).some((r) => r.tamam);
}

/** İlk kurulumun son adımı: günlük hedef seçilir ve kurulum biter. */
export function kurulumBitir(durum: Durum, hedef: number): Durum {
  return { ...hedefAyarla(durum, hedef), kurulum: { tamam: true } };
}

// ───────────── Kısa seviye testi (iskelet §4.2) ─────────────
/** Kısa testte en fazla soru. */
export const KISA_TEST_EN_FAZLA = 8;

/**
 * Kısa testin yerleştirebileceği en yüksek seviye (turnuva tasarımı 3.3/3). 8 soruluk test kimseyi turnuva
 * ileri bölümünün başından (seviye 6) öteye yerleştirmez; daha ileri başlamak isteyen seviyeyi elle seçer.
 */
export const KISA_TEST_TAVAN: Record<PistKimlik, number | null> = { cash: null, turnuva: 6 };
/** Son bandın soru aralığının üst sınırı (dahil değil). */
const bantUstu = (pist: PistKimlik): number => (KISA_TEST_TAVAN[pist] ?? 10) + 1;

/**
 * Bantlar: pistte içeriği olan seviyeler (tavanın üstündekiler atılır) sıralanır, ikişer atlanarak seçilir,
 * son seviye her zaman banttır, en fazla 4 bant. Bugün Cash: 1, 3, 5, 7; Turnuva: 1, 3, 5 (seviye 6
 * içeriği yazılınca 1, 3, 5, 6).
 */
export function kisaTestBantlari(dz: Dizin, pist: PistKimlik): number[] {
  const tavan = KISA_TEST_TAVAN[pist];
  const sv = [...new Set(pistUniteleri(dz, pist).filter((u) => u.dersler.some((d) => icerikVar(dz, d))).map((u) => u.seviye))]
    .filter((n) => tavan === null || n <= tavan)
    .sort((a, b) => a - b);
  const b: number[] = [];
  for (let i = 0; i < sv.length; i += 2) b.push(sv[i]);
  if (sv.length && b.at(-1) !== sv.at(-1)) b.push(sv.at(-1)!);
  return b.slice(0, 4);
}

/** Tohumdan deterministik sözde rastgele sayı üreteci (mulberry32 + FNV). */
function rastgele(tohum: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < tohum.length; i++) h = Math.imul(h ^ tohum.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Bandın soruları: [alt, üst) seviyeli ünitelerin "ders" ve "kontrol" derslerinden, yalnızca seçmeli
 * ve doğru/yanlış alıştırmalarından tohumla 2 soru.
 */
export function bantSorulari(dz: Dizin, pist: PistKimlik, alt: number, ust: number, tohum: string): OturumSorusu[] {
  const havuz: OturumSorusu[] = [];
  for (const u of pistUniteleri(dz, pist)) {
    if (u.seviye < alt || u.seviye >= ust) continue;
    for (const d of u.dersler) {
      if ((d.tur !== "ders" && d.tur !== "kontrol") || !icerikVar(dz, d)) continue;
      for (const a of d.alistirmalar) if (a.tip === "secmeli" || a.tip === "dogruYanlis") havuz.push({ ders: d.kimlik, a });
    }
  }
  const r = rastgele(`${tohum}/${pist}/${alt}`);
  for (let i = havuz.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [havuz[i], havuz[j]] = [havuz[j], havuz[i]];
  }
  return havuz.slice(0, 2);
}

export type KisaTest = {
  pist: PistKimlik;
  tohum: string;
  bantlar: number[];
  /** Şu anki bandın sırası */
  bi: number;
  /** Şu anki bandın ilk sorusunun sırası */
  bantBasi: number;
  sorular: OturumSorusu[];
  /** Her sorunun sonucu (doğru ya da kabul edilebilir: true) */
  sonuclar: boolean[];
  /** Test bitince önerilen seviye */
  oneri: number | null;
};

export function kisaTestBaslat(dz: Dizin, pist: PistKimlik, tohum: string): KisaTest {
  const bantlar = kisaTestBantlari(dz, pist);
  const t: KisaTest = { pist, tohum, bantlar, bi: 0, bantBasi: 0, sorular: [], sonuclar: [], oneri: null };
  if (!bantlar.length) return { ...t, oneri: 1 };
  const sorular = bantSorulari(dz, pist, bantlar[0], bantlar[1] ?? bantUstu(pist), tohum);
  return sorular.length ? { ...t, sorular } : { ...t, oneri: bantlar[0] };
}

/**
 * Bir cevabı işler. Bandın iki sorusu da doğruysa sonraki banda geçilir; bir yanlış varsa test
 * o bantta durur ve öneri o bandın seviyesidir; son bant da geçilirse öneri son bandın seviyesidir.
 * Bandın soru havuzu boşsa öneri o bant olur. Soru sayısı en fazla 8.
 */
export function kisaTestCevapla(dz: Dizin, t: KisaTest, dogru: boolean): KisaTest {
  if (t.oneri !== null) return t;
  const sonuclar = [...t.sonuclar, dogru];
  if (sonuclar.length < t.sorular.length) return { ...t, sonuclar };
  const gecti = sonuclar.slice(t.bantBasi).every(Boolean);
  if (gecti && t.bi < t.bantlar.length - 1 && t.sorular.length + 2 <= KISA_TEST_EN_FAZLA) {
    const bi = t.bi + 1;
    const yeni = bantSorulari(dz, t.pist, t.bantlar[bi], t.bantlar[bi + 1] ?? bantUstu(t.pist), t.tohum);
    if (yeni.length) return { ...t, bi, bantBasi: t.sorular.length, sonuclar, sorular: [...t.sorular, ...yeni] };
    return { ...t, bi, sonuclar, oneri: t.bantlar[bi] };
  }
  return { ...t, sonuclar, oneri: t.bantlar[t.bi] };
}

// ───────────── Mola notu (F18) ─────────────
/**
 * Oturum sayacını günceller (ders açılınca ve bitince). Gün değiştiyse ya da son etkinlikten bu yana
 * 30 dakikadan fazla geçtiyse yeni oturum başlar.
 */
export function oturumSay(o: OturumSayaci | null, simdi: Date, dersBitti: boolean): OturumSayaci {
  const gun = gunAnahtari(simdi);
  const an = simdi.toISOString();
  const yeni = !o || o.gun !== gun || simdi.getTime() - Date.parse(o.son) > OTURUM_ARA_DK * 60_000 || simdi.getTime() < Date.parse(o.basla);
  const t = yeni ? { gun, basla: an, son: an, ders: 0 } : { ...o, son: an };
  return dersBitti ? { ...t, ders: t.ders + 1 } : t;
}

/** Ders sonunda: aynı oturumda 4. ders bittiyse ya da oturum başlangıcından 25 dakika geçtiyse. */
export function molaGerekli(o: OturumSayaci | null, simdi: Date): boolean {
  if (!o || o.gun !== gunAnahtari(simdi)) return false;
  return o.ders >= MOLA_DERS || simdi.getTime() - Date.parse(o.basla) >= MOLA_DK * 60_000;
}

// ───────────── Seri ─────────────
/** Bir oturum bitince: bugün zaten sayıldıysa değişmez, dün çalışıldıysa artar, değilse 1'den başlar. */
export function seriGuncelle(seri: Durum["seri"], simdi: Date): Durum["seri"] {
  const bugun = gunAnahtari(simdi);
  if (seri.gun === bugun) return seri;
  if (seri.gun === oncekiGun(bugun)) return { gun: bugun, sayi: seri.sayi + 1 };
  return { gun: bugun, sayi: 1 };
}

/** Ekranda gösterilecek seri: bugün ya da dün çalışıldıysa sürüyor, yoksa 0. */
export function seriGorunen(seri: Durum["seri"], simdi: Date): { sayi: number; bugunTamam: boolean } {
  const bugun = gunAnahtari(simdi);
  if (seri.gun === bugun) return { sayi: seri.sayi, bugunTamam: true };
  if (seri.gun === oncekiGun(bugun)) return { sayi: seri.sayi, bugunTamam: false };
  return { sayi: 0, bugunTamam: false };
}

export function bugunSayaci(durum: Durum, simdi: Date): { ders: number; xp: number; hedef: number } {
  const ayni = durum.bugun.gun === gunAnahtari(simdi);
  return { ders: ayni ? durum.bugun.ders : 0, xp: ayni ? durum.bugun.xp : 0, hedef: durum.hedef };
}

// ───────────── Pist özeti ve seviye ─────────────
export type PistOzeti = {
  /** Yazılmış zorunlu derslerin yüzde kaçı tamam (iskelet dersler hesaba girmez) */
  yuzde: number;
  tamam: number;
  toplam: number;
  /** Seçilen seviye; seçilmediyse bulunulan ünitenin seviyesi (1–10) */
  seviye: number;
  /** Sıradaki ders: yerleştirme kuralının önerisi (bkz. yerlestir) */
  siradaki: string | null;
  /** Pistte içeriği henüz yazılmamış zorunlu ders var mı */
  hazirlaniyor: boolean;
};

const zorunluMu = (d: Ders) => (d.tur === "ders" || d.tur === "kontrol") && d.zorunlu !== false;

export function pistOzeti(dz: Dizin, durum: Durum, pist: PistKimlik): PistOzeti {
  const zorunlu = pistDersleri(dz, pist).filter(zorunluMu);
  const yazili = zorunlu.filter((d) => icerikVar(dz, d));
  const biten = yazili.filter((d) => durum.dersler[d.kimlik]?.tamam);
  const siradaki = yerlestir(dz, durum, pist).oneri;
  const uniteler = pistUniteleri(dz, pist);
  const yer = siradaki ?? biten.at(-1)?.kimlik;
  const seviye = durum.seviye[pist] ?? (yer ? dz.uniteler.get(dz.dersUnite.get(yer) ?? "")?.seviye : uniteler[0]?.seviye) ?? 1;
  return {
    yuzde: yazili.length ? Math.round((100 * biten.length) / yazili.length) : 0,
    tamam: biten.length,
    toplam: yazili.length,
    seviye,
    siradaki,
    hazirlaniyor: yazili.length < zorunlu.length,
  };
}

export function uniteOzeti(dz: Dizin, durum: Durum, uniteKimlik: string): { tamam: number; toplam: number } {
  const yazili = (dz.uniteler.get(uniteKimlik)?.dersler ?? []).filter((d) => zorunluMu(d) && icerikVar(dz, d));
  return { tamam: yazili.filter((d) => durum.dersler[d.kimlik]?.tamam).length, toplam: yazili.length };
}

// ───────────── Aralıklı tekrar ve zayıf konular ─────────────
function tekrarAdaylari(dz: Dizin, durum: Durum) {
  return [...dz.dersler.values()].filter(
    (d) => (d.tur === "ders" || d.tur === "kontrol") && icerikVar(dz, d) && durum.dersler[d.kimlik]?.tamam,
  );
}

/**
 * Dersin tekrar kutusu (S8). Kaydı yoksa ve ders tamamsa kutu 0, vade son görülmenin ertesi günü
 * (v1 geçişindeki kuralın aynısı; Dalga 2 döneminde bitirilen dersler de böylece tekrara girer).
 */
export function tekrarKaydi(durum: Durum, kimlik: string): TekrarKaydi | null {
  const t = durum.tekrar[kimlik];
  if (t) return t;
  const k = durum.dersler[kimlik];
  if (!k?.tamam) return null;
  return { kutu: 0, vade: gunEkle(gunAnahtari(new Date(k.son ?? k.tamam)), 1) };
}

export type TekrarVadesi = {
  kimlik: string;
  kutu: number;
  vade: string;
  /** Kartta dersin altındaki neden satırı (nötr; "gecikti" dili yok) */
  neden: string;
};

/**
 * Vadesi gelmiş dersler (S8/2): tamam, içeriği olan ders ve ünite kontrolleri; vade ≤ bugün.
 * Sıra: en zayıf (ustalık penceresindeki doğruluk) önce, sonra vadesi en eski. En fazla `sinir`.
 */
export function tekrarVadeleri(dz: Dizin, durum: Durum, simdi: Date, sinir = TEKRAR_KART): TekrarVadesi[] {
  const bugun = gunAnahtari(simdi);
  const liste: (TekrarVadesi & { oran: number })[] = [];
  for (const d of tekrarAdaylari(dz, durum)) {
    const t = tekrarKaydi(durum, d.kimlik);
    if (!t || t.vade > bugun) continue;
    const k = durum.dersler[d.kimlik];
    const { oran } = ustalikOrani(k, d);
    const zayif = oran !== null && oran < d.ustalik.oran;
    const gun = Math.max(0, gunFarki(new Date(k.son ?? k.tamam!), simdi));
    const neden = zayif
      ? `Doğruluk %${Math.round(oran! * 100)}; ustalık %${Math.round(d.ustalik.oran * 100)}`
      : gun >= 2
        ? `${gun} gündür bakılmadı`
        : gun === 1
          ? "Dün çalışıldı; ilk tekrar zamanı"
          : "Tekrar zamanı geldi";
    liste.push({ kimlik: d.kimlik, kutu: t.kutu, vade: t.vade, neden, oran: oran ?? 1 });
  }
  liste.sort((a, b) => a.oran - b.oran || (a.vade < b.vade ? -1 : a.vade > b.vade ? 1 : 0));
  return liste.slice(0, sinir).map(({ oran: _, ...x }) => x);
}

/**
 * Tekrar oturumu bitince kutu (S8/1): doğruluk ≥ ustalık oranıysa kutu +1 ve vade ARALIK[kutu]
 * gün sonra; değilse kutu 0 ve vade ertesi gün.
 */
export function tekrarGuncelle(onceki: TekrarKaydi | null, basarili: boolean, bugun: string): TekrarKaydi {
  const kutu = basarili ? Math.min(KUTU_EN_FAZLA, (onceki?.kutu ?? 0) + 1) : 0;
  return { kutu, vade: gunEkle(bugun, ARALIK[kutu]) };
}

/** Zayıf konular: tamamlanmış, en az 4 puanlanmış cevabı olan ve doğruluğu ustalık eşiğinin altındaki dersler. */
export function zayifDersler(dz: Dizin, durum: Durum, sinir = 3): { kimlik: string; baslik: string; oran: number }[] {
  return tekrarAdaylari(dz, durum)
    .map((d) => {
      const k = durum.dersler[d.kimlik];
      const { oran } = ustalikOrani(k, d);
      const puanli = k.sonuclar.slice(-d.ustalik.son).filter((s) => s !== "k").length;
      return { kimlik: d.kimlik, baslik: d.baslik, oran: oran ?? 1, puanli, esik: d.ustalik.oran };
    })
    .filter((x) => x.puanli >= 4 && x.oran < x.esik)
    .sort((a, b) => a.oran - b.oran)
    .slice(0, sinir)
    .map(({ kimlik, baslik, oran }) => ({ kimlik, baslik, oran }));
}

// ───────────── Hata defteri (S7) ─────────────
const hataAnahtari = (h: { d: string; a: string }) => `${h.d}#${h.a}`;

/** Defterin müfredatta hâlâ var olan kayıtları (kimliği artık olmayan kayıt yok sayılır). */
export function gecerliHatalar(dz: Dizin, durum: Durum): HataKaydi[] {
  return durum.hata.filter((h) => {
    const d = dz.dersler.get(h.d);
    return !!d && icerikVar(dz, d) && d.alistirmalar.some((a) => a.kimlik === h.a);
  });
}

/**
 * Oturumun ilk denemeleriyle defteri günceller: yanlış cevaplanan soru eklenir (tekrarsız);
 * anlatıma bakmadan doğru bilinen soru düşer. 60'ı aşınca en eski günün kaydı düşer.
 */
export function hataGuncelle(
  liste: HataKaydi[],
  cevaplar: OturumCevabi[],
  bugun: string,
): { hata: HataKaydi[]; eklenen: number; dusen: number } {
  const dogru = new Set(cevaplar.filter((c) => c.sonuc === "d" && !c.ipucu).map((c) => hataAnahtari({ d: c.ders, a: c.alistirma })));
  const hata = liste.filter((h) => !dogru.has(hataAnahtari(h)));
  const dusen = liste.length - hata.length;
  const mevcut = new Set(hata.map(hataAnahtari));
  let eklenen = 0;
  for (const c of cevaplar) {
    const h = { d: c.ders, a: c.alistirma, g: bugun };
    if (c.sonuc !== "y" || mevcut.has(hataAnahtari(h))) continue;
    mevcut.add(hataAnahtari(h));
    hata.push(h);
    eklenen++;
  }
  while (hata.length > HATA_SINIRI) {
    // En eski gün; eşitlikte listede önce gelen (geçişten gelen liste yeniden eskiye sıralı olabilir).
    let i = 0;
    for (let j = 1; j < hata.length; j++) if (hata[j].g < hata[i].g) i = j;
    hata.splice(i, 1);
  }
  return { hata, eklenen, dusen };
}

/** "Hatalarım" oturumu (S7/2): defterden tohumla karıştırılmış en fazla 10 soru. */
export function hataOturumu(dz: Dizin, durum: Durum, tohum: string): OturumSorusu[] {
  const sorular = gecerliHatalar(dz, durum).map((h) => ({ ders: h.d, a: dz.dersler.get(h.d)!.alistirmalar.find((a) => a.kimlik === h.a)! }));
  const r = rastgele(`hata/${tohum}`);
  for (let i = sorular.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [sorular[i], sorular[j]] = [sorular[j], sorular[i]];
  }
  return sorular.slice(0, HATA_OTURUM);
}

// ───────────── Oturum ─────────────
/** ders: normal ders; tekrar: aralıklı tekrar (S8); hata: Hatalarım (S7, ders kaydı değişmez). */
export type OturumModu = "ders" | "tekrar" | "hata";
export type OturumSorusu = { ders: string; a: Alistirma };
/** `ipucu`: cevaptan önce "Anlatıma bak" açıldı (S9). */
export type OturumCevabi = { ders: string; alistirma: string; sonuc: Sonuc; ipucu?: boolean };

/**
 * Oturumda sorulacak alıştırmalar.
 * Ders, kontrol, test: dersin kendi alıştırmaları, yazıldığı sırayla.
 * Tekrar düğümü ve aralıklı tekrar: önce hata defterindekiler, sonra son seferin yanlışları,
 * sonra kalanlar (S8/4). Hatalarım oturumu için bkz. hataOturumu.
 */
export function oturumSorulari(dz: Dizin, durum: Durum, kimlik: string, mod: OturumModu): OturumSorusu[] {
  const d = dz.dersler.get(kimlik);
  if (!d) return [];
  const havuz = d.tur === "tekrar" ? tekrarHavuzu(dz, d) : d.alistirmalar.map((a) => ({ ders: kimlik, a }));
  if (d.tur !== "tekrar" && mod !== "tekrar") return havuz;
  const defter = new Set(durum.hata.map(hataAnahtari));
  const defterde = (s: OturumSorusu) => defter.has(hataAnahtari({ d: s.ders, a: s.a.kimlik }));
  const yanlisMi = (s: OturumSorusu) => !defterde(s) && (durum.dersler[s.ders]?.yanlis ?? []).includes(s.a.kimlik);
  const sirali = [...havuz.filter(defterde), ...havuz.filter(yanlisMi), ...havuz.filter((s) => !defterde(s) && !yanlisMi(s))];
  const adet = d.tur === "tekrar" ? Math.max(1, d.hedefAlistirma || 8) : TEKRAR_SORU;
  return sirali.slice(0, adet);
}

/** Mola notu sayacı: ders açılınca oturum sürer ya da yenisi başlar. */
export function oturumAc(durum: Durum, simdi: Date): Durum {
  return { ...durum, oturum: oturumSay(durum.oturum, simdi, false) };
}

/** Dersi "devam ediyor" olarak işaretler (ilk soru açıldığında). Hatalarım oturumunda ders kaydı açılmaz. */
export function dersBaslat(durum: Durum, kimlik: string, simdi: Date): Durum {
  if (kimlik === HATA_KIMLIK) return durum;
  const k = durum.dersler[kimlik] ?? bosKayit();
  if (k.basla) return durum;
  return { ...durum, dersler: { ...durum.dersler, [kimlik]: { ...k, basla: simdi.toISOString() } } };
}

export type OturumOzeti = {
  xp: number;
  dogru: number;
  kabul: number;
  yanlis: number;
  /** Yüzde; kabul edilebilir cevaplar ve anlatıma bakılarak verilen doğrular paydaya girmez */
  dogruluk: number;
  seriOnce: number;
  seriSonra: number;
  /** Bugünün ilk oturumu mu (seri bugün işlendi) */
  seriIslendi: boolean;
  /** Yalnızca ünite sonu testinde: hedef doğruluğa ulaşıldı mı (hiçbir dersi açıp kapatmaz) */
  testGecti: boolean | null;
  /** Ders sonunda "Biraz ara vermek iyi gelebilir." notu */
  mola: boolean;
  ustaOldu: boolean;
  ilkTamamlama: boolean;
  hedefTamam: boolean;
  /** Anlatıma bakılan soru sayısı (S9/4) */
  ipucu: number;
  /** Hata defterine bu oturumda eklenen ve defterden düşen soru sayısı; oturumdan sonra bekleyen */
  hataEklenen: number;
  hataDusen: number;
  hataKalan: number;
  /** Oturumdan sonra dersin tekrar kutusu (S8); ders ya da ünite kontrolü değilse null */
  tekrar: TekrarKaydi | null;
};

export function oturumXp(cevaplar: Pick<OturumCevabi, "sonuc">[]): number {
  return cevaplar.filter((c) => c.sonuc === "d").length * XP_DOGRU + XP_DERS;
}

/** Ustalık penceresine giren sonuç: anlatıma bakılarak verilen doğru cevap "k" sayılır (S9/3). */
export const pencereSonucu = (c: Pick<OturumCevabi, "sonuc" | "ipucu">): Sonuc => (c.ipucu && c.sonuc === "d" ? "k" : c.sonuc);

/**
 * Biten oturumu ilerlemeye işler. `cevaplar` her alıştırmanın İLK denemesidir
 * (ders sonunda yeniden sorulan yanlışlar XP ve ustalık hesabına girmez).
 * - XP: her ilk doğru 10 (anlatıma bakılmış olsa da), bitirme 20.
 * - Hata defteri: ilk denemede yanlışlar eklenir, anlatıma bakmadan doğru bilinenler düşer.
 * - Hatalarım (`mod: "hata"`): ders kayıtları, ustalık ve tekrar kutuları değişmez (S7/3).
 * - Tekrar kutusu: ilk tamamlamada kutu 0; tekrar oturumunda ya da vadesi gelmiş dersin
 *   yeniden çalışılmasında doğruluğa göre ilerler ya da 0'a döner (S8/1).
 */
export function oturumUygula(
  dz: Dizin,
  durum: Durum,
  oturum: { kimlik: string; mod: OturumModu; cevaplar: OturumCevabi[] },
  simdi: Date,
): { durum: Durum; ozet: OturumOzeti } {
  const hataModu = oturum.mod === "hata";
  const ders = hataModu ? undefined : dz.dersler.get(oturum.kimlik);
  const an = simdi.toISOString();
  const bugun = gunAnahtari(simdi);
  const dersler: Record<string, DersKaydi> = { ...durum.dersler };
  const al = (k: string): DersKaydi => {
    const mevcut = dersler[k];
    const kopya = mevcut ? { ...mevcut, sonuclar: [...mevcut.sonuclar], yanlis: [...mevcut.yanlis] } : bosKayit();
    dersler[k] = kopya;
    return kopya;
  };

  const dogru = oturum.cevaplar.filter((c) => c.sonuc === "d").length;
  const kabul = oturum.cevaplar.filter((c) => c.sonuc === "k").length;
  const yanlis = oturum.cevaplar.filter((c) => c.sonuc === "y").length;
  const pencereDogru = oturum.cevaplar.filter((c) => pencereSonucu(c) === "d").length;
  const oran = pencereDogru + yanlis ? pencereDogru / (pencereDogru + yanlis) : 1;

  const ustaOnce = ders ? ustaMi(durum.dersler[oturum.kimlik], ders) : false;
  let tamamOnce = false;
  let testGecti: boolean | null = null;
  let tekrarSonra: TekrarKaydi | null = null;
  const tekrar = { ...durum.tekrar };
  if (!hataModu) {
    for (const c of oturum.cevaplar) {
      const k = al(c.ders);
      const p = pencereSonucu(c);
      k.sonuclar = [...k.sonuclar, p].slice(-SONUC_SINIRI);
      if (p === "y" && !k.yanlis.includes(c.alistirma)) k.yanlis.push(c.alistirma);
      if (p === "d") k.yanlis = k.yanlis.filter((x) => x !== c.alistirma);
      k.son = an;
    }

    const hedef = al(oturum.kimlik);
    hedef.son = an;
    hedef.basla ??= an;
    hedef.tur += 1;
    tamamOnce = !!hedef.tamam;
    if (ders?.tur === "test") {
      // Ünite sonu testi (S4): yalnızca kendi kaydı değişir; başka hiçbir dersin `tamam` alanına dokunmaz.
      testGecti = oran >= ders.ustalik.oran;
      if (testGecti) hedef.tamam ??= an;
    } else {
      hedef.tamam ??= an;
    }

    // Tekrar kutusu (S8): yalnızca ders ve ünite kontrolü.
    if (ders && (ders.tur === "ders" || ders.tur === "kontrol") && hedef.tamam) {
      const onceki = tekrarKaydi(durum, oturum.kimlik);
      const basarili = oran >= ders.ustalik.oran;
      if (oturum.mod === "tekrar" || (tamamOnce && onceki && onceki.vade <= bugun)) tekrar[oturum.kimlik] = tekrarGuncelle(onceki, basarili, bugun);
      else if (!tamamOnce && !durum.tekrar[oturum.kimlik]) tekrar[oturum.kimlik] = { kutu: 0, vade: gunEkle(bugun, ARALIK[0]) };
      tekrarSonra = tekrar[oturum.kimlik] ?? onceki;
    }
  }

  const defter = hataGuncelle(durum.hata, oturum.cevaplar, bugun);
  const xp = oturumXp(oturum.cevaplar);
  const seriOnce = seriGorunen(durum.seri, simdi).sayi;
  const seri = seriGuncelle(durum.seri, simdi);
  const onceki = durum.bugun.gun === bugun ? durum.bugun : { gun: bugun, ders: 0, xp: 0 };
  const yeni: Durum = {
    ...durum,
    xp: durum.xp + xp,
    seri,
    bugun: { gun: bugun, ders: onceki.ders + 1, xp: onceki.xp + xp },
    sonTekrar: oturum.mod === "tekrar" ? bugun : durum.sonTekrar,
    dersler,
    hata: defter.hata,
    tekrar,
    oturum: oturumSay(durum.oturum, simdi, true),
  };
  return {
    durum: yeni,
    ozet: {
      xp,
      dogru,
      kabul,
      yanlis,
      dogruluk: Math.round(oran * 100),
      seriOnce,
      seriSonra: seri.sayi,
      seriIslendi: durum.seri.gun !== bugun,
      testGecti,
      mola: molaGerekli(yeni.oturum, simdi),
      ustaOldu: !!ders && !ustaOnce && ustaMi(dersler[oturum.kimlik], ders),
      ilkTamamlama: !hataModu && !tamamOnce && !!dersler[oturum.kimlik]?.tamam,
      hedefTamam: onceki.ders < durum.hedef && onceki.ders + 1 >= durum.hedef,
      ipucu: oturum.cevaplar.filter((c) => c.ipucu).length,
      hataEklenen: defter.eklenen,
      hataDusen: defter.dusen,
      hataKalan: gecerliHatalar(dz, yeni).length,
      tekrar: tekrarSonra,
    },
  };
}

export function hedefAyarla(durum: Durum, hedef: number): Durum {
  return { ...durum, hedef: Math.min(5, Math.max(1, Math.round(hedef) || 1)) };
}
