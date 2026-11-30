const CACHE_NAME = "jarvis-voiceos-v5";
const ASSETS = ["./", "./index.html", "./style.css", "./content.js"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS))));
self.addEventListener("fetch", (e) => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
