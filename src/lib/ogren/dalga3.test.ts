// Dalga 3 (S7, S8, S9, S14): hata defteri, 1–3–7 tekrar zamanı, "Anlatıma bak" etkisi, klavye kısayolları.
// Örnek müfredatla; saat her yerde dışarıdan verilir.
import { describe, expect, it } from "vitest";
import {
  ARALIK,
  type Durum,
  HATA_KIMLIK,
  HATA_OTURUM,
  HATA_SINIRI,
  type HataKaydi,
  type OturumCevabi,
  bosDurum,
  durumCoz,
  gecerliHatalar,
  gunAnahtari,
  gunEkle,
  hataGuncelle,
  hataOturumu,
  oturumSorulari,
  oturumUygula,
  tekrarGuncelle,
  tekrarKaydi,
  tekrarVadeleri,
  ustalikOrani,
} from "./ilerleme";
import { kisayolKarari, yaziAlaniMi } from "./kisayol";
import { ORNEK_MUFREDAT } from "./ornek-mufredat";
import { dizinKur } from "./yol";

const dz = dizinKur(ORNEK_MUFREDAT);
const gun = (g: number, saat = 12, dk = 0) => new Date(2026, 10, g, saat, dk);
const alistirmalar = (k: string) => dz.dersler.get(k)!.alistirmalar.map((a) => a.kimlik);

/** Oturum: `yanlis` kimlikleri yanlış, `ipucu` kimliklerinde anlatıma bakıldı, kalanı doğru. */
function oturum(durum: Durum, kimlik: string, simdi: Date, o: { yanlis?: string[]; ipucu?: string[]; mod?: "ders" | "tekrar" } = {}) {
  const mod = o.mod ?? "ders";
  const cevaplar: OturumCevabi[] = oturumSorulari(dz, durum, kimlik, mod).map((s) => ({
    ders: s.ders,
    alistirma: s.a.kimlik,
    sonuc: o.yanlis?.includes(s.a.kimlik) ? "y" : "d",
    ...(o.ipucu?.includes(s.a.kimlik) ? { ipucu: true } : {}),
  }));
  return oturumUygula(dz, durum, { kimlik, mod, cevaplar }, simdi);
}
function hataOturumuUygula(durum: Durum, simdi: Date, yanlis: string[] = [], ipucu: string[] = []) {
  const sorular = hataOturumu(dz, durum, "t");
  const cevaplar: OturumCevabi[] = sorular.map((s) => ({
    ders: s.ders,
    alistirma: s.a.kimlik,
    sonuc: yanlis.includes(`${s.ders}#${s.a.kimlik}`) ? "y" : "d",
    ...(ipucu.includes(`${s.ders}#${s.a.kimlik}`) ? { ipucu: true } : {}),
  }));
  return { sorular, ...oturumUygula(dz, durum, { kimlik: HATA_KIMLIK, mod: "hata", cevaplar }, simdi) };
}

