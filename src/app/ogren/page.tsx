import type { Metadata } from "next";
import { Suspense } from "react";
import { OgrenYol } from "./OgrenYol";
import "./ogren.css";

export const metadata: Metadata = {
  title: "Öğren",
  description: "Cash ve turnuva için adım adım öğrenme yolu: kısa dersler, alıştırmalar ve tekrar.",
};

export default function Page() {
  return (
    <div className="og flex flex-col gap-12">
      <Suspense fallback={<div className="h-[60vh] animate-pulse rounded-[22px] bg-surface" aria-hidden="true" />}>
        <OgrenYol />
      </Suspense>
    </div>
  );
}
