import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  CATEGORIES,
  getIcon,
  icons as ALL,
  layerRole,
  lintIcon,
  renderSvg,
  STYLES,
  STYLE_META,
  type CategoryId,
  type IconStyle,
  type Layer,
  type LayerRole,
} from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { Code, CopyButton, Glyph } from '../components/ui'
import { copyText } from '../lib/exporters'
import { isTyping, toast } from '../lib/events'
import {
  BLANK,
  decodeDraft,
  defaultLayer,
  draftIcon,
  encodeDraft,
  fromIcon,
  geomText,
  iconSource,
  kebab,
  KIND_HINT,
  KINDS,
  kindOf,
  parseGeom,
  ROLE_META,
  ROLES,
  withRole,
  type Draft,
  type Kind,
} from '../lib/lab'
import { fmt, layerBounds, layerPolylines, movePathNode, parsePoints, pathNodes, translateLayer, type Pt } from '../lib/pathdata'
import { importText, type Imported } from '../lib/svgImport'
import { rankBySketch } from '../lib/sketch'
import { usePrefs, PALETTE } from '../lib/prefs'
import { href, navigate, setQuery } from '../lib/router'
import { GITHUB_URL } from '../lib/site'

const STORE = 'manicule-lab'
const LADDER = [16, 20, 24, 32, 48]
const SNAP = 0.5

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const MOD = isMac ? '⌘' : 'Ctrl'

function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? decodeDraft(raw) : null
  } catch {
    return null
  }
}

/* ── history: undo/redo with coalescing, so a drag or a burst of typing is one step ── */

interface Hist {
  past: Draft[]
  now: Draft
  future: Draft[]
}

function useHistory(initial: () => Draft) {
  const [h, setH] = useState<Hist>(() => ({ past: [], now: initial(), future: [] }))
  const last = useRef<{ key: string; at: number } | null>(null)
  /** Apply a change. Changes with the same `key` within a moment fold into one undo step. */
  const update = useCallback((fn: (d: Draft) => Draft, key?: string) => {
    const t = performance.now()
    // a drag folds for its whole length; typing and nudges fold while they keep coming
    const fold = key && last.current && last.current.key === key && (key.startsWith('drag') || t - last.current.at < 900)
    last.current = key ? { key, at: t } : null
    setH((s) => {
      const next = fn(s.now)
      if (next === s.now) return s
      return fold ? { ...s, now: next, future: [] } : { past: [...s.past.slice(-80), s.now], now: next, future: [] }
    })
  }, [])
  const undo = useCallback(() => {
    last.current = null
    setH((s) => (s.past.length ? { past: s.past.slice(0, -1), now: s.past[s.past.length - 1], future: [s.now, ...s.future] } : s))
  }, [])
  const redo = useCallback(() => {
    last.current = null
    setH((s) => (s.future.length ? { past: [...s.past, s.now], now: s.future[0], future: s.future.slice(1) } : s))
  }, [])
  const reset = useCallback((d: Draft) => {
    last.current = null
    setH((s) => ({ past: [...s.past.slice(-80), s.now], now: d, future: [] }))
  }, [])
  return { draft: h.now, update, undo, redo, reset, canUndo: h.past.length > 0, canRedo: h.future.length > 0 }
}

/* ── geometry as plain SVG elements, for the anatomy view and hit targets ── */

function Shape({ layer, ...rest }: { layer: Layer } & React.SVGProps<SVGElement>) {
  const p = rest as Record<string, unknown>
  if ('path' in layer) return <path d={layer.path} {...p} />
  if ('circle' in layer) return <circle cx={layer.circle[0]} cy={layer.circle[1]} r={layer.circle[2]} {...p} />
  if ('ellipse' in layer) return <ellipse cx={layer.ellipse[0]} cy={layer.ellipse[1]} rx={layer.ellipse[2]} ry={layer.ellipse[3]} {...p} />
  if ('rect' in layer) {
    const [x, y, width, height, rx] = layer.rect
    return <rect x={x} y={y} width={width} height={height} rx={rx} {...p} />
  }
  if ('line' in layer) return <line x1={layer.line[0]} y1={layer.line[1]} x2={layer.line[2]} y2={layer.line[3]} {...p} />
  return <polyline points={layer.poly} {...p} />
}

type Handle = { id: string; pt: Pt; kind: 'node' | 'ctrl' | 'size'; arm?: Pt; apply: (to: Pt) => Layer }

