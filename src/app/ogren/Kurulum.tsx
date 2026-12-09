"use client";

// İlk kurulum (S6/1–2; iskelet §2, §4, §5.1–5.4): karşılama → pist → seviye (ya da kısa test) → günlük hedef.
// Yalnızca canlıdaki parçalarla kurulur: .card, .og-secenek (gerçek radyo düğmeleri), .field, .label,
// .tag, .btn-primary, .eyebrow/.h1/.lead ve marka işareti. Yeni renk, gölge, yarıçap ya da CSS yok.
// Adım adreste tutulur (?adim=…), böylece yenileme ve geri tuşu adımı korur.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { TokusanIsaret } from "@/components/brand/Kutlama";
import { type DepoDurumu, ogrenGuncelle } from "@/lib/ogren/depo";
import { SEVIYE_GRUBU, baslangicSirasi, kurulumBitir, kurulumGerekli, seviyeAyarla, seviyeOku, seviyeden } from "@/lib/ogren/ilerleme";
import { type Kaynak, ogrenAdresi } from "@/lib/ogren/veri";
import { type PistKimlik, icerikVar, pistGetir, pistUniteleri } from "@/lib/ogren/yol";
import { BozukNot, OrnekNotu } from "./AnaEkran";

type Ortak = { k: Kaynak; depo: DepoDurumu };

/** Seviye kaydedilince: kurulum sürüyorsa hedef adımına, bittiyse o pistin yol haritasına. */
export function seviyeKaydet(k: Kaynak, depo: DepoDurumu, pist: PistKimlik, n: number): string {
  ogrenGuncelle(k.anahtar, (d) => seviyeAyarla(d, pist, n));
  return kurulumGerekli(depo.durum) ? ogrenAdresi({ adim: "hedef", ornek: k.ornek }) : ogrenAdresi({ pist, ornek: k.ornek });
}

export function Karsilama({ k, depo }: Ortak) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      {k.ornek && <OrnekNotu />}
      {depo.bozukNot && <BozukNot anahtar={k.anahtar} />}
      <section aria-labelledby="karsilama-baslik" className="card flex flex-col items-center gap-4 text-center">
        <TokusanIsaret className="size-24" oynat={false} kivilcim="yok" />
        <h1 id="karsilama-baslik" className="h1">
          Poker kararlarını adım adım öğren.
        </h1>
        <p className="lead">Her gün birkaç dakikalık kısa dersler. Cash ve turnuva için ayrı yollar; seviyeni söyle, oradan başla.</p>
        <p className="text-sm text-muted">Gerçek parayla oynatmaz · 18+</p>
        <Link href={ogrenAdresi({ adim: "pist", ornek: k.ornek })} className="btn btn-primary btn-lg w-full tracking-wide">
          BAŞLA
        </Link>
        <p className="text-sm text-muted">Hesap gerekmez; ilerlemen bu tarayıcıda durur.</p>
      </section>
    </div>
  );
}

export function PistSecimi({ k }: Ortak) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <header>
        <p className="eyebrow">Adım 1 / 3</p>
        <h1 className="h1 mt-2">Neyi çalışmak istiyorsun?</h1>
        <p className="lead mt-2">İki yol birbirinden ayrı ilerler; istediğin zaman öbürüne geçebilirsin.</p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2" aria-label="Pistler">
        {k.dz.m.pistler.map((p) => (
          <li key={p.kimlik}>
            <Link
              href={ogrenAdresi({ adim: "seviye", pist: p.kimlik, ornek: k.ornek })}
              className="card flex h-full flex-col gap-2 transition hover:border-accent/60"
            >
              <span className="font-display text-[28px] leading-none font-bold tracking-wide uppercase">{p.baslik}</span>
              <span className="text-sm text-muted">{p.aciklama}</span>
            </Link>
          </li>
        ))}
        <li>
          <div className="card flex h-full flex-col gap-2 border-dashed" aria-disabled="true">
            <span className="flex items-center justify-between gap-3">
              <span className="font-display text-[28px] leading-none font-bold tracking-wide text-muted uppercase">PLO</span>
              <span className="tag">Yakında</span>
            </span>
            <span className="text-sm text-muted">Dört kartla oynanan Pot Limit Omaha için ayrı yol hazırlanıyor; şimdilik seçilemez.</span>
          </div>
        </li>
      </ul>
    </div>
  );
}

