import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getIcon, type IconDef } from '@maniculeicons/icons'

/** Icons a visitor starred, and the ones they used most recently. Kept in this browser only. */
interface Ctx {
  favorites: IconDef[]
  recents: IconDef[]
  isFavorite: (name: string) => boolean
  toggleFavorite: (name: string) => boolean
  /** remember an icon as used (opened, copied, downloaded) */
  touch: (name: string) => void
  clearRecents: () => void
}

const FAV_KEY = 'manicule-favorites'
const RECENT_KEY = 'manicule-recents'
const RECENT_LIMIT = 24

const read = (key: string): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(v) ? v.filter((n): n is string => typeof n === 'string' && Boolean(getIcon(n))) : []
  } catch {
    return []
  }
}
const write = (key: string, v: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* storage unavailable */
  }
}
const resolve = (names: string[]) => names.map((n) => getIcon(n)).filter(Boolean) as IconDef[]

const CollectionsCtx = createContext<Ctx | null>(null)

export function CollectionsProvider({ children }: { children: ReactNode }) {
  const [fav, setFav] = useState<string[]>(() => read(FAV_KEY))
  const [recent, setRecent] = useState<string[]>(() => read(RECENT_KEY))

  useEffect(() => write(FAV_KEY, fav), [fav])
  useEffect(() => write(RECENT_KEY, recent), [recent])

  // another tab starred something
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === FAV_KEY) setFav(read(FAV_KEY))
      if (e.key === RECENT_KEY) setRecent(read(RECENT_KEY))
    }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])

  const toggleFavorite = useCallback(
    (name: string) => {
      const on = !fav.includes(name)
      setFav((f) => (f.includes(name) ? f.filter((n) => n !== name) : [name, ...f]))
      return on
    },
    [fav],
  )
  const touch = useCallback((name: string) => setRecent((r) => (r[0] === name ? r : [name, ...r.filter((n) => n !== name)].slice(0, RECENT_LIMIT))), [])
  const clearRecents = useCallback(() => setRecent([]), [])

  const value = useMemo<Ctx>(() => {
    const set = new Set(fav)
    return {
      favorites: resolve(fav),
      recents: resolve(recent),
      isFavorite: (n) => set.has(n),
      toggleFavorite,
      touch,
      clearRecents,
    }
  }, [fav, recent, toggleFavorite, touch, clearRecents])

  return createElement(CollectionsCtx.Provider, { value }, children)
}

export function useCollections() {
  const c = useContext(CollectionsCtx)
  if (!c) throw new Error('useCollections outside CollectionsProvider')
  return c
}