/** The draggable points of a layer. */
function handlesFor(l: Layer): Handle[] {
  const r = (v: number) => +fmt(v)
  if ('circle' in l) {
    const [cx, cy, rr] = l.circle
    return [{ id: 'r', pt: [cx + rr, cy], kind: 'size', arm: [cx, cy], apply: ([x, y]) => ({ ...l, circle: [cx, cy, r(Math.max(0.25, Math.hypot(x - cx, y - cy)))] }) }]
  }
  if ('ellipse' in l) {
    const [cx, cy, rx, ry] = l.ellipse
    return [
      { id: 'rx', pt: [cx + rx, cy], kind: 'size', arm: [cx, cy], apply: ([x]) => ({ ...l, ellipse: [cx, cy, r(Math.max(0.25, Math.abs(x - cx))), ry] }) },
      { id: 'ry', pt: [cx, cy + ry], kind: 'size', arm: [cx, cy], apply: ([, y]) => ({ ...l, ellipse: [cx, cy, rx, r(Math.max(0.25, Math.abs(y - cy)))] }) },
    ]
  }
  if ('rect' in l) {
    const [x, y, w, h, rx] = l.rect
    const keep = (nx: number, ny: number, nw: number, nh: number): Layer => {
      const R = (rx ? [r(nx), r(ny), r(nw), r(nh), rx] : [r(nx), r(ny), r(nw), r(nh)]) as [number, number, number, number, number?]
      return { ...l, rect: R } as Layer
    }
    return [
      { id: 'tl', pt: [x, y], kind: 'size', apply: ([px, py]) => keep(Math.min(px, x + w - 0.5), Math.min(py, y + h - 0.5), Math.max(0.5, x + w - px), Math.max(0.5, y + h - py)) },
      { id: 'br', pt: [x + w, y + h], kind: 'size', apply: ([px, py]) => keep(x, y, Math.max(0.5, px - x), Math.max(0.5, py - y)) },
      {
        id: 'rx',
        pt: [x + (rx ?? 0), y],
        kind: 'ctrl',
        arm: [x, y],
        apply: ([px]) => {
          const nr = r(Math.max(0, Math.min(px - x, w / 2, h / 2)))
          return { ...l, rect: nr ? [x, y, w, h, nr] : [x, y, w, h] } as Layer
        },
      },
    ]
  }
  if ('line' in l) {
    const [x1, y1, x2, y2] = l.line
    return [
      { id: 'a', pt: [x1, y1], kind: 'node', apply: ([px, py]) => ({ ...l, line: [r(px), r(py), x2, y2] }) },
      { id: 'b', pt: [x2, y2], kind: 'node', apply: ([px, py]) => ({ ...l, line: [x1, y1, r(px), r(py)] }) },
    ]
  }
  if ('poly' in l) {
    const pts = parsePoints(l.poly)
    return pts.map((p, i) => ({
      id: `p${i}`,
      pt: p,
      kind: 'node' as const,
      apply: (to: Pt) => ({ ...l, poly: pts.map((q, j) => (j === i ? to : q)).map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(' ') }),
    }))
  }
  try {
    return pathNodes(l.path).map((n) => ({
      id: `${n.i}${n.key}`,
      pt: n.pt,
      kind: n.key === 'p' ? ('node' as const) : ('ctrl' as const),
      arm: n.arm,
      apply: (to: Pt) => ({ ...l, path: movePathNode(l.path, n.i, n.key, to) }),
    }))
  } catch {
    return []
  }
}

/* ── layer row ─────────────────────────────────────────────── */

function LayerRow({
  layer,
  index,
  count,
  selected,
  hidden,
  onSelect,
  onHover,
  onChange,
  onKind,
  onRole,
  onMove,
  onDuplicate,
  onDelete,
  onToggle,
}: {
  layer: Layer
  index: number
  count: number
  selected: boolean
  hidden: boolean
  onSelect: () => void
  onHover: (on: boolean) => void
  onChange: (l: Layer) => void
  onKind: (k: Kind) => void
  onRole: (r: LayerRole) => void
  onMove: (d: -1 | 1) => void
  onDuplicate: () => void
  onDelete: () => void
  onToggle: () => void
}) {
  const kind = kindOf(layer)
  const role = layerRole(layer)
  const source = geomText(layer)
  const [text, setText] = useState(source)
  const [error, setError] = useState<string | undefined>()
  // geometry changed elsewhere (a drag, undo): show it, unless this field holds an edit in progress
  const [seen, setSeen] = useState(source)
  if (seen !== source) {
    setSeen(source)
    setText(source)
    setError(undefined)
  }
  const multi = kind === 'path' || kind === 'poly'
  return (
    <li
      className={`lab-layer role-${role}${selected ? ' on' : ''}${hidden ? ' hidden' : ''}`}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onFocusCapture={onSelect}
    >
      <div className="lab-layer-head">
        <button type="button" className="lab-layer-pick" onClick={onSelect} aria-pressed={selected} aria-label={`Select layer ${index + 1}`}>
          <span className="lab-swatch" aria-hidden="true" />
          <span className="mono">{String(index + 1).padStart(2, '0')}</span>
        </button>
        <select className="lab-kind" value={kind} onChange={(e) => onKind(e.target.value as Kind)} aria-label="Shape">
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <div className="lab-roles" role="group" aria-label="Role">
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={r === role}
              className={`role-${r}${r === role ? ' on' : ''}`}
              onClick={() => onRole(r)}
              title={ROLE_META[r].blurb}
              disabled={(r === 'base' || r === 'accent') && (kind === 'line' || kind === 'poly')}
            >
              {ROLE_META[r].label}
            </button>
          ))}
        </div>
        <div className="lab-layer-tools">
          <button type="button" className="icon-btn sm" onClick={onToggle} aria-label={hidden ? 'Show layer' : 'Hide layer'} title={hidden ? 'Show' : 'Hide'}>
            <Glyph name={hidden ? 'eye-off' : 'eye'} size={14} />
          </button>
          <button type="button" className="icon-btn sm" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move layer up" title="Move up">
            <Glyph name="arrow-up" size={14} />
          </button>
          <button type="button" className="icon-btn sm" onClick={() => onMove(1)} disabled={index === count - 1} aria-label="Move layer down" title="Move down">
            <Glyph name="arrow-down" size={14} />
          </button>
          <button type="button" className="icon-btn sm" onClick={onDuplicate} aria-label="Duplicate layer" title="Duplicate">
            <Glyph name="copy" size={14} />
          </button>
          <button type="button" className="icon-btn sm danger" onClick={onDelete} aria-label="Delete layer" title="Delete">
            <Glyph name="trash" size={14} />
          </button>
        </div>
      </div>
      {multi ? (
        <textarea
          className={`lab-geom mono${error ? ' bad' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `lab-err-${index}` : undefined}
          value={text}
          rows={kind === 'path' ? Math.min(5, Math.max(2, Math.ceil(text.length / 34))) : 1}
          spellCheck={false}
          placeholder={KIND_HINT[kind]}
          aria-label={`Layer ${index + 1} ${kind} data`}
          onChange={(e) => {
            setText(e.target.value)
            const res = parseGeom(kind, e.target.value, (layer as { role?: LayerRole }).role)
            setError(res.error)
            if (res.layer) onChange(res.layer)
          }}
        />
      ) : (
        <input
          className={`lab-geom mono${error ? ' bad' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `lab-err-${index}` : undefined}
          value={text}
          spellCheck={false}
          placeholder={KIND_HINT[kind]}
          aria-label={`Layer ${index + 1} ${kind}: ${KIND_HINT[kind]}`}
          onChange={(e) => {
            setText(e.target.value)
            const res = parseGeom(kind, e.target.value, (layer as { role?: LayerRole }).role)
            setError(res.error)
            if (res.layer) onChange(res.layer)
          }}
        />
      )}
      {error ? (
        <p className="lab-err" id={`lab-err-${index}`}>
          {error}
        </p>
      ) : !multi && <p className="lab-hint mono">{KIND_HINT[kind]}</p>}
    </li>
  )
}

