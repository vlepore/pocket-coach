const base = self.registration.scope
const prefix = 'pocket-coach-' + base + '-'
const version = prefix + '364bda0bb6478890'
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']
const home = new URL('index.html', base).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version)
    await cache.addAll(files.map(file => new Request(new URL(file, base), {cache: 'reload'})))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || !url.href.startsWith(base)) return
  const path = url.origin + url.pathname
  if (request.mode === 'navigate' && (path === base || path === home)) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, {cache: 'no-cache'})
        if (response.ok) return response
      } catch {}
      return (await caches.match(home, {cacheName: version})) || Response.error()
    })())
  } else if (files.some(file => path === new URL(file,base).href)) {
    event.respondWith(caches.match(path, {cacheName: version}).then(hit => hit || fetch(request)))
  }
})
