"use client";

import { useEffect, useState } from "react";
import { type EskiVeri, eskiVeriDosyasi, eskiVeriOku } from "@/lib/client/eskiVeri";
import { Learning } from "./Learning";

function depoAl(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Önceki sürümün alıştırma kayıtları varsa indirme kartı. Anahtarlar yalnızca okunur. */
function EskiVeriKarti() {
  const [veri, setVeri] = useState<EskiVeri | null>(null);
  useEffect(() => setVeri(eskiVeriOku(depoAl())), []);
  if (!veri) return null;

  function indir() {
    const blob = new Blob([eskiVeriDosyasi(veri!, new Date())], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cheers-eski-alistirma-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <section className="card" aria-labelledby="eski-veri">
      <h2 id="eski-veri" className="h2">
        Eski alıştırma verin
      </h2>
      <p className="mt-1 text-sm text-muted">
        Sitenin önceki sürümündeki alıştırma masası kaldırıldı. O sürümden kalan cevapların ve kayıtlı ellerin bu cihazda
        duruyor; silinmedi.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={indir}>
          Eski alıştırma verini indir (JSON)
        </button>
      </div>
    </section>
  );
}

export function Profile() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="h1">Profil</h1>
        <p className="lead mt-1">İlerlemen yalnızca bu cihazda saklanıyor. Hesap gerekmez.</p>
      </header>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Learning />
        </div>
        <div className="flex flex-col gap-4">
          <EskiVeriKarti />
        </div>
      </div>
    </div>
  );
}
