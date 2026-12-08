import type { Metadata } from "next";
import { Yonlendir, yonlendirmeMeta } from "@/components/Yonlendir";

export const metadata: Metadata = yonlendirmeMeta;

export default function Page() {
  return <Yonlendir goreli="../ogren/" />;
}
