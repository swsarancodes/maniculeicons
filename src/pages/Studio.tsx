import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { getIcon, icons as ALL, STYLES, STYLE_META, type IconStyle } from '@maniculeicons/icons'
import { Code, CopyButton, Glyph, RegMarks } from '../components/ui'
import { Render } from '../components/StudioRender'
import { StudioMockups } from '../components/StudioMockups'
import { isTyping, toast } from '../lib/events'
import { playMotion } from '../lib/motion'
import { href, navigate, setQuery } from '../lib/router'
import { searchIcons } from '../lib/search'
import {
  composeSvg,
  decodeShare,
  DEFAULT_LOOK,
  fileName,
  pngBlob,
  reactCode,
  saveBlob,
  spriteSvg,
  zip,
  type Look,
} from '../lib/look'
import { useStudio } from '../lib/studio'

const INKS = ['#1F1B16', '#E0482A', '#2F6BFF', '#1E9E6A', '#7A4DFF', '#D9A21B', '#EFE9DE']
const SECONDS = ['#E0482A', '#FF9F1C', '#2F6BFF', '#00B3A4', '#B04DFF', '#FF4D8D']
const PLATES = ['#F2EDE4', '#1F1B16', '#FFE8DF', '#E5EEFF', '#E3F4EC', '#FFFFFF']
const SIZES = [16, 20, 24, 32, 48, 64]

const STARTERS: { label: string; names: string[] }[] = [
  { label: 'App navigation', names: ['home', 'search', 'bell', 'user', 'settings', 'bookmark', 'heart', 'message-circle'] },
  { label: 'Media player', names: ['play', 'pause', 'skip-back', 'skip-forward', 'volume', 'shuffle', 'repeat', 'music'] },
  { label: 'Storefront', names: ['shopping-bag', 'shopping-cart', 'credit-card', 'tag', 'gift', 'truck', 'store', 'receipt'] },
]

type Bg = 'paper' | 'ink' | 'checker'