describe("S7 hata defteri", () => {
  it("ilk denemede yanlış soru deftere girer; tekrarsız, gün kaydıyla", () => {
    const [a1, a2] = alistirmalar("o1-d1");
    const r = oturum(bosDurum(), "o1-d1", gun(1), { yanlis: [a1, a2] });
    expect(r.durum.hata).toEqual([
      { d: "o1-d1", a: a1, g: "2026-11-01" },
      { d: "o1-d1", a: a2, g: "2026-11-01" },
    ]);
    expect(r.ozet.hataEklenen).toBe(2);
    expect(r.ozet.hataKalan).toBe(2);
    // Aynı soru yeniden yanlış: tekrar eklenmez, gün değişmez
    const r2 = oturum(r.durum, "o1-d1", gun(2), { yanlis: [a1] });
    expect(r2.durum.hata.filter((h) => h.a === a1)).toEqual([{ d: "o1-d1", a: a1, g: "2026-11-01" }]);
    expect(r2.ozet.hataEklenen).toBe(0);
  });

  it("kabul edilebilir cevap deftere girmez", () => {
    const [a1] = alistirmalar("o1-d1");
    const r = oturumUygula(dz, bosDurum(), { kimlik: "o1-d1", mod: "ders", cevaplar: [{ ders: "o1-d1", alistirma: a1, sonuc: "k" }] }, gun(1));
    expect(r.durum.hata).toEqual([]);
  });

  it(`sınır ${HATA_SINIRI}: dolunca en eski gün düşer (liste hangi sırada olursa olsun)`, () => {
    const eski: HataKaydi[] = Array.from({ length: HATA_SINIRI }, (_, i) => ({ d: "x", a: `a${i}`, g: gunAnahtari(gun(1 + (i % 20))) }));
    // Geçişten gelen liste yeniden eskiye sıralı olabilir: tersine çevirip deneriz.
    for (const liste of [eski, [...eski].reverse()]) {
      const r = hataGuncelle(liste, [{ ders: "y", alistirma: "b", sonuc: "y" }], "2026-11-25");
      expect(r.hata).toHaveLength(HATA_SINIRI);
      expect(r.hata.at(-1)).toEqual({ d: "y", a: "b", g: "2026-11-25" });
      // 1 Kasım'lı kayıtlardan (a0, a20, a40) yalnızca biri düştü
      expect(r.hata.filter((h) => h.g === "2026-11-01")).toHaveLength(2);
    }
  });

  it("Hatalarım oturumu en fazla 10 soru; ilk denemede doğrular düşer, yanlışlar kalır; defter boşalır", () => {
    let d = bosDurum();
    for (const k of ["o1-d1", "o1-d2", "o1-d3"]) d = oturum(d, k, gun(1), { yanlis: alistirmalar(k) }).durum;
    const toplam = d.hata.length;
    expect(toplam).toBeGreaterThan(HATA_OTURUM);
    const { sorular, durum: sonra, ozet } = hataOturumuUygula(d, gun(2));
    expect(sorular).toHaveLength(HATA_OTURUM);
    expect(sonra.hata).toHaveLength(toplam - HATA_OTURUM);
    expect(ozet.hataDusen).toBe(HATA_OTURUM);
    // Yanlış bilinen kalır
    const ilk = hataOturumu(dz, sonra, "t")[0];
    const r = hataOturumuUygula(sonra, gun(2), [`${ilk.ders}#${ilk.a.kimlik}`]);
    expect(r.durum.hata.some((h) => h.d === ilk.ders && h.a === ilk.a.kimlik)).toBe(true);
    // Hepsini doğru bilince defter boşalır
    let x = r.durum;
    for (let n = 0; n < 10 && gecerliHatalar(dz, x).length; n++) x = hataOturumuUygula(x, gun(3)).durum;
    expect(gecerliHatalar(dz, x)).toEqual([]);
    expect(hataOturumu(dz, x, "t")).toEqual([]);
  });

  it("Hatalarım oturumu ders kayıtlarını, ustalığı ve tekrar kutusunu değiştirmez; XP verir", () => {
    const d = oturum(bosDurum(), "o1-d1", gun(1), { yanlis: alistirmalar("o1-d1").slice(0, 3) }).durum;
    const r = hataOturumuUygula(d, gun(2));
    expect(r.durum.dersler).toEqual(d.dersler);
    expect(r.durum.tekrar).toEqual(d.tekrar);
    expect(r.durum.dersler[HATA_KIMLIK]).toBeUndefined();
    expect(r.ozet.xp).toBe(3 * 10 + 20);
    expect(r.durum.xp).toBe(d.xp + 50);
    expect(r.ozet.ilkTamamlama).toBe(false);
  });

  it("anlatıma bakılarak verilen doğru defterden düşürmez", () => {
    const [a1] = alistirmalar("o1-d1");
    const d = oturum(bosDurum(), "o1-d1", gun(1), { yanlis: [a1] }).durum;
    const r = hataOturumuUygula(d, gun(2), [], [`o1-d1#${a1}`]);
    expect(r.durum.hata).toHaveLength(1);
    // Normal derste de aynı
    const r2 = oturum(d, "o1-d1", gun(2), { ipucu: [a1] });
    expect(r2.durum.hata).toHaveLength(1);
    // Anlatıma bakmadan doğru: düşer
    expect(oturum(d, "o1-d1", gun(2)).durum.hata).toEqual([]);
  });

  it("müfredatta olmayan kimlikler yok sayılır ve oturuma girmez", () => {
    const [a1] = alistirmalar("o1-d1");
    const d: Durum = { ...bosDurum(), hata: [{ d: "yok-d1", a: "a1", g: "2026-11-01" }, { d: "o1-d1", a: "a999", g: "2026-11-01" }, { d: "o1-d1", a: a1, g: "2026-11-01" }] };
    expect(gecerliHatalar(dz, d)).toEqual([{ d: "o1-d1", a: a1, g: "2026-11-01" }]);
    expect(hataOturumu(dz, d, "t").map((s) => s.a.kimlik)).toEqual([a1]);
  });

  it("hata alanı olmayan v2 kaydı okunur; bozuk hata kaydı reddedilir", () => {
    const { hata: _, ...eksik } = bosDurum();
    expect("durum" in durumCoz(eksik)).toBe(true);
    expect("hata" in durumCoz({ ...bosDurum(), hata: [{ d: 1 }] })).toBe(true);
  });
});

