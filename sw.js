// Service worker: rende l'app installabile e utilizzabile anche offline.
const CACHE = "riga-compasso-v1";
const FILE = [
  "./", "index.html", "style.css", "manifest.webmanifest",
  "js/geometria.js", "js/costruzioni.js", "js/app.js",
  "icone/icona.svg", "icone/icona-192.png", "icone/icona-512.png",
  "icone/icona-maskable-512.png", "icone/apple-touch-icon.png", "icone/favicon-32.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Prima la rete (così gli aggiornamenti arrivano subito), la copia salvata se si è offline.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html")))
  );
});
