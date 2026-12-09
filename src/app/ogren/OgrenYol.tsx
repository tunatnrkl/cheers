"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useOgren } from "@/lib/ogren/depo";
import { kurulumGerekli } from "@/lib/ogren/ilerleme";
import { kaynak, ogrenAdresi } from "@/lib/ogren/veri";
import { pistGetir } from "@/lib/ogren/yol";
import { AnaEkran } from "./AnaEkran";
import { DersEkrani, HataEkrani, KisaTestEkrani } from "./DersEkrani";
import { HedefSecimi, Karsilama, PistSecimi, SeviyeSecimi, seviyeKaydet } from "./Kurulum";
import { YolHaritasi } from "./YolHaritasi";

/**
 * /ogren içindeki görünümler, sorgu parametresiyle seçilir (adres değişmez):
 *   /ogren                       → kurulum bitmediyse karşılama (ya da hedef adımı), bittiyse pist kartları
 *   /ogren?adim=pist             → pist seçimi
 *   /ogren?adim=seviye&pist=cash → seviye seçimi (ilk kurulumda ya da "Seviyeyi değiştir")
 *   /ogren?adim=test&pist=cash   → kısa seviye testi
 *   /ogren?adim=hedef            → günlük hedef (kurulumun son adımı)
 *   /ogren?pist=cash             → yol haritası
 *   /ogren?ders=c5-d2            → ders ekranı (tam ekran); &mod=tekrar aralıklı tekrar
 *   /ogren?mod=hata              → Hatalarım oturumu (defterden en fazla 10 soru)
 *   ?ornek=1                     → örnek müfredat (yalnızca geliştirme ve deneme)
 * Doğrudan ders ve harita adresleri kurulum beklemeden açılır (kilit yok).
 */
export function OgrenYol() {
  const q = useSearchParams();
  const router = useRouter();
  const k = kaynak(q.get("ornek") === "1");
  const depo = useOgren(k.anahtar);
  const pist = pistGetir(k.dz, q.get("pist"))?.kimlik ?? null;
  const ders = q.get("ders");
  const adim = q.get("adim");

  if (!depo.hazir) return <div className="h-[60vh] animate-pulse rounded-[22px] bg-surface" aria-hidden="true" />;
  if (q.get("mod") === "hata") return <HataEkrani key={k.anahtar} k={k} depo={depo} />;
  if (ders) {
    const mod = q.get("mod") === "tekrar" ? "tekrar" : "ders";
    return <DersEkrani key={`${ders}/${mod}/${k.anahtar}`} k={k} depo={depo} kimlik={ders} pist={pist} mod={mod} />;
  }
  if (adim === "test" && pist)
    return (
      <KisaTestEkrani
        key={`${pist}/${k.anahtar}`}
        k={k}
        pist={pist}
        donus={ogrenAdresi({ adim: "seviye", pist, ornek: k.ornek })}
        sec={(n) => router.push(seviyeKaydet(k, depo, pist, n))}
      />
    );
  if ((adim === "seviye" || adim === "test") && pist) return <SeviyeSecimi key={pist} k={k} depo={depo} pist={pist} />;
  if (adim === "seviye" || adim === "test" || adim === "pist") return <PistSecimi k={k} depo={depo} />;
  if (adim === "hedef") return <HedefSecimi k={k} depo={depo} />;
  if (pist) return <YolHaritasi k={k} depo={depo} pist={pist} />;
  if (kurulumGerekli(depo.durum)) {
    // Seviye seçildi ama hedef adımında yenilendiyse kurulum oradan sürer.
    const seviyeVar = Object.values(depo.durum.seviye).some((s) => s !== null);
    return seviyeVar ? <HedefSecimi k={k} depo={depo} /> : <Karsilama k={k} depo={depo} />;
  }
  return <AnaEkran k={k} depo={depo} />;
}
