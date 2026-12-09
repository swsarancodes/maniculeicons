import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Offline support, in production only: a dev server's modules should never be cached.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // A page the worker didn't serve: the first visit, or a hard reload.
  const uncontrolled = !navigator.serviceWorker.controller
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => {}))
  // When the worker didn't see this page load, hand it the app's own files that are already
  // here (same cache name as public/sw.js; fonts it picks up on the next visit), then fetch
  // the other pages at idle, so every page works offline from now on.
  void navigator.serviceWorker.ready.then(() => {
    if (uncontrolled) {
      const here = performance
        .getEntriesByType('resource')
        .map((e) => new URL(e.name))
        .filter((u) => u.origin === location.origin && u.pathname.startsWith('/assets/'))
        .map(String)
      void caches
        .open('manicule-assets-v2')
        .then((c) => c.addAll(here))
        .catch(() => {})
    }
    // Once every page is loaded, forget hashed files from earlier deploys.
    const warm = () =>
      void Promise.all([import('./pages/Library'), import('./pages/Studio'), import('./pages/Docs'), import('./pages/Lab')])
        .then(async () => {
          const used = new Set(
            performance
              .getEntriesByType('resource')
              .map((e) => new URL(e.name))
              .filter((u) => u.origin === location.origin && u.pathname.startsWith('/assets/'))
              .map((u) => u.pathname),
          )
          const cache = await caches.open('manicule-assets-v2')
          for (const req of await cache.keys()) if (!used.has(new URL(req.url).pathname)) await cache.delete(req)
        })
        .catch(() => {})
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 8000 })
    else setTimeout(warm, 3000)
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
