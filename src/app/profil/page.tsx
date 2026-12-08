import type { Metadata } from "next";
import { Suspense } from "react";
import { Profile } from "./Profile";

export const metadata: Metadata = {
  title: "Profil ve İlerleme",
  description: "Öğrenme yolundaki ilerlemen: biten dersler, seri ve zayıf kalan dersler. İlerlemeni dışa ve içe aktar.",
  robots: { index: false },
};

export default function Page() {
  return (
    <Suspense>
      <Profile />
    </Suspense>
  );
}
