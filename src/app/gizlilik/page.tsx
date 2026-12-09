import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gizlilik ve KVKK Aydınlatma Metni",
  description: "Cheers hesap istemez; öğrenme ilerlemen yalnızca kendi cihazında tutulur. Verini nasıl indirir ve silersin.",
};

const ROWS = [
  ["Öğrenme ilerlemesi (biten dersler, cevap sonuçları, yanlış yaptığın sorular, tekrar zamanları, XP, seri, günlük hedef)", "Kaldığın yerden devam etmen ve tekrar önerisi", "Sen silene kadar, yalnızca bu cihazda"],
  ["Tema tercihi", "Seçtiğin açık ya da koyu temayı hatırlamak", "Sen silene kadar, yalnızca bu cihazda"],
  ["Önceki sürümün alıştırma kayıtları (varsa)", "Yalnızca okunur; Profil'den indirebilmen için", "Sen silene kadar, yalnızca bu cihazda"],
];

export default function Page() {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="h1">Gizlilik ve KVKK aydınlatma metni</h1>
      <p className="lead">
        Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında hangi verilerin neden işlendiğini sade
        biçimde açıklar.
      </p>

      <p className="rounded-xl border border-line p-3 text-sm">
        <strong>Siteyi yayına alan için not:</strong> Bu metin bir şablondur. Yayından önce veri sorumlusunun unvanı ve
        iletişim adresi eklenmeli, metin bir hukukçuya gözden geçirtilmelidir.
      </p>

      <section className="card">
        <h2 className="h2">Hesap yok; ilerlemen yalnızca bu cihazda</h2>
        <p className="mt-2">
          Cheers hesap açmanı istemez ve bir sunucuya veri göndermez. İlerlemen ve tema tercihin yalnızca kendi cihazında,
          tarayıcı belleğinde (localStorage) tutulur. Başka bir cihazda ya da tarayıcıda görünmez; tarayıcı verilerini
          silersen ilerlemen de silinir.
        </p>
      </section>

      <section className="card overflow-x-auto">
        <h2 className="h2">Cihazında tutulan veriler</h2>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Veri</th>
              <th scope="col" className="py-2 pr-3 font-medium">Amaç</th>
              <th scope="col" className="py-2 font-medium">Süre</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r[0]} className="border-b border-line align-top last:border-0">
                {r.map((c, i) => (
                  <td key={i} className="py-2 pr-3">{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-muted">
          Reklam ya da izleme çerezi kullanılmaz; çalışma anında başka bir siteye istek gönderilmez. Veriler kimseyle
          paylaşılmaz.
        </p>
      </section>

      <section className="card">
        <h2 className="h2">Hakların</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li><strong>Erişim ve taşıma:</strong> <Link href="/profil" className="link">Profil</Link> sayfasından ilerlemeni JSON dosyası olarak indirebilir, başka bir cihaza aktarabilirsin.</li>
          <li><strong>Silme:</strong> Profil sayfasındaki “Sıfırla” düğmesiyle ilerlemen bu cihazdan silinir. Tarayıcının site verilerini silmek de aynı sonucu verir.</li>
          <li><strong>Düzeltme ve itiraz:</strong> KVKK'nın 11. maddesindeki diğer hakların için veri sorumlusuna başvurabilirsin.</li>
        </ul>
      </section>

      <p className="text-sm text-muted">Site 18 yaş ve üzeri kullanıcılar içindir.</p>
    </article>
  );
}
