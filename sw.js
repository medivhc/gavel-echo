/* gavel-echo · Service Worker
 * 静态资源缓存 + 离线导航回退；剧本 YAML 采用网络优先，保证改词后即时更新。
 */
const VERSION = "gavel-echo-w01b-v2";
const CORE = [
  "./",
  "./index.html",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./css/style.css",
  "./css/presentation.css",
  "./js/art.js",
  "./js/audio.js",
  "./js/music.js",
  "./js/save.js",
  "./js/presentation.js",
  "./js/mechanism.js",
  "./js/story.js",
  "./js/ui.js",
  "./js/game.js",
  "./js/main.js",
  "./js/pwa.js",
  "./vendor/js-yaml.min.js",
  "./stories/schema.yaml",
  "./stories/demo/story.yaml",
  "./stories/mechanisms/story.yaml"
];

const scopeUrl = (path) => new URL(path, self.registration.scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(CORE.map((path) => cache.add(scopeUrl(path)).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function isStory(url) {
  return /\.(ya?ml|webmanifest)$/i.test(url.pathname);
}

async function networkFirst(request, fallbackKey) {
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      const cache = await caches.open(VERSION);
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (err) {
    const cached = await caches.match(request) || (fallbackKey ? await caches.match(scopeUrl(fallbackKey)) : null);
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) {
    /* 后台静默更新，失败忽略 */
    fetch(request).then((res) => {
      if (res && res.ok) caches.open(VERSION).then((cache) => cache.put(request, res));
    }).catch(() => {});
    return cached;
  }
  const fresh = await fetch(request);
  if (fresh && fresh.ok) {
    const cache = await caches.open(VERSION);
    cache.put(request, fresh.clone());
  }
  return fresh;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, "index.html"));
    return;
  }
  if (isStory(url)) {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(cacheFirst(request));
});
