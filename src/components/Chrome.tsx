import { getIcon } from '@manicule/icons'
import { Icon } from '@manicule/react'
import { usePrefs } from '../lib/prefs'
import { useStudio } from '../lib/studio'
import { href, type Route } from '../lib/router'
import { Glyph } from './ui'

export const GITHUB_URL = 'https://github.com/manicule/maniculeicons'

export function Logo() {
  const mark = getIcon('manicule')!
  return (
    <a href={href('home')} className="logo" aria-label="Manicule Icons home">
      <Icon icon={mark} variant="solid" size={20} />
      <span>Manicule</span>
    </a>
  )
}

export function Header({ route }: { route: Route }) {
  const { theme, setTheme } = usePrefs()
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
          {link('docs', 'Docs')}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hide-sm">
            GitHub
          </a>
        </nav>
        <div className="topbar-end">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            <Glyph name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-in">
        <div className="footer-brand">
          <Logo />
          <p>Open-source icons drawn once on a 24px grid and rendered in seven styles. Free for personal and commercial use.</p>
        </div>
        <nav>
          <a href={href('icons')}>Icons</a>
          <a href={href('studio')}>Studio</a>
          <a href={href('docs')}>Docs</a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={`${GITHUB_URL}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
            MIT License
          </a>
        </nav>
      </div>
    </footer>
  )
}
