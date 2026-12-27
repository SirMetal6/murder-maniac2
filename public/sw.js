// Tiene l'app pronta anche senza rete e mostra le notifiche.
const CACHE = 'mm-1';
const HOME = new URL('./', self.registration.scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([HOME, 'icon-192.png', 'badge.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('mm-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const keep = async (request, response) => {
  if (!response.ok) return response;
  const cache = await caches.open(CACHE);
  await cache.put(request, response.clone());
  // Le versioni vecchie dei file se ne vanno da sole.
  const files = (await cache.keys()).filter((r) => r.url.includes('/assets/'));
  await Promise.all(files.slice(0, Math.max(0, files.length - 40)).map((r) => cache.delete(r)));
  return response;
};

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(HOME) || request.url.endsWith('/version.json')) return;
  if (request.url.includes('/assets/')) {
    // Il nome cambia a ogni versione: se c'è, è quello giusto.
    e.respondWith(caches.match(request).then((hit) => hit ?? fetch(request).then((r) => keep(request, r))));
  } else {
    // La pagina si chiede sempre alla rete, mai alla memoria del browser: è lei che dice quale versione aprire.
    const key = request.mode === 'navigate' ? HOME : request;
    e.respondWith(fetch(request.mode === 'navigate' ? new Request(request.url, { cache: 'no-store', credentials: 'same-origin' }) : request).then((r) => keep(key, r)).catch(async () => (await caches.match(key)) ?? Response.error()));
  }
});

self.addEventListener('push', (e) => {
  let data = {};
  try {
    data = e.data.json();
  } catch {
    // Il browser pretende comunque una notifica.
  }
  e.waitUntil(self.registration.showNotification(data.title ?? 'Murder Maniac', { body: data.body ?? 'C’è una novità.', icon: 'icon-192.png', badge: 'badge.png', lang: 'it', ...(data.image ? { image: data.image } : {}), vibrate: [80, 60, 220] }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (open) => {
    const app = open.find((c) => c.url.startsWith(HOME));
    if (app) return app.focus();
    return self.clients.openWindow(`${HOME}#/gioco`);
  }));
});
