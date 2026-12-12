// QR Studio service worker. Caches the application's own static files only.
// Generated content (QR images, blobs, user input) is never cached.
const VERSION = '__VERSION__'
const CACHE = `qr-studio-${VERSION}`
const PRECACHE = __PRECACHE__

/** Pages are cached without a trailing slash: /ar/ and /ar are the same page. */
/** A response that followed a redirect can't be used for a navigation; re-wrap it. */
const clean = (res) => (res && res.redirected ? res.blob().then((body) => new Response(body, { status: res.status, headers: res.headers })) : res)
const pagePath = (url) => url.pathname.replace(/\/+$/, '') || '/'

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('qr-studio-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  // Pages: network first so updates arrive, cached app shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone()
          if (res.ok) caches.open(CACHE).then((c) => c.put(pagePath(url), copy))
          return res
        })
        // Offline: the exact page (each language and page has its own shell), else the home shell.
        .catch(() => caches.match(pagePath(url)).then((hit) => hit || caches.match('/')).then(clean)),
    )
    return
  }

  // Static assets: cache first (they are content-hashed).
  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request).then((res) => {
          if (res.ok && url.pathname.startsWith('/assets/')) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(request, copy))
          }
          return res
        }),
    ),
  )
})
