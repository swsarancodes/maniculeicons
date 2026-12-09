import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getIcon, type IconDef } from '@maniculeicons/icons'
import { DARK_LOOK, DEFAULT_LOOK, encodeShare, type Look, type StudioState as State } from './look'

const isDark = () => {
  try {
    const t = localStorage.getItem('manicule-theme')
    if (t) return t === 'dark'
  } catch {
    /* storage unavailable */
  }
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
}
const baseLook = (): Look => (isDark() ? { ...DEFAULT_LOOK, ...DARK_LOOK } : DEFAULT_LOOK)

const KEY = 'manicule-studio'
const EMPTY: State = { selection: [], look: DEFAULT_LOOK, overrides: {} }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY, look: baseLook() }
    const s = JSON.parse(raw) as Partial<State>
    return {
      selection: (s.selection ?? []).filter((n) => getIcon(n)),
      look: { ...DEFAULT_LOOK, ...s.look },
      overrides: s.overrides ?? {},
    }
  } catch {
    return EMPTY
  }
}

interface Ctx extends State {
  icons: IconDef[]
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  /** replace everything, e.g. from a share link (undoable) */
  replace: (s: State) => void
  shareUrl: () => string
  has: (name: string) => boolean
  toggle: (name: string) => void
  add: (...names: string[]) => void
  remove: (name: string) => void
  clear: () => void
  setLook: (p: Partial<Look>) => void
  setOverride: (name: string, p: Partial<Look> | null) => void
  lookFor: (name: string) => Look
}

const StudioCtx = createContext<Ctx | null>(null)

const LIMIT = 80

export function StudioProvider({ children }: { children: ReactNode }) {
  const [hist, setHist] = useState<{ past: State[]; now: State; future: State[] }>(() => ({ past: [], now: load(), future: [] }))
  const state = hist.now
  // rapid edits to the same control (dragging a slider or colour) collapse into one undo step
  const lastEdit = useRef<{ key: string; at: number }>({ key: '', at: 0 })

  const commit = useCallback((fn: (s: State) => State, key = '') => {
    const now = Date.now()
    const merge = key !== '' && key === lastEdit.current.key && now - lastEdit.current.at < 600
    lastEdit.current = { key, at: now }
    setHist((h) => {
      const next = fn(h.now)
      if (next === h.now) return h
      return merge ? { ...h, now: next, future: [] } : { past: [...h.past, h.now].slice(-LIMIT), now: next, future: [] }
    })
  }, [])
  const setState = commit
  const undo = useCallback(() => {
    lastEdit.current = { key: '', at: 0 }
    setHist((h) => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] } : h))
  }, [])
  const redo = useCallback(() => {
    lastEdit.current = { key: '', at: 0 }
    setHist((h) => (h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h))
  }, [])
  const replace = useCallback((next: State) => commit(() => next), [commit])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage unavailable */
    }
  }, [state])

  const toggle = useCallback(
    (name: string) =>
      setState((s) => ({
        ...s,
        selection: s.selection.includes(name) ? s.selection.filter((n) => n !== name) : [...s.selection, name],
      })),
    [setState],
  )
  const add = useCallback(
    (...names: string[]) => setState((s) => ({ ...s, selection: [...s.selection, ...names.filter((n) => !s.selection.includes(n))] })),
    [setState],
  )
  const remove = useCallback(
    (name: string) =>
      setState((s) => {
        const { [name]: _, ...overrides } = s.overrides
        return { ...s, selection: s.selection.filter((n) => n !== name), overrides }
      }),
    [setState],
  )
  const clear = useCallback(() => setState((s) => ({ ...s, selection: [], overrides: {} })), [setState])
  const setLook = useCallback((p: Partial<Look>) => setState((s) => ({ ...s, look: { ...s.look, ...p } }), `look:${Object.keys(p).join()}`), [setState])
  const setOverride = useCallback(
    (name: string, p: Partial<Look> | null) =>
      setState(
        (s) => {
          const overrides = { ...s.overrides }
          if (p === null) delete overrides[name]
          else overrides[name] = { ...overrides[name], ...p }
          return { ...s, overrides }
        },
        p ? `o:${name}:${Object.keys(p).join()}` : '',
      ),
    [setState],
  )

  const value = useMemo<Ctx>(() => {
    const set = new Set(state.selection)
    return {
      ...state,
      icons: state.selection.map((n) => getIcon(n)).filter(Boolean) as IconDef[],
      undo,
      redo,
      canUndo: hist.past.length > 0,
      canRedo: hist.future.length > 0,
      replace,
      shareUrl: () => `${location.origin}${location.pathname}#/studio?share=${encodeShare(state)}`,
      has: (n) => set.has(n),
      toggle,
      add,
      remove,
      clear,
      setLook,
      setOverride,
      lookFor: (n) => ({ ...state.look, ...state.overrides[n] }),
    }
  }, [state, hist.past.length, hist.future.length, undo, redo, replace, toggle, add, remove, clear, setLook, setOverride])

  // `value` holds callbacks that touch a ref when called, never during render
  // oxlint-disable-next-line react/refs
  return createElement(StudioCtx.Provider, { value }, children)
}

export function useStudio() {
  const c = useContext(StudioCtx)
  if (!c) throw new Error('useStudio outside StudioProvider')
  return c
}