/* ── import dialog ─────────────────────────────────────────── */

function ImportDialog({ initial, onClose, onImport }: { initial: string; onClose: () => void; onImport: (r: Imported, mode: 'replace' | 'add') => void }) {
  const [text, setText] = useState(initial)
  // half-typed markup must never take the page down
  const res = useMemo(() => {
    if (!text.trim()) return null
    try {
      return importText(text)
    } catch {
      return { layers: [], notes: ['That doesn’t parse yet.'] } as Imported
    }
  }, [text])
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    areaRef.current?.focus()
    document.documentElement.classList.add('modal-open')
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
      // keep Tab inside the dialog
      if (e.key === 'Tab' && dialogRef.current) {
        const f = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), textarea, [href]')]
        if (!f.length) return
        const [first, last] = [f[0], f[f.length - 1]]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.classList.remove('modal-open')
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [])
  const readFile = (f?: File | null) => f && f.text().then(setText)
  return (
    <motion.div className="lab-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        ref={dialogRef}
        className="lab-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lab-import-title"
        initial={{ y: 12, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 12, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 500, damping: 36 }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          readFile(e.dataTransfer.files[0])
        }}
      >
        <div className="lab-dialog-head">
          <h2 id="lab-import-title">Import a drawing</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Glyph name="x" />
          </button>
        </div>
        <p className="muted">
          Paste SVG from any icon set, bare path data, or an icon definition — or drop an <code>.svg</code> file. Other grids are rescaled to 24.
        </p>
        <textarea
          ref={areaRef}
          className="lab-import-area mono"
          aria-label="SVG, path data or icon definition"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'<svg viewBox="0 0 24 24">\n  <path d="M3 12h18" />\n</svg>'}
          spellCheck={false}
        />
        <div className="lab-import-foot">
          <button type="button" className="btn ghost sm" onClick={() => fileRef.current?.click()}>
            <Glyph name="upload" size={14} /> Choose file
          </button>
          <input ref={fileRef} type="file" accept=".svg,image/svg+xml,.json,.ts,.txt" hidden onChange={(e) => readFile(e.target.files?.[0])} />
          <div className="lab-import-preview" aria-live="polite">
            {res && res.layers.length > 0 && (
              <>
                <Icon icon={{ name: 'import', category: 'objects', layers: res.layers }} variant="outline" size={28} />
                <span>
                  {res.layers.length} layer{res.layers.length > 1 ? 's' : ''}
                </span>
              </>
            )}
            {res?.notes.map((n) => (
              <span key={n} className="muted">
                {n}
              </span>
            ))}
          </div>
          <div className="lab-import-actions">
            <button type="button" className="btn sm" disabled={!res?.layers.length} onClick={() => res && onImport(res, 'add')}>
              Add as layers
            </button>
            <button type="button" className="btn primary sm" disabled={!res?.layers.length} onClick={() => res && onImport(res, 'replace')}>
              Replace drawing
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ── the page ──────────────────────────────────────────────── */

function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="lab-section">
      <div className="lab-section-head">
        <h3>{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  )
}

