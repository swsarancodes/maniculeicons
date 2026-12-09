import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, icons as ALL, STYLES, STYLE_META, type IconDef } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { hoverMotion } from '../lib/motion'
import { useStudio } from '../lib/studio'
import { usePrefs } from '../lib/prefs'
import { downloadPng, downloadSvg, htmlString, jsxString, pascal, svgString } from '../lib/exporters'
import { navigate } from '../lib/router'
import { Code, CopyButton, Glyph } from './ui'

export function IconDrawer({ icon, onClose, onStep }: { icon: IconDef; onClose: () => void; onStep: (d: 1 | -1) => void }) {
  const { prefs, set, ink, accent } = usePrefs()
  const [tab, setTab] = useState<'react' | 'html' | 'svg'>('react')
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
      if ((e.target as HTMLElement)?.closest('input, textarea')) return
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onStep])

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
        {STYLES.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={s === prefs.style} className={s === prefs.style ? 'on' : ''} onClick={() => set({ style: s })} title={STYLE_META[s].label}>
            <Icon icon={icon} variant={s} size={26} {...common} />
            <span>{STYLE_META[s].label}</span>
          </button>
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
      </div>

      <div className="drawer-actions">
        <CopyButton className="btn primary" label="Copy SVG" text={() => svgString(icon, prefs, accent)} />
        <CopyButton className="btn" label="Copy JSX" text={() => jsxString(icon, prefs)} />
        <button type="button" className="btn" onClick={() => downloadSvg(icon, prefs, accent)}>
          <Glyph name="download" size={15} /> SVG
        </button>
        <button type="button" className="btn" onClick={() => downloadPng(icon, prefs, ink, accent)}>
          <Glyph name="image" size={15} /> PNG
        </button>
      </div>

      <div className="tabs" role="tablist">
        {(['react', 'html', 'svg'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {{ react: 'React', html: 'Web component', svg: 'SVG' }[t]}
          </button>
        ))}
      </div>
      <Code
        code={tab === 'react' ? jsxString(icon, prefs) : tab === 'html' ? htmlString(icon, prefs) : svgString(icon, prefs, accent)}
        lang={{ react: 'tsx', html: 'html', svg: 'svg' }[tab]}
      />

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
