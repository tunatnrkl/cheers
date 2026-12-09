// S13 · "Showdown: hangi el önde?" dersi (o1-d6). El bitmiş, iki el açılmıştır: "Oyuncu A" ve "Oyuncu B"; hero yoktur.
// Kartlar sabit tohumla seçilir; kazanan ve her elin en iyi beşlisi projedeki değerlendiriciyle hesaplanır.
// scripts/mufredat/denetle.mts'teki `kazanan` ve `kategori` denetimleri cevapları bağımsız olarak yeniden hesaplar.
//
// Çalıştırma: node scripts/mufredat/uret/showdown.mts            (icerik/o1.json'a "o1-d6" yazar)
//             node scripts/mufredat/uret/showdown.mts --kontrol  (yazmaz; güncel değilse 1 ile çıkar)
// Ardından: python3 scripts/mufredat/iskelet.py
import { writeFileSync } from "node:fs";
import { KATEGORI, anahtarYaz, kullanimlar, deger, enIyiBes, ICERIK, icerikMetni, kartCek, kategori, kisaDizi, okunur, renk, simgeDizi, tohumlu } from "./ortak.mts";

export const TOHUM = "showdown-2026-12";
export const DERS = "o1-d6";
const A = "Oyuncu A";
const B = "Oyuncu B";
const ESIT = "Beraberlik";
export const SECENEKLER = [A, B, "Bölünür (pot paylaşılır)"];

type Tur = "cesit" | "kicker" | "bolunurBoard" | "bolunurEl";
type Plan = { tur: Tur; tip: "secmeli" | "dogruYanlis" | "kategori" | "kullanim"; zorluk: number; kim?: "A" | "B"; katlar?: number[]; iddia?: "A" | "B" | "esit" };

// Kolaydan zora. En az 2 bölünen pot, en az 3 kicker kararı.
export const PLAN: Plan[] = [
  { tur: "cesit", tip: "secmeli", zorluk: 1 },
  { tur: "cesit", tip: "kategori", zorluk: 1, kim: "A", katlar: [2, 3] },
  { tur: "cesit", tip: "kullanim", zorluk: 2, kim: "A", katlar: [4, 5] },
  { tur: "cesit", tip: "dogruYanlis", zorluk: 2, iddia: "B" },
  { tur: "kicker", tip: "secmeli", zorluk: 2, katlar: [1] },
  { tur: "bolunurBoard", tip: "secmeli", zorluk: 3 },
  { tur: "cesit", tip: "kategori", zorluk: 3, kim: "B", katlar: [5, 6] },
  { tur: "kicker", tip: "secmeli", zorluk: 3, katlar: [2] },
  { tur: "kicker", tip: "dogruYanlis", zorluk: 4, iddia: "esit", katlar: [1, 3] },
  { tur: "bolunurEl", tip: "secmeli", zorluk: 4 },
  { tur: "kicker", tip: "secmeli", zorluk: 5, katlar: [0, 5] },
];

/** Değerlendirici sayısındaki beş değer basamağı (yüksekten) */
const basamak = (v: number) => Array.from({ length: 5 }, (_, i) => Math.floor(v / 16 ** (4 - i)) % 16);
/** El çeşidinin "ana" basamak sayısı: per 1, iki per 2, üçlü 1, full house 2, kare 1; diğerlerinde 0 */
const ANA: Record<number, number> = { 1: 1, 2: 2, 3: 1, 6: 2, 7: 1 };

type Durum = { a: number[]; b: number[]; board: number[]; va: number; vb: number; besA: number[]; besB: number[] };

function durum(k: number[]): Durum {
  const [a, b, board] = [k.slice(0, 2), k.slice(2, 4), k.slice(4, 9)];
  const sir = (x: number[]) => [...x].sort((p, q) => deger(q) - deger(p) || renk(p) - renk(q));
  const ea = enIyiBes([...a, ...board]);
  const eb = enIyiBes([...b, ...board]);
  return { a: sir(a), b: sir(b), board, va: ea.deger, vb: eb.deger, besA: ea.kartlar, besB: eb.kartlar };
}

