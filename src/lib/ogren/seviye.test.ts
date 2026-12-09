// Dalga 2 (S4, S6): seviye, yerleştirme, kısa seviye testi, mola notu, kayıt v2 ve v1'den geçiş.
// Yerleştirme ve bant testleri gerçek müfredatla (iskelet §12/3–5); saat her yerde dışarıdan verilir.
import { describe, expect, it } from "vitest";
import gercek from "@/data/mufredat.json";
import type { Mufredat } from "@/lib/mufredat/tipler";
import { type DepoErisimi, depodanYukle, eskiAnahtar } from "./depo";
import {
  ANAHTAR,
  type Durum,
  ESKI_ANAHTAR,
  HATA_SINIRI,
  KISA_TEST_EN_FAZLA,
  KISA_TEST_TAVAN,
  type KisaTest,
  type OturumCevabi,
  SEVIYE_GRUBU,
  ayrilmaEki,
  bantSorulari,
  baslangicSirasi,
  bosDurum,
  depoYukle,
  dersDurumu,
  disaAktar,
  durumCoz,
  gecerliHatalar,
  iceAktar,
  kisaTestBantlari,
  kisaTestBaslat,
  kisaTestCevapla,
  kurulumBitir,
  kurulumGerekli,
  molaGerekli,
  oturumAc,
  oturumSay,
  oturumSorulari,
  oturumUygula,
  pistOzeti,
  seviyeAyarla,
  seviyeOku,
  seviyeden,
  tekrarVadeleri,
  yerlestir,
  zayifDersler,
} from "./ilerleme";
import { type PistKimlik, dizinKur, icerikVar, pistUniteleri } from "./yol";

const g = dizinKur(gercek as unknown as Mufredat);
const baslik = (k: string | null) => (k ? g.dersler.get(k)?.baslik : null);
const uniteBasligi = (k: string | null) => (k ? g.uniteler.get(g.dersUnite.get(k) ?? "")?.baslik : null);
const seviyeli = (pist: PistKimlik, n: number | null): Durum => ({ ...bosDurum(), seviye: { ...bosDurum().seviye, [pist]: n } });
const an = (gun: number, saat = 12, dk = 0) => new Date(2026, 11, gun, saat, dk);

function bitir(dz: typeof g, durum: Durum, kimlik: string, simdi: Date) {
  const cevaplar: OturumCevabi[] = oturumSorulari(dz, durum, kimlik, "ders").map((s) => ({ ders: s.ders, alistirma: s.a.kimlik, sonuc: "d" }));
  return oturumUygula(dz, oturumAc(durum, simdi), { kimlik, mod: "ders", cevaplar }, simdi);
}

// Turnuva ileri bölümü (t7–t17) yazar gruplarınca doldurulur (tasarim.md 5.2). Turnuvaya özgü yerleştirme ve bant
// testleri gerçek içeriğe bağlı kalmasın diye iki kopya: ileri bölüm boş (Adım 0 durumu) ve sahte içerikle dolu.
const ILERI = ["t7", "t8", "t9", "t10", "t11", "t12", "t13", "t14", "t15", "t16", "t17"];
function ileriKopya(uniteler: string[], dolu: boolean) {
  const k = JSON.parse(JSON.stringify(gercek)) as Mufredat;
  for (const u of k.uniteler)
    if (uniteler.includes(u.kimlik))
      for (const d of u.dersler) {
        d.durum = "iskelet";
        d.alistirmalar = [];
        if (dolu && (d.tur === "ders" || d.tur === "kontrol")) {
          d.durum = "dolu";
          d.alistirmalar = [{ kimlik: "a1", tip: "secmeli", zorluk: 1, soru: `${d.kimlik}?`, secenekler: ["A", "B"], dogru: 0, neden: "N.", yanilgi: "Y.", dogrulamaGerekli: false }];
        }
      }
  return dizinKur(k);
}
const dolu = (uniteler: string[]) => ileriKopya(uniteler, true);
/** Gerçek müfredat, turnuva ileri bölümü boş (Adım 0 sonrası durum). */
const gT = ileriKopya(ILERI, false);

