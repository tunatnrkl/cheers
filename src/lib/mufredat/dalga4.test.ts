// Dalga 4 (S11, S12, S13, S15) kabul testleri. Ayrıntı: docs/gelistirme/dalga-4.md
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";
import veri from "@/data/mufredat.json";
import { HANDS, HAND_BY_ID } from "@/data/hands";
import type { Alistirma, Ders, Mufredat } from "@/lib/mufredat/tipler";
import { spotEl } from "@/lib/ogren/alistirma";
import { masadaKararMi } from "@/lib/ogren/yol";
import { replay } from "@/lib/poker/replay";
import { kartMetni, spotOzeti } from "@/lib/poker/spotMetni";
import { alistirmaDenetle } from "../../../scripts/mufredat/denetle.mts";
import { EN_AZ, EN_FAZLA, sec } from "../../../scripts/mufredat/spotSec.mts";
import * as outs from "../../../scripts/mufredat/uret/outs.mts";
import * as showdown from "../../../scripts/mufredat/uret/showdown.mts";

type Al = Parameters<typeof alistirmaDenetle>[0];
const m = veri as unknown as Mufredat;
const kok = path.resolve(import.meta.dirname, "../../..");
const dersler = m.uniteler.flatMap((u) => u.dersler);
const ders = (k: string) => dersler.find((d) => d.kimlik === k) as Ders;
const kontrol = (betik: string) => execFileSync(process.execPath, ["--no-warnings", path.join(kok, betik), "--kontrol"], { stdio: "pipe" });

/** Metindeki kart yazımları ("K♠", "10♥") */
const KART = /(?:10|[2-9TJQKA])[♠♥♦♣]/g;
const kartlarIn = (s: string) => s.match(KART) ?? [];

describe("S11 · Masada karar düğümleri", () => {
  const md = dersler.filter((d) => masadaKararMi(d));

  it("c5, c8, t5, t6 ünitelerinde birer düğüm; isteğe bağlı tekrar; 8–10 spot", () => {
    expect(md.map((d) => d.kimlik).sort()).toEqual(["c5-m", "c8-m", "t5-m", "t6-m"]);
    for (const d of md) {
      expect(d.tur).toBe("tekrar");
      expect(d.zorunlu).toBe(false);
      expect(d.alistirmalar.length, d.kimlik).toBeGreaterThanOrEqual(EN_AZ);
      expect(d.alistirmalar.length, d.kimlik).toBeLessThanOrEqual(EN_FAZLA);
      expect(d.alistirmalar.every((a) => a.tip === "spot")).toBe(true);
    }
  });

  it("seçim betiği deterministik ve içerik dosyaları güncel", () => {
    const a = sec().secimler.map((s) => s.secilen);
    const b = sec().secimler.map((s) => s.secilen);
    expect(a).toEqual(b);
    expect(() => kontrol("scripts/mufredat/spotSec.mts")).not.toThrow();
  }, 60_000);

  it("spotlar drills kimlikleri; derslerde kullanılmıyor, tekrarsız, acceptable yok, cevap ve gerekçe spotun kendisinden", () => {
    const baska = new Set(dersler.filter((d) => !masadaKararMi(d)).flatMap((d) => d.alistirmalar.map((a) => a.spotKimlik).filter(Boolean)));
    const gorulen = new Set<string>();
    for (const d of md)
      for (const a of d.alistirmalar) {
        const h = HAND_BY_ID.get(a.spotKimlik ?? "");
        expect(h, `${d.kimlik}/${a.kimlik}`).toBeDefined();
        expect(a.spotKimlik).toMatch(/^(r-|o-|p\d+-|s\d+-)/); // drills.json'daki üretilmiş spotlar
        expect(baska.has(a.spotKimlik)).toBe(false);
        expect(gorulen.has(a.spotKimlik!)).toBe(false);
        gorulen.add(a.spotKimlik!);
        expect((h as { acceptable?: unknown }).acceptable).toBeUndefined();
        expect(a.dogru).toBe(h!.correct);
        expect(a.secenekler).toEqual(h!.options);
        expect(a.neden).toBe(h!.reasoning);
        expect(a.dogrulamaGerekli).toBe(false);
        // Betikli denetim: sınırdaki el, aralığa duyarlı ya da eşiğe yakın spot hata verir.
        expect(alistirmaDenetle(a as unknown as Al), `${d.kimlik}/${a.kimlik}`).toEqual([]);
      }
  });

  it("sızıntı: soru ve seçenekler kahramanın kartları dışında kart içermez", () => {
    for (const d of md)
      for (const a of d.alistirmalar) {
        const h = HAND_BY_ID.get(a.spotKimlik!)!;
        const izinli = new Set(kartlarIn(kartMetni(h.hero + (h.board ?? ""))));
        for (const k of kartlarIn([a.soru, ...(a.secenekler as string[])].join(" "))) expect(izinli.has(k), `${d.kimlik}/${a.kimlik} ${k}`).toBe(true);
        expect(a.soru).not.toMatch(/rakip kartları|Önerilen hamle|Gerekçe:/i);
      }
  });
});

