const prefix = "long-walk:" + self.registration.scope + ":";
const key = prefix + version;
const root = new URL(self.registration.scope);
const assets = new Set(files.map((file) => new URL(file, root).pathname));
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(key)
      .then((cache) =>
        cache.addAll(
          files.map(
            (file) =>
              new Request(new URL(file, root), {
                cache: self.registration.active ? "reload" : "default",
              }),
          ),
        ),
      ),
  );
});
// Let tabs running the previous release close before removing its files.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(prefix) && k !== key)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});
async function serve(request, path) {
  const cache = await caches.open(key);
  const hit = await cache.match(new URL(path, root));
  if (!hit) return fetch(request);
  // Media elements seek with partial requests even for a short loop.
  const range = request.headers.get("Range");
  if (!range) return hit;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!m || (!m[1] && !m[2])) return hit;
  const data = await hit.blob(),
    size = data.size;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1;
  if (start > end)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": "bytes */" + size },
    });
  return new Response(data.slice(start, end + 1, data.type), {
    status: 206,
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Range": "bytes " + start + "-" + end + "/" + size,
      "Content-Length": String(end - start + 1),
      "Content-Type": data.type,
    },
  });
}
self.addEventListener("fetch", (event) => {
  const request = event.request,
    url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== root.origin) return;
  const path =
    url.pathname === root.pathname
      ? root.pathname + "index.html"
      : url.pathname;
  if (assets.has(path)) event.respondWith(serve(request, path));
});