describe("seviye ekranı metinleri (S6/2)", () => {
  it("ayrılma ekleri iskelet §4'teki tabloyla aynı (10 seviye)", () => {
    const beklenen = ["1'den", "2'den", "3'ten", "4'ten", "5'ten", "6'dan", "7'den", "8'den", "9'dan", "10'dan"];
    for (let n = 1; n <= 10; n++) {
      expect(`${n}'${ayrilmaEki(n)}`).toBe(beklenen[n - 1]);
      expect(seviyeden(n)).toBe(`Seviye ${beklenen[n - 1]}`);
    }
  });
  it("grup adları ikişerli", () => {
    expect([1, 3, 5, 7, 9].map((n) => SEVIYE_GRUBU[n])).toEqual(["Yeni başlıyorum", "Temelleri biliyorum", "Düzenli oynuyorum", "Deneyimliyim", "İleri seviye"]);
    for (let n = 1; n <= 10; n += 2) expect(SEVIYE_GRUBU[n + 1]).toBe(SEVIYE_GRUBU[n]);
  });
  it("yazı alanı: 'orta seviyedeyim' → 5; sayı önce gelir; anahtar kelimeler", () => {
    expect(seviyeOku("orta seviyedeyim")).toBe(5);
    expect(seviyeOku("5")).toBe(5);
    expect(seviyeOku("yeni başladım ama 4 diyelim")).toBe(4);
    expect(seviyeOku("hiç bilmiyorum")).toBe(1);
    expect(seviyeOku("Temel kuralları biliyorum")).toBe(3);
    expect(seviyeOku("Düzenli oynarım")).toBe(5);
    expect(seviyeOku("deneyimliyim")).toBe(7);
    expect(seviyeOku("İLERİ")).toBe(9);
    expect(seviyeOku("uzman")).toBe(9);
    expect(seviyeOku("12")).toBeNull();
    // Süre (turnuva tasarımı 3.3/1): süredeki sayı seviye sayılmaz.
    expect(seviyeOku("2 yıldır oynuyorum")).toBe(6);
    expect(seviyeOku("2 YILDIR")).toBe(6);
    expect(seviyeOku("10 yıldır")).toBe(6);
    expect(seviyeOku("bir senedir turnuva oynuyorum")).toBe(6);
    expect(seviyeOku("yıllardır oynuyorum")).toBe(6);
    expect(seviyeOku("birkaç yıldır")).toBe(6);
    expect(seviyeOku("6 aydır")).toBe(3);
    expect(seviyeOku("5 ayrı turnuva")).toBe(5);
    // "iyi": kelime başında; olumsuz 6 vermez.
    expect(seviyeOku("iyiyim")).toBe(6);
    expect(seviyeOku("İyi oynuyorum")).toBe(6);
    expect(seviyeOku("iyi değilim")).not.toBe(6);
    expect(seviyeOku("pek iyi değil")).not.toBe(6);
    expect(seviyeOku("iyi oynamıyorum değil")).not.toBe(6);
    expect(seviyeOku("iyiyim değil")).not.toBe(6);
    expect(seviyeOku("giyim")).toBeNull();
    expect(seviyeOku("biriyim")).toBeNull();
    expect(seviyeOku("")).toBeNull();
    expect(seviyeOku("bilmem")).toBeNull();
  });
  it("buton: 'Seviye 5'ten başla · 3-bet ve ötesi'", () => {
    const us = pistUniteleri(g, "cash");
    expect(`${seviyeden(5)} başla · ${us[baslangicSirasi(g, "cash", 5)].baslik}`).toBe("Seviye 5'ten başla · 3-bet ve ötesi");
  });
  it("içeriği olmayan üniteler 'hazırlanıyor' (seviye listesi için)", () => {
    const bos = pistUniteleri(g, "cash").filter((u) => !u.dersler.some((d) => icerikVar(g, d))).map((u) => u.seviye);
    expect(bos).toEqual([8, 9, 10]);
    // Turnuva ileri bölümü (t7–t17; tasarim.md 2.5) yazar gruplarınca doldurulana kadar boş; temel bölüm dolu.
    const bosT = pistUniteleri(gT, "turnuva").filter((u) => !u.dersler.some((d) => icerikVar(gT, d))).map((u) => u.seviye);
    expect(bosT).toEqual([6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 10]);
    const bosGercek = pistUniteleri(g, "turnuva").filter((u) => !u.dersler.some((d) => icerikVar(g, d))).map((u) => u.kimlik);
    expect(bosGercek.every((k) => ILERI.includes(k))).toBe(true);
  });
});

