const scope = self.registration.scope;
const key = "kozicki-" + scope;
const home = new URL("index.html", scope).href;
const assets = [
  "app.webmanifest",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
].map((path) => new URL(path, scope).href);
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches.open(key).then((cache) => cache.addAll([home, ...assets])),
  ),
);
self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  if (event.request.method !== "GET" || ![home, scope, ...assets].includes(url))
    return;
  const target = url === scope ? home : url;
  event.respondWith(
    (async () => {
      const cache = await caches.open(key);
      try {
        const response = await fetch(event.request);
        if (response.ok) await cache.put(target, response.clone());
        return response;
      } catch {
        return (await cache.match(target)) || Response.error();
      }
    })(),
  );
});
