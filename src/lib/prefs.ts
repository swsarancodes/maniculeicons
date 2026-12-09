import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from 'react'
import type { IconStyle } from '@maniculeicons/icons'

export type Theme = 'light' | 'dark'
/** what the visitor chose; `system` follows the OS and keeps following it */
export type ThemeMode = Theme | 'system'

export interface Prefs {
  style: IconStyle
  size: number
  strokeWidth: number
  /** null = follow the text color */
  color: string | null
  secondary: string | null
}

export const DEFAULT_PREFS: Prefs = { style: 'outline', size: 28, strokeWidth: 2, color: null, secondary: null }

/** Concrete palette per theme — SVG gradient stops cannot read CSS variables. */
export const PALETTE: Record<Theme, { ink: string; accent: string }> = {
  light: { ink: '#1F1B16', accent: '#E0482A' },
  dark: { ink: '#F3EFE8', accent: '#FF6A47' },
}

interface Ctx {
  prefs: Prefs
  set: (p: Partial<Prefs>) => void
  reset: () => void
  /** the theme in effect right now */
  theme: Theme
  themeMode: ThemeMode
  setThemeMode: (t: ThemeMode) => void
  /** concrete colors to hand the renderer */
  ink: string
  accent: string
}

const PrefsCtx = createContext<Ctx | null>(null)

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

function storedMode(): ThemeMode {
  try {
    const stored = localStorage.getItem('manicule-theme')
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    /* storage unavailable */
  }
  return 'system'
}

const osDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(() => load('manicule-prefs', DEFAULT_PREFS))
  const [themeMode, setMode] = useState<ThemeMode>(storedMode)
  const [systemDark, setSystemDark] = useState(osDark)
  const theme: Theme = themeMode === 'system' ? (systemDark ? 'dark' : 'light') : themeMode

  useEffect(() => {
    try {
      localStorage.setItem('manicule-prefs', JSON.stringify(prefs))
    } catch {
      /* ignore */
    }
  }, [prefs])

  // follow the OS live while in system mode
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return
    const on = () => setSystemDark(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (themeMode === 'system') delete root.dataset.theme
    else root.dataset.theme = themeMode
    root.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0F0F0E' : '#F7F4EE')
  }, [theme, themeMode])

  const setThemeMode = (t: ThemeMode) => {
    setMode(t)
    try {
      if (t === 'system') localStorage.removeItem('manicule-theme')
      else localStorage.setItem('manicule-theme', t)
    } catch {
      /* ignore */
    }
  }

  const { ink, accent } = PALETTE[theme]
  const value: Ctx = {
    prefs,
    set: (p) => setPrefs((old) => ({ ...old, ...p })),
    reset: () => setPrefs(DEFAULT_PREFS),
    theme,
    themeMode,
    setThemeMode,
    ink,
    accent,
  }
  return createElement(PrefsCtx.Provider, { value }, children)
}

export function usePrefs() {
  const c = useContext(PrefsCtx)
  if (!c) throw new Error('usePrefs outside PrefsProvider')
  return c
}
