import { describe, expect, it } from "vitest";
import veri from "@/data/mufredat.json";
import { GLOSSARY } from "@/data/glossary";
import { HANDS } from "@/data/hands";
import { dogrula, yasakKaliplar } from "./dogrula";
import type { Alistirma, Mufredat } from "./tipler";

const m = veri as unknown as Mufredat;
const baglam = { terimler: new Set(GLOSSARY.map((g) => g.term)), spotKimlikleri: new Set(HANDS.map((h) => h.id)) };
const kopya = (): Mufredat => JSON.parse(JSON.stringify(m));

describe("müfredat verisi", () => {
  it("yüklenen dosya hatasız", () => {
    expect(dogrula(m, baglam)).toEqual([]);
  });

  it("ölçek: pist başına ünite (cash 10–14, turnuva 10–20), ünite başına normal ders (4–8; turnuva ileri bölümü 6–12), her ünitede kontrol ve tekrar", () => {
    expect(m.pistler.map((p) => [p.kimlik, p.uniteler.length])).toEqual([["cash", 13], ["turnuva", 20]]);
    for (const u of m.uniteler) {
      const n = u.dersler.filter((d) => d.tur === "ders").length;
      // Turnuva ileri bölümü (seviye 6–10; tasarim.md 2.5): ünite başına 6–12 ders.
      const ileri = u.kimlik.startsWith("t") && u.seviye >= 6;
      expect(n, u.kimlik).toBeGreaterThanOrEqual(ileri ? 6 : 4);
      expect(n, u.kimlik).toBeLessThanOrEqual(ileri ? 12 : 8);
      expect(u.dersler.filter((d) => d.tur === "kontrol").length, u.kimlik).toBe(1);
      // "-m" düğümleri ("Masada karar", Dalga 4) isteğe bağlı ek tekrardır; ünitenin kendi tekrarı yine tektir.
      expect(u.dersler.filter((d) => d.tur === "tekrar" && !d.kimlik.endsWith("-m")).length, u.kimlik).toBe(1);
      expect(u.dersler.filter((d) => d.kimlik.endsWith("-m")).every((d) => d.tur === "tekrar" && !d.zorunlu), u.kimlik).toBe(true);
    }
  });

  it("her pistte seviye 1'den 10'a ulaşılır ve en geç 3 ünitede bir seviye testi vardır", () => {
    const by = new Map(m.uniteler.map((u) => [u.kimlik, u]));
    for (const p of m.pistler) {
      const us = p.uniteler.map((k) => by.get(k)!);
      expect(us[0].seviye).toBe(1);
      expect(us.at(-1)!.seviye).toBe(10);
      let ara = 0;
      for (const u of us) {
        ara++;
        if (u.dersler.some((d) => d.tur === "test")) ara = 0;
        expect(ara, `${p.kimlik} ${u.kimlik}`).toBeLessThanOrEqual(3);
      }
      expect(ara, `${p.kimlik} bitirme testi`).toBe(0);
    }
  });
});

describe("önkoşul grafiğinin bütünlüğü", () => {
  const by = new Map(m.uniteler.map((u) => [u.kimlik, u]));
  const dersler = new Map(m.uniteler.flatMap((u) => u.dersler).map((d) => [d.kimlik, d]));
  const kapanis = (k: string, g = new Set<string>()): Set<string> => {
    for (const o of dersler.get(k)!.onkosul) if (!g.has(o)) kapanis(o, g.add(o));
    return g;
  };
  it("pistin ilk dersi dışında her dersin en az bir önkoşulu var", () => {
    const ilkler = new Set(m.pistler.map((p) => by.get(p.uniteler[0])!.dersler[0].kimlik));
    const yetim = [...dersler.values()].filter((d) => !ilkler.has(d.kimlik) && d.onkosul.length === 0).map((d) => d.kimlik);
    expect(yetim).toEqual([]);
  });
  it("bitirme testine ulaşmak için pistteki bütün kontrol dersleri gerekir", () => {
    for (const p of m.pistler) {
      const son = by.get(p.uniteler.at(-1)!)!.dersler.find((d) => d.tur === "test")!;
      const k = kapanis(son.kimlik);
      const eksik = p.uniteler.map((u) => `${u}-k`).filter((x) => !k.has(x));
      expect(eksik, p.kimlik).toEqual([]);
    }
  });
});

