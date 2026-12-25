// Oyunu ilk açılışta cihaza kaydeder; sonra internet olmadan da açılır.
// Oyun değişince SURUM artırılır, eski kopya silinir.
const SURUM = "sisir-patlat-2";
const DOSYALAR = ["./", "manifest.webmanifest", "simge-180.png", "simge-192.png", "simge-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((k) => k.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a.startsWith("sisir-patlat-") && a !== SURUM).map((a) => caches.delete(a))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const istek = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.match(istek).then((k) => k || fetch(e.request)));
});
