import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { getIcon, icons } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { usePrefs, type ThemeMode } from '../lib/prefs'
import { useStudio } from '../lib/studio'
import { href, type Route } from '../lib/router'
import { openPalette, openShortcuts } from '../lib/events'
import { Glyph } from './ui'

import { GITHUB_URL, ICON_REQUEST_URL } from '../lib/site'

export { GITHUB_URL }

export function Logo() {
  const mark = getIcon('manicule')!
  return (
    <a href={href('home')} className="logo" aria-label="Manicule Icons home">
      <Icon icon={mark} variant="solid" size={20} />
      <span>Manicule</span>
    </a>
  )
}

const MODES: { mode: ThemeMode; label: string; glyph: string }[] = [
  { mode: 'system', label: 'System', glyph: 'monitor' },
  { mode: 'light', label: 'Light', glyph: 'sun' },
  { mode: 'dark', label: 'Dark', glyph: 'moon' },
]

/** Light, dark, or follow the OS — a small menu under the theme button. */
function ThemeMenu() {
  const { theme, themeMode, setThemeMode } = usePrefs()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])
  return (
    <div className="theme-menu" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${MODES.find((m) => m.mode === themeMode)!.label}`}
        onClick={() => setOpen(!open)}
      >
        <Glyph name={theme === 'dark' ? 'moon' : 'sun'} size={18} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.14 }}
          >
            {MODES.map((m) => (
              <button
                key={m.mode}
                type="button"
                role="menuitemradio"
                aria-checked={themeMode === m.mode}
                className={themeMode === m.mode ? 'on' : ''}
                onClick={() => {
                  setThemeMode(m.mode)
                  setOpen(false)
                }}
              >
                <Glyph name={m.glyph} size={16} />
                {m.label}
                {themeMode === m.mode && <Glyph name="check" size={14} className="menu-check" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Header({ route }: { route: Route }) {
  const { selection } = useStudio()
  const link = (page: Route['page'], label: string) => (
    <a href={href(page)} className={route.page === page ? 'on' : ''} aria-current={route.page === page ? 'page' : undefined}>
      {label}
    </a>
  )
  return (
    <header className="topbar">
      <div className="topbar-in">
        <Logo />
        <nav className="nav">
          {link('icons', 'Icons')}
          <a href={href('studio')} className={route.page === 'studio' ? 'on' : ''} aria-current={route.page === 'studio' ? 'page' : undefined}>
            Studio
            {selection.length > 0 && <span className="nav-count">{selection.length}</span>}
          </a>
          {link('lab', 'Lab')}
          {link('docs', 'Docs')}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hide-sm">
            GitHub
          </a>
        </nav>
        <div className="topbar-end">
          <button type="button" className="find-btn" onClick={() => openPalette()} aria-label="Search icons (⌘K)">
            <Glyph name="search" size={16} />
            <span className="hide-sm">Search</span>
            <kbd className="hide-sm">⌘K</kbd>
          </button>
          <button type="button" className="icon-btn hide-sm" onClick={openShortcuts} aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">
            <Glyph name="keyboard" size={18} />
          </button>
          <ThemeMenu />
        </div>
      </div>
    </header>
  )
}

const FOOTER: { title: string; links: { label: string; to: string; ext?: boolean }[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'Icons', to: href('icons') },
      { label: 'Studio', to: href('studio') },
      { label: 'Lab', to: href('lab') },
      { label: 'Styles', to: '#/styles' },
    ],
  },
  {
    title: 'Developers',
    links: [
      { label: 'Docs', to: href('docs') },
      { label: 'React', to: '#/docs#react' },
      { label: 'Web component', to: '#/docs#web-component' },
      { label: 'SVG & sprites', to: '#/docs#svg' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'GitHub', to: GITHUB_URL, ext: true },
      { label: 'Request an icon', to: ICON_REQUEST_URL, ext: true },
      { label: 'Drawing guide', to: `${GITHUB_URL}/blob/main/docs/DRAWING-ICONS.md`, ext: true },
      { label: 'Changelog', to: `${GITHUB_URL}/blob/main/CHANGELOG.md`, ext: true },
      { label: 'Keyboard shortcuts', to: '#shortcuts' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-in">
        <div className="footer-brand">
          <Logo />
          <p>{icons.length} open-source icons drawn once on a 24px grid and rendered in seven styles. Free for personal and commercial use.</p>
        </div>
        <div className="footer-cols">
          {FOOTER.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3>{col.title}</h3>
              {col.links.map((l) => (
                <a
                  key={l.label}
                  href={l.to}
                  {...(l.ext ? { target: '_blank', rel: 'noreferrer' } : {})}
                  {...(l.to === '#shortcuts' ? { onClick: (e: React.MouseEvent) => (e.preventDefault(), openShortcuts()) } : {})}
                >
                  {l.label}
                </a>
              ))}
            </nav>
          ))}
        </div>
      </div>
      <div className="footer-base">
        <span>MIT License · No attribution required</span>
        <span className="mono">v0.1.0</span>
      </div>
    </footer>
  )
}
