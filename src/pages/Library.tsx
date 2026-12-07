import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, getIcon, icons, STYLES, type CategoryId, type IconDef } from '@manicule/icons'
import { Icon } from '@manicule/react'
import { Glyph, Segmented, StyleLabel } from '../components/ui'
import { IconDrawer } from '../components/IconDrawer'
import { AnimatePresence, motion } from 'motion/react'
import { playMotion } from '../lib/motion'
import { usePrefs } from '../lib/prefs'
import { href, navigate } from '../lib/router'
import { useStudio } from '../lib/studio'
import { searchIcons } from '../lib/search'

const COLORS = ['#E0482A', '#2F6BFF', '#14A06B', '#E8A300', '#E5484D', '#0EA5B7']
const SECONDARIES = ['#FF5A36', '#FFB224', '#2F6BFF', '#14A06B', '#F25DA4', '#7C8CFF']

function Tile({ icon, onOpen, active }: { icon: IconDef; onOpen: () => void; active: boolean }) {
  const { prefs, accent } = usePrefs()
  const { has, toggle } = useStudio()
  const picked = has(icon.name)
  const play = (e: { currentTarget: Element }) => playMotion(e.currentTarget.querySelector('svg'), icon)
  return (
    <div className={`tile${active ? ' active' : ''}${picked ? ' picked' : ''}`} onPointerEnter={play}>
      <button
        type="button"
        className="tile-open"
        onClick={(e) => (e.metaKey || e.ctrlKey || e.shiftKey ? toggle(icon.name) : onOpen())}
        onFocus={play}
        title={icon.name}
      >
        <span className="tile-art">
          <Icon
            icon={icon}
            variant={prefs.style}
            size={prefs.size}
            strokeWidth={prefs.strokeWidth}
            color={prefs.color ?? undefined}
            secondaryColor={prefs.secondary ?? accent}
          />
        </span>
        <span className="tile-name">{icon.name}</span>
      </button>
      <button type="button" className="tile-check" aria-pressed={picked} aria-label={`${picked ? 'Remove' : 'Add'} ${icon.name} ${picked ? 'from' : 'to'} Studio`} onClick={() => toggle(icon.name)}>
        <Glyph name={picked ? 'check' : 'plus'} size={12} strokeWidth={2.5} />
      </button>
    </div>
  )
}

