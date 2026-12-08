import type { Metadata } from "next";
import { Yonlendir, yonlendirmeMeta } from "@/components/Yonlendir";

// Kaldırılan blog yazılarının eski adresleri.
const ESKI_YAZILAR = [
  "pozisyon-neden-onemli",
  "pot-odds-adim-adim",
  "c-bet-ne-zaman",
  "push-fold-temelleri",
  "icm-nedir",
  "tilt-ve-sorumlu-oyun",
  "risk-primi-hesabi",
  "blind-savunmasi-fiyat-aralik-pozisyon",
];

export const dynamicParams = false;
export function generateStaticParams() {
  return ESKI_YAZILAR.map((slug) => ({ slug }));
}

export const metadata: Metadata = yonlendirmeMeta;

export default function Page() {
  return <Yonlendir goreli="../../ogren/" />;
}