/** Relative luminance of a hex color, 0–1; unknown formats count as dark. */
function luminance(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return 0
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/* ── inspector controls ─────────────────────────────────────── */

function Row({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="st-row">
      <div className="st-row-label">
        <span>{label}</span>
        {hint && <span className="muted">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

function Slider({ value, min, max, step, onChange, unit }: { value: number; min: number; max: number; step: number; onChange: (v: number) => void; unit?: string }) {
  return (
    <div className="st-slider">
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
      <label className="st-num">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => e.target.value !== '' && onChange(Math.min(max, Math.max(min, +e.target.value)))}
        />
        {unit && <span>{unit}</span>}
      </label>
    </div>
  )
}

function ColorField({ value, onChange, swatches }: { value: string; onChange: (v: string) => void; swatches: string[] }) {
  return (
    <div className="st-color">
      <div className="st-swatches">
        {swatches.map((c) => (
          <button key={c} type="button" className={`sw${value.toLowerCase() === c.toLowerCase() ? ' on' : ''}`} style={{ background: c }} onClick={() => onChange(c)} aria-label={c} />
        ))}
      </div>
      <div className="st-hex">
        <label className="st-picker" style={{ background: value }}>
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Pick a color" />
        </label>
        <input
          key={value}
          className="st-hex-input"
          defaultValue={value}
          spellCheck={false}
          aria-label="Hex color"
          onChange={(e) => /^#[0-9a-f]{6}$/i.test(e.target.value) && onChange(e.target.value)}
        />
      </div>
    </div>
  )
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={`st-switch${on ? ' on' : ''}`} onClick={() => onChange(!on)}>
      <span className="knob" />
      <span className="sr">{label}</span>
    </button>
  )
}

function Seg<T extends string | number>({ value, options, onChange, render }: { value: T; options: readonly T[]; onChange: (v: T) => void; render?: (v: T) => ReactNode }) {
  return (
    <div className="st-seg">
      {options.map((o) => (
        <button key={String(o)} type="button" className={o === value ? 'on' : ''} onClick={() => onChange(o)}>
          {render ? render(o) : String(o)}
        </button>
      ))}
    </div>
  )
}

/* ── panels ─────────────────────────────────────────────────── */

function AddSearch({ onAdd }: { onAdd: (name: string) => void }) {
  const [q, setQ] = useState('')
  const { has } = useStudio()
  const results = useMemo(() => (q.trim() ? searchIcons(ALL, q).slice(0, 24) : []), [q])
  return (
    <div className="st-add">
      <label className="search">
        <Glyph name="plus" size={16} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Add icons" aria-label="Add icons" />
      </label>
      {results.length > 0 && (
        <div className="st-results">
          {results.map((i) => (
            <button
              key={i.name}
              type="button"
              className={has(i.name) ? 'in' : ''}
              title={i.name}
              onClick={() => {
                onAdd(i.name)
              }}
            >
              <Render icon={i} look={{ ...DEFAULT_LOOK, style: 'outline', color: 'currentColor' } as Look} size={20} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Empty() {
  const { add } = useStudio()
  return (
    <div className="st-empty">
      <RegMarks />
      <h1>Studio</h1>
      <p>
        Pick icons in the library, then style the whole set here — color, stroke, background plate and motion — and export it as SVG, PNG,
        a sprite or React code.
      </p>
      <div className="actions">
        <a className="btn primary" href={href('icons')}>
          Pick icons
        </a>
      </div>
      <div className="st-starters">
        <span className="muted">Or start from a set</span>
        {STARTERS.map((s) => (
          <button key={s.label} type="button" className="st-starter" onClick={() => add(...s.names)}>
            <span className="st-starter-icons">
              {s.names.slice(0, 4).map((n) => (
                <Render key={n} icon={getIcon(n)!} look={{ ...DEFAULT_LOOK, style: 'duotone', color: 'currentColor' } as Look} size={20} />
              ))}
            </span>
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function Studio({ focus: focusParam, query }: { focus?: string; query: URLSearchParams }) {
  const st = useStudio()
  const share = query.get('share')
  const loaded = useRef<string | null>(null)
  useEffect(() => {
    if (!share || loaded.current === share) return
    loaded.current = share
    const next = decodeShare(share)
    if (next) st.replace(next)
    setQuery({ share: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [share])
  const { icons, look, overrides, lookFor, setLook, setOverride, remove, add } = st
  const [scope, setScope] = useState<'set' | 'icon'>('set')
  // Start on the backdrop that contrasts the ink: light ink → ink stage, dark ink → paper.
  const [bg, setBg] = useState<Bg>(() => (luminance(look.color) > 0.45 ? 'ink' : 'paper'))
  const [keylines, setKeylines] = useState(true)
  const [view, setView] = useState<'specimen' | 'mockup'>(() => {
    try {
      return localStorage.getItem('manicule-studio-view') === 'mockup' ? 'mockup' : 'specimen'
    } catch {
      return 'specimen'
    }
  })
  const pickView = (v: 'specimen' | 'mockup') => {
    setView(v)
    try {
      localStorage.setItem('manicule-studio-view', v)
    } catch {
      /* ignore */
    }
  }
  const [format, setFormat] = useState<'svg' | 'png' | 'jsx'>('svg')
  const [scale, setScale] = useState(2)
  const [busy, setBusy] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)

  const focusName = focusParam && st.has(focusParam) ? focusParam : icons[0]?.name
  const focused = focusName ? getIcon(focusName) : undefined
  const setFocus = (n: string) => navigate(`#/studio/${n}`, true)

  const eff = focused ? lookFor(focused.name) : look
  const shown = scope === 'icon' && focused ? eff : look
  const edit = (p: Partial<Look>) => (scope === 'icon' && focused ? setOverride(focused.name, p) : setLook(p))
  const hasOverride = (n: string) => Boolean(overrides[n] && Object.keys(overrides[n]).length)

  const playAll = () => {
    if (focused) playMotion(stage.current?.querySelector('.st-art svg'), focused)
    strip.current?.querySelectorAll<HTMLElement>('[data-name]').forEach((el, i) =>
      setTimeout(() => playMotion(el.querySelector('svg'), getIcon(el.dataset.name!)!), i * 60),
    )
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || document.documentElement.classList.contains('modal-open')) return
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'z' || e.key.toLowerCase() === 'y')) {
        e.preventDefault()
        if (e.key.toLowerCase() === 'y' || e.shiftKey) st.redo()
        else st.undo()
        return
      }
      if (!focused) return
      if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        pickView(view === 'mockup' ? 'specimen' : 'mockup')
        return
      }
      const i = icons.findIndex((x) => x.name === focused.name)
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = icons[(i + (e.key === 'ArrowRight' ? 1 : -1) + icons.length) % icons.length]
        if (n) setFocus(n.name)
      }
      if (e.key === 'Backspace' || e.key === 'Delete') {
        remove(focused.name)
        const n = icons[i + 1] ?? icons[i - 1]
        if (n && n.name !== focused.name) setFocus(n.name)
      }
      if (e.key === ' ') {
        e.preventDefault()
        playAll()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Play the focused icon's motion when it changes or its look does.
  useEffect(() => {
    if (focused) requestAnimationFrame(() => playMotion(stage.current?.querySelector('.st-art svg'), focused))
  }, [focused?.name, eff.style]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!icons.length || !focused) {
    return (
      <div className="studio studio-empty">
        <Empty />
      </div>
    )
  }

  const exportOne = async () => {
    if (format === 'svg') saveBlob(new Blob([composeSvg(focused, eff)], { type: 'image/svg+xml' }), fileName(focused, eff, 'svg'))
    if (format === 'png') saveBlob(await pngBlob(focused, eff, scale), fileName(focused, eff, 'png', scale))
    if (format === 'jsx') saveBlob(new Blob([reactCode([focused], eff, {})], { type: 'text/plain' }), `${focused.name}.tsx`)
  }
  const exportAll = async () => {
    setBusy(true)
    try {
      const files: { name: string; data: Blob | string }[] = []
      for (const icon of icons) {
        const l = lookFor(icon.name)
        if (format === 'png') files.push({ name: fileName(icon, l, 'png', scale), data: await pngBlob(icon, l, scale) })
        else files.push({ name: fileName(icon, l, 'svg'), data: composeSvg(icon, l) })
      }
      if (format !== 'png') files.push({ name: 'sprite.svg', data: spriteSvg(icons, lookFor) })
      if (format === 'jsx') files.push({ name: 'Icons.tsx', data: reactCode(icons, look, overrides) })
      saveBlob(await zip(files), `manicule-${icons.length}-icons.zip`)
    } finally {
      setBusy(false)
    }
  }
  const copyValue = () => (format === 'jsx' ? reactCode([focused], eff, {}) : composeSvg(focused, eff))

  const tinted = shown.style === 'duotone' || shown.style === 'bulk'
  const twoTone = shown.style === 'gradient' || shown.style === 'glass'

  return (
    <div className="studio">
      {/* ── left: the set ── */}
      <aside className="st-panel st-left" aria-label="Selection">
        <div className="st-panel-head">
          <span>Selection</span>
          <span className="muted">{icons.length}</span>
        </div>
        <AddSearch
          onAdd={(n) => {
            add(n)
            setFocus(n)
          }}
        />
        <ul className="st-list">
          <AnimatePresence initial={false}>
            {icons.map((icon) => (
              <motion.li
                key={icon.name}
                layout
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              >
                <button type="button" className={`st-item${icon.name === focused.name ? ' on' : ''}`} onClick={() => setFocus(icon.name)}>
                  <Render icon={icon} look={{ ...lookFor(icon.name), bg: false, color: 'currentColor', style: lookFor(icon.name).style === 'animated' ? 'outline' : lookFor(icon.name).style }} size={18} />
                  <span className="st-item-name">{icon.name}</span>
                  {hasOverride(icon.name) && <span className="st-dot" title="Has its own settings" />}
                </button>
                <button type="button" className="st-remove" onClick={() => remove(icon.name)} aria-label={`Remove ${icon.name}`}>
                  <Glyph name="x" size={14} />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <div className="st-left-foot">
          <a className="btn ghost sm" href={href('icons')}>
            <Glyph name="grid" size={15} /> Library
          </a>
          <button type="button" className="btn ghost sm" onClick={st.clear}>
            Clear
          </button>
        </div>
      </aside>

      {/* ── centre: canvas ── */}
      <section className="st-canvas" aria-label="Canvas">
        <div className="st-toolbar">
          <Seg
            value={view}
            options={['specimen', 'mockup'] as const}
            onChange={pickView}
            render={(v) => (
              <>
                <Glyph name={v === 'specimen' ? 'aperture' : 'layout'} size={14} /> {v === 'specimen' ? 'Specimen' : 'Mockup'}
              </>
            )}
          />
          <Seg value={bg} options={['paper', 'ink', 'checker'] as const} onChange={setBg} render={(v) => v[0].toUpperCase() + v.slice(1)} />
          {view === 'specimen' && (
            <button type="button" className={`chip${keylines ? ' on' : ''}`} onClick={() => setKeylines(!keylines)}>
              <Glyph name="grid" size={14} /> Keylines
            </button>
          )}
          <div className="st-history" role="group" aria-label="History">
            <button type="button" className="icon-btn" onClick={st.undo} disabled={!st.canUndo} aria-label="Undo" title="Undo (⌘Z)">
              <Glyph name="undo" size={16} />
            </button>
            <button type="button" className="icon-btn" onClick={st.redo} disabled={!st.canRedo} aria-label="Redo" title="Redo (⌘⇧Z)">
              <Glyph name="redo" size={16} />
            </button>
          </div>
          <span className="st-toolbar-gap" />
          <span className="muted st-kbd-hint">
            <kbd>←</kbd>
            <kbd>→</kbd> switch · <kbd>Space</kbd> play · <kbd>M</kbd> view
          </span>
          <button type="button" className="btn sm" onClick={playAll}>
            <Glyph name="play" size={14} /> Play
          </button>
          <CopyButton text={st.shareUrl} label="Share link" className="btn sm" onCopied={() => toast('Share link copied — it holds the whole set', 'link')} />
        </div>

        {view === 'mockup' ? (
          <div className={`st-mockups bg-${bg}`}>
            <StudioMockups icons={icons} lookFor={lookFor} theme={bg === 'ink' ? 'dark' : 'light'} onPick={setFocus} focused={focused.name} />
          </div>
        ) : (
        <>
        <div ref={stage} className={`st-stage bg-${bg}`} onPointerEnter={() => playMotion(stage.current?.querySelector('.st-art svg'), focused)}>
          <motion.div key={focused.name} className="st-art" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 32 }}>
            <RegMarks />
            {keylines && (
              <svg
                className="keylines"
                viewBox={eff.bg ? `${-eff.padding} ${-eff.padding} ${24 + eff.padding * 2} ${24 + eff.padding * 2}` : '0 0 24 24'}
                aria-hidden="true"
              >
                {Array.from({ length: 25 }, (_, i) => (
                  <g key={i}>
                    <line x1={i} y1={0} x2={i} y2={24} />
                    <line x1={0} y1={i} x2={24} y2={i} />
                  </g>
                ))}
                <rect x={2} y={2} width={20} height={20} className="live" />
              </svg>
            )}
            <Render icon={focused} look={eff} size={280} className="st-art-icon" />
          </motion.div>
          <div className="st-caption">
            <span>{focused.name}</span>
            <span className="muted">
              {STYLE_META[eff.style].label} · {eff.size}px · {eff.strokeWidth}
              {eff.absoluteStroke ? 'px' : ''} stroke
            </span>
          </div>
          <div className="st-ladder" aria-label="Actual sizes">
            {SIZES.map((s) => (
              <span key={s} className="st-rung">
                <Render icon={focused} look={eff} size={s} />
                <span className="muted">{s}</span>
              </span>
            ))}
          </div>
        </div>

        <div ref={strip} className={`st-strip bg-${bg}`} aria-label="All selected icons">
          {icons.map((icon) => (
            <button
              key={icon.name}
              type="button"
              data-name={icon.name}
              className={`st-cell${icon.name === focused.name ? ' on' : ''}`}
              onClick={() => setFocus(icon.name)}
              onPointerEnter={(e) => playMotion(e.currentTarget.querySelector('svg'), icon)}
              title={icon.name}
            >
              <Render icon={icon} look={lookFor(icon.name)} size={Math.min(56, Math.max(28, lookFor(icon.name).size))} />
              {hasOverride(icon.name) && <span className="st-dot" />}
            </button>
          ))}
        </div>
        </>
        )}
      </section>

      {/* ── right: inspector ── */}
      <aside className="st-panel st-inspector" aria-label="Inspector">
        <div className="st-scope">
          <Seg value={scope} options={['set', 'icon'] as const} onChange={setScope} render={(v) => (v === 'set' ? `All ${icons.length}` : focused.name)} />
          {scope === 'icon' && hasOverride(focused.name) && (
            <button type="button" className="btn ghost sm" onClick={() => setOverride(focused.name, null)}>
              Reset
            </button>
          )}
        </div>
        <p className="st-scope-hint muted">{scope === 'set' ? 'Changes apply to every selected icon.' : `Changes apply to ${focused.name} only.`}</p>

        <section className="st-group">
          <h3>Style</h3>
          <div className="st-styles">
            {STYLES.map((s) => (
              <button key={s} type="button" className={s === shown.style ? 'on' : ''} onClick={() => edit({ style: s as IconStyle })} title={STYLE_META[s].blurb}>
                <Render icon={focused} look={{ ...shown, style: s === 'animated' ? 'outline' : s, bg: false, size: 24 }} size={22} />
                <span>{STYLE_META[s].label}</span>
              </button>
            ))}
          </div>
          <p className="muted st-blurb">{STYLE_META[shown.style].blurb}</p>
        </section>

        <section className="st-group">
          <h3>Geometry</h3>
          <Row label="Size">
            <Seg value={shown.size} options={SIZES} onChange={(v) => edit({ size: v })} />
            <Slider value={shown.size} min={12} max={256} step={1} unit="px" onChange={(v) => edit({ size: v })} />
          </Row>
          <Row label="Stroke">
            <Slider value={shown.strokeWidth} min={0.75} max={3} step={0.25} onChange={(v) => edit({ strokeWidth: v })} />
          </Row>
          <Row label="Absolute stroke" hint="keeps the stroke in px at any size">
            <Switch on={shown.absoluteStroke} onChange={(v) => edit({ absoluteStroke: v })} label="Absolute stroke" />
          </Row>
        </section>

        <section className="st-group">
          <h3>Color</h3>
          <Row label="Ink">
            <ColorField value={shown.color} onChange={(v) => edit({ color: v })} swatches={INKS} />
          </Row>
          {twoTone && (
            <Row label="Second color" hint="gradient start">
              <ColorField value={shown.secondary} onChange={(v) => edit({ secondary: v })} swatches={SECONDS} />
            </Row>
          )}
          {tinted && (
            <Row label="Tint">
              <Slider value={Math.round(shown.tint * 100)} min={10} max={90} step={5} unit="%" onChange={(v) => edit({ tint: v / 100 })} />
            </Row>
          )}
        </section>

        <section className="st-group">
          <div className="st-group-head">
            <h3>Plate</h3>
            <Switch on={shown.bg} onChange={(v) => edit({ bg: v })} label="Background plate" />
          </div>
          {shown.bg ? (
            <>
              <Row label="Fill">
                <ColorField value={shown.bgColor} onChange={(v) => edit({ bgColor: v })} swatches={PLATES} />
              </Row>
              <Row label="Radius">
                <Slider value={shown.radius} min={0} max={50} step={1} unit="%" onChange={(v) => edit({ radius: v })} />
              </Row>
              <Row label="Padding">
                <Slider value={shown.padding} min={0} max={10} step={0.5} onChange={(v) => edit({ padding: v })} />
              </Row>
            </>
          ) : (
            <p className="muted st-blurb">A filled tile behind the icon, for app icons and avatars.</p>
          )}
        </section>

        {shown.style === 'animated' && (
          <section className="st-group">
            <h3>Motion</h3>
            <Row label="Draw speed">
              <Slider value={shown.duration} min={0.3} max={2.5} step={0.1} unit="s" onChange={(v) => edit({ duration: v })} />
            </Row>
            <Row label="Loop">
              <Switch on={shown.loop} onChange={(v) => edit({ loop: v })} label="Loop" />
            </Row>
          </section>
        )}

        <section className="st-group st-export">
          <h3>Export</h3>
          <Seg value={format} options={['svg', 'png', 'jsx'] as const} onChange={setFormat} render={(v) => v.toUpperCase()} />
          {format === 'png' && <Seg value={scale} options={[1, 2, 4] as const} onChange={(v) => setScale(v)} render={(v) => `${v}× · ${eff.size * v}px`} />}
          <div className="st-export-row">
            {format !== 'png' && <CopyButton className="btn" label="Copy" text={copyValue} />}
            <button type="button" className="btn" onClick={exportOne}>
              <Glyph name="download" size={15} /> {focused.name}.{format === 'jsx' ? 'tsx' : format}
            </button>
          </div>
          <button type="button" className="btn primary st-export-all" onClick={exportAll} disabled={busy}>
            <Glyph name="archive" size={15} /> {busy ? 'Packing…' : `Download all ${icons.length} · .zip`}
          </button>
          <p className="muted st-blurb">
            {format === 'png' ? 'PNGs of every icon at the chosen scale.' : 'Every icon as its own file, plus a sprite.svg'}
            {format === 'jsx' ? ' and Icons.tsx.' : format === 'svg' ? '.' : ''}
          </p>
        </section>

        <section className="st-group">
          <h3>React</h3>
          <Code code={reactCode(icons, look, overrides)} lang="tsx" />
        </section>
      </aside>
    </div>
  )
}
