self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(noms => Promise.all(noms.map(nom => caches.delete(nom))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;                                           // on ne touche qu'aux lectures
  if (new URL(req.url).origin !== self.location.origin) return;               // jamais les autres sites
  if (req.cache === "only-if-cached" && req.mode !== "same-origin") return;   // cas particulier des outils de développement
  event.respondWith(fetch(req, { cache: "no-cache" }));                       // « revalider » à chaque fois
});