function kartliDers(kimlik: string): Alistirma[] {
  const d = ders(kimlik);
  expect(d.durum).toBe("dolu");
  return d.alistirmalar;
}

describe("S12 · Outs sayma (c8-d7)", () => {
  const al = kartliDers("c8-d7");

  it("üretici deterministik ve içerik güncel", () => {
    expect(outs.alistirmalar()).toEqual(outs.alistirmalar());
    expect(() => kontrol("scripts/mufredat/uret/outs.mts")).not.toThrow();
  });

  it("10–12 alıştırma; kartlar çiziliyor, soru metninde kart yok; her cevap betikle yeniden hesaplanıyor", () => {
    expect(al.length).toBeGreaterThanOrEqual(10);
    expect(al.length).toBeLessThanOrEqual(12);
    for (const a of al) {
      expect(a.kartlar?.el, a.kimlik).toMatch(/^([2-9TJQKA][shdc]){2}$/);
      expect(a.kartlar?.eller).toBeUndefined(); // rakip eli yok
      expect(kartlarIn(a.soru)).toEqual([]);
      expect((a.denetim as { tur: string }).tur).toBe("outs");
      expect(alistirmaDenetle(a as unknown as Al), a.kimlik).toEqual([]);
    }
  });

  it("geri bildirim tamamlayan kartları listeliyor ve yalnızca görünen kartlar dışından", () => {
    for (const a of al) {
      const gorunen = new Set(kartlarIn(kartMetni(a.kartlar!.el! + a.kartlar!.board)));
      const liste = kartlarIn(a.neden);
      expect(liste.length, a.kimlik).toBeGreaterThan(0);
      expect(liste.some((k) => gorunen.has(k)), a.kimlik).toBe(false);
      expect(a.yanilgi.length).toBeGreaterThan(0);
    }
  });
});

describe("S13 · Showdown (o1-d6)", () => {
  const al = kartliDers("o1-d6");

  it("üretici deterministik ve içerik güncel", () => {
    expect(showdown.alistirmalar()).toEqual(showdown.alistirmalar());
    expect(() => kontrol("scripts/mufredat/uret/showdown.mts")).not.toThrow();
  });

  it("board 5 kart, iki el Oyuncu A / Oyuncu B, soru 'el bitti' diyor; her cevap yeniden hesaplanıyor", () => {
    expect(al.length).toBeGreaterThanOrEqual(10);
    expect(al.length).toBeLessThanOrEqual(12);
    for (const a of al) {
      expect(a.kartlar?.board).toMatch(/^([2-9TJQKA][shdc]){5}$/);
      expect(a.kartlar?.el).toBeUndefined(); // hero yok
      expect(a.kartlar?.eller?.map((e) => e[0])).toEqual(["Oyuncu A", "Oyuncu B"]);
      expect(a.soru).toMatch(/^El bitti, kartlar açıldı\./);
      expect(alistirmaDenetle(a as unknown as Al), a.kimlik).toEqual([]);
    }
  });

  it("en az 2 bölünen pot ve en az 3 kicker kararı; geri bildirimde iki elin en iyi beşlisi", () => {
    const bolunen = al.filter((a) => a.tip === "secmeli" && a.dogru === 2).length;
    const kicker = al.filter((a) => a.neden.includes("kicker")).length;
    expect(bolunen).toBeGreaterThanOrEqual(2);
    expect(kicker).toBeGreaterThanOrEqual(3);
    for (const a of al) expect(a.neden, a.kimlik).toMatch(/Oyuncu A: .*en iyi beşli .*Oyuncu B: .*en iyi beşli/);
  });
});

describe("denetle.mts · Dalga 4 kuralları", () => {
  const outsSoru = (): Al => {
    const a = structuredClone(ders("c8-d7").alistirmalar[0]) as unknown as Al;
    return a;
  };

  it("çizilen kartlar denetimdeki kartlarla aynı olmalı", () => {
    const a = outsSoru() as Al & { kartlar: { el: string; board: string } };
    a.kartlar.board = "Jh7h4s";
    expect(alistirmaDenetle(a).join()).toMatch(/çizilen kartlar/);
  });

  it("geri bildirimdeki outs listesi hesaplanan listeyle aynı olmalı", () => {
    const a = outsSoru();
    a.neden = String(a.neden).replace("2♥, ", "");
    expect(alistirmaDenetle(a).join()).toMatch(/gerekçedeki kart listesi/);
  });

  it("kapalı kart kullanımı belirsizse (aynı değerde farklı beşliler) reddedilir", () => {
    const a = {
      kimlik: "x",
      tip: "sayi",
      soru: "El bitti, kartlar açıldı. Kaç kapalı kart?",
      dogru: 1,
      tolerans: 0,
      neden: "",
      yanilgi: "",
      kartlar: { el: "KhQd", board: "Kc9s5d3h2c" },
      denetim: { tur: "kapaliKullanim", el: "K♥ Q♦", board: "K♣ 9♠ 5♦ 3♥ 2♣" },
    } as unknown as Al;
    // Per papaz + Q kicker: beşlide K♥ ve Q♦ ikisi de var (2). Tek cevap 2'dir, 1 değil.
    expect(alistirmaDenetle(a).join()).toMatch(/hesaplanan 2/);
  });
});