describe("yerleştirme (S6/3; iskelet §4.1, §12/3–5, 12)", () => {
  it("başlangıç ünitesi: seviyesi ≥ N olan ilk ünite; yoksa son; seviye yoksa ilk", () => {
    const us = pistUniteleri(g, "cash");
    expect(us[baslangicSirasi(g, "cash", 5)].kimlik).toBe("c7");
    expect(us[baslangicSirasi(g, "cash", 1)].kimlik).toBe("o1");
    expect(us[baslangicSirasi(g, "cash", 3)].kimlik).toBe("o4");
    expect(us[baslangicSirasi(g, "cash", 10)].kimlik).toBe("c13");
    expect(baslangicSirasi(g, "cash", null)).toBe(0);
    expect(pistUniteleri(g, "turnuva")[baslangicSirasi(g, "turnuva", 8)].kimlik).toBe("t11");
    // "1–2 yıl oynuyorum / iyiyim" = seviye 6 → "Preflop ileri" (tasarim.md 3.2)
    expect(pistUniteleri(g, "turnuva")[baslangicSirasi(g, "turnuva", seviyeOku("2 yıldır oynuyorum"))].baslik).toBe("Preflop ileri: stack derinliğine göre");
    expect(pistUniteleri(g, "turnuva").map((u) => u.kimlik)).toEqual(["o1", "o2", "t1", "o3", "o4", "t3", "t4", "t5", "t6", "t7", "t8", "t9", "t10", "t11", "t12", "t13", "t14", "t15", "t16", "t17"]);
  });
  it("Cash seviye 5: öneri '3-bet nedir, neden yapılır'; uyarı yok", () => {
    const y = yerlestir(g, seviyeli("cash", 5), "cash");
    expect(baslik(y.oneri)).toBe("3-bet nedir, neden yapılır");
    expect(y.hazirlaniyor).toBe(false);
  });
  it("Cash seviye 9: öneri 'Deste ve kartlar' değil; en yakın hazır ünitenin ilk dersi; uyarı var", () => {
    const y = yerlestir(g, seviyeli("cash", 9), "cash");
    expect(baslik(y.oneri)).not.toBe("Deste ve kartlar");
    expect(uniteBasligi(y.oneri)).toBe("Value ve blöf");
    expect(baslik(y.oneri)).toBe("Value bet");
    expect(y.hazirlaniyor).toBe(true);
    // O ders bitince öneri aynı ünitenin sıradaki dersine kayar (ilk "uygun" ders).
    const sonra = yerlestir(g, bitir(g, seviyeli("cash", 9), y.oneri!, an(1)).durum, "cash");
    expect(g.dersUnite.get(sonra.oneri!)).toBe("c10");
    expect(sonra.oneri).not.toBe(y.oneri);
  });
  it("Turnuva seviye 8 (ileri bölüm boşken): öneri 'All-in'e call' ünitesinin ilk dersi; seviye 1: 'Deste ve kartlar'", () => {
    const y = yerlestir(gT, seviyeli("turnuva", 8), "turnuva");
    expect(gT.uniteler.get(gT.dersUnite.get(y.oneri!)!)!.baslik).toBe("All-in'e call");
    expect(y.oneri).toBe(pistUniteleri(gT, "turnuva").find((u) => u.baslik === "All-in'e call")!.dersler[0].kimlik);
    expect(y.hazirlaniyor).toBe(true);
    expect(baslik(yerlestir(g, seviyeli("turnuva", 1), "turnuva").oneri)).toBe("Deste ve kartlar");
  });
  it("seviye yoksa eski davranış: ilk bitmemiş zorunlu ders; bütün hazır dersler bitince null", () => {
    expect(yerlestir(g, bosDurum(), "cash").oneri).toBe("o1-d1");
    const hepsi: Durum = { ...bosDurum(), dersler: {} };
    for (const d of g.dersler.values()) hepsi.dersler[d.kimlik] = { tamam: "2026-12-01T10:00:00.000Z", sonuclar: [], yanlis: [], tur: 1 };
    expect(yerlestir(g, hepsi, "cash").oneri).toBeNull();
    expect(pistOzeti(g, hepsi, "cash").siradaki).toBeNull();
  });
  it("öneri hiçbir zaman tekrar ya da ünite sonu testi değildir; haric verilen ders atlanır", () => {
    for (const pist of ["cash", "turnuva"] as const)
      for (let n = 1; n <= 10; n++) {
        const o = yerlestir(g, seviyeli(pist, n), pist).oneri!;
        expect(["ders", "kontrol"]).toContain(g.dersler.get(o)!.tur);
        expect(yerlestir(g, seviyeli(pist, n), pist, o).oneri).not.toBe(o);
      }
  });
});

