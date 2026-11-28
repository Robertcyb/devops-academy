'use strict';

const scope = self.registration.scope;
const cachePrefix = 'devops-academy-v1:' + scope + ':';
const cacheName = cachePrefix + 'v1';
const assets = new Map([
  ['./', /text\/html/i],
  ['styles.css', /text\/css/i],
  ['app.js', /(?:java|ecma)script/i],
  ['questions.js', /(?:java|ecma)script/i],
  ['manifest.json', /(?:manifest\+json|application\/json)/i],
  ['icons/icon-192.png', /image\/png/i],
  ['icons/icon-512.png', /image\/png/i],
  ['icons/icon-maskable-512.png', /image\/png/i],
].map(([path, type]) => [new URL(path, scope).href, type]));
const index = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await Promise.all(Array.from(assets, async ([url, type]) => {
      const response = await fetch(url, { cache: 'reload', redirect: 'error' });
      if (!response.ok || !type.test(response.headers.get('Content-Type') ?? '')) {
        throw new Error('Invalid offline asset: ' + url);
      }
      await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const reply = event.ports[0];
  if (event.data !== 'check-offline-cache' || !reply) return;

  event.waitUntil((async () => {
    try {
      const cache = await caches.open(cacheName);
      const responses = await Promise.all(Array.from(assets.keys(), url => cache.match(url)));
      reply.postMessage(responses.every(Boolean));
    } catch {
      reply.postMessage(false);
    }
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  url.search = '';
  const isHome = request.mode === 'navigate' && (url.href === scope || url.href === index);
  const asset = isHome ? scope : request.url;
  if (!assets.has(asset)) return;

  event.respondWith((async () => {
    const cached = await caches.match(asset, { cacheName });
    return cached ?? fetch(request);
  })());
});
