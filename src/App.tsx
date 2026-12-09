import { lazy, Suspense, useEffect } from 'react'
import { Footer, Header } from './components/Chrome'
import { NotFound } from './components/NotFound'
import { Palette } from './components/Palette'
import { PrefsProvider } from './lib/prefs'
import { StudioProvider } from './lib/studio'
import { useRoute } from './lib/router'
import Home from './pages/Home'

const Library = lazy(() => import('./pages/Library'))
const Docs = lazy(() => import('./pages/Docs'))
const Studio = lazy(() => import('./pages/Studio'))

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
    const titles = { home: 'Manicule Icons', icons: 'Icons — Manicule', docs: 'Docs — Manicule', studio: 'Studio — Manicule' }
    document.title = titles[route.page]
  }, [route.page])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header route={route} />
      <main id="main">
        {route.missing ? <NotFound /> : route.page === 'home' && <Home />}
        <Suspense fallback={<div className="page-loading" />}>
          {route.page === 'icons' && <Library selected={route.icon} query={route.query} />}
          {route.page === 'docs' && <Docs />}
          {route.page === 'studio' && <Studio focus={route.icon} query={route.query} />}
        </Suspense>
      </main>
      {route.page !== 'icons' && route.page !== 'studio' && <Footer />}
      <Palette />
    </>
  )
}

export default function App() {
  return (
    <PrefsProvider>
      <StudioProvider>
        <Shell />
      </StudioProvider>
    </PrefsProvider>
  )
}