describe("S15 · Spot masasının metin özeti", () => {
  const spotlar = [
    ...HANDS.map((h) => ({ ad: h.id, h })),
    ...dersler.flatMap((d) => d.alistirmalar.filter((a) => a.tip === "spot").map((a) => ({ ad: `${d.kimlik}/${a.kimlik}`, h: spotEl(a) }))),
  ];

  it("her spotta: aksiyonlar, kahramanın koltuğu, kartları ve 'Sıra sende'; yalnızca görünen kartlar", () => {
    expect(spotlar.length).toBeGreaterThan(109);
    for (const { ad, h } of spotlar) {
      expect(h, ad).not.toBeNull();
      const metin = spotOzeti(h!, replay(h!));
      expect(metin, ad).toMatch(/^Preflop/);
      expect(metin, ad).toMatch(/ Sıra sende\.$/);
      expect(metin, ad).toContain(`Sen ${h!.heroPos}'`);
      expect(metin, ad).toContain(`kartların ${kartMetni(h!.hero)}`);
      expect(metin, ad).not.toMatch(/\d\.\d/); // ondalık virgül
      const izinli = new Set(kartlarIn(kartMetni(h!.hero + (h!.board ?? ""))));
      for (const k of kartlarIn(metin)) expect(izinli.has(k), `${ad} ${k}`).toBe(true);
      expect(metin, ad).not.toMatch(/rakip kartları|Önerilen hamle|Gerekçe:/i);
      expect(metin.includes(h!.reasoning), ad).toBe(false);
    }
  });

  it("koltuk stack'leri (stacklar): farklı stack'li satır içi spot; alan yoksa masa eskisi gibi (Adım 0)", () => {
    const a: Alistirma = {
      kimlik: "a1", tip: "spot", zorluk: 1, soru: "Hamlen?", secenekler: ["Fold", "Call"], dogru: 1, neden: "N.", yanilgi: "Y.", dogrulamaGerekli: false,
      spot: { oyun: "turnuva", oyuncuSayisi: 6, stackBB: 40, heroPoz: "BB", heroEl: "AhKd", aksiyonlar: ["UTG f", "HJ f", "CO f", "BTN f", "SB a"], ante: 1, rakipAraligi: "geniş", stacklar: { SB: 12 } },
    };
    const h = spotEl(a)!;
    const r = replay(h);
    expect(h.stacks).toEqual({ SB: 12 });
    expect([r.seats.SB.start, r.seats.BB.start, r.seats.BTN.start]).toEqual([12, 40, 40]);
    expect(spotOzeti(h, r)).toBe("Preflop: UTG, HJ, CO ve BTN fold etti; SB all-in yaptı (12 BB). Sen BB'desin, kartların A♥ K♦. Pot 14 BB, call için 11 BB. Sıra sende.");
    // Alan yoksa herkes stackBB ile başlar ve masa verisine `stacks` anahtarı hiç eklenmez (mevcut spotlar bayt aynı).
    const { stacklar: _, ...yalin } = a.spot!;
    const h2 = spotEl({ ...a, spot: yalin })!;
    expect("stacks" in h2).toBe(false);
    expect(spotOzeti(h2, replay(h2))).toContain("SB all-in yaptı (40 BB)");
    for (const d of dersler) for (const x of d.alistirmalar) if (x.tip === "spot" && x.spot && !x.spot.stacklar) expect("stacks" in (spotEl(x) ?? {}), `${d.kimlik}/${x.kimlik}`).toBe(false);
  });

  it("Türkçe ekler ve ondalık virgül", () => {
    const oz = (id: string) => {
      const h = HAND_BY_ID.get(id)!;
      return spotOzeti(h, replay(h));
    };
    expect(oz("c08")).toBe("Preflop: UTG, HJ ve CO fold etti; BTN 2,5 BB açtı. Sen SB'desin, kartların A♠ 5♠. Pot 4 BB, call için 2 BB. Sıra sende.");
    expect(oz("c09")).toContain("BTN 8 BB'ye raise etti");
    expect(oz("r-CO-77")).toContain("Sen CO'dasın");
    expect(oz("r-BTN-A2s")).toContain("Preflop: herkes sana kadar fold etti. Sen BTN'desin");
    expect(oz("c15")).toContain("Flop K♠ 7♦ 2♣ (pot 5,5 BB): BB check etti.");
  });
});
