import { getIcon, icons } from '@manicule/icons'
import { Icon } from '@manicule/react'
import { usePrefs } from '../lib/prefs'
import { useStudio } from '../lib/studio'
import { href, type Route } from '../lib/router'
import { Glyph } from './ui'
import { openPalette } from './Palette'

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
          <button type="button" className="find-btn" onClick={() => openPalette()} aria-label="Search icons (⌘K)">
            <Glyph name="search" size={16} />
            <span className="hide-sm">Search</span>
            <kbd className="hide-sm">⌘K</kbd>
          </button>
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

const FOOTER: { title: string; links: { label: string; to: string; ext?: boolean }[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'Icons', to: href('icons') },
      { label: 'Studio', to: href('studio') },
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
      { label: 'Request an icon', to: `${GITHUB_URL}/issues/new?template=icon-request.yml`, ext: true },
      { label: 'Drawing guide', to: `${GITHUB_URL}/blob/main/docs/DRAWING-ICONS.md`, ext: true },
      { label: 'Changelog', to: `${GITHUB_URL}/blob/main/CHANGELOG.md`, ext: true },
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
                <a key={l.label} href={l.to} {...(l.ext ? { target: '_blank', rel: 'noreferrer' } : {})}>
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
