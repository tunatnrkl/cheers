import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["/ogren", "/sorumlu-oyun", "/gizlilik"];
  return pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "/ogren" ? 1 : 0.8 }));
}
