/* Manicule Icons — offline support.
   The page: network first, falling back to the last copy we saw.
   Hashed assets under /assets/: cache first (their names change when they do).
   Fonts and everything else: serve the cached copy, refresh it in the background. */
const VERSION = 'v2'
const PAGES = `manicule-pages-${VERSION}`
const ASSETS = `manicule-assets-${VERSION}`
const OTHER = `manicule-other-${VERSION}`
const KEEP = [PAGES, ASSETS, OTHER]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => c.addAll(['/', '/favicon.svg', '/icon-192.png', '/manifest.webmanifest']))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('manicule-') && !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

const fresh = (res) => res && (res.ok || res.type === 'opaque')
const isPage = (res) => res.ok && !res.redirected && (res.headers.get('content-type') || '').includes('text/html')

async function networkFirst(req) {
  const cache = await caches.open(PAGES)
  try {
    const res = await fetch(req)
    // only the app's own page stands in for it offline — not an image or file opened in a tab
    if (isPage(res)) cache.put('/', res.clone())
    return res
  } catch {
    return (await cache.match('/')) || Response.error()
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(ASSETS)
  const hit = await cache.match(req)
  if (hit) return hit
  const res = await fetch(req)
  if (fresh(res)) cache.put(req, res.clone())
  return res
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(OTHER)
  const hit = await cache.match(req)
  const net = fetch(req)
    .then((res) => {
      if (fresh(res)) cache.put(req, res.clone())
      return res
    })
    .catch(() => hit)
  return hit || net
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  const fonts = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com'
  if (url.origin !== self.location.origin && !fonts) return
  if (req.mode === 'navigate') event.respondWith(networkFirst(req))
  else if (url.pathname.startsWith('/assets/')) event.respondWith(cacheFirst(req))
  else event.respondWith(staleWhileRevalidate(req))
})
