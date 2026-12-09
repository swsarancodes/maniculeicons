import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, getIcon, icons, STYLES, type CategoryId, type IconDef } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { Glyph, Segmented, StyleLabel } from '../components/ui'
import { IconDrawer } from '../components/IconDrawer'
import { GITHUB_URL } from '../components/Chrome'
import { AnimatePresence, motion } from 'motion/react'
import { playMotion } from '../lib/motion'
import { usePrefs } from '../lib/prefs'
import { href, navigate, setQuery } from '../lib/router'
import { useStudio } from '../lib/studio'
import { searchIcons, suggest } from '../lib/search'
import { useCollections } from '../lib/collections'
import { copyText, svgString } from '../lib/exporters'
import { isTyping, toast } from '../lib/events'
import { SketchPad } from '../components/SketchPad'
import { rankBySketch } from '../lib/sketch'
import type { Pt } from '../lib/pathdata'

const COLORS = ['#E0482A', '#2F6BFF', '#14A06B', '#E8A300', '#E5484D', '#0EA5B7']
const SECONDARIES = ['#FF5A36', '#FFB224', '#2F6BFF', '#14A06B', '#F25DA4', '#7C8CFF']

function Tile({ icon, onOpen, active }: { icon: IconDef; onOpen: () => void; active: boolean }) {
  const { prefs, accent } = usePrefs()
  const { has, toggle } = useStudio()
  const { isFavorite, toggleFavorite, touch } = useCollections()
  const picked = has(icon.name)
  const starred = isFavorite(icon.name)
  const play = (e: { currentTarget: Element }) => playMotion(e.currentTarget.querySelector('svg'), icon)
  const studio = () => {
    toggle(icon.name)
    toast(picked ? `Removed ${icon.name} from Studio` : `Added ${icon.name} to Studio`, picked ? 'minus' : 'plus')
  }
  const star = () => {
    const on = toggleFavorite(icon.name)
    toast(on ? `Starred ${icon.name}` : `Unstarred ${icon.name}`, 'star')
  }
  /** Single-key actions on the focused tile. */
  const onKey = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === 'c') {
      e.preventDefault()
      touch(icon.name)
      void copyText(svgString(icon, prefs, accent)).then((ok) => ok && toast(`Copied ${icon.name}.svg`))
    } else if (k === 's') {
      e.preventDefault()
      studio()
    } else if (k === 'f') {
      e.preventDefault()
      star()
    }
  }
  return (
    <div className={`tile${active ? ' active' : ''}${picked ? ' picked' : ''}${starred ? ' starred' : ''}`} onPointerEnter={play}>
      <button
        type="button"
        className="tile-open"
        onClick={(e) => (e.metaKey || e.ctrlKey || e.shiftKey ? toggle(icon.name) : onOpen())}
        onFocus={play}
        onKeyDown={onKey}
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
      <button type="button" className="tile-star" aria-pressed={starred} aria-label={`${starred ? 'Unstar' : 'Star'} ${icon.name}`} onClick={star}>
        <Glyph name="star" variant={starred ? 'solid' : 'outline'} size={13} strokeWidth={2.25} />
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

type View = CategoryId | 'all' | 'favorites' | 'recent'
const isView = (c: string | null): c is View => !!c && (c in CATEGORIES || c === 'favorites' || c === 'recent')
const SUGGEST = ['arrow', 'chart', 'file', 'cloud', 'user', 'calendar', 'play', 'lock']

export default function Library({ selected, query }: { selected?: string; query: URLSearchParams }) {
  const { prefs, set, reset } = usePrefs()
  const { add } = useStudio()
  const coll = useCollections()
  const [q, setQ] = useState(() => query.get('q') ?? (selected && !getIcon(selected) ? selected.replace(/-/g, ' ') : ''))
  const [cat, setCat] = useState<View>(() => {
    const c = query.get('c')
    return isView(c) ? c : 'all'
  })
  const gridRef = useRef<HTMLDivElement>(null)
  /** null: the sketch pad is closed; otherwise the strokes drawn so far */
  const [sketch, setSketch] = useState<Pt[][] | null>(() => (query.has('draw') ? [] : null))

  // a style in the link (from the palette or a shared URL) wins once, on arrival
  const linkStyle = query.get('style')
  useEffect(() => {
    if (linkStyle && (STYLES as readonly string[]).includes(linkStyle)) set({ style: linkStyle as (typeof STYLES)[number] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkStyle])

  useEffect(() => {
    setQuery({ q: q.trim() || null, c: cat === 'all' ? null : cat, style: null, draw: null })
  }, [q, cat])
  // `?draw=1` opens the pad once; don't let it ride along into icon links
  useEffect(() => {
    if (query.has('draw')) setQuery({ draw: null })
  }, [query])

  // Links that change the query while the library is open (nav, tag chips, the palette):
  // each navigation parses a fresh query object, so adjust state during render when it
  // changes. In-app links carry the current query, so a bare `#/icons` means start over.
  const [seenQuery, setSeenQuery] = useState(query)
  if (seenQuery !== query) {
    setSeenQuery(query)
    setQ(query.get('q') ?? '')
    const c = query.get('c')
    setCat(isView(c) ? c : 'all')
    if (query.has('draw')) setSketch((s) => s ?? [])
  }
  const dq = useDeferredValue(q)
  const searchRef = useRef<HTMLInputElement>(null)
  const ds = useDeferredValue(sketch)
  const sketching = Boolean(ds?.length)

  const counts = useMemo(() => {
    const c: Partial<Record<CategoryId, number>> = {}
    for (const i of icons) c[i.category] = (c[i.category] ?? 0) + 1
    return c
  }, [])

  const list = useMemo(() => {
    const pool =
      cat === 'all' ? icons : cat === 'favorites' ? coll.favorites : cat === 'recent' ? coll.recents : icons.filter((i) => i.category === cat)
    const found = searchIcons(pool, dq)
    return ds?.length ? rankBySketch(found, ds, 48) : found
  }, [cat, dq, ds, coll.favorites, coll.recents])
  const didYouMean = useMemo(() => (list.length ? [] : suggest(icons, dq)), [list.length, dq])
  const viewName = sketching ? 'Closest to your sketch' : cat === 'all' ? 'All icons' : cat === 'favorites' ? 'Favorites' : cat === 'recent' ? 'Recent' : CATEGORIES[cat]

  const current = selected ? getIcon(selected) : undefined

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !isTyping(e)) {
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
      }
      const busy = isTyping(e) || e.metaKey || e.ctrlKey || e.altKey || document.documentElement.classList.contains('modal-open')
      if (!busy && e.key.toLowerCase() === 'd') {
        e.preventDefault()
        setSketch((s) => (s ? null : []))
      }
      // the icon panel keeps Escape while it's open
      if (e.key === 'Escape' && !busy && !document.querySelector('.drawer')) setSketch(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const qs = () => {
    const s = window.location.hash.split('?')[1]
    return s ? `?${s}` : ''
  }
  const open = (name: string) => {
    coll.touch(name)
    navigate(`#/icons/${name}${qs()}`, Boolean(selected))
  }
  const step = (dir: 1 | -1) => {
    if (!current) return
    const i = list.findIndex((x) => x.name === current.name)
    const next = list[(i + dir + list.length) % list.length]
    if (next) navigate(`#/icons/${next.name}${qs()}`, true)
  }

  /** Arrow keys move focus across the grid like a spreadsheet. */
  const onGridKey = (e: React.KeyboardEvent) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
    if (!keys.includes(e.key) || current) return
    const btns = [...(gridRef.current?.querySelectorAll<HTMLButtonElement>('.tile-open') ?? [])]
    const i = btns.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    const top = btns[0].offsetTop
    const cols = Math.max(1, btns.findIndex((b) => b.offsetTop !== top) === -1 ? btns.length : btns.findIndex((b) => b.offsetTop !== top))
    const to = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - cols, ArrowDown: i + cols, Home: 0, End: btns.length - 1 }[e.key]!
    if (to >= 0 && to < btns.length) {
      e.preventDefault()
      btns[to].focus()
      btns[to].scrollIntoView({ block: 'nearest' })
    }
  }
  const tinted = prefs.style === 'gradient' || prefs.style === 'glass'

  return (
    <div className={`library${current ? ' with-drawer' : ''}`}>
      <aside className="cats" aria-label="Categories">
        <button type="button" className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>
          <span>All icons</span>
          <span className="n">{icons.length}</span>
        </button>
        <button type="button" className={`cat-mine${cat === 'favorites' ? ' on' : ''}`} onClick={() => setCat('favorites')}>
          <span>
            <Glyph name="star" size={14} variant={coll.favorites.length ? 'solid' : 'outline'} /> Favorites
          </span>
          <span className="n">{coll.favorites.length}</span>
        </button>
        <button type="button" className={`cat-mine${cat === 'recent' ? ' on' : ''}`} onClick={() => setCat('recent')}>
          <span>
            <Glyph name="history" size={14} /> Recent
          </span>
          <span className="n">{coll.recents.length}</span>
        </button>
        <span className="cats-rule" aria-hidden="true" />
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
              <button
                type="button"
                className={`icon-btn sm draw-btn${sketch ? ' on' : ''}`}
                onClick={() => setSketch((s) => (s ? null : []))}
                aria-pressed={Boolean(sketch)}
                aria-label="Draw to search"
                title="Draw to search (D)"
              >
                <Glyph name="pen-tool" size={16} />
              </button>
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

        <AnimatePresence>
          {sketch && (
            <SketchPad
              strokes={sketch}
              onChange={setSketch}
              onClose={() => {
                setSketch(null)
                searchRef.current?.focus()
              }}
            />
          )}
        </AnimatePresence>
        <span className="sr" role="status">
          {sketching ? `${list.length} icons closest to your sketch` : ''}
        </span>

        <div className="lib-head">
          <div>
            <h1>
              {viewName}
              <span>{list.length}</span>
            </h1>
            <p className="lib-hint">
              <span>Tap an icon for code and downloads.</span>
              <span className="hint-pointer">
                Press <Glyph name="plus" size={12} strokeWidth={2.5} /> or ⌘-click to collect icons for Studio, <Glyph name="star" size={12} strokeWidth={2.5} /> to keep a favorite.
              </span>
              <span className="hint-touch">
                Use <Glyph name="plus" size={12} strokeWidth={2.5} /> to collect icons for Studio and <Glyph name="star" size={12} strokeWidth={2.5} /> to keep a favorite.
              </span>
            </p>
          </div>
          <div className="lib-head-actions">
            {cat === 'recent' && list.length > 0 && (
              <button type="button" className="btn ghost sm" onClick={coll.clearRecents}>
                Clear recent
              </button>
            )}
            {sketching && (
              <button type="button" className="btn ghost sm" onClick={() => setSketch([])}>
                <Glyph name="eraser" size={14} /> Clear sketch
              </button>
            )}
            {list.length > 0 && (
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  add(...list.map((i) => i.name))
                  toast(`Added ${list.length} icons to Studio`, 'plus')
                }}
              >
                <Glyph name="plus" size={14} /> Select all {list.length}
              </button>
            )}
          </div>
        </div>

        {list.length ? (
          <div className="grid" ref={gridRef} onKeyDown={onGridKey} style={{ ['--tile' as string]: `${Math.max(96, prefs.size + 64)}px` }}>
            {list.map((icon) => (
              <Tile key={icon.name} icon={icon} active={icon.name === current?.name} onOpen={() => open(icon.name)} />
            ))}
          </div>
        ) : (cat === 'favorites' || cat === 'recent') && !dq.trim() ? (
          <div className="empty">
            <Glyph name={cat === 'favorites' ? 'star' : 'history'} size={28} />
            <h2>{cat === 'favorites' ? 'No favorites yet' : 'Nothing here yet'}</h2>
            <p>
              {cat === 'favorites'
                ? 'Star the icons you reach for often with the ☆ on any tile. They stay in this browser.'
                : 'Icons you open, copy or download show up here, newest first.'}
            </p>
            <div className="empty-chips">
              <button type="button" className="chip" onClick={() => setCat('all')}>
                Browse all {icons.length} icons
              </button>
            </div>
          </div>
        ) : (
          <div className="empty">
            <Glyph name="search" size={28} />
            <h2>
              No icon matches “{q}”{cat !== 'all' ? ` in ${viewName}` : ''}
            </h2>
            {didYouMean.length > 0 ? (
              <p className="did-you-mean">
                Did you mean{' '}
                {didYouMean.map((d, i) => (
                  <span key={d}>
                    {i > 0 && (i === didYouMean.length - 1 ? ' or ' : ', ')}
                    <button type="button" className="link-btn" onClick={() => setQ(d)}>
                      {d}
                    </button>
                  </span>
                ))}
                ?
              </p>
            ) : (
              <p>Try a broader word, or one of these.</p>
            )}
            <div className="empty-chips">
              {cat !== 'all' && (
                <button type="button" className="chip" onClick={() => setCat('all')}>
                  Search all icons
                </button>
              )}
              {SUGGEST.map((w) => (
                <button key={w} type="button" className="chip" onClick={() => setQ(w)}>
                  {w}
                </button>
              ))}
            </div>
            <a className="btn ghost sm" href={`${GITHUB_URL}/issues/new?template=icon-request.yml&title=${encodeURIComponent(`Icon request: ${q}`)}`} target="_blank" rel="noreferrer">
              <Glyph name="external-link" size={15} />
              Request “{q}” on GitHub
            </a>
          </div>
        )}
      </section>

      {current && <IconDrawer icon={current} onClose={() => navigate(`#/icons${qs()}`)} onStep={step} />}
      <Tray />
    </div>
  )
}