describe("S8 tekrar zamanı (1–3–7)", () => {
  it("tamamlanan ders kutu 0'a, vadesi ertesi güne girer", () => {
    const r = oturum(bosDurum(), "o1-d2", gun(1));
    expect(r.durum.tekrar["o1-d2"]).toEqual({ kutu: 0, vade: "2026-11-02" });
    expect(tekrarVadeleri(dz, r.durum, gun(1, 23, 59))).toEqual([]);
    expect(tekrarVadeleri(dz, r.durum, gun(2, 0, 1)).map((v) => v.kimlik)).toEqual(["o1-d2"]);
  });

  it("başarılı tekrar kutuyu ilerletir: aralıklar 1 → 3 → 7 → 21 gün; başarısız tekrar kutu 0, ertesi gün", () => {
    let d = oturum(bosDurum(), "o1-d2", gun(1)).durum;
    const beklenen = [
      [2, 1, "2026-11-05"],
      [5, 2, "2026-11-12"],
      [12, 3, "2026-12-03"],
    ] as const;
    for (const [g, kutu, vade] of beklenen) {
      const t = new Date(2026, 10, g, 12);
      expect(tekrarVadeleri(dz, d, t).map((v) => v.kimlik)).toEqual(["o1-d2"]);
      const r = oturum(d, "o1-d2", t, { mod: "tekrar" });
      expect(r.durum.tekrar["o1-d2"]).toEqual({ kutu, vade });
      expect(r.ozet.tekrar).toEqual({ kutu, vade });
      d = r.durum;
      // Vade gelmeden kartta yok
      expect(tekrarVadeleri(dz, d, new Date(2026, 10, g + ARALIK[kutu] - 1, 23))).toEqual([]);
    }
    // Ustalık oranının altında: kutu 0, vade ertesi gün
    const hepsi = oturumSorulari(dz, d, "o1-d2", "tekrar").map((s) => s.a.kimlik);
    const r = oturum(d, "o1-d2", gun(3 + 30), { mod: "tekrar", yanlis: hepsi });
    expect(r.durum.tekrar["o1-d2"]).toEqual({ kutu: 0, vade: gunEkle(gunAnahtari(gun(33)), 1) });
  });

  it("en üst kutu 21 günde kalır", () => {
    expect(tekrarGuncelle({ kutu: 4, vade: "2026-11-01" }, true, "2026-11-01")).toEqual({ kutu: 4, vade: "2026-11-22" });
    expect(tekrarGuncelle({ kutu: 3, vade: "2026-11-01" }, true, "2026-11-01")).toEqual({ kutu: 4, vade: "2026-11-22" });
    expect(tekrarGuncelle(null, false, "2026-11-30")).toEqual({ kutu: 0, vade: "2026-12-01" });
  });

  it("gün sınırı yerel gece yarısıdır; ay ve yıl geçişi doğru", () => {
    expect(gunEkle("2026-12-31", 1)).toBe("2027-01-01");
    expect(gunEkle("2026-02-27", 3)).toBe("2026-03-02");
    // Yaz saati geçişi (Avrupa: 29 Mart 2026) gün sayısını bozmaz
    expect(gunEkle("2026-03-28", 1)).toBe("2026-03-29");
    expect(gunEkle("2026-03-28", 7)).toBe("2026-04-04");
    const d = oturum(bosDurum(), "o1-d2", new Date(2026, 10, 1, 23, 59)).durum;
    expect(d.tekrar["o1-d2"].vade).toBe("2026-11-02");
  });

  it("kart en fazla 2 ders; neden satırı doğruluk/ustalık ya da gün sayısı; 'gecikti' dili yok", () => {
    let d = bosDurum();
    const k1 = alistirmalar("o1-d1");
    d = oturum(d, "o1-d1", gun(1), { yanlis: k1.slice(0, Math.ceil(k1.length / 2)) }).durum; // zayıf
    d = oturum(d, "o1-d2", gun(1)).durum;
    d = oturum(d, "o1-d3", gun(1)).durum;
    // Üç gün ara (§4.4): en zayıf iki ders
    const v = tekrarVadeleri(dz, d, gun(4));
    expect(v).toHaveLength(2);
    expect(v[0].kimlik).toBe("o1-d1");
    const { oran } = ustalikOrani(d.dersler["o1-d1"], dz.dersler.get("o1-d1")!);
    expect(v[0].neden).toBe(`Doğruluk %${Math.round(oran! * 100)}; ustalık %${Math.round(dz.dersler.get("o1-d1")!.ustalik.oran * 100)}`);
    expect(v[1].neden).toBe("3 gündür bakılmadı");
    expect(tekrarVadeleri(dz, d, gun(2))[1].neden).toBe("Dün çalışıldı; ilk tekrar zamanı");
    for (const x of tekrarVadeleri(dz, d, gun(30), 10)) expect(x.neden).not.toMatch(/gecik|kaçır|kaybet/i);
  });

  it("tekrar kaydı olmayan tamam ders (Dalga 2 dönemi) kutu 0 sayılır, vadesi son görülme + 1", () => {
    const d = oturum(bosDurum(), "o1-d2", gun(5)).durum;
    const eski: Durum = { ...d, tekrar: {} };
    expect(tekrarKaydi(eski, "o1-d2")).toEqual({ kutu: 0, vade: "2026-11-06" });
    expect(tekrarVadeleri(dz, eski, gun(6)).map((x) => x.kimlik)).toEqual(["o1-d2"]);
    // İlk tekrar başarılı: kutu 1, 3 gün
    expect(oturum(eski, "o1-d2", gun(6), { mod: "tekrar" }).durum.tekrar["o1-d2"]).toEqual({ kutu: 1, vade: "2026-11-09" });
  });

  it("vadesi gelmiş dersi haritadan yeniden çalışmak tekrar sayılır; vadesi gelmemişse kutu değişmez", () => {
    const d = oturum(bosDurum(), "o1-d2", gun(1)).durum;
    expect(oturum(d, "o1-d2", gun(1, 18)).durum.tekrar["o1-d2"]).toEqual({ kutu: 0, vade: "2026-11-02" });
    expect(oturum(d, "o1-d2", gun(2)).durum.tekrar["o1-d2"]).toEqual({ kutu: 1, vade: "2026-11-05" });
  });

  it("ünite sonu testi ve tekrar düğümü kutuya girmez", () => {
    const testler = [...dz.dersler.values()].filter((x) => x.tur === "test" || x.tur === "tekrar").map((x) => x.kimlik);
    let d = bosDurum();
    for (const k of ["o1-d1", "o1-d2", "o1-d3"]) d = oturum(d, k, gun(1)).durum;
    for (const k of testler) if (oturumSorulari(dz, d, k, "ders").length) d = oturum(d, k, gun(1)).durum;
    for (const k of testler) expect(d.tekrar[k]).toBeUndefined();
  });

  it("tekrar oturumu önce o dersin defterdeki hatalarını, sonra kalanları sorar (en fazla 6)", () => {
    const ids = alistirmalar("o1-d1");
    const d = oturum(bosDurum(), "o1-d1", gun(1), { yanlis: [ids[7], ids[4]] }).durum;
    const s = oturumSorulari(dz, d, "o1-d1", "tekrar").map((x) => x.a.kimlik);
    expect(s).toHaveLength(6);
    expect(s.slice(0, 2).sort()).toEqual([ids[4], ids[7]].sort());
  });
});

