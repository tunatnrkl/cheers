"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DersSonuIsareti } from "@/components/brand/Kutlama";
import { GLOSSARY } from "@/data/glossary";
import type { Ders } from "@/lib/mufredat/tipler";
import { type Cevap, degerlendir, dogruMetni } from "@/lib/ogren/alistirma";
import { type DepoDurumu, ogrenGuncelle } from "@/lib/ogren/depo";
import {
  ARALIK,
  HATA_KIMLIK,
  HATA_OTURUM,
  type OturumCevabi,
  type OturumModu,
  type OturumOzeti,
  type OturumSorusu,
  type Sonuc,
  XP_DERS,
  XP_DOGRU,
  KISA_TEST_EN_FAZLA,
  acilabilir,
  baslangicSirasi,
  kisaTestBaslat,
  kisaTestCevapla,
  seviyeden,
  dersBaslat,
  hataOturumu,
  oturumAc,
  oturumSorulari,
  oturumUygula,
  uniteOzeti,
  yerlestir,
} from "@/lib/ogren/ilerleme";
import { kisayolKarari } from "@/lib/ogren/kisayol";
import { type Kaynak, ogrenAdresi } from "@/lib/ogren/veri";
import { type PistKimlik, dersinPisti, masadaKararMi, pistUniteleri } from "@/lib/ogren/yol";
import { AlistirmaGirisi, ilkCevap } from "./Alistirmalar";
import { Simge, TUR_YAZI } from "./Simge";

/** Yanlış cevaplanan alıştırma ders sonunda en fazla bu kadar kez yeniden sorulur (S7/4). */
export const YENIDEN_EN_FAZLA = 1;

type Sira = { s: OturumSorusu; kez: number };
type Props = { k: Kaynak; depo: DepoDurumu; kimlik: string; pist: PistKimlik | null; mod: Exclude<OturumModu, "hata"> };

export function DersEkrani({ k, depo, kimlik, pist, mod }: Props) {
  const { dz } = k;
  const d = dz.dersler.get(kimlik);
  const donusPisti = dersinPisti(dz, kimlik, pist);
  const donus = mod === "tekrar" ? ogrenAdresi({ ornek: k.ornek }) : ogrenAdresi({ pist: donusPisti, ornek: k.ornek });
  // Kilit yok (S4): içeriği olan her ders açılır. Karar ve soru listesi açılış anında verilir.
  const [girilir] = useState(() => !!d && acilabilir(dz, depo.durum, kimlik));
  const [sorular] = useState(() => (d ? oturumSorulari(dz, depo.durum, kimlik, mod) : []));

  if (!d) return <Engel baslik="Ders bulunamadı" metin="Bu adreste bir ders yok. Yol haritasından seçebilirsin." donus={donus} />;
  if (!girilir) return <Engel baslik={d.baslik} metin="Bu dersin içeriği hazırlanıyor. Yol haritasında yerini görebilirsin." donus={donus} />;
  return <Oturum k={k} d={d} sorular={sorular} kimlik={kimlik} mod={mod} donus={donus} pist={donusPisti} />;
}

/**
 * "Hatalarım" oturumu (S7): defterden en fazla 10 soru. Ders kaydı açılmaz; oturum bir sahte
 * "tekrar" dersi olarak ders ekranının parçalarıyla çizilir.
 */
export function HataEkrani({ k, depo }: { k: Kaynak; depo: DepoDurumu }) {
  const [sorular] = useState(() => hataOturumu(k.dz, depo.durum, String(Date.now())));
  const donus = ogrenAdresi({ ornek: k.ornek });
  if (!sorular.length) return <Engel baslik="Hatalarım" metin="Defterinde bekleyen soru yok. Derslerde yanlış yaptığın sorular burada birikir." donus={donus} dugme="Öğrenme yoluna dön" />;
  const d: Ders = {
    kimlik: HATA_KIMLIK,
    baslik: "Hatalarım",
    tur: "tekrar",
    onkosul: [],
    kazanimlar: [],
    sureDk: Math.max(1, Math.ceil(sorular.length / 2)),
    anlatim: [],
    terimler: [],
    ustalik: { son: HATA_OTURUM, oran: 1 },
    hedefAlistirma: sorular.length,
    durum: "dolu",
    alistirmalar: [],
  };
  return <Oturum k={k} d={d} sorular={sorular} kimlik={HATA_KIMLIK} mod="hata" donus={donus} pist={null} />;
}

function Engel({ baslik, metin, donus, dugme = "Yol haritasına dön" }: { baslik: string; metin: string; donus: string; dugme?: string }) {
  return (
    <section className="card mx-auto flex max-w-xl flex-col items-start gap-3" aria-labelledby="engel-baslik">
      <span className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-muted">
        <Simge ad="saat" boyut={26} />
      </span>
      <h1 id="engel-baslik" className="h2">
        {baslik}
      </h1>
      <p>{metin}</p>
      <Link href={donus} className="btn btn-primary">
        {dugme}
      </Link>
    </section>
  );
}

