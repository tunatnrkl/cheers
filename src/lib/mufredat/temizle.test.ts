import { describe, expect, it } from "vitest";
import veri from "@/data/mufredat.json";
import { adEki, adlarKur, atiflariTemizle, kodlariCevir, metniTemizle, nesneyiTemizle } from "../../../scripts/mufredat/temizle.mts";

const ad = adlarKur(veri as never);

describe("müfredat metin temizliği: ekler (iskelet 8.4)", () => {
  it.each([
    ["de", "dersinde"],
    ["te", "dersinde"],
    ["da", "dersinde"],
    ["e", "dersine"],
    ["a", "dersine"],
    ["ye", "dersine"],
    ["den", "dersinden"],
    ["ten", "dersinden"],
    ["i", "dersini"],
    ["ı", "dersini"],
    ["u", "dersini"],
    ["ü", "dersini"],
    ["in", "dersinin"],
    ["nin", "dersinin"],
    ["teki", "dersindeki"],
    [undefined, "dersi"],
  ])("ders + '%s' → %s", (ek, beklenen) => {
    expect(adEki("ders", false, ek)).toBe(beklenen);
  });

  it("ünite ve çoğul", () => {
    expect(adEki("unite", false, "te")).toBe("ünitesinde");
    expect(adEki("unite", false, "nin")).toBe("ünitesinin");
    expect(adEki("ders", true, undefined)).toBe("dersleri");
    expect(adEki("ders", true, "teki")).toBe("derslerindeki");
  });

  it("bilinmeyen ek sessizce geçmez", () => {
    expect(() => adEki("ders", false, "le")).toThrow();
  });
});

describe("müfredat metin temizliği: kodlar ve atıflar", () => {
  it("ders kodu ders adına çevrilir", () => {
    expect(kodlariCevir("nedenini c5-d4'te göreceksin.", ad)).toBe("nedenini “SB'den açılış” dersinde göreceksin.");
    expect(kodlariCevir("bağlıdır (o3-d4).", ad)).toBe("bağlıdır (“Erken, geç pozisyon ve blind'ler” dersi).");
    expect(kodlariCevir("(o3-d2, o3-d3)", ad)).toBe("(“Pozisyonda ve pozisyonsuz” ve “Son konuşmanın değeri” dersleri)");
  });

  it("ünite kodu ünite adına çevrilir", () => {
    expect(kodlariCevir("o4'te gördün", ad)).toBe("“Başlangıç elleri” ünitesinde gördün");
    expect(kodlariCevir("(o3, o4)", ad)).toBe("(“Pozisyon” ve “Başlangıç elleri” üniteleri)");
  });

  it("bilinmeyen kod ve spot kimliği olduğu gibi kalır", () => {
    expect(kodlariCevir("spot c04 ve c99-d1", ad)).toBe("spot c04 ve c99-d1");
  });

  it("atıflar", () => {
    expect(atiflariTemizle("Bu ünitedeki aralıklar sitenin Range aracındaki yaklaşık çalışma aralıklarıdır.")).toBe(
      "Bu ünitedeki aralıklar Cheers'ın yaklaşık çalışma aralıklarıdır.",
    );
    expect(atiflariTemizle("Sitenin push aralıkları (src/data/ranges.json) kendi")).toBe("Cheers'ın push aralıkları kendi");
    expect(atiflariTemizle("15 BB, sözlükteki push/fold sınırının")).toBe("15 BB, push/fold tanımındaki sınırın");
    expect(atiflariTemizle("sitedeki spotlarda")).toBe("derslerdeki spotlarda");
  });

  it("kod aralığı silinir", () => {
    expect(metniTemizle("temel üniteler (o1–o4), açılış", ad)).toBe("temel üniteler, açılış");
  });

  it("kimlik, spot bağlantısı ve denetim alanlarına dokunulmaz", () => {
    const a = { kimlik: "c10-d1", spotKimlik: "c10", denetim: { tur: "outs", not: "c5-d4'te" }, neden: "c5-d4'te" };
    expect(nesneyiTemizle(a, ad)).toEqual({ ...a, neden: "“SB'den açılış” dersinde" });
  });
});