describe("'Seviyenle geçildi' (S6/4; iskelet §4.1/4–5)", () => {
  const d = seviyeli("cash", 5);
  it("başlangıçtan önceki dersler 'gecildi', sonrası 'acik'; içeriksiz dersler 'yakinda'", () => {
    expect(dersDurumu(g, d, "o1-d1", "cash")).toBe("gecildi");
    expect(dersDurumu(g, d, "c6-k", "cash")).toBe("gecildi");
    expect(dersDurumu(g, d, "c7-d1", "cash")).toBe("acik");
    expect(dersDurumu(g, d, "c11-d1", "cash")).toBe("yakinda");
    // pist verilmezse ya da o pistte seviye seçilmemişse geçildi yok
    expect(dersDurumu(g, d, "o1-d1")).toBe("acik");
    expect(dersDurumu(g, d, "o1-d1", "turnuva")).toBe("acik");
  });
  it("tamamlanmış sayılmaz: ilerleme yüzdesine ve XP'ye girmez; çalışılınca tamam olur", () => {
    const o = pistOzeti(g, d, "cash");
    expect(o).toMatchObject({ tamam: 0, yuzde: 0, seviye: 5 });
    expect(d.xp).toBe(0);
    const r = bitir(g, d, "o1-d1", an(1));
    expect(dersDurumu(g, r.durum, "o1-d1", "cash")).toBe("usta");
    expect(pistOzeti(g, r.durum, "cash").tamam).toBe(1);
  });
  it("başlanmış ders 'devam' görünür; seviye değiştirmek tamamlanan dersleri silmez", () => {
    const r = bitir(g, d, "c7-d1", an(1)).durum;
    const ust = seviyeAyarla(r, "cash", 9);
    expect(ust.dersler).toEqual(r.dersler);
    expect(dersDurumu(g, ust, "c7-d1", "cash")).toBe("usta");
    expect(dersDurumu(g, { ...ust, dersler: { ...ust.dersler, "c7-d2": { basla: "2026-12-01T10:00:00.000Z", sonuclar: [], yanlis: [], tur: 0 } } }, "c7-d2", "cash")).toBe("devam");
    expect(dersDurumu(g, ust, "c7-d2", "cash")).toBe("gecildi");
  });
  it("öneri hazır olmayan seviyeden önceki üniteye düşünce o ders ve ünitesi 'geçildi' görünmez (iskelet §4.3: şu anki ders önce gelir)", () => {
    for (const [pist, n] of [["cash", 8], ["cash", 9], ["cash", 10], ["turnuva", 7], ["turnuva", 10]] as const) {
      const dz = pist === "turnuva" ? gT : g;
      const s = seviyeli(pist, n);
      const y = yerlestir(dz, s, pist);
      expect(y.hazirlaniyor).toBe(true);
      const u = dz.dersUnite.get(y.oneri!)!;
      for (const x of dz.uniteler.get(u)!.dersler) expect(dersDurumu(dz, s, x.kimlik, pist)).not.toBe("gecildi");
      expect(y.gecildiSiniri).toBe(pistUniteleri(dz, pist).findIndex((v) => v.kimlik === u));
      // Önceki üniteler yine "geçildi"
      expect(dersDurumu(dz, s, "o1-d1", pist)).toBe("gecildi");
    }
    // Hazır başlangıç ünitesinde sınır başlangıçtır
    expect(yerlestir(g, seviyeli("cash", 5), "cash").gecildiSiniri).toBe(yerlestir(g, seviyeli("cash", 5), "cash").baslangic);
    expect(yerlestir(g, bosDurum(), "cash").gecildiSiniri).toBe(0);
  });
  it("seviyeAyarla yalnızca o pistin seviyesini değiştirir ve 1–10'a sıkıştırır", () => {
    const r = seviyeAyarla(bosDurum(), "turnuva", 14);
    expect(r).toEqual({ ...bosDurum(), seviye: { cash: null, turnuva: 10 } });
  });
  it("kurulumBitir hedefi yazar ve kurulumu kapatır", () => {
    expect(kurulumBitir(bosDurum(), 3)).toMatchObject({ hedef: 3, kurulum: { tamam: true } });
  });
  it("karşılama yalnızca kurulumu bitmemiş ve hiç dersi tamamlanmamış kayıtta", () => {
    expect(kurulumGerekli(bosDurum())).toBe(true);
    expect(kurulumGerekli(seviyeli("cash", 5))).toBe(true);
    expect(kurulumGerekli(kurulumBitir(bosDurum(), 1))).toBe(false);
    expect(kurulumGerekli(bitir(g, bosDurum(), "o1-d1", an(1)).durum)).toBe(false);
  });
});

