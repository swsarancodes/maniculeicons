import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, icons as ALL, STYLES, STYLE_META, type IconDef } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { hoverMotion } from '../lib/motion'
import { useStudio } from '../lib/studio'
import { usePrefs } from '../lib/prefs'
import { cssString, dataUriString, downloadPng, downloadSvg, htmlString, jsxString, pascal, svgString } from '../lib/exporters'
import { navigate } from '../lib/router'
import { useCollections } from '../lib/collections'
import { isTyping, toast } from '../lib/events'
import { PALETTE } from '../lib/prefs'
import { Code, CopyButton, Glyph } from './ui'

type Tab = 'react' | 'html' | 'svg' | 'css' | 'uri'
const TABS: { id: Tab; label: string; lang: string }[] = [
  { id: 'react', label: 'React', lang: 'tsx' },
  { id: 'html', label: 'Web component', lang: 'html' },
  { id: 'svg', label: 'SVG', lang: 'svg' },
  { id: 'css', label: 'CSS', lang: 'css' },
  { id: 'uri', label: 'Data URI', lang: 'txt' },
]
const LADDER = [16, 20, 24, 32, 48]

export function IconDrawer({ icon, onClose, onStep }: { icon: IconDef; onClose: () => void; onStep: (d: 1 | -1) => void }) {
  const { prefs, set, ink, accent } = usePrefs()
  const [tab, setTab] = useState<Tab>(() => {
    try {
      const t = localStorage.getItem('manicule-tab')
      return TABS.some((x) => x.id === t) ? (t as Tab) : 'react'
    } catch {
      return 'react'
    }
  })
  const pickTab = (t: Tab) => {
    setTab(t)
    try {
      localStorage.setItem('manicule-tab', t)
    } catch {
      /* ignore */
    }
  }
  const coll = useCollections()
  const starred = coll.isFavorite(icon.name)
  const used = () => coll.touch(icon.name)
  const [grid, setGrid] = useState(true)
  const stageMotion = hoverMotion(icon)
  const studio = useStudio()
  const picked = studio.has(icon.name)

  // Related: shares the most tags or the name stem, then same category.
  const related = useMemo(() => {
    const tags = new Set([...(icon.tags ?? []), ...icon.name.split('-')])
    return ALL.filter((i) => i.name !== icon.name)
      .map((i) => {
        let score = i.category === icon.category ? 1 : 0
        for (const t of [...(i.tags ?? []), ...i.name.split('-')]) if (tags.has(t)) score += 3
        return [i, score] as const
      })
      .filter(([, s]) => s > 1)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([i]) => i)
  }, [icon])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return
      // leave the palette and shortcut sheet their own Escape
      if (document.documentElement.classList.contains('modal-open')) return
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
      const n = Number(e.key)
      if (n >= 1 && n <= STYLES.length) set({ style: STYLES[n - 1] })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onStep, set])

  const common = {
    strokeWidth: prefs.strokeWidth,
    color: prefs.color ?? undefined,
    secondaryColor: prefs.secondary ?? accent,
  }

  return (
    <aside className="drawer" aria-label={`${icon.name} details`}>
      <div className="drawer-head">
        <div>
          <h2>{icon.name}</h2>
          <span className="muted">
            {CATEGORIES[icon.category]} · <code>{pascal(icon.name)}Icon</code>
          </span>
        </div>
        <div className="drawer-nav">
          <button
            type="button"
            className={`icon-btn star-btn${starred ? ' on' : ''}`}
            aria-pressed={starred}
            aria-label={starred ? `Unstar ${icon.name}` : `Star ${icon.name}`}
            title={starred ? 'Starred' : 'Star'}
            onClick={() => {
              const on = coll.toggleFavorite(icon.name)
              toast(on ? `Starred ${icon.name}` : `Unstarred ${icon.name}`, 'star')
            }}
          >
            <Glyph name="star" variant={starred ? 'solid' : 'outline'} />
          </button>
          <button type="button" className="icon-btn" onClick={() => onStep(-1)} aria-label="Previous icon">
            <Glyph name="chevron-left" />
          </button>
          <button type="button" className="icon-btn" onClick={() => onStep(1)} aria-label="Next icon">
            <Glyph name="chevron-right" />
          </button>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Glyph name="x" />
          </button>
        </div>
      </div>

      <div className={`stage${grid ? ' gridded' : ''}`} onMouseEnter={stageMotion.onPointerEnter}>
        {grid && (
          <svg className="keylines" viewBox="0 0 24 24" aria-hidden="true">
            {Array.from({ length: 25 }, (_, i) => (
              <g key={i}>
                <line x1={i} y1={0} x2={i} y2={24} />
                <line x1={0} y1={i} x2={24} y2={i} />
              </g>
            ))}
            <rect x={2} y={2} width={20} height={20} className="live" />
            <circle cx={12} cy={12} r={10} className="live" />
          </svg>
        )}
        <Icon key={icon.name} icon={icon} variant={prefs.style} size={168} {...common} />
        <button type="button" className={`chip grid-toggle${grid ? ' on' : ''}`} onClick={() => setGrid(!grid)}>
          <Glyph name="grid" size={14} /> Grid
        </button>
      </div>

      <div className="variants" role="radiogroup" aria-label="Style">
        {STYLES.map((s, i) => (
          <button key={s} type="button" role="radio" aria-checked={s === prefs.style} className={s === prefs.style ? 'on' : ''} onClick={() => set({ style: s })} title={`${STYLE_META[s].label} (${i + 1})`}>
            <Icon icon={icon} variant={s} size={26} {...common} />
            <span>{STYLE_META[s].label}</span>
          </button>
        ))}
      </div>

      <div className="ladder" aria-label="Actual sizes">
        {(['light', 'dark'] as const).map((t) => (
          <div key={t} className={`ladder-row ladder-${t}`}>
            {LADDER.map((px) => (
              <span key={px} className="ladder-cell">
                <Icon
                  icon={icon}
                  variant={prefs.style === 'animated' ? 'outline' : prefs.style}
                  size={px}
                  strokeWidth={prefs.strokeWidth}
                  color={prefs.color ?? PALETTE[t].ink}
                  secondaryColor={prefs.secondary ?? PALETTE[t].accent}
                />
                {t === 'light' && <small>{px}</small>}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className="drawer-studio">
        <button type="button" className="btn" onClick={() => studio.toggle(icon.name)}>
          <Glyph name={picked ? 'check' : 'plus'} size={15} /> {picked ? 'In Studio' : 'Add to Studio'}
        </button>
        <a
          className="btn"
          href={`#/studio/${icon.name}`}
          onClick={() => !picked && studio.add(icon.name)}
        >
          Customize <Glyph name="arrow-right" size={14} />
        </a>
        <a className="btn drawer-remix" href={`#/lab/${icon.name}`} title="Open this drawing in the Lab: edit its layers and roles">
          <Glyph name="pen-tool" size={15} /> Remix in Lab
        </a>
      </div>

      <div className="drawer-actions">
        <CopyButton className="btn primary" label="Copy SVG" text={() => (used(), svgString(icon, prefs, accent))} />
        <CopyButton className="btn" label="Copy JSX" text={() => (used(), jsxString(icon, prefs))} />
        <button type="button" className="btn" onClick={() => (used(), downloadSvg(icon, prefs, accent))}>
          <Glyph name="download" size={15} /> SVG
        </button>
        <button type="button" className="btn" onClick={() => (used(), downloadPng(icon, prefs, ink, accent))}>
          <Glyph name="image" size={15} /> PNG
        </button>
      </div>

      <div className="tabs" role="tablist" aria-label="Code format">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => pickTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <Code
        code={
          tab === 'react'
            ? jsxString(icon, prefs)
            : tab === 'html'
              ? htmlString(icon, prefs)
              : tab === 'svg'
                ? svgString(icon, prefs, accent)
                : tab === 'css'
                  ? cssString(icon, prefs, accent, ink)
                  : dataUriString(icon, prefs, accent, ink)
        }
        lang={TABS.find((t) => t.id === tab)!.lang}
        wrap={tab === 'css' || tab === 'uri'}
        onCopy={used}
      />
      {tab === 'css' && (
        <p className="muted drawer-note">
          {prefs.style === 'gradient' || prefs.style === 'glass' || prefs.color
            ? 'Two-color styles and fixed colors ship as a background image.'
            : 'A mask, so the icon follows the element’s text color.'}
        </p>
      )}

      {related.length ? (
        <div className="drawer-section">
          <h3>Related</h3>
          <div className="related">
            {related.map((r) => (
              <a key={r.name} href={`#/icons/${r.name}`} title={r.name} onClick={(e) => (e.preventDefault(), navigate(`#/icons/${r.name}${location.hash.includes('?') ? `?${location.hash.split('?')[1]}` : ''}`, true))}>
                <Icon icon={r} variant={prefs.style} size={22} {...common} />
              </a>
            ))}
          </div>
        </div>
      ) : null}

      {icon.tags?.length ? (
        <div className="drawer-section">
          <h3>Tags</h3>
          <div className="tags">
            {icon.tags.map((t) => (
              <a key={t} className="chip" href={`#/icons?q=${encodeURIComponent(t)}`}>
                {t}
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </aside>
  )
}