export default function Lab({ icon: remix, query }: { icon?: string; query: URLSearchParams }) {
  const { ink, accent } = usePrefs()
  const reduce = useReducedMotion()
  // fingers need bigger handles than a mouse
  const [coarse] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches)
  const shared = query.get('d')
  const H = useHistory(() => (shared && decodeDraft(shared)) || (remix && getIcon(remix) ? fromIcon(getIcon(remix)!) : null) || loadDraft() || BLANK)
  const { draft, update } = H
  const undo = () => {
    H.undo()
    setHidden(new Set())
  }
  const redo = () => {
    H.redo()
    setHidden(new Set())
  }
  const [sel, setSel] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [hidden, setHidden] = useState<Set<number>>(new Set())
  const [view, setView] = useState<'anatomy' | 'preview'>('anatomy')
  const [style, setStyle] = useState<IconStyle>('solid')
  const [grid, setGrid] = useState(true)
  const [importing, setImporting] = useState<string | null>(null)
  const [tagText, setTagText] = useState(draft.tags.join(', '))
  const stageRef = useRef<SVGSVGElement>(null)

  // Each navigation parses a fresh query, so its identity marks an arrival — the same share
  // link opened twice still reloads. Arriving with an icon to remix or a share link replaces
  // the drawing; the old one stays one undo away.
  const [arrived, setArrived] = useState<{ name: string } | null>(null)
  const [seenQuery, setSeenQuery] = useState(query)
  if (seenQuery !== query) {
    setSeenQuery(query)
    const next = (shared && decodeDraft(shared)) || (remix && getIcon(remix) ? fromIcon(getIcon(remix)!) : null)
    if (next) {
      H.reset(next)
      setSel(null)
      setHidden(new Set())
      setArrived({ name: next.name })
    }
  }
  useEffect(() => {
    if (arrived) toast(`Opened ${arrived.name} — ${MOD}Z brings back your previous drawing`, 'pen-tool')
  }, [arrived])
  // Once loaded, a share link or remix has done its job: drop it from the address, so a
  // reload brings back the autosaved drawing (with your edits) instead of starting over.
  useEffect(() => {
    if (shared) setQuery({ d: null })
    if (remix) history.replaceState(null, '', `${href('lab')}${location.hash.includes('?') ? `?${location.hash.split('?')[1]}` : ''}`)
  }, [shared, remix])

  // 5: the tags field follows the drawing when it changes from elsewhere (undo, import)
  const tagSource = draft.tags.join(', ')
  const [seenTags, setSeenTags] = useState(tagSource)
  if (seenTags !== tagSource) {
    setSeenTags(tagSource)
    const typed = tagText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .join(', ')
    if (typed !== tagSource) setTagText(tagSource)
  }

  // 1: undo can remove the selected or hovered layer
  if (sel != null && sel >= draft.layers.length) setSel(null)
  if (hover != null && hover >= draft.layers.length) setHover(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORE, encodeDraft(draft))
    } catch {
      /* private mode */
    }
  }, [draft])

  useEffect(() => {
    document.title = `${draft.name || 'untitled'} — Lab — Manicule`
  }, [draft.name])

  const icon = useMemo(() => draftIcon(draft, hidden), [draft, hidden])
  const issues = useMemo(() => {
    const list = lintIcon(draftIcon(draft))
    // A line that sits inside a filled shape is the same paint as the fill in solid styles.
    const filled = draft.layers.map((l, i) => [l, i] as const).filter(([l]) => layerRole(l) === 'base' || layerRole(l) === 'accent')
    draft.layers.forEach((l, i) => {
      if (layerRole(l) !== 'line') return
      const b = layerBounds(l)
      const inside = b && filled.some(([f]) => {
        const fb = layerBounds(f)
        return fb && b[0] > fb[0] && b[1] > fb[1] && b[2] < fb[2] && b[3] < fb[3]
      })
      if (inside) list.push({ level: 'warn', layer: i, message: 'Sits inside a filled shape, so it vanishes in solid styles. Make it a cut.' })
    })
    const clash = getIcon(draft.name)
    if (clash) list.push({ level: 'warn', message: `“${draft.name}” is already in the set${remix === draft.name ? ' — rename it if this is a new icon' : ''}.` })
    return list
  }, [draft, remix])
  const errors = issues.filter((i) => i.level === 'error').length
  const lookalikes = useMemo(() => {
    const lines = icon.layers.flatMap(layerPolylines)
    return lines.length ? rankBySketch(ALL, lines, 7).filter((i) => i.name !== draft.name).slice(0, 6) : []
  }, [icon, draft.name])

  /* layer edits */
  const setLayer = (i: number, l: Layer, key?: string) => update((d) => ({ ...d, layers: d.layers.map((x, j) => (j === i ? l : x)) }), key)
  const addLayer = (k: Kind) => {
    update((d) => ({ ...d, layers: [...d.layers, defaultLayer(k)] }))
    setSel(draft.layers.length)
  }
  const removeLayer = (i: number) => {
    update((d) => ({ ...d, layers: d.layers.filter((_, j) => j !== i) }))
    setHidden((h) => new Set([...h].filter((x) => x !== i).map((x) => (x > i ? x - 1 : x))))
    setSel(null)
    // keep keyboard focus in the list: the row that took this one's place, else the one before
    requestAnimationFrame(() => {
      const rows = document.querySelectorAll<HTMLElement>('.lab-layer .lab-layer-pick')
      ;(rows[Math.min(i, rows.length - 1)] ?? document.querySelector<HTMLElement>('.lab-add .chip'))?.focus()
    })
  }
  const moveLayer = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= draft.layers.length) return
    update((d) => {
      const layers = [...d.layers]
      ;[layers[i], layers[j]] = [layers[j], layers[i]]
      return { ...d, layers }
    })
    setHidden((h) => new Set([...h].map((x) => (x === i ? j : x === j ? i : x))))
    setSel(j)
    // rows are keyed by position, so follow the layer with focus or a second press swaps it back
    const label = dir < 0 ? 'Move layer up' : 'Move layer down'
    requestAnimationFrame(() => {
      const row = document.querySelectorAll('.lab-layer')[j]
      ;(row?.querySelector<HTMLElement>(`[aria-label="${label}"]:not(:disabled)`) ?? row?.querySelector<HTMLElement>('.lab-layer-pick'))?.focus()
    })
  }
  const duplicate = (i: number) => {
    if (!draft.layers[i]) return
    update((d) => (d.layers[i] ? { ...d, layers: [...d.layers.slice(0, i + 1), translateLayer(d.layers[i], 1, 1), ...d.layers.slice(i + 1)] } : d))
    setHidden((h) => new Set([...h].map((x) => (x > i ? x + 1 : x))))
    setSel(i + 1)
  }
  const changeKind = (i: number, k: Kind) => {
    const l = draft.layers[i]
    const b = layerBounds(l)
    let next = defaultLayer(k)
    // keep the new shape roughly where the old one was
    if (b) {
      const [x0, y0, x1, y1] = b
      const cx = (x0 + x1) / 2
      const cy = (y0 + y1) / 2
      const w = Math.max(1, x1 - x0)
      const h = Math.max(1, y1 - y0)
      const r = (v: number) => +fmt(v)
      next = {
        path: { path: `M${r(x0)} ${r(y0)}H${r(x1)}V${r(y1)}H${r(x0)}Z` },
        circle: { circle: [r(cx), r(cy), r(Math.min(w, h) / 2)] },
        rect: { rect: [r(x0), r(y0), r(w), r(h)] },
        ellipse: { ellipse: [r(cx), r(cy), r(w / 2), r(h / 2)] },
        line: { line: [r(x0), r(cy), r(x1), r(cy)] },
        poly: { poly: `${r(x0)} ${r(y1)} ${r(cx)} ${r(y0)} ${r(x1)} ${r(y1)}` },
      }[k] as Layer
    }
    const role = layerRole(l)
    setLayer(i, (k === 'line' || k === 'poly') && (role === 'base' || role === 'accent') ? next : withRole(next, role))
  }
  const toggleHidden = (i: number) =>
    setHidden((h) => {
      const n = new Set(h)
      if (n.has(i)) n.delete(i)
      else n.add(i)
      return n
    })

  /* canvas dragging */
  const drag = useRef<{ i: number; start: Pt; base: Layer; handle?: Handle; id: number } | null>(null)
  const drags = useRef(0)
  const toGrid = (e: { clientX: number; clientY: number }): Pt => {
    const svg = stageRef.current!
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse())
    return [p.x, p.y]
  }
  const snap = (v: number, free: boolean) => (free ? +fmt(v) : Math.round(v / SNAP) * SNAP)
  const beginDrag = (e: React.PointerEvent, i: number, handle?: Handle) => {
    e.stopPropagation()
    e.preventDefault()
    setSel(i)
    try {
      ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    } catch {
      /* synthetic pointer */
    }
    drag.current = { i, start: toGrid(e), base: draft.layers[i], handle, id: ++drags.current }
  }
  const onDragMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    // released somewhere we never heard about
    if (e.buttons === 0) {
      drag.current = null
      return
    }
    const p = toGrid(e)
    const free = e.altKey
    if (d.handle) {
      setLayer(d.i, d.handle.apply([snap(p[0], free), snap(p[1], free)]), `drag-${d.id}`)
    } else {
      const dx = snap(p[0] - d.start[0], free)
      const dy = snap(p[1] - d.start[1], free)
      setLayer(d.i, translateLayer(d.base, dx, dy), `drag-${d.id}`)
    }
  }
  const endDrag = () => {
    drag.current = null
  }
  useEffect(() => {
    const up = () => (drag.current = null)
    window.addEventListener('pointerup', up)
    window.addEventListener('blur', up)
    return () => {
      window.removeEventListener('pointerup', up)
      window.removeEventListener('blur', up)
    }
  }, [])

  /* keys */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || document.documentElement.classList.contains('modal-open')) return
      const mod = e.metaKey || e.ctrlKey
      const k = e.key.toLowerCase()
      if (mod && k === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
        return
      }
      if (mod && k === 'y') {
        e.preventDefault()
        redo()
        return
      }
      if (mod && k === 'd' && sel != null) {
        e.preventDefault()
        duplicate(sel)
        return
      }
      if (mod || e.altKey) return
      const n = Number(e.key)
      if (n >= 1 && n <= STYLES.length) {
        setStyle(STYLES[n - 1])
        setView('preview')
      } else if (k === 'v') setView((v) => (v === 'anatomy' ? 'preview' : 'anatomy'))
      else if (k === 'g') setGrid((g) => !g)
      else if (k === 'escape') setSel(null)
      else if (sel != null && (e.key === 'Backspace' || e.key === 'Delete')) {
        e.preventDefault()
        removeLayer(sel)
      } else if (sel != null && k === 'r') {
        const l = draft.layers[sel]
        const kind = kindOf(l)
        const allowed = ROLES.filter((r) => !((r === 'base' || r === 'accent') && (kind === 'line' || kind === 'poly')))
        setLayer(sel, withRole(l, allowed[(allowed.indexOf(layerRole(l)) + 1) % allowed.length]))
      } else if (sel != null && e.key.startsWith('Arrow') && !(e.target as Element | null)?.closest?.('[role=radio], [role=radiogroup], select')) {
        e.preventDefault()
        const step = e.shiftKey ? 1 : 0.25
        const [dx, dy] = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key] ?? [0, 0]
        setLayer(sel, translateLayer(draft.layers[sel], dx, dy), `nudge-${sel}`)
      } else if (e.key === '[' && sel != null) moveLayer(sel, -1)
      else if (e.key === ']' && sel != null) moveLayer(sel, 1)
    }
    // Pasting SVG anywhere on the page (outside a field) opens the importer with it.
    const onPaste = (e: ClipboardEvent) => {
      if (isTyping(e) || document.documentElement.classList.contains('modal-open')) return
      const t = e.clipboardData?.getData('text') ?? ''
      if (/<svg[\s>]|^\s*[Mm][\s\d.]|^\s*[[{]/.test(t)) {
        e.preventDefault()
        setImporting(t)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('paste', onPaste)
    }
  })

  const doImport = (r: Imported, mode: 'replace' | 'add') => {
    update((d) => ({
      name: mode === 'replace' && r.name ? kebab(r.name) : d.name,
      category: mode === 'replace' && r.category && r.category in CATEGORIES ? (r.category as CategoryId) : d.category,
      tags: mode === 'replace' && r.tags ? r.tags : d.tags,
      layers: mode === 'replace' ? r.layers : [...d.layers, ...r.layers],
    }))
    if (mode === 'replace' && r.tags) setTagText(r.tags.join(', '))
    setHidden(new Set())
    setSel(null)
    setImporting(null)
    toast(`Imported ${r.layers.length} layer${r.layers.length > 1 ? 's' : ''}`, 'upload')
  }

  const startOver = () => {
    H.reset(BLANK)
    setTagText('')
    setSel(null)
    setHidden(new Set())
    if (remix) navigate(href('lab'), true)
  }

  const shareUrl = () => `${location.origin}${location.pathname}#/lab?d=${encodeDraft(draft)}`
  const svgFor = (s: IconStyle) => renderSvg(icon, { style: s, color: 'currentColor', secondaryColor: accent, idPrefix: 'mi' }, true)
  const requestUrl = () => {
    const u = new URL(`${GITHUB_URL}/issues/new`)
    u.searchParams.set('template', 'icon-request.yml')
    u.searchParams.set('title', `Icon: ${draft.name}`)
    u.searchParams.set('name', draft.name)
    if (draft.tags.length) u.searchParams.set('tags', draft.tags.join(', '))
    // GitHub refuses very long links: keep the source only while it fits
    const full = `Drawn in the Lab: ${shareUrl()}\n\n\`\`\`ts\n${iconSource(draft)}\n\`\`\`\n`
    u.searchParams.set('use', full)
    if (u.toString().length > 7000) u.searchParams.set('use', `Drawn in the Lab: ${shareUrl()}\n`)
    if (u.toString().length > 7000) u.searchParams.set('use', 'Drawn in the Lab — the source is too long for a link; I’ll paste it below.\n')
    u.searchParams.set('draw', '')
    return u.toString()
  }

  const focus = sel ?? hover
  const selLayer = sel != null ? draft.layers[sel] : undefined
  const handles = selLayer && !hidden.has(sel!) ? handlesFor(selLayer) : []

  return (
    <div className="lab">
      {/* ── layers ── */}
      <aside className="lab-panel lab-left" aria-label="Layers">
        <div className="lab-meta">
          <label className="lab-field">
            <span>Name</span>
            <input className="mono" value={draft.name} spellCheck={false} onChange={(e) => update((d) => ({ ...d, name: kebab(e.target.value) }), 'name')} />
          </label>
          <div className="lab-meta-row">
            <label className="lab-field">
              <span>Category</span>
              <select value={draft.category} onChange={(e) => update((d) => ({ ...d, category: e.target.value as CategoryId }))}>
                {(Object.keys(CATEGORIES) as CategoryId[])
                  .filter((c) => c !== 'brand')
                  .map((c) => (
                    <option key={c} value={c}>
                      {CATEGORIES[c]}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <label className="lab-field">
            <span>Search words</span>
            <input
              value={tagText}
              placeholder="photo, picture, lens"
              onChange={(e) => {
                setTagText(e.target.value)
                const tags = e.target.value
                  .split(',')
                  .map((t) => t.trim().toLowerCase())
                  .filter(Boolean)
                update((d) => ({ ...d, tags }), 'tags')
              }}
            />
          </label>
        </div>

        <div className="lab-panel-head">
          <span>
            Layers <span className="muted mono">{draft.layers.length}</span>
          </span>
          <button type="button" className="btn ghost sm" onClick={() => setImporting('')}>
            <Glyph name="upload" size={14} /> Import
          </button>
        </div>
        <ol className="lab-layers">
          {draft.layers.map((l, i) => (
            <LayerRow
              key={i}
              layer={l}
              index={i}
              count={draft.layers.length}
              selected={sel === i}
              hidden={hidden.has(i)}
              onSelect={() => setSel(i)}
              onHover={(on) => setHover(on ? i : null)}
              onChange={(nl) => setLayer(i, nl, `geom-${i}`)}
              onKind={(k) => changeKind(i, k)}
              onRole={(r) => setLayer(i, withRole(l, r))}
              onMove={(d) => moveLayer(i, d)}
              onDuplicate={() => duplicate(i)}
              onDelete={() => removeLayer(i)}
              onToggle={() => toggleHidden(i)}
            />
          ))}
        </ol>
        {!draft.layers.length && <p className="lab-none muted">No layers. Add a shape below or import a drawing.</p>}
        <div className="lab-add" role="group" aria-label="Add a layer">
          {KINDS.map((k) => (
            <button key={k} type="button" className="chip" onClick={() => addLayer(k)}>
              <Glyph name="plus" size={12} strokeWidth={2.5} />
              {k}
            </button>
          ))}
        </div>
      </aside>

      {/* ── canvas ── */}
      <section className="lab-canvas" aria-label="Canvas">
        <div className="lab-toolbar">
          <div className="st-seg lab-view" role="radiogroup" aria-label="View">
            {(['anatomy', 'preview'] as const).map((v) => (
              <button key={v} type="button" role="radio" aria-checked={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
                {v === 'anatomy' ? 'Anatomy' : STYLE_META[style].label}
              </button>
            ))}
          </div>
          <button type="button" className={`chip${grid ? ' on' : ''}`} onClick={() => setGrid(!grid)} title="Grid (G)">
            <Glyph name="grid" size={14} /> Grid
          </button>
          <span className="lab-toolbar-gap" />
          <div className="st-history" role="group" aria-label="History">
            <button type="button" className="icon-btn" onClick={undo} disabled={!H.canUndo} aria-label="Undo" title={`Undo (${MOD}Z)`}>
              <Glyph name="undo" size={16} />
            </button>
            <button type="button" className="icon-btn" onClick={redo} disabled={!H.canRedo} aria-label="Redo" title={`Redo (${MOD}⇧Z)`}>
              <Glyph name="redo" size={16} />
            </button>
          </div>
          <button type="button" className="btn ghost sm" onClick={startOver}>
            <Glyph name="file-plus" size={14} /> New
          </button>
        </div>

        <div
          className={`lab-stage view-${view}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const f = e.dataTransfer.files[0]
            if (f) void f.text().then((t) => setImporting(t))
          }}
        >
          <svg
            ref={stageRef}
            className={`lab-board${focus != null ? ' focused' : ''}`}
            viewBox="-1 -1 26 26"
            onPointerMove={onDragMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerDown={() => setSel(null)}
            role="img"
            aria-label={`${draft.name} on the 24 grid`}
          >
            <rect x={0} y={0} width={24} height={24} className="lab-paper" />
            {grid && (
              <g className="lab-grid" aria-hidden="true">
                {Array.from({ length: 25 }, (_, i) => (
                  <g key={i} className={i % 4 === 0 ? 'major' : ''}>
                    <line x1={i} y1={0} x2={i} y2={24} />
                    <line x1={0} y1={i} x2={24} y2={i} />
                  </g>
                ))}
                <rect x={2} y={2} width={20} height={20} className="key" />
                <circle cx={12} cy={12} r={10} className="key" />
                <rect x={1} y={1} width={22} height={22} className="safe" />
              </g>
            )}

            {view === 'preview' ? (
              <g style={{ color: ink }}>
                <Icon key={style} icon={icon} variant={style} size={24} x={0} y={0} color={ink} secondaryColor={accent} loop={style === 'animated' && !reduce} />
              </g>
            ) : (
              <g className="lab-anatomy">
                {draft.layers.map((l, i) =>
                  hidden.has(i) ? null : (
                    <Shape key={i} layer={l} className={`an role-${layerRole(l)}${focus === i ? ' on' : focus != null ? ' dim' : ''}`} />
                  ),
                )}
              </g>
            )}

            {/* hit targets: drag a shape to move it */}
            <g className="lab-hits">
              {draft.layers.map((l, i) =>
                hidden.has(i) ? null : (
                  <Shape
                    key={i}
                    layer={l}
                    className={`${layerRole(l) === 'line' ? 'open' : 'closed'}${sel === i ? ' sel' : ''}`}
                    onPointerDown={(e: React.PointerEvent) => beginDrag(e, i)}
                    onPointerEnter={() => setHover(i)}
                    onPointerLeave={() => setHover(null)}
                  />
                ),
              )}
            </g>

            {view === 'preview' && focus != null && draft.layers[focus] && !hidden.has(focus) && (
              <Shape layer={draft.layers[focus]} className="lab-outline" />
            )}

            {handles.map((h) => (
              <g key={h.id} className={`lab-handle ${h.kind}`}>
                {h.arm && <line x1={h.arm[0]} y1={h.arm[1]} x2={h.pt[0]} y2={h.pt[1]} className="arm" />}
                {h.kind === 'node' ? (
                  <circle cx={h.pt[0]} cy={h.pt[1]} r={0.42} />
                ) : (
                  <rect x={h.pt[0] - 0.36} y={h.pt[1] - 0.36} width={0.72} height={0.72} rx={h.kind === 'ctrl' ? 0.36 : 0.08} />
                )}
                <circle cx={h.pt[0]} cy={h.pt[1]} r={coarse ? 1.4 : 0.9} className="hit" onPointerDown={(e) => beginDrag(e, sel!, h)} />
              </g>
            ))}
          </svg>
          <div className="lab-legend" aria-hidden="true">
            {ROLES.map((r) => (
              <span key={r} className={`role-${r}`}>
                <i /> {ROLE_META[r].label}
              </span>
            ))}
          </div>
          <p className="lab-tip muted">
            Drag a shape to move it, a handle to reshape it. Snaps to ½ — hold ⌥ for free. {sel != null && <>Arrows nudge, R cycles the role, ⌫ deletes.</>}
          </p>
        </div>

        <div className="lab-styles" role="radiogroup" aria-label="Preview style">
          {STYLES.map((s, i) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={view === 'preview' && s === style}
              className={view === 'preview' && s === style ? 'on' : ''}
              onClick={() => {
                setStyle(s)
                setView('preview')
              }}
              title={`${STYLE_META[s].label} (${i + 1})`}
            >
              <Icon icon={icon} variant={s} size={36} color={ink} secondaryColor={accent} loop={s === 'animated' && !reduce} />
              <span>{STYLE_META[s].label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── output ── */}
      <aside className="lab-panel lab-right" aria-label="Checks and export">
        <Section
          title="Checks"
          aside={
            <span role="status" className={`lab-status ${errors ? 'bad' : issues.length ? 'warn' : 'ok'}`}>
              {errors ? `${errors} to fix` : issues.length ? 'Looks fine' : 'Ready'}
            </span>
          }
        >
          {issues.length ? (
            <ul className="lab-issues">
              {issues.map((it, k) => (
                <li key={k} className={it.level}>
                  <Glyph name={it.level === 'error' ? 'alert-triangle' : 'info'} size={14} />
                  <span>
                    {it.layer != null && (
                      <button type="button" className="link-btn" onClick={() => setSel(it.layer!)}>
                        Layer {it.layer + 1}
                      </button>
                    )}{' '}
                    {it.message}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="lab-ok">
              <Glyph name="check-circle" size={16} /> Passes every rule <code>bun run check</code> enforces.
            </p>
          )}
        </Section>

        <Section title="Actual size">
          <div className="ladder lab-ladder">
            {(['light', 'dark'] as const).map((t) => (
              <div key={t} className={`ladder-row ladder-${t}`}>
                {LADDER.map((px) => (
                  <span key={px} className="ladder-cell">
                    <Icon icon={icon} variant={view === 'preview' && style !== 'animated' ? style : 'outline'} size={px} color={PALETTE[t].ink} secondaryColor={PALETTE[t].accent} />
                    {t === 'light' && <small>{px}</small>}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Section>

        {lookalikes.length > 0 && (
          <Section title="Looks like" aside={<span className="muted lab-aside">nearest in the set</span>}>
            <div className="lab-alike">
              {lookalikes.map((i) => (
                <a key={i.name} href={href('icons', i.name)} title={i.name}>
                  <Icon icon={i} variant="outline" size={22} />
                  <span>{i.name}</span>
                </a>
              ))}
            </div>
          </Section>
        )}

        <Section title="Export">
          <div className="lab-export">
            <CopyButton className="btn primary" label="Copy icon source" text={() => iconSource(draft)} onCopied={() => toast('Copied the icon source — paste it into the category file')} />
            <CopyButton className="btn" label={`Copy ${STYLE_META[view === 'preview' ? style : 'outline'].label} SVG`} text={() => svgFor(view === 'preview' ? style : 'outline')} />
            <button
              type="button"
              className="btn"
              onClick={async () => {
                if (await copyText(shareUrl())) toast('Copied a link to this drawing', 'link')
              }}
            >
              <Glyph name="link" size={15} /> Share link
            </button>
            <a className="btn" href={requestUrl()} target="_blank" rel="noreferrer">
              <Glyph name="external-link" size={15} /> Propose it
            </a>
          </div>
          <Code code={iconSource(draft)} lang="ts" />
          <p className="muted lab-note">
            Paste into <code>packages/core/src/icons/{draft.category}.ts</code>, then run <code>bun run check &amp;&amp; bun test</code>.
          </p>
        </Section>
      </aside>

      <AnimatePresence>{importing != null && <ImportDialog initial={importing} onClose={() => setImporting(null)} onImport={doImport} />}</AnimatePresence>
    </div>
  )
}