describe("kısa seviye testi (S6/5; iskelet §4.2)", () => {
  const hepsiDogru = (t: KisaTest) => {
    while (t.oneri === null) t = kisaTestCevapla(g, t, true);
    return t;
  };
  it("bantlar: Cash 1, 3, 5, 7; Turnuva 1, 3, 5 (seviye 6 içeriği gelince 1, 3, 5, 6; tavan 6)", () => {
    expect(kisaTestBantlari(g, "cash")).toEqual([1, 3, 5, 7]);
    expect(kisaTestBantlari(gT, "turnuva")).toEqual([1, 3, 5]);
    // Gerçek içerikle: ileri bölüm yazıldıkça 6 eklenir, tavanın üstü hiçbir zaman bant olmaz.
    expect([[1, 3, 5], [1, 3, 5, 6]]).toContainEqual(kisaTestBantlari(g, "turnuva"));
    expect(KISA_TEST_TAVAN).toEqual({ cash: null, turnuva: 6 });
    // İleri bölüm dolunca: tavanın üstündeki seviyeler (7–10) bant olmaz; son bant 6 (tasarim.md 3.3/3).
    expect(kisaTestBantlari(dolu(["t7"]), "turnuva")).toEqual([1, 3, 5, 6]);
    expect(kisaTestBantlari(dolu(ILERI), "turnuva")).toEqual([1, 3, 5, 6]);
    expect(kisaTestBantlari(dolu(ILERI), "cash")).toEqual([1, 3, 5, 7]);
  });
  it("tavan: ileri bölüm doluyken de hepsi doğru → Seviye 6; son bandın soruları yalnızca seviye 6'dan", () => {
    const dz = dolu(ILERI);
    for (const tohum of ["1", "2", "3"]) {
      let t = kisaTestBaslat(dz, "turnuva", tohum);
      while (t.oneri === null) t = kisaTestCevapla(dz, t, true);
      expect(t.oneri).toBe(6);
      expect(t.sorular.length).toBeLessThanOrEqual(KISA_TEST_EN_FAZLA);
      for (const s of t.sorular) expect(dz.uniteler.get(dz.dersUnite.get(s.ders)!)!.seviye).toBeLessThanOrEqual(6);
    }
  });
  it("bant soruları: tohumla aynı, yalnızca seçmeli ve doğru/yanlış, yalnızca bandın ünitelerinden", () => {
    const a = bantSorulari(g, "cash", 3, 5, "t1");
    expect(a).toHaveLength(2);
    expect(bantSorulari(g, "cash", 3, 5, "t1")).toEqual(a);
    for (const tohum of ["a", "b", "c", "d", "e"])
      for (const [alt, ust] of [[1, 3], [3, 5], [5, 7], [7, 11]] as const)
        for (const s of bantSorulari(g, "cash", alt, ust, tohum)) {
          expect(["secmeli", "dogruYanlis"]).toContain(s.a.tip);
          const u = g.uniteler.get(g.dersUnite.get(s.ders)!)!;
          expect(u.seviye >= alt && u.seviye < ust).toBe(true);
          expect(["ders", "kontrol"]).toContain(g.dersler.get(s.ders)!.tur);
        }
  });
  it("hepsi doğru: en fazla 8 soru, öneri son bant (Cash 7; Turnuva ileri bölüm boşken 5, yazılınca 6)", () => {
    for (const tohum of ["1", "2", "3"]) {
      const c = hepsiDogru(kisaTestBaslat(g, "cash", tohum));
      expect(c.sorular.length).toBe(KISA_TEST_EN_FAZLA);
      expect(c.oneri).toBe(7);
      expect(hepsiDogru(kisaTestBaslat(gT, "turnuva", tohum)).oneri).toBe(5);
      expect(hepsiDogru(kisaTestBaslat(g, "turnuva", tohum)).oneri).toBe(kisaTestBantlari(g, "turnuva").at(-1));
    }
  });
  it("ilk bantta yanlış: test o bantta durur, öneri 1", () => {
    let t = kisaTestBaslat(g, "cash", "x");
    t = kisaTestCevapla(g, t, true);
    expect(t.oneri).toBeNull();
    t = kisaTestCevapla(g, t, false);
    expect(t).toMatchObject({ oneri: 1, sonuclar: [true, false] });
    expect(t.sorular).toHaveLength(2);
  });
  it("bilinen bantta ilerler, bilinemeyen bantta durur: 1 geçti, 3'te yanlış → Seviye 3", () => {
    let t = kisaTestBaslat(g, "turnuva", "y");
    for (const c of [true, true, false, true]) t = kisaTestCevapla(g, t, c);
    expect(t.oneri).toBe(3);
    expect(t.sorular).toHaveLength(4);
    // test bittikten sonra cevap yok sayılır
    expect(kisaTestCevapla(g, t, true)).toBe(t);
  });
  it("hiçbir seçimde 8 soruyu aşmaz", () => {
    for (let s = 0; s < 40; s++) {
      let t = kisaTestBaslat(g, s % 2 ? "cash" : "turnuva", `r${s}`);
      let i = 0;
      while (t.oneri === null) t = kisaTestCevapla(g, t, (s >> i++) % 4 !== 0);
      expect(t.sorular.length).toBeLessThanOrEqual(KISA_TEST_EN_FAZLA);
      expect(t.oneri).toBeGreaterThanOrEqual(1);
    }
  });
  it("XP vermez, hata defterine yazmaz: test kaydı ilerlemeden ayrıdır; tek yazılan seviye", () => {
    const once = bosDurum();
    const t = hepsiDogru(kisaTestBaslat(g, "cash", "z"));
    const sonra = seviyeAyarla(once, "cash", t.oneri!);
    expect(sonra).toEqual({ ...once, seviye: { cash: 7, turnuva: null } });
    expect(sonra.xp).toBe(0);
    expect(sonra.hata).toEqual([]);
    expect(sonra.dersler).toEqual({});
  });
});