export function SeviyeSecimi({ k, depo, pist }: Ortak & { pist: PistKimlik }) {
  const router = useRouter();
  const { dz } = k;
  const p = pistGetir(dz, pist)!;
  const us = pistUniteleri(dz, pist);
  const kayitli = depo.durum.seviye[pist];
  const [secili, setSecili] = useState<number>(kayitli ?? 1);
  const [yazi, setYazi] = useState("");
  const [ipucu, setIpucu] = useState("");
  const id = useId();
  const kurulumda = kurulumGerekli(depo.durum);
  const baslangic = us[baslangicSirasi(dz, pist, secili)];

  function yaz(v: string) {
    setYazi(v);
    const n = seviyeOku(v);
    if (n) {
      setSecili(n);
      setIpucu(`Seviye ${n} seçildi.`);
    } else setIpucu(v ? "1 ile 10 arasında bir sayı, kaç yıldır oynadığın ya da “yeni, temel, orta, deneyimli, ileri” yaz." : "");
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <header>
        <p className="eyebrow">
          {p.baslik} · {kurulumda ? "Adım 2 / 3" : "Seviye"}
        </p>
        <h1 id={`${id}-b`} className="h1 mt-2">
          Seviyeni söyle, oradan başlayalım.
        </h1>
        <p className="lead mt-2">
          Seçtiğin seviyeden önceki dersler kilitlenmez; istediğin zaman geri dönüp çalışabilirsin. Emin değilsen 1&apos;den başla.
        </p>
      </header>
      {k.ornek && <OrnekNotu />}

      <div>
        <label htmlFor={`${id}-y`} className="label">
          Seviyeni yaz
        </label>
        <input id={`${id}-y`} className="field" value={yazi} onChange={(e) => yaz(e.target.value)} placeholder="ör. “6”, “2 yıldır” ya da “orta seviyedeyim”" autoComplete="off" />
        <p className="mt-1 min-h-5 text-sm text-muted" aria-live="polite">
          {ipucu}
        </p>
      </div>

      <Link href={ogrenAdresi({ adim: "test", pist, ornek: k.ornek })} className="btn w-full">
        Emin değilim: kısa testle bul (en fazla 8 soru)
      </Link>

      <div role="radiogroup" aria-labelledby={`${id}-b`} className="flex flex-col gap-2">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
          const bu = us.filter((u) => u.seviye === n);
          return (
            <label key={n} className="og-secenek">
              <input type="radio" name={`${id}-s`} value={n} checked={secili === n} onChange={() => (setSecili(n), setIpucu(""))} />
              <span className="flex min-w-0 flex-col">
                <span>
                  Seviye {n} · {SEVIYE_GRUBU[n]}
                </span>
                <span className="text-sm font-normal text-muted">
                  {bu.length
                    ? bu.map((u) => u.baslik + (u.dersler.some((d) => icerikVar(dz, d)) ? "" : " (hazırlanıyor)")).join(" · ")
                    : "Bu seviyede yeni ünite yok"}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        <button type="button" className="btn btn-primary btn-lg w-full tracking-wide" onClick={() => router.push(seviyeKaydet(k, depo, pist, secili))}>
          {seviyeden(secili)} başla · {baslangic?.baslik}
        </button>
        {!kurulumda && (
          <Link href={ogrenAdresi({ pist, ornek: k.ornek })} className="btn btn-ghost w-full">
            Vazgeç
          </Link>
        )}
      </div>
    </div>
  );
}

const HEDEFLER = [
  { n: 1, ad: "Rahat", ac: "Günde bir kısa ders" },
  { n: 2, ad: "Düzenli", ac: "Günde iki ders" },
  { n: 3, ad: "Yoğun", ac: "Günde üç ders" },
] as const;

export function HedefSecimi({ k, depo }: Ortak) {
  const router = useRouter();
  const [secili, setSecili] = useState(Math.min(3, depo.durum.hedef));
  const id = useId();
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <header>
        <p className="eyebrow">Adım 3 / 3</p>
        <h1 id={`${id}-b`} className="h1 mt-2">
          Günlük hedefin ne olsun?
        </h1>
        <p className="lead mt-2">Bir ders yaklaşık 5 dakika sürer. Hedefi sonra ana ekrandan değiştirebilirsin.</p>
      </header>
      <div role="radiogroup" aria-labelledby={`${id}-b`} className="flex flex-col gap-2">
        {HEDEFLER.map((h) => (
          <label key={h.n} className="og-secenek">
            <input type="radio" name={`${id}-h`} value={h.n} checked={secili === h.n} onChange={() => setSecili(h.n)} />
            <span className="flex flex-col">
              <span>
                {h.n} ders · {h.ad}
              </span>
              <span className="text-sm font-normal text-muted">{h.ac}</span>
            </span>
          </label>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-primary btn-lg w-full tracking-wide"
        onClick={() => {
          ogrenGuncelle(k.anahtar, (d) => kurulumBitir(d, secili));
          router.push(ogrenAdresi({ ornek: k.ornek }));
        }}
      >
        YOLA BAŞLA
      </button>
    </div>
  );
}
