import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CATEGORIES, icons, STYLES, type IconDef } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { copyText, svgString } from '../lib/exporters'
import { playMotion } from '../lib/motion'
import { usePrefs } from '../lib/prefs'
import { href, navigate } from '../lib/router'
import { searchIcons } from '../lib/search'
import { useStudio } from '../lib/studio'
import { Glyph } from './ui'
import { ICON_REQUEST_URL } from '../lib/site'

type Item =
  | { kind: 'icon'; id: string; icon: IconDef }
  | { kind: 'action'; id: string; label: string; glyph: string; hint?: string; words: string; run: () => void }

/** Open the palette from anywhere: `openPalette()` or ⌘K. */
export const openPalette = (query = '') => window.dispatchEvent(new CustomEvent('manicule:palette', { detail: query }))

export function Palette() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [flash, setFlash] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const { prefs, accent, ink, theme, setTheme } = usePrefs()
  const studio = useStudio()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    const onOpen = (e: Event) => {
      setQ((e as CustomEvent<string>).detail ?? '')
      setActive(0)
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('manicule:palette', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('manicule:palette', onOpen)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    document.documentElement.classList.add('modal-open')
    requestAnimationFrame(() => inputRef.current?.select())
    return () => {
      document.documentElement.classList.remove('modal-open')
      prev?.focus?.()
    }
  }, [open])

  const close = () => setOpen(false)
  const go = (to: string) => {
    close()
    navigate(to)
  }

  const actions = useMemo<Item[]>(
    () => [
      { kind: 'action', id: 'a-icons', label: 'Browse all icons', glyph: 'grid', words: 'library browse icons all', run: () => go(href('icons')) },
      { kind: 'action', id: 'a-studio', label: 'Open Studio', glyph: 'sliders', hint: studio.selection.length ? `${studio.selection.length} selected` : undefined, words: 'studio editor customize export', run: () => go(href('studio')) },
      { kind: 'action', id: 'a-docs', label: 'Read the docs', glyph: 'book-open', words: 'docs documentation install react props', run: () => go(href('docs')) },
      { kind: 'action', id: 'a-home', label: 'Home', glyph: 'home', words: 'home landing start', run: () => go(href('home')) },
      { kind: 'action', id: 'a-theme', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, glyph: theme === 'dark' ? 'sun' : 'moon', words: 'theme dark light mode appearance', run: () => (setTheme(theme === 'dark' ? 'light' : 'dark'), close()) },
      { kind: 'action', id: 'a-install', label: 'Copy install command', glyph: 'terminal', hint: 'npm i @maniculeicons/react', words: 'install npm copy package react', run: () => void copyText('npm i @maniculeicons/react').then(() => (setFlash('Copied install command'), close())) },
      ...(studio.selection.length
        ? [{ kind: 'action' as const, id: 'a-clear', label: 'Clear Studio selection', glyph: 'trash', words: 'studio clear selection empty remove', run: () => (studio.clear(), close()) }]
        : []),
      ...(['outline', 'solid', 'duotone', 'glass'] as const).map((s) => ({
        kind: 'action' as const,
        id: `a-style-${s}`,
        label: `Browse in ${s}`,
        glyph: 'layers',
        words: `style ${s} variant browse`,
        run: () => go(`${href('icons')}?style=${s}`),
      })),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, studio.selection.length],
  )

  const items = useMemo<Item[]>(() => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean)
    const acts = words.length
      ? actions.filter((a) => a.kind === 'action' && words.every((w) => `${a.label} ${a.words}`.toLowerCase().includes(w)))
      : actions.slice(0, 5)
    const found = searchIcons(icons, q).slice(0, words.length ? 60 : 24)
    return [...acts, ...found.map((icon) => ({ kind: 'icon' as const, id: `i-${icon.name}`, icon }))]
  }, [q, actions])

  const cur = items[Math.min(active, items.length - 1)]
  const curIcon = cur?.kind === 'icon' ? cur.icon : undefined

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  useEffect(() => {
    if (curIcon) playMotion(previewRef.current?.querySelector('svg') ?? null, curIcon)
  }, [curIcon])

  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(null), 1600)
    return () => clearTimeout(t)
  }, [flash])

  const runIcon = (icon: IconDef, how: 'open' | 'studio' | 'copy') => {
    if (how === 'open') return go(`#/icons/${icon.name}`)
    if (how === 'studio') {
      const was = studio.has(icon.name)
      studio.toggle(icon.name)
      setFlash(was ? `Removed ${icon.name}` : `Added ${icon.name} to Studio`)
      return
    }
    void copyText(svgString(icon, prefs, accent)).then(() => setFlash(`Copied ${icon.name}.svg`))
  }

  const run = (item: Item | undefined, e?: { metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean }) => {
    if (!item) return
    if (item.kind === 'action') return item.run()
    runIcon(item.icon, e?.metaKey || e?.ctrlKey ? 'studio' : e?.shiftKey ? 'copy' : 'open')
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, items.length - 1))
    } else if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(cur, e)
    }
  }

  let lastGroup = ''
  const groupOf = (it: Item) => (it.kind === 'action' ? 'Go to' : 'Icons')

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div className="pal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} onMouseDown={close}>
            <motion.div
              className="pal"
              role="dialog"
              aria-modal="true"
              aria-label="Search icons and commands"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 520, damping: 38 }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <label className="pal-search">
                <Glyph name="search" size={18} />
                <input
                  ref={inputRef}
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value)
                    setActive(0)
                  }}
                  onKeyDown={onKeyDown}
                  placeholder={`Search ${icons.length} icons and commands`}
                  aria-label="Search"
                  aria-controls="pal-list"
                  aria-activedescendant={cur ? `pal-${cur.id}` : undefined}
                  role="combobox"
                  aria-expanded="true"
                  spellCheck={false}
                  autoComplete="off"
                />
                <kbd onClick={close}>esc</kbd>
              </label>

              <div className="pal-body">
                <div className="pal-list" id="pal-list" role="listbox" ref={listRef}>
                  {items.length === 0 && (
                    <div className="pal-empty">
                      <p>Nothing matches “{q}”</p>
                      <a href={ICON_REQUEST_URL} target="_blank" rel="noreferrer">
                        Request this icon
                      </a>
                    </div>
                  )}
                  {items.map((it, i) => {
                    const g = groupOf(it)
                    const head: ReactNode = g !== lastGroup ? <div className="pal-group">{g}</div> : null
                    lastGroup = g
                    const on = i === active
                    return (
                      <div key={it.id}>
                        {head}
                        <div
                          id={`pal-${it.id}`}
                          data-i={i}
                          role="option"
                          aria-selected={on}
                          className={`pal-row${on ? ' on' : ''}`}
                          onMouseMove={() => active !== i && setActive(i)}
                          onClick={(e) => run(it, e)}
                        >
                          {it.kind === 'icon' ? (
                            <>
                              <span className="pal-art">
                                <Icon icon={it.icon} variant={prefs.style} size={18} color={prefs.color ?? undefined} secondaryColor={prefs.secondary ?? accent} />
                              </span>
                              <span className="pal-label">{it.icon.name}</span>
                              <span className="pal-meta">{CATEGORIES[it.icon.category]}</span>
                              {studio.has(it.icon.name) && <span className="pal-dot" aria-label="In Studio" />}
                            </>
                          ) : (
                            <>
                              <span className="pal-art">
                                <Glyph name={it.glyph} size={16} />
                              </span>
                              <span className="pal-label">{it.label}</span>
                              {it.hint && <span className="pal-meta mono">{it.hint}</span>}
                            </>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="pal-preview" aria-hidden={!curIcon}>
                  {curIcon ? (
                    <>
                      <div className="pal-stage" ref={previewRef}>
                        <Icon key={curIcon.name} icon={curIcon} variant={prefs.style} size={88} color={prefs.color ?? ink} secondaryColor={prefs.secondary ?? accent} />
                      </div>
                      <div className="pal-name">
                        <b>{curIcon.name}</b>
                        <span>{CATEGORIES[curIcon.category]}</span>
                      </div>
                      <div className="pal-styles">
                        {STYLES.map((s) => (
                          <span key={s} title={s}>
                            <Icon icon={curIcon} variant={s} size={20} color={ink} secondaryColor={accent} loop={s === 'animated'} />
                          </span>
                        ))}
                      </div>
                      {curIcon.tags?.length ? <p className="pal-tags">{curIcon.tags.slice(0, 6).join(' · ')}</p> : null}
                    </>
                  ) : (
                    <div className="pal-hello">
                      <Glyph name="command" size={28} />
                      <p>Type to search. Every icon has a name and a few tags.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pal-foot">
                <span>
                  <kbd>↑</kbd>
                  <kbd>↓</kbd> move
                </span>
                <span>
                  <kbd>↵</kbd> open
                </span>
                <span>
                  <kbd>⌘</kbd>
                  <kbd>↵</kbd> add to Studio
                </span>
                <span>
                  <kbd>⇧</kbd>
                  <kbd>↵</kbd> copy SVG
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {flash && (
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 12, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 8, x: '-50%' }}>
            <Glyph name="check" size={15} />
            {flash}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