function uyar(p: Plan, d: Durum): boolean {
  const ka = kategori(d.va), kb = kategori(d.vb);
  if (ka >= 8 || kb >= 8) return false; // sıralı ve royal floş bu derste yok
  const boardKat = kategori(enIyiBes(d.board).deger);
  const boardOynar = (bes: number[]) => bes.every((c) => d.board.includes(c));
  switch (p.tur) {
    case "cesit": {
      if (ka === kb) return false;
      const kazananKat = Math.max(ka, kb);
      if (p.katlar && !p.katlar.includes(kazananKat)) return false;
      if (boardOynar(d.besA) || boardOynar(d.besB) || boardKat > 0) return false;
      if (p.iddia === "B" && kb > ka) return false; // iddia yanlış çıksın: B kazanmıyor (dengeli bir doğru/yanlış)
      // Kapalı kart sorusunda cevap tek olmalı ve yalnızca bir kapalı kart kullanılmalı (ne 0 ne 2: düşündüren durum).
      if (p.tip === "kullanim") {
        const u = kullanimlar(p.kim === "B" ? d.b : d.a, d.board);
        if (u.size !== 1 || !u.has(1)) return false;
      }
      return true;
    }
    case "kicker": {
      if (ka !== kb || d.va === d.vb || ![0, 1, 2, 3, 5].includes(ka)) return false;
      if (p.katlar && !p.katlar.includes(ka)) return false;
      const n = ANA[ka] ?? 0;
      if (basamak(d.va).slice(0, n).join() !== basamak(d.vb).slice(0, n).join()) return false;
      // Fark eden ilk yan kart kapalı kartlardan biri olmalı (board ortak).
      return !boardOynar(d.besA) && !boardOynar(d.besB);
    }
    case "bolunurBoard":
      return d.va === d.vb && boardOynar(d.besA) && boardOynar(d.besB) && ka >= 1 && ka <= 4;
    case "bolunurEl":
      return d.va === d.vb && !boardOynar(d.besA) && !boardOynar(d.besB) && ka >= 1;
  }
}

const etiket = (d: Durum) => (d.va > d.vb ? A : d.vb > d.va ? B : ESIT);
const bes = (k: number[]) => k.map(okunur).join(" ");
const KAT_ROYAL = (v: number) => KATEGORI[kategori(v)];

function nedenMetni(p: Plan, d: Durum): string {
  const sat = `${A}: ${KAT_ROYAL(d.va)}, en iyi beşli ${bes(d.besA)}. ${B}: ${KAT_ROYAL(d.vb)}, en iyi beşli ${bes(d.besB)}.`;
  const k = etiket(d);
  if (k === ESIT)
    return p.tur === "bolunurBoard"
      ? `${sat} İki oyuncunun da en iyi beşlisi board'un kendisi (board'u oynamak): pot bölünür.`
      : `${sat} İki beşli aynı değerde; kalan kartlar eşitliği bozmaz: pot bölünür.`;
  const [kz, kb] = k === A ? [d.va, d.vb] : [d.vb, d.va];
  if (kategori(kz) !== kategori(kb)) return `${sat} ${KAT_ROYAL(kz)}, ${KAT_ROYAL(kb).toLocaleLowerCase("tr")} elini yener: ${k} kazanır.`;
  // Kent, floş ve full house'ta beş kartın hepsi elin parçasıdır; kicker kalmaz ("Beş kart kuralı ve kicker" dersi).
  if (!(kategori(kz) in ANA) && kategori(kz) !== 0)
    return `${sat} İkisinde de ${KAT_ROYAL(kz).toLocaleLowerCase("tr")} var; beşliler en yüksek karttan başlayarak karşılaştırılır: ${k} kazanır.`;
  return `${sat} İkisinde de ${KAT_ROYAL(kz).toLocaleLowerCase("tr")} var; beşliler sırayla karşılaştırılınca ilk farkı yan kart (kicker) yapıyor: ${k} kazanır.`;
}

function yanilgiMetni(p: Plan): string {
  switch (p.tur) {
    case "cesit":
      return "El çeşitlerinin sırasını karıştırmak ya da yedi kartın içindeki en iyi beşliyi aramadan yalnızca kapalı kartlara bakmak.";
    case "kicker":
      return "Yalnızca el çeşidine bakıp potun bölündüğünü sanmak: çeşit aynıysa beşliler sırayla karşılaştırılır ve ilk farklı kart kazananı belirler.";
    case "bolunurBoard":
      return "Yüksek kapalı kartın eşitliği bozduğunu sanmak: en iyi beşli board'un kendisiyse kapalı kartlar oyuna girmez.";
    case "bolunurEl":
      return "Beşliye girmeyen kartın eşitliği bozduğunu sanmak: yalnızca beş kart sayılır.";
  }
}

export type Alistirma = Record<string, unknown>;