describe("doğrulayıcı hataları yakalar", () => {
  it("önkoşul döngüsü", () => {
    const k = kopya();
    k.uniteler[0].dersler[0].onkosul = [k.uniteler[0].dersler[1].kimlik];
    expect(dogrula(k).join("\n")).toMatch(/önkoşul döngüsü/);
  });
  it("sonradan öğretilen derse dayanma", () => {
    const k = kopya();
    k.uniteler.find((u) => u.kimlik === "o1")!.dersler[1].onkosul.push("c8-d4");
    expect(dogrula(k).join("\n")).toMatch(/kendinden sonra gelen c8-d4/);
  });
  it("eksik önkoşul ve bilinmeyen terim", () => {
    const k = kopya();
    k.uniteler[0].dersler[2].onkosul.push("yok-d9");
    k.uniteler[0].dersler[2].terimler = ["Uydurma Terim"];
    const h = dogrula(k, baglam).join("\n");
    expect(h).toMatch(/önkoşul bulunamadı: yok-d9/);
    expect(h).toMatch(/sözlükte olmayan terim: Uydurma Terim/);
  });
  it("dolu derste alıştırma sayısı, tip çeşitliliği ve rakip eli sızıntısı", () => {
    const k = kopya();
    const d = k.uniteler[0].dersler[0];
    const a = (i: number, ek: Partial<Alistirma> = {}): Alistirma => ({
      kimlik: `a${i}`, tip: "secmeli", zorluk: 1, soru: "Soru?", secenekler: ["A", "B"], dogru: 0, neden: "Çünkü.", yanilgi: "Yanılgı.", dogrulamaGerekli: false, ...ek,
    });
    d.durum = "dolu";
    d.anlatim = ["Bir.", "İki."];
    d.alistirmalar = [a(1), a(2), a(3, {
      tip: "spot", dogru: 1,
      spot: { oyun: "cash", oyuncuSayisi: 6, stackBB: 100, heroPoz: "BB", heroEl: "AhKd", aksiyonlar: ["BTN r2.5", "SB f"], rakipAraligi: "BTN elinde Qs Qd tutuyor" },
    })];
    const h = dogrula(k).join("\n");
    expect(h).toMatch(/8 ile 12 alıştırma ister \(şu an 3\)/);
    expect(h).toMatch(/en az 3 farklı alıştırma tipi/);
    expect(h).toMatch(/rakip aralığında somut bir el yazılmış/);
  });
  it("rakip eli sızıntısı: simgeli yazım, bitişik simge ve hero eliyle aynı soruda", () => {
    const dene = (soru: string, rakipAraligi: string, secenekler = ["Fold", "Call"]) => {
      const k = kopya();
      const d = k.uniteler[0].dersler[0];
      d.durum = "dolu";
      d.anlatim = ["Bir.", "İki."];
      d.alistirmalar = [{
        kimlik: "a1", tip: "spot", zorluk: 1, soru, secenekler, dogru: 0, neden: "N.", yanilgi: "Y.", dogrulamaGerekli: false,
        spot: { oyun: "cash", oyuncuSayisi: 6, stackBB: 100, heroPoz: "BB", heroEl: "AhKd", aksiyonlar: ["BTN r2.5", "SB f"], rakipAraligi },
      }];
      return dogrula(k).join("\n");
    };
    expect(dene("Ne yaparsın?", "BTN A♠ K♦ ile açtı")).toMatch(/rakip aralığında somut bir el/);
    expect(dene("Ne yaparsın?", "BTN Q♥Q♦ tutuyor")).toMatch(/rakip aralığında somut bir el/);
    expect(dene("Elin AhKd. Rakip QsQd tutuyor.", "BTN'nin açılış aralığı")).toMatch(/hero eli dışında somut bir el var \(QsQd\)/);
    expect(dene("Ne yaparsın?", "BTN'nin açılış aralığı", ["Fold", "Call (rakipte 7c7d var)"])).toMatch(/hero eli dışında somut bir el var \(7c7d\)/);
    // Hero eli tek başına ve aralık dili (AKs, 77+, A5s–A2s) hata değildir.
    expect(dene("Elin AhKd, BB'desin.", "BTN'nin açılış aralığı: 77+, AKs, A5s–A2s, KQo")).not.toMatch(/somut bir el/);
    expect(dene("Elin A♥ K♦.", "geniş aralık")).not.toMatch(/somut bir el/);
  });
  it("pist ünite sınırı pist bazlı: turnuva 10–20, cash 10–14 (Kapı P)", () => {
    expect(dogrula(m).join("\n")).not.toMatch(/ünite içermeli/);
    const k = kopya();
    const pist = (id: string) => k.pistler.find((p) => p.kimlik === id)!;
    pist("turnuva").uniteler.push("t17"); // 21 ünite
    pist("cash").uniteler.push("c13", "c13"); // 15 ünite
    const h = dogrula(k).join("\n");
    expect(h).toMatch(/turnuva: pist 10 ile 20 ünite içermeli \(şu an 21\)/);
    expect(h).toMatch(/cash: pist 10 ile 14 ünite içermeli \(şu an 15\)/);
  });
  it("spot koltuk stack'leri (stacklar): geçersiz koltuk ve pozitif olmayan değer reddedilir", () => {
    const dene = (stacklar: unknown) => {
      const k = kopya();
      const d = k.uniteler[0].dersler[0];
      d.durum = "dolu";
      d.anlatim = ["Bir.", "İki."];
      d.alistirmalar = [{
        kimlik: "a1", tip: "spot", zorluk: 1, soru: "Hamlen?", secenekler: ["Fold", "Call"], dogru: 0, neden: "N.", yanilgi: "Y.", dogrulamaGerekli: false,
        spot: { oyun: "turnuva", oyuncuSayisi: 6, stackBB: 40, heroPoz: "BB", heroEl: "AhKd", aksiyonlar: ["SB a"], ante: 1, rakipAraligi: "geniş", stacklar } as never,
      }];
      return dogrula(k).join("\n");
    };
    expect(dene({ SB: 12 })).not.toMatch(/koltuk stack/);
    expect(dene({ LJ: 12 })).toMatch(/koltuk stack'inde geçersiz koltuk: LJ/);
    expect(dene({ SB: 0 })).toMatch(/koltuk stack'i pozitif bir sayı olmalı \(SB: 0\)/);
    expect(dene({ SB: -5 })).toMatch(/pozitif bir sayı olmalı/);
    expect(dene({ SB: "12" })).toMatch(/pozitif bir sayı olmalı/);
    expect(dene([12])).toMatch(/\{ koltuk: BB \} biçiminde/);
  });
  it("sayı sorusunda tolerans, seçmelide geçersiz cevap", () => {
    const k = kopya();
    const d = k.uniteler[0].dersler[0];
    d.durum = "dolu";
    d.anlatim = ["Bir.", "İki."];
    const temel = { zorluk: 1, soru: "S?", neden: "N.", yanilgi: "Y.", dogrulamaGerekli: false };
    d.alistirmalar = [
      { ...temel, kimlik: "a1", tip: "sayi", dogru: 27.3 },
      { ...temel, kimlik: "a2", tip: "secmeli", secenekler: ["A", "B"], dogru: 2 },
    ] as Alistirma[];
    const h = dogrula(k).join("\n");
    expect(h).toMatch(/a1: sayı sorusunda tolerans/);
    expect(h).toMatch(/a2: doğru cevap seçeneklerden birinin sırası olmalı/);
  });
});

describe("görünen metin temizliği (S2, iskelet 8.4)", () => {
  const BEKLEYEN = new Set<string>();

  it("iç ders kodu ve silinen özelliklere atıf yok", () => {
    expect(yasakKaliplar(m, BEKLEYEN)).toEqual([]);
  });

  it("denetim yasak kalıbı yakalar", () => {
    const k = kopya();
    k.uniteler[0].dersler[0].anlatim = ["Bunu c5-d4'te göreceksin; sitenin Range aracındaki aralıklar."];
    const h = yasakKaliplar(k, BEKLEYEN);
    expect(h).toHaveLength(2);
    expect(h[0]).toMatch(/^o1\/dersler\/anlatim/);
  });

  it("denetim ekli ünite kodunu da yakalar (kazanımlar dahil)", () => {
    const k = kopya();
    k.uniteler[0].dersler[0].kazanimlar = ["ortak temel ünitelerin (o1'den bu üniteye kadar) kazanımları"];
    expect(yasakKaliplar(k, BEKLEYEN)).toHaveLength(1);
  });

  it("kimlik ve denetim alanları metin sayılmaz", () => {
    const k = kopya();
    expect(yasakKaliplar(k, BEKLEYEN).length).toBe(0);
    expect(JSON.stringify(k.uniteler[0].dersler[0].kimlik)).toMatch(/o1-d1/);
  });

  // 151: "BB ante" yalnızca emekli "Ante ve BB ante" dersindeydi (Adım 0); sözlükte kalır.
  it("ders içi terimler: dersin bütün terimleri sözlükte var (151 terim)", () => {
    const terimler = new Set(m.uniteler.flatMap((u) => u.dersler.flatMap((d) => d.terimler ?? [])));
    const sozluk = new Set(GLOSSARY.map((g) => g.term));
    expect([...terimler].filter((t) => !sozluk.has(t))).toEqual([]);
    expect(terimler.size).toBeGreaterThanOrEqual(151);
    for (const g of GLOSSARY) expect(g.def.trim().length, g.term).toBeGreaterThan(10);
  });

  it("turnuva kursu terimleri sözlükte (tasarim.md 4.8): tanımda sayı yok; Reshove ve Flat call eş ad", () => {
    const by = new Map(GLOSSARY.map((g) => [g.term, g]));
    const yeni = ["Maniac", "Balina (whale)", "Eğlence oyuncusu (fish)", "Reg (düzenli oyuncu)", "Kova (bucketing)", "Aralık bahsi (range bet)", "Delayed c-bet",
      "Tavanlı aralık (capped range)", "BvB (blind'e karşı blind)", "PKO (progressive knockout)", "Ladder (basamak atlamak)", "Min-cash", "Turbo / hyper", "VPIP / PFR",
      "Popülasyon eğilimi", "Kalın value", "Sonuç odaklı düşünme"];
    for (const t of yeni) {
      expect(by.has(t), t).toBe(true);
      expect(["strateji", "turnuva"]).toContain(by.get(t)!.cat);
      expect(by.get(t)!.def, t).not.toMatch(/\d/);
    }
    expect(by.get("Resteal")!.aliases).toContain("reshove");
    expect(by.get("Cold call")!.aliases).toContain("flat call");
    expect(new Set(GLOSSARY.map((g) => g.slug)).size).toBe(GLOSSARY.length);
    expect(new Set(GLOSSARY.map((g) => g.term)).size).toBe(GLOSSARY.length);
  });
});