// ───────────── Oturum ─────────────
type Asama = "giris" | "soru" | "sonu";

/** Tam ekran: arka plan kaydırılmaz ve klavye/ekran okuyucu için erişilmez olur. */
function useTamEkran(kap: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const kapsayici = kap.current;
    const digerleri = [...document.body.children].filter((el) => el !== kapsayici && !el.contains(kapsayici)) as HTMLElement[];
    const onceki = digerleri.map((el) => el.inert);
    digerleri.forEach((el) => (el.inert = true));
    const tasma = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      digerleri.forEach((el, n) => (el.inert = onceki[n]));
      document.body.style.overflow = tasma;
    };
  }, [kap]);
}

/**
 * Klavye kısayolları (S14; iskelet "klavye"): yalnızca ders ya da test iletişim kutusu açıkken
 * dinlenir (bileşen kalkınca dinleyici de kalkar, harita ve ana ekranda rakamlar bir şey yapmaz).
 * - 1–9: seçmeli ve spot sorusunda o sıradaki seçenek; doğru/yanlışta 1 = Doğru, 2 = Yanlış.
 * - Enter: ana düğme (`data-ana`: BAŞLA, KONTROL ET, DEVAM). Odak bir düğme, bağlantı ya da
 *   yazı alanındaysa tarayıcının kendi davranışı geçerlidir (yazı alanında Enter formu gönderir).
 * - Odak yazı alanındayken rakamlar yalnızca alana yazılır.
 * `kapali`: çıkış onayı açıkken kısayollar susar.
 */
function useKisayollar(kap: React.RefObject<HTMLDivElement | null>, kapali: boolean) {
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      const kok = kap.current;
      if (!kok || e.defaultPrevented) return;
      const h = e.target instanceof HTMLElement ? e.target : null;
      const karar = kisayolKarari(
        {
          tus: e.key,
          ctrl: e.ctrlKey,
          meta: e.metaKey,
          alt: e.altKey,
          hedef: h && {
            etiket: h.tagName,
            tur: h instanceof HTMLInputElement ? h.type : undefined,
            etkilesimli: !!h.closest("button, a[href], summary, [role=gridcell]"),
            duzenlenebilir: h.isContentEditable,
          },
        },
        kapali,
      );
      if (!karar) return;
      if (karar.tur === "sec") {
        const r = kok.querySelectorAll<HTMLInputElement>("form[data-adim] fieldset input[type=radio]")[karar.sira];
        if (!r || r.disabled) return;
        e.preventDefault();
        r.click();
        r.focus();
        return;
      }
      const ana = kok.querySelector<HTMLButtonElement>("[data-ana]");
      if (!ana || ana.disabled) return;
      e.preventDefault();
      ana.click();
    };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [kap, kapali]);
}