function Tray() {
  const { icons: picked, clear } = useStudio()
  const { ink, accent } = usePrefs()
  return (
    <AnimatePresence>
      {picked.length > 0 && (
        <motion.div
          className="tray"
          initial={{ y: 80, opacity: 0, x: '-50%' }}
          animate={{ y: 0, opacity: 1, x: '-50%' }}
          exit={{ y: 80, opacity: 0, x: '-50%' }}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        >
          <div className="tray-icons">
            <AnimatePresence initial={false}>
              {picked.slice(-6).map((i) => (
                <motion.span key={i.name} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 30 }}>
                  <Icon icon={i} variant="duotone" size={18} color={ink} secondaryColor={accent} />
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          <span className="tray-count">
            <motion.b key={picked.length} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              {picked.length}
            </motion.b>{' '}
            selected
          </span>
          <button type="button" className="btn ghost sm" onClick={clear}>
            Clear
          </button>
          <a className="btn primary sm" href={href('studio')}>
            Open in Studio
            <Glyph name="arrow-right" size={14} />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Library({ selected }: { selected?: string }) {
  const { prefs, set, reset } = usePrefs()
  const { add } = useStudio()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const dq = useDeferredValue(q)
  const searchRef = useRef<HTMLInputElement>(null)

  const counts = useMemo(() => {
    const c: Partial<Record<CategoryId, number>> = {}
    for (const i of icons) c[i.category] = (c[i.category] ?? 0) + 1
    return c
  }, [])

  const list = useMemo(() => {
    const pool = cat === 'all' ? icons : icons.filter((i) => i.category === cat)
    return searchIcons(pool, dq)
  }, [cat, dq])

  const current = selected ? getIcon(selected) : undefined

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, select')
      if ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const open = (name: string) => navigate(`#/icons/${name}`, Boolean(selected))
  const step = (dir: 1 | -1) => {
    if (!current) return
    const i = list.findIndex((x) => x.name === current.name)
    const next = list[(i + dir + list.length) % list.length]
    if (next) navigate(`#/icons/${next.name}`, true)
  }
  const tinted = prefs.style === 'gradient' || prefs.style === 'glass'

  return (
    <div className={`library${current ? ' with-drawer' : ''}`}>
      <aside className="cats" aria-label="Categories">
        <button type="button" className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>
          <span>All icons</span>
          <span className="n">{icons.length}</span>
        </button>
        {(Object.keys(CATEGORIES) as CategoryId[])
          .filter((c) => counts[c])
          .map((c) => (
            <button key={c} type="button" className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
              <span>{CATEGORIES[c]}</span>
              <span className="n">{counts[c]}</span>
            </button>
          ))}
      </aside>

      <section className="lib-main">
        <div className="toolbar">
          <div className="toolbar-row">
            <label className="search">
              <Glyph name="search" size={18} />
              <input
                ref={searchRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search"
                aria-label="Search icons"
                spellCheck={false}
              />
              {q ? (
                <button type="button" className="icon-btn sm" onClick={() => setQ('')} aria-label="Clear search">
                  <Glyph name="x" size={16} />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </label>
            <Segmented label="Icon style" value={prefs.style} options={STYLES} onChange={(style) => set({ style })} render={(s) => <StyleLabel style={s} />} />
          </div>

          <div className="toolbar-row controls">
            <label className="ctl">
              <span>Size</span>
              <input type="range" min={16} max={64} step={2} value={prefs.size} onChange={(e) => set({ size: +e.target.value })} />
              <output>{prefs.size}px</output>
            </label>
            <label className={`ctl${prefs.style === 'solid' || prefs.style === 'gradient' ? ' dim' : ''}`}>
              <span>Stroke</span>
              <input type="range" min={1} max={3} step={0.25} value={prefs.strokeWidth} onChange={(e) => set({ strokeWidth: +e.target.value })} />
              <output>{prefs.strokeWidth}</output>
            </label>
            <div className="ctl swatches" role="group" aria-label="Color">
              <span>Color</span>
              <button type="button" className={`sw auto${prefs.color === null ? ' on' : ''}`} onClick={() => set({ color: null })} aria-label="Text color" />
              {COLORS.map((c) => (
                <button key={c} type="button" className={`sw${prefs.color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => set({ color: c })} aria-label={c} />
              ))}
              <label className="sw custom" aria-label="Custom color">
                <input type="color" value={prefs.color ?? '#16140f'} onChange={(e) => set({ color: e.target.value })} />
              </label>
            </div>
            {tinted && (
              <div className="ctl swatches" role="group" aria-label="Second color">
                <span>Second</span>
                {SECONDARIES.map((c) => (
                  <button key={c} type="button" className={`sw${(prefs.secondary ?? '#FF5A36') === c ? ' on' : ''}`} style={{ background: c }} onClick={() => set({ secondary: c })} aria-label={c} />
                ))}
                <label className="sw custom" aria-label="Custom second color">
                  <input type="color" value={prefs.secondary ?? '#ff5a36'} onChange={(e) => set({ secondary: e.target.value })} />
                </label>
              </div>
            )}
            <button type="button" className="btn ghost sm reset" onClick={reset}>
              <Glyph name="rotate-ccw" size={15} />
              Reset
            </button>
          </div>
        </div>

        <div className="lib-head">
          <div>
            <h1>
              {cat === 'all' ? 'All icons' : CATEGORIES[cat]}
              <span>{list.length}</span>
            </h1>
            <p className="lib-hint">
              Click an icon for code and downloads. Press <Glyph name="plus" size={12} strokeWidth={2.5} /> or ⌘-click to collect icons, then style the set in Studio.
            </p>
          </div>
          <button type="button" className="btn ghost sm" onClick={() => add(...list.map((i) => i.name))}>
            Select all {list.length}
          </button>
        </div>

        {list.length ? (
          <div className="grid" style={{ ['--tile' as string]: `${Math.max(96, prefs.size + 64)}px` }}>
            {list.map((icon) => (
              <Tile key={icon.name} icon={icon} active={icon.name === current?.name} onOpen={() => open(icon.name)} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>
              No icon matches “{q}”.{' '}
              <a href="https://github.com/manicule/maniculeicons/issues/new" target="_blank" rel="noreferrer">
                Request it on GitHub
              </a>
            </p>
          </div>
        )}
      </section>

      {current && <IconDrawer icon={current} onClose={() => navigate('#/icons')} onStep={step} />}
      <Tray />
    </div>
  )
}
