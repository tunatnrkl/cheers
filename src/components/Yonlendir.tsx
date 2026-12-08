import Link from "next/link";
import { YonlendirIstemci } from "./YonlendirIstemci";

/**
 * Kaldırılan sayfaların adresleri (alıştırma, range, araçlar, sözlük, blog, rehberler, yapay zeka)
 * ve kök adres öğrenme yoluna gider. Statik sitede sunucu yönlendirmesi olmadığı için üç katman:
 * meta refresh (JavaScript kapalıyken de), istemci yönlendirmesi ve görünür bağlantı.
 * `goreli`: bu sayfadan /ogren/'e göreli yol (basePath'ten bağımsız çalışsın diye).
 */
export function Yonlendir({ goreli }: { goreli: string }) {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <meta httpEquiv="refresh" content={`0; url=${goreli}`} />
      <YonlendirIstemci />
      <h1 className="h1">Bu sayfa kaldırıldı</h1>
      <p className="lead mt-2">Cheers artık adım adım bir öğrenme yolu. Seni oraya götürüyoruz.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link href="/ogren" className="btn btn-primary">
          Öğrenme yoluna git
        </Link>
      </div>
    </div>
  );
}

/** Yönlendirme sayfalarının ortak meta bilgisi: arama motorları dizinlemez. */
export const yonlendirmeMeta = { title: "Öğrenme yoluna yönlendiriliyor", robots: { index: false, follow: true } };