export function alistirmalar(tohum = TOHUM): Alistirma[] {
  const rnd = tohumlu(tohum);
  return PLAN.map((p, i) => {
    let d: Durum | null = null;
    for (let deneme = 0; deneme < 3_000_000 && !d; deneme++) {
      const x = durum(kartCek(rnd, 9));
      if (uyar(p, x)) d = x;
    }
    if (!d) throw new Error(`plan ${i + 1} (${p.tur}) için kart bulunamadı`);
    const kartlar = { board: kisaDizi(d.board), eller: [[A, kisaDizi(d.a)], [B, kisaDizi(d.b)]] };
    const eller = { [A]: simgeDizi(d.a), [B]: simgeDizi(d.b) };
    const ortak = { kimlik: `a${i + 1}`, zorluk: p.zorluk, kartlar, neden: nedenMetni(p, d), yanilgi: yanilgiMetni(p), dogrulamaGerekli: false };
    const sonuc = etiket(d);
    if (p.tip === "secmeli")
      return {
        ...ortak,
        tip: "secmeli",
        soru: "El bitti, kartlar açıldı. Hangi el önde?",
        secenekler: SECENEKLER,
        dogru: [A, B, ESIT].indexOf(sonuc),
        denetim: { tur: "kazanan", board: simgeDizi(d.board), eller, degerler: [A, B, ESIT] },
      } as Alistirma;
    if (p.tip === "kullanim") {
      const kim = p.kim === "B" ? B : A;
      const el = kim === A ? d.a : d.b;
      const besi = kim === A ? d.besA : d.besB;
      const kendi = besi.filter((k) => el.includes(k)).map(okunur);
      const sayi = [...kullanimlar(el, d.board)][0];
      const ek = ` ${kim === A ? "Oyuncu A'nın" : "Oyuncu B'nin"} beşlisinde kendi kartlarından ${kendi.join(" ve ")} var: ${sayi} kart; diğer kartlar board'dan gelir.`;
      return {
        ...ortak,
        neden: (ortak.neden as string) + ek,
        tip: "sayi",
        soru: `El bitti, kartlar açıldı. ${kim === A ? "Oyuncu A" : "Oyuncu B"} en iyi beşlisinde kendi iki kartından kaç tanesini kullanıyor?`,
        dogru: sayi,
        tolerans: 0,
        birim: "kart",
        denetim: { tur: "kapaliKullanim", el: simgeDizi(el), board: simgeDizi(d.board) },
      } as Alistirma;
    }
    if (p.tip === "dogruYanlis") {
      const iddia = p.iddia === "esit" ? ESIT : p.iddia === "A" ? A : B;
      const soru = iddia === ESIT ? "El bitti, kartlar açıldı. Pot bölünür." : `El bitti, kartlar açıldı. ${iddia} kazanır.`;
      return { ...ortak, tip: "dogruYanlis", soru, dogru: sonuc === iddia, denetim: { tur: "kazanan", board: simgeDizi(d.board), eller, iddia } } as Alistirma;
    }
    // Kategori sorusu: oyuncunun yedi kartından en iyi beşlinin çeşidi
    const kim = p.kim === "B" ? B : A;
    const el = kim === A ? d.a : d.b;
    const v = kim === A ? d.va : d.vb;
    const c = kategori(v);
    const secenek = [c - 1, c, c + 1, c + 2].filter((x) => x >= 0 && x <= 7).slice(0, 4);
    return {
      ...ortak,
      tip: "secmeli",
      soru: `El bitti, kartlar açıldı. ${kim === A ? "Oyuncu A'nın" : "Oyuncu B'nin"} eli hangi çeşit?`,
      secenekler: secenek.map((x) => KATEGORI[x]),
      dogru: secenek.indexOf(c),
      denetim: { tur: "kategori", kartlar: simgeDizi([...el, ...d.board]) },
    } as Alistirma;
  });
}

export const ANLATIM = [
  "Showdown'da el bitmiştir: son bahisten sonra kalan oyuncular kartlarını açar ve kazanan belirlenir. Bu derste masada sen yoksun; el bitmiş, iki el açılmış: Oyuncu A ve Oyuncu B. Görevin hangi elin önde olduğunu bulmak.",
  "Her oyuncu kendi iki kartı ile beş ortak kartın en güçlü beşlisini oynar. Önce iki elin çeşidini karşılaştır: örneğin floş kenti, üçlü iki peri yener. Çeşit aynıysa beşliler sırayla karşılaştırılır: önce per ya da üçlünün değeri, sonra yan kartlar (kicker).",
  "Beşliler tamamen aynıysa pot bölünür. Bu çoğunlukla board en iyi beşliyi verdiğinde (board'u oynamak) ya da iki oyuncunun aynı değerde kenti olduğunda olur. Beşliye girmeyen altıncı ve yedinci kart eşitliği hiçbir zaman bozmaz.",
];
export const TERIMLER = ["Showdown", "Kicker", "Bölünen pot", "Board'u oynamak"];

export const ders = () => ({ anlatim: ANLATIM, terimler: TERIMLER, alistirmalar: alistirmalar() });

if (import.meta.url === `file://${process.argv[1]}`) {
  const eski = icerikMetni("o1");
  const yeni = anahtarYaz(eski, DERS, ders());
  if (process.argv.includes("--kontrol")) {
    if (eski !== yeni) console.log("güncel değil: scripts/mufredat/icerik/o1.json");
    process.exit(eski === yeni ? 0 : 1);
  }
  if (eski !== yeni) writeFileSync(new URL("o1.json", ICERIK), yeni);
  console.log(`${DERS}: ${PLAN.length} alıştırma${eski === yeni ? " (değişiklik yok)" : " yazıldı"}. Sonra: python3 scripts/mufredat/iskelet.py`);
}
