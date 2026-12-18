const CACHE = "up-exam-app-v24";
const FILES = ["./", "./index.html", "./question-bank.js", "./question-batch-1.js", "./hindi-study.js", "./hindi-mcq-extra.js", "./hindi-hard-topics.js", "./study-roadmap.js", "./study-roadmap-v17.js", "./topic-quizzes-v1.js", "./study-enhancements-v1.js", "./study-enhancements-v2.js", "./study-enhancements-v3.js", "./study-enhancements-v4.js", "./history-click-details-v1.js", "./history-click-details-v2.js", "./manifest.webmanifest", "./icon.svg", "./news.json"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES).catch(()=>{})));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.pathname.endsWith("/question-bank.js")) {
    event.respondWith(fetch(event.request, {cache:"no-store"}));
    return;
  }
  if (url.pathname.endsWith("/news.json")) {
    event.respondWith(fetch(event.request, {cache:"no-store"}).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put("./news.json", response.clone()));
      return response;
    }).catch(() => caches.match("./news.json")));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
    return response;
  }).catch(() => caches.match("./index.html"))));
});
