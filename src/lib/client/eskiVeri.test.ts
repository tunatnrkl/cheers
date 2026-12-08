import { describe, expect, it } from "vitest";
import { ESKI_ANAHTARLAR, eskiVeriDosyasi, eskiVeriOku, type Okuyucu } from "./eskiVeri";

/** Yalnızca getItem çağrısına izin veren sahte depo; başka bir yöntem çağrılırsa test düşer. */
function depo(veri: Record<string, string>): Okuyucu & { cagrilar: string[] } {
  const cagrilar: string[] = [];
  return new Proxy(
    { cagrilar, getItem: (a: string) => (cagrilar.push(a), a in veri ? veri[a] : null) },
    {
      get(h, p) {
        if (p === "getItem" || p === "cagrilar") return h[p as "getItem" | "cagrilar"];
        throw new Error(`izin yok: ${String(p)}`);
      },
    },
  );
}

describe("eski alıştırma verisi (salt okuma)", () => {
  it("iki anahtar da yoksa ya da boşsa null", () => {
    expect(eskiVeriOku(depo({}))).toBeNull();
    expect(eskiVeriOku(depo({ "pd-cevaplar": "[]", "pd-kayitli": "" }))).toBeNull();
    expect(eskiVeriOku(null)).toBeNull();
    expect(eskiVeriOku(undefined)).toBeNull();
  });

  it("dolu anahtarları okur, yalnızca getItem çağırır", () => {
    const d = depo({ "pd-cevaplar": '[{"handId":"c1","chosen":0}]' });
    const v = eskiVeriOku(d);
    expect(v).toEqual({ "pd-cevaplar": [{ handId: "c1", chosen: 0 }], "pd-kayitli": null });
    expect(d.cagrilar).toEqual([...ESKI_ANAHTARLAR]);
  });

  it("bozuk JSON çökertmez, ham metin olarak korunur", () => {
    const v = eskiVeriOku(depo({ "pd-kayitli": "{bozuk" }));
    expect(v?.["pd-kayitli"]).toBe("{bozuk");
  });

  it("depo hata fırlatırsa null döner", () => {
    const patlak: Okuyucu = {
      getItem() {
        throw new Error("SecurityError");
      },
    };
    expect(eskiVeriOku(patlak)).toBeNull();
  });

  it("dosya içeriği iki anahtarı da taşır", () => {
    const v = eskiVeriOku(depo({ "pd-cevaplar": "[1]", "pd-kayitli": "[2]" }))!;
    const j = JSON.parse(eskiVeriDosyasi(v, new Date("2026-12-08T10:00:00Z")));
    expect(j["pd-cevaplar"]).toEqual([1]);
    expect(j["pd-kayitli"]).toEqual([2]);
    expect(j.indirildi).toBe("2026-12-08T10:00:00.000Z");
  });
});
