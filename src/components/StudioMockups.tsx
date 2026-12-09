import { getIcon, type IconDef } from '@maniculeicons/icons'
import type { Look } from '../lib/look'
import { Render } from './StudioRender'

/**
 * The selection placed inside real-looking interfaces — a phone app, a desktop
 * app and a home screen — so a set is judged where it will live, not as loose glyphs.
 */

const label = (name: string) => {
  const s = name.replace(/-/g, ' ')
  return s[0].toUpperCase() + s.slice(1)
}

/** Relative luminance of a #rrggbb color, 0–1; anything else counts as dark. */
function luminance(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return 0
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** With no plate of its own, an app icon gets one that contrasts with its ink. */
const plateFor = (l: Look) => (l.bg ? l.bgColor : luminance(l.color) > 0.45 ? '#1F1D1B' : '#FFFFFF')

const SUBS = ['Updated just now', '3 new since yesterday', 'Shared with you', 'Tap to review', 'Synced 2 min ago', 'Pinned']

interface Props {
  icons: IconDef[]
  lookFor: (name: string) => Look
  theme: 'light' | 'dark'
  onPick: (name: string) => void
  focused: string
}

export function StudioMockups({ icons, lookFor, theme, onPick, focused }: Props) {
  // repeat the set when it is smaller than a mockup needs
  const at = (i: number) => icons[i % icons.length]
  /** the icon at an inline UI size: no plate, still art, absolute stroke kept honest */
  const ui = (icon: IconDef, px: number, extra: Partial<Look> = {}) => {
    const l = lookFor(icon.name)
    return (
      <Render
        icon={icon}
        look={{ ...l, size: px, bg: false, loop: false, ...extra }}
        size={px}
        className={`mk-ic${icon.name === focused ? ' mk-focus' : ''}`}
      />
    )
  }
  const accent = lookFor(at(0).name).secondary
  const chevron = getIcon('chevron-right')!

  const tabs = Array.from({ length: Math.min(5, Math.max(4, icons.length)) }, (_, i) => at(i))
  const rows = Array.from({ length: 4 }, (_, i) => at(i + 2))
  const nav = Array.from({ length: 6 }, (_, i) => at(i))
  const tools = Array.from({ length: 5 }, (_, i) => at(i + 1))
  const feed = Array.from({ length: 3 }, (_, i) => at(i + 3))
  const apps = Array.from({ length: Math.min(12, Math.max(8, icons.length)) }, (_, i) => at(i))

  return (
    <div className={`mk mk-${theme}`} style={{ ['--mk-accent' as string]: accent }}>
      {/* ── phone ── */}
      <figure className="mk-phone" aria-label="Phone app mockup">
        <div className="mk-status">
          <span>9:41</span>
          <span className="mk-notch" />
          <span className="mk-bars">
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="mk-appbar">
          <h4>Today</h4>
          <div className="mk-appbar-actions">
            {[at(1), at(0)].map((ic, i) => (
              <button key={i} type="button" className="mk-round" onClick={() => onPick(ic.name)} title={ic.name}>
                {ui(ic, 20)}
              </button>
            ))}
          </div>
        </div>
        <div className="mk-chips">
          {['All', 'Recent', 'Shared'].map((c, i) => (
            <span key={c} className={i === 0 ? 'on' : ''}>
              {c}
            </span>
          ))}
        </div>
        <ul className="mk-rows">
          {rows.map((ic, i) => (
            <li key={i}>
              <button type="button" onClick={() => onPick(ic.name)}>
                <span className="mk-lead">{ui(ic, 20)}</span>
                <span className="mk-text">
                  <b>{label(ic.name)}</b>
                  <small>{SUBS[i % SUBS.length]}</small>
                </span>
                <span className="mk-trail">
                  <Render icon={chevron} look={{ ...lookFor(ic.name), style: 'outline', size: 16, bg: false, color: 'currentColor' }} size={16} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <nav className="mk-tabbar">
          {tabs.map((ic, i) => (
            <button key={i} type="button" className={i === 0 ? 'on' : ''} onClick={() => onPick(ic.name)}>
              {ui(ic, 22, i === 0 ? { color: accent } : {})}
              <span>{label(ic.name).split(' ')[0]}</span>
            </button>
          ))}
        </nav>
      </figure>

      <div className="mk-col">
        {/* ── desktop app ── */}
        <figure className="mk-window" aria-label="Desktop app mockup">
          <div className="mk-titlebar">
            <span className="mk-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="mk-url">app.example.com</span>
          </div>
          <div className="mk-win-body">
            <aside className="mk-side">
              {nav.map((ic, i) => (
                <button key={i} type="button" className={i === 1 ? 'on' : ''} onClick={() => onPick(ic.name)}>
                  {ui(ic, 18)}
                  <span>{label(ic.name)}</span>
                  {i === 2 && <em>12</em>}
                </button>
              ))}
            </aside>
            <div className="mk-main">
              <div className="mk-toolbar">
                {tools.map((ic, i) => (
                  <button key={i} type="button" className={`mk-tool${i === 2 ? ' on' : ''}`} onClick={() => onPick(ic.name)} title={ic.name}>
                    {ui(ic, 18)}
                  </button>
                ))}
                <span className="mk-gap" />
                <button type="button" className="mk-btn ghost" onClick={() => onPick(at(4).name)}>
                  {ui(at(4), 16)}
                  Share
                </button>
                <button type="button" className="mk-btn primary" onClick={() => onPick(at(5).name)}>
                  {ui(at(5), 16, { color: '#ffffff', secondary: '#ffffff' })}
                  New
                </button>
              </div>
              <h5>Activity</h5>
              <ul className="mk-feed">
                {feed.map((ic, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => onPick(ic.name)}>
                      <span className="mk-badge">{ui(ic, 18)}</span>
                      <span className="mk-text">
                        <b>{label(ic.name)}</b>
                        <small>{SUBS[(i + 2) % SUBS.length]}</small>
                      </span>
                      <time>{['2m', '1h', 'Tue'][i]}</time>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </figure>

        {/* ── home screen: the set as app icons, plate on ── */}
        <figure className="mk-home" aria-label="App icon mockup">
          {apps.map((ic, i) => {
            const l = lookFor(ic.name)
            return (
              <button key={i} type="button" className="mk-app" onClick={() => onPick(ic.name)}>
                <Render
                  icon={ic}
                  look={{ ...l, size: 52, bg: true, loop: false, bgColor: plateFor(l), padding: l.bg ? l.padding : 5, radius: l.bg ? l.radius : 24 }}
                  size={52}
                  className={ic.name === focused ? 'mk-focus' : undefined}
                />
                <span>{label(ic.name).split(' ')[0]}</span>
              </button>
            )
          })}
        </figure>
      </div>
    </div>
  )
}
