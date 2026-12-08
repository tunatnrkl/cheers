"use client";

// "Şerefe!" kutlaması: iki bira bardağı birbirine yaklaşır ve tokuşur, köpük ve küçük kıvılcımlar
// dağılır, "Şerefe!" belirir. Yalnızca transform ve opacity; CSS keyframes (globals.css, kt-*).
//
// - <TokusanIsaret>: logonun tokuşma animasyonu (ders sonu).
// - <DersSonuIsareti>: Öğren ders sonunda aynı dilin sakin sürümü. Hareket azaltma açıkken yalnızca solma.
// (Alıştırma masasının 5/10'luk seri kutlaması, masa silinince kaldırıldı.)
import type { CSSProperties } from "react";
import { CheersMark } from "./CheersMark";

export type Kivilcim = "tam" | "az" | "yok";

/** Parçacıklar: başlangıç noktası (işaretin yüzdesi), gidiş (cqw), boyut (cqw). `az`: sakin sürümde de var. */
const PARCACIKLAR: { tur: "kopuk" | "kivilcim"; x: number; y: number; dx: number; dy: number; s: number; az?: boolean }[] = [
  { tur: "kivilcim", x: 50, y: 30, dx: 0, dy: -30, s: 4.2, az: true },
  { tur: "kivilcim", x: 50, y: 32, dx: -26, dy: -22, s: 3.2 },
  { tur: "kivilcim", x: 50, y: 32, dx: 26, dy: -22, s: 3.2 },
  { tur: "kivilcim", x: 50, y: 34, dx: -36, dy: -4, s: 2.6, az: true },
  { tur: "kivilcim", x: 50, y: 34, dx: 36, dy: -6, s: 2.6, az: true },
  { tur: "kopuk", x: 41, y: 38, dx: -14, dy: -26, s: 4.6 },
  { tur: "kopuk", x: 59, y: 38, dx: 15, dy: -24, s: 4 },
  { tur: "kopuk", x: 45, y: 36, dx: -6, dy: -34, s: 3 },
  { tur: "kopuk", x: 56, y: 36, dx: 8, dy: -33, s: 3.4 },
];

export function TokusanIsaret({
  oynat = true,
  kivilcim = "tam",
  className = "",
  title,
  sure,
  gecikme,
}: {
  oynat?: boolean;
  kivilcim?: Kivilcim;
  className?: string;
  /** Erişilebilir ad; boşsa dekoratif */
  title?: string;
  /** Animasyon süresi (CSS zamanı), varsayılan 1.6s */
  sure?: string;
  gecikme?: string;
}) {
  const parcalar = !oynat || kivilcim === "yok" ? [] : kivilcim === "az" ? PARCACIKLAR.filter((p) => p.az) : PARCACIKLAR;
  const stil = { ...(sure && { "--kt-sure": sure }), ...(gecikme && { "--kt-gecikme": gecikme }) } as CSSProperties;
  return (
    <span className={`kt-isaret${oynat ? " kt-oynat" : ""}${className ? ` ${className}` : ""}`} style={stil}>
      <CheersMark title={title} />
      {parcalar.map((p, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`kt-parca kt-${p.tur}`}
          style={{ "--x": `${p.x}%`, "--y": `${p.y}%`, "--dx": `${p.dx}cqw`, "--dy": `${p.dy}cqw`, "--s": `${p.s}cqw` } as CSSProperties}
        />
      ))}
    </span>
  );
}

/**
 * Öğren ders sonu işareti. "sabit": hareket yok (tekrar oturumu, kalınan test).
 * "ders": ilk kez biten derste kıvılcımsız tek tokuşma. "unite": ünite bittiğinde az kıvılcım ve "Şerefe!".
 */
export function DersSonuIsareti({ seviye }: { seviye: "sabit" | "ders" | "unite" }) {
  return (
    <div className="flex flex-col items-center">
      <TokusanIsaret className="size-28" oynat={seviye !== "sabit"} kivilcim={seviye === "unite" ? "az" : "yok"} />
      {seviye === "unite" && <p className="kt-yazi kt-yazi-sakin">Şerefe!</p>}
    </div>
  );
}
