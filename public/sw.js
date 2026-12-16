const name = "nova-static-v2";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches.open(name).then(async (c) => {
      let res = await fetch("/");
      let html = await res.clone().text();
      await c.put("/", res);
      await c.addAll(
        [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
          .map((m) => m[1])
          .filter((x) => x.includes("assets/")),
      );
    }),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("nova-static-") && k !== name)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  let u = new URL(e.request.url);
  if (
    u.origin !== location.origin ||
    e.request.method !== "GET" ||
    !(u.pathname === "/" || u.pathname.startsWith("/assets/"))
  )
    return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