describe("mola notu (S6/7)", () => {
  it("aynı oturumda 4. dersin sonunda", () => {
    let o = null;
    for (let i = 0; i < 3; i++) o = oturumSay(oturumSay(o, an(5, 10, i * 5), false), an(5, 10, i * 5 + 4), true);
    expect(o!.ders).toBe(3);
    expect(molaGerekli(o, an(5, 10, 15))).toBe(false);
    o = oturumSay(o, an(5, 10, 19), true);
    expect(molaGerekli(o, an(5, 10, 19))).toBe(true);
  });
  it("ilk oturum başlangıcından 25 dakika sonra (24'te değil)", () => {
    const o = oturumSay(null, an(5, 10, 0), false);
    const s24 = oturumSay(oturumSay(o, an(5, 10, 20), false), an(5, 10, 24), true);
    expect(molaGerekli(s24, an(5, 10, 24))).toBe(false);
    const s25 = oturumSay(s24, an(5, 10, 25), true);
    expect(molaGerekli(s25, an(5, 10, 25))).toBe(true);
  });
  it("30 dakikalık ara ya da yeni gün yeni oturum başlatır", () => {
    let o = oturumSay(null, an(5, 10, 0), true);
    o = oturumSay(o, an(5, 10, 29), true);
    o = oturumSay(o, an(5, 11, 10), true);
    expect(o).toMatchObject({ ders: 1, basla: an(5, 11, 10).toISOString() });
    const ertesi = oturumSay({ ...o, ders: 9 }, an(6, 0, 5), true);
    expect(ertesi.ders).toBe(1);
    expect(molaGerekli({ ...o, ders: 9 }, an(6, 9))).toBe(false);
  });
  it("oturumUygula özetinde mola: art arda 4. ders", () => {
    let d = bosDurum();
    const dersler = ["o1-d1", "o1-d2", "o1-d3", "o1-d4"];
    const molalar = dersler.map((k, i) => {
      const r = bitir(g, d, k, an(7, 9, i * 4));
      d = r.durum;
      return r.ozet.mola;
    });
    expect(molalar).toEqual([false, false, false, true]);
  });
});

describe("emekli ders kayıtları (turnuva tasarımı 5.3; Adım 0)", () => {
  it("t2-d1 tamamlanmış eski v2 kaydı hatasız yüklenir; kayıt silinmez, listelerde görünmez, defterden düşer", () => {
    const tamam = { tamam: "2026-12-01T10:00:00.000Z", sonuclar: ["d", "y"] as ("d" | "y")[], yanlis: ["a2"], tur: 1 };
    const eski: Durum = {
      ...bosDurum(),
      kurulum: { tamam: true },
      seviye: { cash: null, turnuva: 2 },
      dersler: { "t2-d1": tamam, "t2-d2": tamam, "t1-d4": tamam, "t6-d1": tamam, "t1-d1": tamam },
      hata: [{ d: "t2-d1", a: "a2", g: "2026-12-01" }, { d: "t6-d1", a: "a3", g: "2026-12-01" }],
      tekrar: { "t2-d1": { kutu: 1, vade: "2026-12-02" } },
    };
    const y = depoYukle(JSON.stringify(eski), null);
    expect("durum" in y && y.durum).toEqual(eski); // kayıt olduğu gibi okunur, emekli kimlikler silinmez
    const d = (y as { durum: Durum }).durum;
    expect(kurulumGerekli(d)).toBe(false); // ana ekran açılır
    expect(() => pistOzeti(g, d, "turnuva")).not.toThrow();
    expect(pistOzeti(g, d, "turnuva").siradaki).not.toBeNull();
    expect(yerlestir(g, d, "turnuva").oneri).not.toMatch(/^t2-|^t1-d4$|^t6-d1$/);
    expect(gecerliHatalar(g, d)).toEqual([]);
    expect(tekrarVadeleri(g, d, an(20)).map((t) => t.kimlik)).not.toContain("t2-d1");
    expect(zayifDersler(g, d).map((z) => z.kimlik)).toEqual(expect.not.arrayContaining(["t2-d1", "t1-d4", "t6-d1"]));
    expect(disaAktar(d, an(20))).toContain("t2-d1"); // indirilen dosyada kalır
  });
});

