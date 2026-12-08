import type { NextConfig } from "next";

// GitHub Pages sürümü: STATIC_EXPORT=1 ile saf statik dosya üretilir (sunucu, API ve veritabanı yok).
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(staticExport ? { output: "export", basePath: "/cheers", trailingSlash: true, images: { unoptimized: true } } : {}),
};

export default nextConfig;