function Oturum({
  k,
  d,
  sorular,
  kimlik,
  mod,
  donus,
  pist,
}: {
  k: Kaynak;
  d: Ders;
  sorular: OturumSorusu[];
  kimlik: string;
  mod: OturumModu;
  donus: string;
  pist: PistKimlik | null;
}) {
  const router = useRouter();
  const { dz } = k;
  const [kuyruk, setKuyruk] = useState<Sira[]>(() => sorular.map((s) => ({ s, kez: 0 })));
  const [asama, setAsama] = useState<Asama>("giris");
  const [i, setI] = useState(0);
  const [cevap, setCevap] = useState<Cevap | null>(null);
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const [ilk, setIlk] = useState<OturumCevabi[]>([]);
  const [ozet, setOzet] = useState<OturumOzeti | null>(null);
  const [uniteBitti, setUniteBitti] = useState<string | null>(null);
  const [siradaki, setSiradaki] = useState<string | null>(null);
  const [cikis, setCikis] = useState(false);
  const [duyuru, setDuyuru] = useState("");
  // "Anlatıma bak" (S9): panel açık mı, bu soruda (cevaptan önce) açıldı mı
  const [ipucuAcik, setIpucuAcik] = useState(false);
  const [ipucuBakildi, setIpucuBakildi] = useState(false);
  const baslik = useRef<HTMLHeadingElement>(null);
  const devam = useRef<HTMLButtonElement>(null);
  const kap = useRef<HTMLDivElement>(null);
  const ipucuDugme = useRef<HTMLButtonElement>(null);
  const ipucuBaslik = useRef<HTMLHeadingElement>(null);

  const su = kuyruk[i];
  const tohum = su ? `${su.s.ders}/${su.s.a.kimlik}/${su.kez}` : "";
  const ilerleme = asama === "sonu" ? 1 : asama === "giris" ? 0 : (i + (sonuc ? 1 : 0)) / Math.max(1, kuyruk.length);
  // Anlatım, sorunun geldiği dersin anlatımıdır (tekrar ve Hatalarım oturumlarında başka ders olabilir).
  // Ünite kontrolü ve ünite sonu testinde yok (S9/1); kısa seviye testi ayrı bileşendir.
  const kaynakDers = su ? dz.dersler.get(su.s.ders) : undefined;
  const anlatim = d.tur !== "kontrol" && d.tur !== "test" && kaynakDers?.anlatim.length ? kaynakDers : null;

  useTamEkran(kap);
  useKisayollar(kap, cikis);

  // Her yeni ekranda odak başlığa: ekran okuyucu soruyu baştan okur.
  useEffect(() => {
    baslik.current?.focus();
  }, [asama, i]);

  const ipucuKapat = useCallback(() => {
    setIpucuAcik(false);
    requestAnimationFrame(() => ipucuDugme.current?.focus());
  }, []);

  const cik = useCallback(() => router.push(donus, { scroll: false }), [router, donus]);
  // Çıkış onayı kapanınca odak derste kalır (DEVAM ya da soru başlığı); body'ye düşmez.
  const onayKapat = useCallback(() => {
    setCikis(false);
    requestAnimationFrame(() => (devam.current ?? baslik.current)?.focus());
  }, []);
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (ipucuAcik && !sonuc) ipucuKapat();
      else if (asama === "soru" && ilk.length > 0) {
        if (cikis) onayKapat();
        else setCikis(true);
      } else cik();
    };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [asama, ilk.length, cik, ipucuAcik, sonuc, ipucuKapat, cikis, onayKapat]);

  function ipucuAc() {
    setIpucuAcik(true);
    setIpucuBakildi(true);
    requestAnimationFrame(() => ipucuBaslik.current?.focus());
  }

  function basla() {
    const simdi = new Date();
    ogrenGuncelle(k.anahtar, (x) => oturumAc(dersBaslat(x, kimlik, simdi), simdi));
    setCevap(kuyruk[0] ? ilkCevap(kuyruk[0].s.a, `${kuyruk[0].s.ders}/${kuyruk[0].s.a.kimlik}/0`) : null);
    setAsama("soru");
  }

  function kontrol(e?: FormEvent) {
    e?.preventDefault();
    if (!su || sonuc || !cevap) return;
    const a = su.s.a;
    const r = degerlendir(a, cevap);
    setSonuc(r);
    setIpucuAcik(false);
    if (su.kez === 0) setIlk((x) => [...x, { ders: su.s.ders, alistirma: a.kimlik, sonuc: r, ...(ipucuBakildi ? { ipucu: true } : {}) }]);
    if (r === "y" && su.kez < YENIDEN_EN_FAZLA) setKuyruk((q) => [...q, { s: su.s, kez: su.kez + 1 }]);
    const bas = r === "d" ? "Doğru." : r === "k" ? "Kabul edilebilir." : "Doğru değil.";
    setDuyuru(`${bas} ${r !== "d" ? `Doğru cevap: ${dogruMetni(a)}. ` : ""}${a.neden}${r === "y" ? ` Tipik yanılgı: ${a.yanilgi}` : ""}`);
    requestAnimationFrame(() => devam.current?.focus());
  }

  function sonraki() {
    setDuyuru("");
    if (i + 1 < kuyruk.length) {
      const n = kuyruk[i + 1];
      setI(i + 1);
      setSonuc(null);
      setIpucuAcik(false);
      setIpucuBakildi(false);
      setCevap(ilkCevap(n.s.a, `${n.s.ders}/${n.s.a.kimlik}/${n.kez}`));
      return;
    }
    const simdi = new Date();
    let o: OturumOzeti | null = null;
    let unite: string | null = null;
    let sira: string | null = null;
    ogrenGuncelle(k.anahtar, (x) => {
      const r = oturumUygula(dz, x, { kimlik, mod, cevaplar: ilk }, simdi);
      o = r.ozet;
      // Ünite bu oturumla bitti mi? (önce eksik, şimdi tam) → sakin "Şerefe!"
      const uk = dz.dersUnite.get(kimlik) ?? "";
      const once = uniteOzeti(dz, x, uk);
      const sonra = uniteOzeti(dz, r.durum, uk);
      if (sonra.toplam > 0 && once.tamam < once.toplam && sonra.tamam === sonra.toplam) unite = dz.uniteler.get(uk)?.baslik ?? null;
      // Sıradaki: yerleştirme kuralının yeni önerisi (az önce bitirilen ders hariç).
      sira = pist ? yerlestir(dz, r.durum, pist, kimlik).oneri : null;
      return r.durum;
    });
    setSiradaki(sira);
    setOzet(o);
    setUniteBitti(unite);
    setAsama("sonu");
  }

  const ekran = (
    <div ref={kap} className="og og-ders" role="dialog" aria-modal="true" aria-label={`${TUR_YAZI[d.tur]}: ${d.baslik}`}>
      {/* Üst çubuk: kapat ve ilerleme */}
      <div className="border-b border-line bg-bg">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-2">
          <button
            type="button"
            className="btn btn-ghost -ml-2 size-11 shrink-0 !p-0"
            aria-label="Dersi kapat"
            onClick={() => (asama === "soru" && ilk.length > 0 ? setCikis(true) : cik())}
          >
            <Simge ad="kapat" boyut={22} />
          </button>
          <div
            className="og-cubuk flex-1"
            role="progressbar"
            aria-label="Ders ilerlemesi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ilerleme * 100)}
          >
            <span style={{ width: `${ilerleme * 100}%` }} />
          </div>
          {asama === "soru" && (
            <span className="shrink-0 text-sm font-semibold text-muted tabular-nums">
              {Math.min(i + 1, kuyruk.length)}/{kuyruk.length}
            </span>
          )}
        </div>
      </div>

      {cikis && (
        <div role="alertdialog" aria-labelledby="cikis-b" className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-2xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center">
            <p id="cikis-b" className="flex-1 text-sm">
              Dersten çıkılsın mı? Bu oturumdaki cevaplar kaydedilmez; ders yol haritasında seni bekler.
            </p>
            <div className="flex gap-2">
              <button type="button" className="btn" autoFocus onClick={onayKapat}>
                Derse dön
              </button>
              <button type="button" className="btn btn-ghost" onClick={cik}>
                Çık
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {duyuru}
      </p>

      {asama === "giris" && <Giris d={d} mod={mod} soru={kuyruk.length} baslik={baslik} basla={basla} />}

      {asama === "soru" && su && (
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={kontrol} noValidate data-adim={i}>
          {/* Kaydırılabilir soru alanı klavyeyle de kaydırılabilsin (geri bildirimden sonra içinde odaklanacak öğe kalmayabilir). */}
          <div className="og-ders-govde" tabIndex={0} role="region" aria-label="Soru">
            <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6" key={tohum}>
              {su.kez > 0 && <span className="tag self-start">Yeniden soruluyor</span>}
              <h2 ref={baslik} tabIndex={-1} className="font-sans text-xl leading-snug font-bold sm:text-2xl">
                {su.s.a.soru}
              </h2>
              {su.s.a.dogrulamaGerekli && (
                <p className="flex gap-2 text-sm text-muted">
                  <Simge ad="bilgi" boyut={18} className="mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-ink">Yaklaşık bilgi.</strong> Bu sorudaki değerlendirme genel kabul gören ilkelere ve yaklaşık aralıklara dayanır;
                    bağımsız olarak doğrulanmadı.
                  </span>
                </p>
              )}
              <AlistirmaGirisi a={su.s.a} tohum={tohum} cevap={cevap} setCevap={setCevap} sonuc={sonuc} duyur={setDuyuru} />
              {anlatim && !sonuc && (
                <button
                  ref={ipucuDugme}
                  type="button"
                  className="btn btn-ghost -ml-2 self-start"
                  aria-expanded={ipucuAcik}
                  aria-controls="anlatim-panel"
                  onClick={() => (ipucuAcik ? ipucuKapat() : ipucuAc())}
                >
                  <Simge ad="bilgi" boyut={18} />
                  Anlatıma bak
                </button>
              )}
            </div>
          </div>
          <GeriBildirim
            sonuc={sonuc}
            su={su.s}
            devamRef={devam}
            hazir={!!cevap}
            sonraki={sonraki}
            son={i + 1 >= kuyruk.length}
            yeniden={su.kez < YENIDEN_EN_FAZLA}
            anlatim={anlatim && ipucuAcik && !sonuc ? { ders: anlatim, baslikRef: ipucuBaslik, kapat: ipucuKapat } : null}
          />
        </form>
      )}

      {asama === "sonu" && ozet && (
        <Sonu
          ozet={ozet}
          tur={d.tur}
          baslikRef={baslik}
          yolaDon={cik}
          siradaki={siradaki ? { baslik: dz.dersler.get(siradaki)?.baslik ?? siradaki, git: () => router.push(ogrenAdresi({ ders: siradaki, pist, ornek: k.ornek }), { scroll: false }) } : null}
          mod={mod}
          oran={d.ustalik.oran}
          unite={uniteBitti}
        />
      )}
    </div>
  );
  return createPortal(ekran, document.body);
}

// ───────────── Giriş: kısa anlatım ─────────────
function Giris({
  d,
  mod,
  soru,
  baslik,
  basla,
}: {
  d: Ders;
  mod: OturumModu;
  soru: number;
  baslik: React.RefObject<HTMLHeadingElement | null>;
  basla: () => void;
}) {
  const terimler = d.terimler.map((t) => GLOSSARY.find((g) => g.term === t)).filter((g) => !!g);
  const aciklama =
    mod === "hata"
      ? `Daha önce yanlış yaptığın sorulardan en fazla ${HATA_OTURUM}'u. İlk denemede doğru bildiklerin listeden düşer; ders kayıtların değişmez.`
      : mod === "tekrar"
      ? "Aralıklı tekrar: bu dersten birkaç soru. Önce geçen sefer zorlandıkların gelir."
      : d.tur === "kontrol"
        ? "Ünitenin derslerinden karışık sorular. Yanlışlar sonda yeniden sorulur."
        : d.tur === "test"
          ? `Ünite sonu testi: ünitenin konularından sorular. Hedef, ilk denemelerde en az %${Math.round(d.ustalik.oran * 100)} doğruluk. Sonuç hiçbir dersi açıp kapatmaz.`
          : masadaKararMi(d)
            ? "Bu ünitenin konusunda gerçek masa kararları. Cevaplar, daha önce betikle doğrulanmış spotlardan gelir."
            : d.tur === "tekrar"
            ? "Ünitenin derslerinden sorular; önce geçmişte zorlandıkların gelir."
            : null;
  return (
    <>
      <div className="og-ders-govde">
        <article className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
          <p className="eyebrow">{mod !== "ders" ? "Tekrar" : TUR_YAZI[d.tur]}</p>
          <h2 ref={baslik} tabIndex={-1} className="h1 -mt-2">
            {d.baslik}
          </h2>
          {aciklama && <p className="lead">{aciklama}</p>}
          {mod === "ders" && d.anlatim.length > 0 && (
            <div className="flex flex-col gap-3 text-[17px] leading-relaxed">
              {d.anlatim.map((p, n) => (
                <p key={n}>{p}</p>
              ))}
            </div>
          )}
          {mod === "ders" && d.kazanimlar.length > 0 && (
            <section aria-label="Bu derste" className="rounded-2xl border border-line bg-surface p-4">
              <h3 className="font-sans text-sm font-bold">Bu dersin sonunda</h3>
              <ul className="mt-1 list-disc pl-5 text-sm">
                {d.kazanimlar.slice(0, 3).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {terimler.length > 0 && (
            <section aria-labelledby="ders-terimler" className="text-sm">
              <h3 id="ders-terimler" className="font-sans text-sm font-bold">
                Bu derste geçen terimler
              </h3>
              {/* Tanımlar ders içinde açılır; ders iletişim kutusundan çıkılmaz (sözlük sayfası kaldırıldı). */}
              <ul className="flex flex-wrap gap-x-3">
                {terimler.map((g) => (
                  <li key={g.slug} className="has-[details[open]]:basis-full">
                    <details>
                      <summary className="link inline-flex min-h-11 min-w-11 cursor-pointer items-center">{g.term}</summary>
                      <p className="pb-2 text-muted">{g.def}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="text-sm text-muted">
            {soru} soru · yaklaşık {d.sureDk} dk
          </p>
          <p className="text-sm text-muted">Klavye: 1–9 seç, Enter kontrol ve devam, Esc çık.</p>
        </article>
      </div>
      <div className="og-ders-alt">
        <div className="mx-auto max-w-2xl px-4 py-3">
          <button type="button" data-ana className="btn btn-primary btn-lg w-full tracking-wide" onClick={basla} disabled={soru === 0}>
            {soru === 0 ? "Bu tekrar için henüz soru yok" : "BAŞLA"}
          </button>
        </div>
      </div>
    </>
  );
}

// ───────────── Anında geri bildirim ─────────────
function GeriBildirim({
  sonuc,
  su,
  devamRef,
  hazir,
  sonraki,
  son,
  yeniden,
  anlatim = null,
}: {
  /** S9: açıkken geri bildirim kutusunun yerinde dersin anlatımı görünür */
  anlatim?: { ders: Ders; baslikRef: React.RefObject<HTMLHeadingElement | null>; kapat: () => void } | null;
  yeniden: boolean;
  sonuc: Sonuc | null;
  su: OturumSorusu;
  devamRef: React.RefObject<HTMLButtonElement | null>;
  hazir: boolean;
  sonraki: () => void;
  son: boolean;
}) {
  const a = su.a;
  return (
    <div className="og-ders-alt" data-sonuc={sonuc ?? undefined}>
      <div className="mx-auto flex max-h-[46dvh] max-w-2xl flex-col gap-2 overflow-y-auto px-4 py-3">
        {sonuc && (
          <div className="og-giris flex flex-col gap-1.5">
            <p className={`flex items-center gap-2 text-lg font-extrabold ${sonuc === "d" ? "og-ok-yazi" : sonuc === "k" ? "text-accent-text" : "text-danger"}`}>
              <Simge ad={sonuc === "d" ? "tik" : sonuc === "k" ? "bilgi" : "carpi"} boyut={24} kalin={2.6} />
              {sonuc === "d" ? "Doğru" : sonuc === "k" ? "Kabul edilebilir" : "Doğru değil"}
            </p>
            {sonuc === "k" && <p className="text-sm">Bu seçenek de savunulabilir; ama önerilen hamle: {dogruMetni(a)}.</p>}
            {sonuc === "y" && (
              <p className="text-sm">
                <strong>Doğru cevap:</strong> {dogruMetni(a)}
              </p>
            )}
            <p className="text-sm">{a.neden}</p>
            {sonuc === "y" && (
              <p className="text-sm">
                <strong>Tipik yanılgı:</strong> {a.yanilgi}
              </p>
            )}
            {sonuc === "y" && yeniden && <p className="text-xs">Bu soru ders sonunda yeniden sorulacak.</p>}
          </div>
        )}
        {anlatim && (
          // Uzun anlatımda panel kendi içinde kayar; KONTROL ET kaydırma alanının dışında, hep görünür kalır.
          // Negatif kenar + iç boşluk: yerleşim aynı, odak halkası kırpılmaz.
          <section id="anlatim-panel" aria-labelledby="anlatim-baslik" className="og-giris -mx-3 -mt-3 flex min-h-0 flex-col gap-2 overflow-y-auto px-3 pt-3">
            <div className="flex items-center justify-between gap-3">
              <h3 id="anlatim-baslik" ref={anlatim.baslikRef} tabIndex={-1} className="font-sans text-sm font-bold">
                Anlatım: {anlatim.ders.baslik}
              </h3>
              <button type="button" className="btn btn-ghost -my-1 min-h-11 shrink-0 px-3" onClick={anlatim.kapat}>
                Kapat
              </button>
            </div>
            {anlatim.ders.anlatim.map((p, n) => (
              <p key={n} className="text-sm">
                {p}
              </p>
            ))}
          </section>
        )}
        {sonuc ? (
          // Ayrı key: aynı DOM düğmesi "submit"e dönüşürse tıklamanın varsayılan eylemi sıradaki soruyu kendiliğinden gönderir.
          <button key="devam" ref={devamRef} type="button" data-ana className="btn btn-primary btn-lg w-full tracking-wide" onClick={sonraki}>
            {son ? "DERSİ BİTİR" : "DEVAM"}
          </button>
        ) : (
          <button key="kontrol" type="submit" data-ana className="btn btn-primary btn-lg w-full tracking-wide" disabled={!hazir}>
            KONTROL ET
          </button>
        )}
      </div>
    </div>
  );
}

// ───────────── Ders sonu: sakin kutlama ─────────────
function Sonu({
  ozet,
  tur,
  baslikRef,
  yolaDon,
  siradaki,
  mod,
  oran,
  unite,
}: {
  ozet: OturumOzeti;
  tur: string;
  baslikRef: React.RefObject<HTMLHeadingElement | null>;
  yolaDon: () => void;
  siradaki: { baslik: string; git: () => void } | null;
  mod: OturumModu;
  oran: number;
  unite: string | null;
}) {
  const kaldi = ozet.testGecti === false;
  const baslik = kaldi ? "Test bitti" : ozet.testGecti ? "Test geçildi" : mod === "tekrar" || tur === "tekrar" ? "Tekrar tamam" : tur === "kontrol" ? "Ünite kontrolü tamam" : "Ders tamam";
  return (
    <>
      <div className="og-ders-govde">
        <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-4 py-8 text-center">
          <DersSonuIsareti seviye={unite ? "unite" : !kaldi && (ozet.ilkTamamlama || ozet.testGecti) ? "ders" : "sabit"} />
          <h2 ref={baslikRef} tabIndex={-1} className="h1">
            {baslik}
          </h2>
          <dl className="grid w-full grid-cols-3 gap-2">
            <div className="rounded-2xl border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Kazanılan</dt>
              <dd className="text-2xl font-extrabold text-accent-text tabular-nums">{ozet.xp} XP</dd>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Doğruluk</dt>
              <dd className="text-2xl font-extrabold tabular-nums">%{ozet.dogruluk}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-3">
              <dt className="text-xs text-muted">Günlük seri</dt>
              <dd className="text-2xl font-extrabold tabular-nums">{ozet.seriSonra} gün</dd>
            </div>
          </dl>
          <ul className="flex flex-col gap-1 text-sm text-muted">
            {unite && <li className="font-semibold text-ink">Ünite tamam: {unite}</li>}
            <li>
              {ozet.dogru} doğru × {XP_DOGRU} XP + bitirme {XP_DERS} XP
              {ozet.kabul > 0 && ` · ${ozet.kabul} kabul edilebilir cevap (hata sayılmadı)`}
            </li>
            {ozet.ipucu > 0 && <li>{ozet.ipucu} soruda anlatıma bakıldı.</li>}
            {mod === "hata" ? (
              <li>
                {ozet.hataDusen > 0 ? `${ozet.hataDusen} soru Hatalarım'dan düştü. ` : ""}
                {ozet.hataKalan > 0 ? `Hatalarım'da ${ozet.hataKalan} soru bekliyor.` : "Hatalarım'da bekleyen soru kalmadı."}
              </li>
            ) : (
              ozet.hataEklenen > 0 && <li>Yanlış yaptığın {ozet.hataEklenen} soru Hatalarım'a eklendi; istediğin zaman yeniden çözebilirsin.</li>
            )}
            {mod === "tekrar" && ozet.tekrar && <li>Sonraki tekrar {ARALIK[ozet.tekrar.kutu]} gün sonra.</li>}
            {ozet.seriIslendi && <li>{ozet.seriSonra === 1 ? "Bugün seriyi başlattın." : "Bugünün dersi seriye eklendi."}</li>}
            {ozet.hedefTamam && <li>Günlük hedefin tamam.</li>}
            {ozet.ustaOldu && <li className="font-semibold text-accent-text">Bu derste ustalaştın.</li>}
            {kaldi && (
              <li className="text-ink">
                Hedef %{Math.round(oran * 100)} idi. Konulara yeniden bakıp testi istediğin zaman tekrar deneyebilirsin.
              </li>
            )}
            {ozet.mola && <li className="text-ink">Biraz ara vermek iyi gelebilir.</li>}
          </ul>
        </div>
      </div>
      <div className="og-ders-alt">
        <div className="mx-auto flex max-w-2xl flex-col gap-2 px-4 py-3">
          {siradaki && (
            <button type="button" className="btn btn-primary btn-lg w-full tracking-wide" onClick={siradaki.git}>
              SIRADAKİ: {siradaki.baslik}
            </button>
          )}
          <button type="button" className={`btn btn-lg w-full tracking-wide${siradaki ? "" : " btn-primary"}`} onClick={yolaDon}>
            Yola dön
          </button>
        </div>
      </div>
    </>
  );
}

// ───────────── Kısa seviye testi (S6/5; iskelet §4.2) ─────────────
/**
 * En fazla 8 soru, bilinen bantta ilerler, yanlışta durur ve "Önerimiz: Seviye N" der.
 * Ders ekranının parçalarıyla çizilir (tam ekran, soru, geri bildirim). XP vermez, hata defterine
 * ve ders kayıtlarına yazmaz: tek kayıt, "Seviye N'den başla" ile seçilen seviyedir.
 */
export function KisaTestEkrani({ k, pist, donus, sec }: { k: Kaynak; pist: PistKimlik; donus: string; sec: (seviye: number) => void }) {
  const router = useRouter();
  const { dz } = k;
  const p = dz.m.pistler.find((x) => x.kimlik === pist)!;
  const [t, setT] = useState(() => kisaTestBaslat(dz, pist, String(Date.now())));
  const [asama, setAsama] = useState<"giris" | "soru" | "sonu">("giris");
  const [cevap, setCevap] = useState<Cevap | null>(null);
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const [duyuru, setDuyuru] = useState("");
  const baslik = useRef<HTMLHeadingElement>(null);
  const devam = useRef<HTMLButtonElement>(null);
  const kap = useRef<HTMLDivElement>(null);
  useTamEkran(kap);
  useKisayollar(kap, false);

  const i = t.sonuclar.length;
  const su = t.sorular[i];
  const tohum = su ? `yer/${su.ders}/${su.a.kimlik}` : "";
  const ilerleme = asama === "sonu" ? 1 : asama === "giris" ? 0 : (i + (sonuc ? 1 : 0)) / KISA_TEST_EN_FAZLA;

  useEffect(() => {
    baslik.current?.focus();
  }, [asama, i]);

  const cik = useCallback(() => router.push(donus, { scroll: false }), [router, donus]);
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      cik();
    };
    document.addEventListener("keydown", tus);
    return () => document.removeEventListener("keydown", tus);
  }, [cik]);

  function basla() {
    const ilk = t.sorular[0];
    if (t.oneri !== null || !ilk) return setAsama("sonu");
    setCevap(ilkCevap(ilk.a, `yer/${ilk.ders}/${ilk.a.kimlik}`));
    setAsama("soru");
  }

  function kontrol(e?: FormEvent) {
    e?.preventDefault();
    if (!su || sonuc || !cevap) return;
    const r = degerlendir(su.a, cevap);
    setSonuc(r);
    const bas = r === "d" ? "Doğru." : r === "k" ? "Kabul edilebilir." : "Doğru değil.";
    setDuyuru(`${bas} ${r !== "d" ? `Doğru cevap: ${dogruMetni(su.a)}. ` : ""}${su.a.neden}${r === "y" ? ` Tipik yanılgı: ${su.a.yanilgi}` : ""}`);
    requestAnimationFrame(() => devam.current?.focus());
  }

  function sonraki() {
    setDuyuru("");
    const yeni = kisaTestCevapla(dz, t, sonuc !== "y");
    setT(yeni);
    setSonuc(null);
    if (yeni.oneri !== null) return setAsama("sonu");
    const n = yeni.sorular[yeni.sonuclar.length];
    setCevap(n ? ilkCevap(n.a, `yer/${n.ders}/${n.a.kimlik}`) : null);
  }

  const oneri = t.oneri ?? 1;
  const baslangic = pistUniteleri(dz, pist)[baslangicSirasi(dz, pist, oneri)];
  const dogru = t.sonuclar.filter(Boolean).length;

  const ekran = (
    <div ref={kap} className="og og-ders" role="dialog" aria-modal="true" aria-label={`${p.baslik}: kısa seviye testi`}>
      <div className="border-b border-line bg-bg">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-2">
          <button type="button" className="btn btn-ghost -ml-2 size-11 shrink-0 !p-0" aria-label="Testi kapat" onClick={cik}>
            <Simge ad="kapat" boyut={22} />
          </button>
          <div
            className="og-cubuk flex-1"
            role="progressbar"
            aria-label="Test ilerlemesi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ilerleme * 100)}
          >
            <span style={{ width: `${ilerleme * 100}%` }} />
          </div>
          {asama === "soru" && <span className="shrink-0 text-sm font-semibold text-muted tabular-nums">{i + 1}. soru</span>}
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {duyuru}
      </p>

      {asama === "giris" && (
        <>
          <div className="og-ders-govde">
            <article className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
              <p className="eyebrow">{p.baslik} · Kısa seviye testi</p>
              <h2 ref={baslik} tabIndex={-1} className="h1 -mt-2">
                Seviyeni birlikte bulalım
              </h2>
              <p className="lead">
                En fazla {KISA_TEST_EN_FAZLA} soru. Bir seviyenin iki sorusunu da bilirsen bir üst seviyeye geçersin; bilemediğin yerde test durur ve oradan
                başlamanı önerir.
              </p>
              <p className="text-sm text-muted">Bu test XP vermez, hata defterine yazmaz ve hiçbir dersi açıp kapatmaz.</p>
            </article>
          </div>
          <div className="og-ders-alt">
            <div className="mx-auto max-w-2xl px-4 py-3">
              <button type="button" data-ana className="btn btn-primary btn-lg w-full tracking-wide" onClick={basla}>
                BAŞLA
              </button>
            </div>
          </div>
        </>
      )}

      {asama === "soru" && su && (
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={kontrol} noValidate data-adim={i}>
          {/* Kaydırılabilir soru alanı klavyeyle de kaydırılabilsin (geri bildirimden sonra içinde odaklanacak öğe kalmayabilir). */}
          <div className="og-ders-govde" tabIndex={0} role="region" aria-label="Soru">
            <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6" key={tohum}>
              <h2 ref={baslik} tabIndex={-1} className="font-sans text-xl leading-snug font-bold sm:text-2xl">
                {su.a.soru}
              </h2>
              <AlistirmaGirisi a={su.a} tohum={tohum} cevap={cevap} setCevap={setCevap} sonuc={sonuc} duyur={setDuyuru} />
            </div>
          </div>
          <GeriBildirim sonuc={sonuc} su={su} devamRef={devam} hazir={!!cevap} sonraki={sonraki} son={false} yeniden={false} />
        </form>
      )}

      {asama === "sonu" && (
        <>
          <div className="og-ders-govde">
            <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-8 text-center">
              <p className="eyebrow">{p.baslik} · Kısa seviye testi</p>
              <h2 ref={baslik} tabIndex={-1} className="h1 -mt-2">
                Önerimiz: Seviye {oneri}
              </h2>
              <p className="lead">
                {t.sonuclar.length} sorudan {dogru} doğru. Başlangıç: {baslangic?.baslik}. Önceki dersler açık kalır.
              </p>
            </div>
          </div>
          <div className="og-ders-alt">
            <div className="mx-auto flex max-w-2xl flex-col gap-2 px-4 py-3">
              <button type="button" className="btn btn-primary btn-lg w-full tracking-wide" onClick={() => sec(oneri)}>
                {seviyeden(oneri)} başla
              </button>
              <button type="button" className="btn btn-lg w-full" onClick={cik}>
                Kendim seçeyim
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
  return createPortal(ekran, document.body);
}
