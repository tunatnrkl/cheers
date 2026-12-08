/** Sayfa kabı: okunur genişlikte. */
export function Main({ children }: { children: React.ReactNode }) {
  return (
    <main id="icerik" className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-10">
      {children}
    </main>
  );
}
