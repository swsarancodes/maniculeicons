import { useEffect, useState } from 'react'

export type Route = { page: 'home' | 'icons' | 'docs' | 'studio'; icon?: string; anchor?: string }

function parse(): Route {
  const h = window.location.hash.replace(/^#\/?/, '')
  const [path, anchor] = h.split('#')
  const [page, icon] = path.split('/')
  if (page === 'icons') return { page: 'icons', icon: icon || undefined }
  if (page === 'docs') return { page: 'docs', anchor }
  if (page === 'studio') return { page: 'studio', icon: icon || undefined }
  return { page: 'home', anchor: page || undefined }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const on = () => setRoute(parse())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const href = (page: Route['page'], extra?: string) => `#/${page === 'home' ? '' : page}${extra ? `/${extra}` : ''}`

export function navigate(to: string, replace = false) {
  if (replace) history.replaceState(null, '', to)
  else history.pushState(null, '', to)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
