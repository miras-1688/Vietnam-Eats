/* Offline shell for the static checklist. Personal data stays in IndexedDB / the sync API. */
const CACHE_NAME = "vietnam-eats-shell-v13";
const IMAGE_CACHE = "vietnam-eats-images-v1";
const IMAGE_PREFIX = new URL("./images/", self.location.href).pathname;
const SHELL = [
  "./",
  "./index.html",
  "./plan.html",
  "./upload.html",
  "./manifest.webmanifest",
  "./assets/app.css",
  "./assets/food-lines.svg",
  "./docs/route-hanoi.svg",
  "./docs/route-hue.svg",
  "./docs/route-hoian.svg",
  "./docs/route-danang.svg",
  "./docs/route-saigon.svg",
  "./assets/app.js",
  "./assets/data.js",
  "./assets/data-en.js",
  "./assets/i18n.js",
  "./assets/home.js",
  "./assets/plan.js",
  "./assets/upload.js",
  "./assets/app.ico",
  "./assets/apple-touch-icon.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
].map((path) => /\.(?:js|css)$/.test(path) ? path + "?v=20261234" : path);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("vietnam-eats-shell-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.includes("/api/")) return;

  if (request.mode === "navigate") {
    const cleanUrl = new URL(request.url);
    cleanUrl.searchParams.delete("u");
    const cleanKey = cleanUrl.toString();
    const network = fetch(request).then((response) => {
      if (response.ok && !url.searchParams.has("u")) {
        return caches.open(CACHE_NAME).then((cache) => cache.put(cleanKey, response.clone())).then(() => response);
      }
      return response;
    });
    event.respondWith(
      network.catch(async () => {
        const cached = await caches.match(cleanKey);
        return cached || caches.match("./index.html");
      })
    );
    return;
  }

  // 菜品照片与缩略图：缓存优先 + 后台刷新，看过的图弱网/离线也能直接打开
  if (url.pathname.startsWith(IMAGE_PREFIX)) {
    const hit = caches.match(request);
    const update = fetch(request).then((response) => {
      if (response.ok) {
        return caches.open(IMAGE_CACHE).then((cache) => cache.put(request, response.clone())).then(() => response);
      }
      return response;
    }).catch(() => null);
    event.waitUntil(update.then(() => undefined));
    event.respondWith(hit.then((response) => response || update).then((response) => response || Response.error()));
    return;
  }

  const isShellAsset = SHELL.some((path) => new URL(path, self.location.href).pathname === url.pathname);
  if (!isShellAsset) return;

  const cached = caches.match(request);
  const refresh = fetch(request).then((response) => {
    if (response.ok) {
      return caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone())).then(() => response);
    }
    return response;
  }).catch(() => null);
  event.waitUntil(refresh.then(() => undefined));
  event.respondWith(
    cached.then((response) => response || refresh).then((response) => response || Response.error())
  );
});
