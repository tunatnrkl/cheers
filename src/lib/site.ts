export const SITE_NAME = "Cheers";
export const SITE_DESC = "Türkçe Texas Hold'em öğrenme yolu: kısa dersler, alıştırma ve tekrar.";

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}