describe("kayıt v2 ve v1'den geçiş (S6/8)", () => {
  const T = "2026-12-01T10:00:00.000Z";
  const v1 = {
    surum: 1,
    xp: 2400,
    hedef: 2,
    seri: { gun: "2026-12-07", sayi: 4 },
    bugun: { gun: "2026-12-07", ders: 2, xp: 140 },
    sonTekrar: "2026-12-06",
    dersler: {
      "o1-d1": { basla: T, tamam: T, son: "2026-12-03T10:00:00.000Z", sonuclar: ["d", "y", "d"], yanlis: ["o1-d1-a2", "o1-d1-a5"], tur: 2 },
      "o1-d2": { basla: T, tamam: T, testle: true, sonuclar: [], yanlis: [], tur: 0 },
      "o1-d3": { basla: "2026-12-05T10:00:00.000Z", son: "2026-12-05T10:00:00.000Z", sonuclar: ["y"], yanlis: ["o1-d3-a1"], tur: 0 },
    },
  };
  const metin = JSON.stringify(v1);

  it("v1 kaydı aynen görünür: XP, seri, bugün, hedef, tamam dersler; yeni alanlar", () => {
    const y = depoYukle(null, metin);
    expect(y).toMatchObject({ kaynak: "v1", yedekle: false, not: false });
    const d = y.durum;
    expect(d).toMatchObject({ surum: 2, xp: 2400, hedef: 2, seri: v1.seri, bugun: v1.bugun, sonTekrar: "2026-12-06" });
    expect(d.dersler["o1-d1"]).toEqual(v1.dersler["o1-d1"]);
    expect(d.dersler["o1-d2"]).toMatchObject({ tamam: T, testle: true });
    expect(d.kurulum.tamam).toBe(true);
    expect(d.seviye).toEqual({ cash: null, turnuva: null });
    expect(d.oturum).toBeNull();
    // hata: yanlış listelerinden, en yeni önce
    expect(d.hata).toEqual([
      { d: "o1-d3", a: "o1-d3-a1", g: "2026-12-05" },
      { d: "o1-d1", a: "o1-d1-a2", g: "2026-12-03" },
      { d: "o1-d1", a: "o1-d1-a5", g: "2026-12-03" },
    ]);
    // tekrar: tamam dersler kutu 0, vade son (yoksa tamam) + 1 gün
    expect(d.tekrar).toEqual({ "o1-d1": { kutu: 0, vade: "2026-12-04" }, "o1-d2": { kutu: 0, vade: "2026-12-02" } });
    // seviye null: eski davranış (ilk bitmemiş ders)
    expect(yerlestir(g, d, "cash").oneri).toBe("o1-d3");
  });
  it("hiç ders bitirmemiş v1 kullanıcısı kurulumu görür; hata defteri en fazla 60", () => {
    const yanlis = Array.from({ length: 80 }, (_, i) => `a${i}`);
    const d = depoYukle(null, JSON.stringify({ surum: 1, dersler: { "o1-d1": { basla: T, son: T, sonuclar: [], yanlis, tur: 0 } } })).durum;
    expect(d.kurulum.tamam).toBe(false);
    expect(d.hata).toHaveLength(HATA_SINIRI);
    expect(d.hata[0].a).toBe("a0");
  });
  it("v2 varsa v1 okunmaz; v2 kendi şemasıyla gidip gelir", () => {
    const v2 = { ...bosDurum(), xp: 5, seviye: { cash: 6, turnuva: null }, kurulum: { tamam: true } };
    const y = depoYukle(JSON.stringify(v2), metin);
    expect(y).toEqual({ durum: v2, yedekle: false, not: false, kaynak: "v2" });
    expect(iceAktar(disaAktar(v2, an(1)))).toEqual({ ok: true, durum: v2 });
  });
  it("v1 dışa aktarma dosyası da içe aktarılır (v2'ye çevrilir)", () => {
    const dosya = JSON.stringify({ uygulama: "cheers", tur: "ogren-ilerleme", surum: 1, tarih: T, durum: v1 });
    const s = iceAktar(dosya);
    expect(s.ok && s.durum.xp).toBe(2400);
    expect(s.ok && s.durum.surum).toBe(2);
  });
  it("altı bozuk v2 türü: yedeklenir, v1'den yeniden geçilir; v1 de yoksa boş başlanır ve not gösterilir", () => {
    const bozuklar = [
      "{bozuk",
      "null",
      "[]",
      JSON.stringify({ surum: 2, xp: -1 }),
      JSON.stringify({ surum: 99 }),
      JSON.stringify({ surum: 2, seviye: { cash: "beş" } }),
    ];
    for (const b of bozuklar) {
      expect(depoYukle(b, metin)).toMatchObject({ yedekle: true, not: false, kaynak: "v1", durum: { xp: 2400 } });
      expect(depoYukle(b, null)).toEqual({ durum: bosDurum(), yedekle: true, not: true, kaynak: "bos" });
    }
  });
  it("bozuk v1 (v2 yok): boş başlanır, not gösterilir, yedek gerekmez (v1 kendi yedeğidir)", () => {
    expect(depoYukle(null, "{x")).toEqual({ durum: bosDurum(), yedekle: false, not: true, kaynak: "bos" });
    expect(depoYukle(null, null)).toEqual({ durum: bosDurum(), yedekle: false, not: false, kaynak: "bos" });
  });
  it("v2 şeması: geçersiz yeni alanlar reddedilir, istisna fırlatılmaz", () => {
    expect("durum" in durumCoz({ surum: 2, seviye: { cash: 3 }, hata: [], tekrar: {}, oturum: null, kurulum: { tamam: true } })).toBe(true);
    for (const v of [{ surum: 2, seviye: null }, { surum: 2, hata: {} }, { surum: 2, tekrar: [] }, { surum: 2, oturum: { gun: "2026-12-01", basla: T, son: T, ders: -1 } }])
      expect("hata" in durumCoz(v)).toBe(true);
  });
});