describe("S9 Anlatıma bak", () => {
  it("anlatıma bakılarak verilen doğru XP alır ama ustalık penceresine 'k' olarak girer", () => {
    const ids = alistirmalar("o1-d2");
    const r = oturum(bosDurum(), "o1-d2", gun(1), { ipucu: [ids[0]] });
    expect(r.ozet.xp).toBe(ids.length * 10 + 20);
    expect(r.ozet.ipucu).toBe(1);
    expect(r.durum.dersler["o1-d2"].sonuclar[0]).toBe("k");
    expect(r.durum.dersler["o1-d2"].sonuclar.filter((x) => x === "d")).toHaveLength(ids.length - 1);
    expect(r.ozet.dogruluk).toBe(100);
  });
  it("anlatıma bakılıp yanlış verilen cevap yanlış kalır", () => {
    const ids = alistirmalar("o1-d2");
    const r = oturum(bosDurum(), "o1-d2", gun(1), { ipucu: [ids[0]], yanlis: [ids[0]] });
    expect(r.durum.dersler["o1-d2"].sonuclar[0]).toBe("y");
    expect(r.durum.hata).toHaveLength(1);
  });
});

describe("S14 klavye kısayolları", () => {
  const govde = { etiket: "H2", etkilesimli: false };
  it("1–9 seçeneği seçer (0'dan sıra)", () => {
    expect(kisayolKarari({ tus: "1", hedef: govde })).toEqual({ tur: "sec", sira: 0 });
    expect(kisayolKarari({ tus: "9", hedef: null })).toEqual({ tur: "sec", sira: 8 });
    expect(kisayolKarari({ tus: "2", hedef: { etiket: "INPUT", tur: "radio", etkilesimli: false } })).toEqual({ tur: "sec", sira: 1 });
    expect(kisayolKarari({ tus: "0", hedef: govde })).toBeNull();
  });
  it("odak yazı alanındayken rakamlar ve Enter alana kalır", () => {
    for (const hedef of [
      { etiket: "INPUT", tur: "text", etkilesimli: false },
      { etiket: "INPUT", tur: "number", etkilesimli: false },
      { etiket: "TEXTAREA", etkilesimli: false },
      { etiket: "DIV", etkilesimli: false, duzenlenebilir: true },
    ]) {
      expect(yaziAlaniMi(hedef)).toBe(true);
      expect(kisayolKarari({ tus: "5", hedef })).toBeNull();
      expect(kisayolKarari({ tus: "Enter", hedef })).toBeNull();
    }
  });
  it("Enter: seçenekte ve sayfa gövdesinde ana düğme; düğme ve bağlantıda tarayıcının kendisi", () => {
    expect(kisayolKarari({ tus: "Enter", hedef: { etiket: "INPUT", tur: "radio", etkilesimli: false } })).toEqual({ tur: "ana" });
    expect(kisayolKarari({ tus: "Enter", hedef: govde })).toEqual({ tur: "ana" });
    expect(kisayolKarari({ tus: "Enter", hedef: { etiket: "BUTTON", etkilesimli: true } })).toBeNull();
    expect(kisayolKarari({ tus: "Enter", hedef: { etiket: "SPAN", etkilesimli: true } })).toBeNull();
  });
  it("çıkış onayı açıkken ve değiştirici tuşlarla hiçbir şey yapmaz", () => {
    expect(kisayolKarari({ tus: "1", hedef: govde }, true)).toBeNull();
    expect(kisayolKarari({ tus: "Enter", hedef: govde }, true)).toBeNull();
    expect(kisayolKarari({ tus: "1", ctrl: true, hedef: govde })).toBeNull();
    expect(kisayolKarari({ tus: "Enter", meta: true, hedef: govde })).toBeNull();
    expect(kisayolKarari({ tus: "a", hedef: govde })).toBeNull();
  });
});
