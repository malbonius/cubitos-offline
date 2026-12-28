importScripts("./version.js");
const prefix = "cubitos:" + self.registration.scope + "|",
  cacheName = prefix + VERSION;
const files = [
  "index.html",
  "version.js",
  "catalogue.js",
  "nothing-goes-right.js",
  "testing-the-waters.js",
  "ahead-of-the-curve.js",
  "still-waters-run-deep.js",
  "fowl-tracks.js",
  "movement.js",
  "race-two.js",
  "race-three.js",
  "race-four.js",
  "race-five.js",
  "race-six.js",
  "race-seven.js",
  "victory.js",
  "flying-high.js",
  "cult.js",
  "do-it-now.js",
  "whatevs.js",
  "justice.js",
  "take-that.js",
  "tour.js",
  "timing.js",
  "components.js",
  "decisions.js",
  "interface.js",
  "style.css",
  "game.js",
  "dice.js",
  "offline.js",
  "artwork.js",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(
        files.map(
          (f) =>
            new Request(new URL(f, self.registration.scope), {
              cache: "reload",
            }),
        ),
      );
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  url.search = "";
  if (url.href === self.registration.scope) url.pathname += "index.html";
  if (
    event.request.method === "GET" &&
    files.some((f) => url.href === self.registration.scope + f)
  )
    event.respondWith(
      caches
        .open(cacheName)
        .then(async (c) => (await c.match(url.href)) || fetch(event.request)),
    );
});