describe("depo: v1 anahtarı bayt bayt değişmez", () => {
  /** Yazma ve silme çağrılarını kaydeden sahte depo. */
  function sahte(ilk: Record<string, string>) {
    const veri = new Map(Object.entries(ilk));
    const yazilan: string[] = [];
    const silinen: string[] = [];
    const st: DepoErisimi = {
      getItem: (k) => veri.get(k) ?? null,
      setItem: (k, v) => {
        yazilan.push(k);
        veri.set(k, String(v));
      },
      removeItem: (k) => {
        silinen.push(k);
        veri.delete(k);
      },
    };
    return { st, veri, yazilan, silinen };
  }
  const v1 = JSON.stringify({ surum: 1, xp: 30, dersler: { "o1-d1": { tamam: "2026-12-01T10:00:00.000Z", sonuclar: ["d"], yanlis: [], tur: 1 } } });

  it("anahtarlar: v2 okunur, geçiş kaynağı v1", () => {
    expect(ANAHTAR).toBe("cheers:ogren:v2");
    expect(eskiAnahtar(ANAHTAR)).toBe(ESKI_ANAHTAR);
    expect(eskiAnahtar(`${ANAHTAR}:ornek`)).toBe("cheers:ogren:v1:ornek");
  });
  it("yalnızca v1 varken: v1'e hiç yazılmaz, hiç silinmez; hiçbir şey yazılmaz", () => {
    const s = sahte({ [ESKI_ANAHTAR]: v1, "pd-cevaplar": "[1]" });
    const r = depodanYukle(s.st, ANAHTAR);
    expect(r.durum.xp).toBe(30);
    expect(r.bozukNot).toBe(false);
    expect(s.yazilan).toEqual([]);
    expect(s.silinen).toEqual([]);
    expect(s.veri.get(ESKI_ANAHTAR)).toBe(v1);
    expect(s.veri.get("pd-cevaplar")).toBe("[1]");
  });
  it("bozuk v2 + v1: yalnızca v2 yedeklenip kaldırılır; v1 aynı kalır", () => {
    const s = sahte({ [ANAHTAR]: "{bozuk", [ESKI_ANAHTAR]: v1 });
    const r = depodanYukle(s.st, ANAHTAR);
    expect(r.durum.xp).toBe(30);
    expect(s.yazilan).toEqual([`${ANAHTAR}:yedek`]);
    expect(s.silinen).toEqual([ANAHTAR]);
    expect(s.veri.get(`${ANAHTAR}:yedek`)).toBe("{bozuk");
    expect(s.veri.get(ESKI_ANAHTAR)).toBe(v1);
  });
  it("bozuk v1: v1'e dokunulmaz, not gösterilir", () => {
    const s = sahte({ [ESKI_ANAHTAR]: "{x" });
    expect(depodanYukle(s.st, ANAHTAR)).toEqual({ durum: bosDurum(), bozukNot: true });
    expect(s.yazilan).toEqual([]);
    expect(s.silinen).toEqual([]);
    expect(s.veri.get(ESKI_ANAHTAR)).toBe("{x");
  });
  it("depoya erişilemezse çökmez", () => {
    const patlayan: DepoErisimi = {
      getItem: () => {
        throw new Error("engelli");
      },
      setItem: () => {
        throw new Error("engelli");
      },
      removeItem: () => {
        throw new Error("engelli");
      },
    };
    expect(depodanYukle(patlayan, ANAHTAR)).toEqual({ durum: bosDurum(), bozukNot: false });
    expect(depodanYukle(null, ANAHTAR)).toEqual({ durum: bosDurum(), bozukNot: false });
  });
});
