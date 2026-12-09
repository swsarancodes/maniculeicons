import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { Footer, Header } from './components/Chrome'
import { NotFound } from './components/NotFound'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Palette } from './components/Palette'
import { Shortcuts } from './components/Shortcuts'
import { Toaster } from './components/Toaster'
import { CollectionsProvider } from './lib/collections'
import { PrefsProvider } from './lib/prefs'
import { StudioProvider } from './lib/studio'
import { useRoute } from './lib/router'
import Home from './pages/Home'

const Library = lazy(() => import('./pages/Library'))
const Docs = lazy(() => import('./pages/Docs'))
const Studio = lazy(() => import('./pages/Studio'))
const Lab = lazy(() => import('./pages/Lab'))

/** Shown for the beat it takes a lazy page to arrive: the shape of the page, not a blank. */
function PageLoading({ page }: { page: string }) {
  return (
    <div className={`page-loading pl-${page}`} aria-busy="true" aria-label="Loading">
      <div className="pl-side" />
      <div className="pl-main">
        <div className="pl-bar" />
        <div className="pl-bar short" />
        <div className="pl-grid">
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} style={{ animationDelay: `${(i % 8) * 40}ms` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

function Shell() {
  const route = useRoute()

  useEffect(() => {
    if (route.anchor) {
      requestAnimationFrame(() => document.getElementById(route.anchor!)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    } else {
      window.scrollTo({ top: 0 })
    }
    // only on page / anchor changes, not when the icon drawer opens
  }, [route.page, route.anchor])

  useEffect(() => {
    document.documentElement.dataset.page = route.page
  }, [route.page])

  useEffect(() => {
    const titles = { home: 'Manicule Icons', icons: 'Icons — Manicule', docs: 'Docs — Manicule', studio: 'Studio — Manicule', lab: 'Lab — Manicule' }
    // an open icon names the tab, so shared and pinned tabs say what they hold
    // the Lab names its own tab after the drawing
    if (route.page === 'lab') return
    document.title = route.icon && route.page === 'icons' ? `${route.icon} icon — Manicule` : titles[route.page]
  }, [route.page, route.icon])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header route={route} />
      <main id="main">
        <ErrorBoundary resetKey={`${route.page}/${route.icon ?? ''}`}>
          {route.missing ? <NotFound /> : route.page === 'home' && <Home />}
          <Suspense fallback={<PageLoading page={route.page} />}>
            {route.page === 'icons' && <Library selected={route.icon} query={route.query} />}
            {route.page === 'docs' && <Docs />}
            {route.page === 'studio' && <Studio focus={route.icon} query={route.query} />}
            {route.page === 'lab' && <Lab icon={route.icon} query={route.query} />}
          </Suspense>
        </ErrorBoundary>
      </main>
      {route.page !== 'icons' && route.page !== 'studio' && route.page !== 'lab' && <Footer />}
      <Palette />
      <Shortcuts />
      <Toaster />
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PrefsProvider>
        <CollectionsProvider>
          <StudioProvider>
            <Shell />
          </StudioProvider>
        </CollectionsProvider>
      </PrefsProvider>
    </MotionConfig>
  )
}
