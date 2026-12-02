// WritePro BD service worker: lets the installed app open and work offline.
// App files are cached on install; pages use the network first (so updates arrive) and fall
// back to the cache when offline. Fonts are cached as they load. AI calls are never cached.
const CACHE = 'writepro-bd-v1'
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png']

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    await cache.addAll(CORE)
    // Also cache the hashed JS/CSS bundles that index.html points to.
    const html = await (await fetch('./index.html', { cache: 'no-store' })).text()
    const assets = [...html.matchAll(/(?:src|href)="(\.?\/?assets\/[^"]+)"/g)].map(m => m[1])
    await cache.addAll(assets)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k)
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)
  if (url.origin !== location.origin && !fonts) return // e.g. the Anthropic API: always live
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req)
        const cache = await caches.open(CACHE); cache.put('./index.html', res.clone())
        return res
      } catch { return (await caches.match('./index.html')) || Response.error() }
    })())
    return
  }
  event.respondWith((async () => {
    const hit = await caches.match(req)
    if (hit) return hit
    try {
      const res = await fetch(req)
      if (res.ok || res.type === 'opaque') { const cache = await caches.open(CACHE); cache.put(req, res.clone()) }
      return res
    } catch { return hit || Response.error() }
  })())
})
