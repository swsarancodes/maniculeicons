import { useEffect, useState } from 'react'

export type Page = 'home' | 'icons' | 'docs' | 'studio' | 'lab'
export type Route = { page: Page; icon?: string; anchor?: string; query: URLSearchParams; missing?: boolean }

function parse(): Route {
  const h = window.location.hash.replace(/^#\/?/, '')
  const [beforeQuery, search = ''] = h.split('?')
  const query = new URLSearchParams(search)
  const [path, anchor] = beforeQuery.split('#')
  const [page, icon] = path.split('/')
  if (page === 'icons') return { page: 'icons', icon: icon || undefined, query }
  if (page === 'docs') return { page: 'docs', anchor, query }
  if (page === 'studio') return { page: 'studio', icon: icon || undefined, query }
  if (page === 'lab') return { page: 'lab', icon: icon || undefined, query }
  // `#/` and in-page anchors on home (`#/use`) are home; a deeper unknown path is a 404
  return { page: 'home', anchor: page || undefined, query, missing: path.includes('/') }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const on = () => setRoute(parse())
    window.addEventListener('hashchange', on)
    window.addEventListener('popstate', on)
    return () => {
      window.removeEventListener('hashchange', on)
      window.removeEventListener('popstate', on)
    }
  }, [])
  return route
}

export const href = (page: Page, extra?: string) => `#/${page === 'home' ? '' : page}${extra ? `/${extra}` : ''}`

export function navigate(to: string, replace = false) {
  if (replace) history.replaceState(null, '', to)
  else history.pushState(null, '', to)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/** Rewrite the current hash's query string without adding a history entry or re-rendering the route. */
export function setQuery(params: Record<string, string | null | undefined>) {
  const h = window.location.hash || '#/'
  const [base, search = ''] = h.split('?')
  const q = new URLSearchParams(search)
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === '') q.delete(k)
    else q.set(k, v)
  }
  const s = q.toString()
  history.replaceState(null, '', `${base}${s ? `?${s}` : ''}`)
}
