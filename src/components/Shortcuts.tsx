import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { isTyping } from '../lib/events'
import { Glyph } from './ui'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const MOD = isMac ? '⌘' : 'Ctrl'

const GROUPS: { title: string; glyph: string; keys: [string[], string][] }[] = [
  {
    title: 'Anywhere',
    glyph: 'command',
    keys: [
      [[MOD, 'K'], 'Search icons and commands'],
      [['?'], 'Show this sheet'],
      [['Esc'], 'Close a panel or dialog'],
    ],
  },
  {
    title: 'Library',
    glyph: 'grid',
    keys: [
      [['/'], 'Focus the search field'],
      [['D'], 'Draw to search'],
      [['←', '→', '↑', '↓'], 'Move across the grid'],
      [['↵'], 'Open the focused icon'],
      [['C'], 'Copy the focused icon as SVG'],
      [['S'], 'Add to or remove from Studio'],
      [['F'], 'Star or unstar'],
      [[MOD, 'click'], 'Collect without opening'],
    ],
  },
  {
    title: 'Icon panel',
    glyph: 'sidebar',
    keys: [
      [['←', '→'], 'Previous or next icon'],
      [['1', '…', '7'], 'Switch style'],
      [['Esc'], 'Close the panel'],
    ],
  },
  {
    title: 'Studio',
    glyph: 'sliders',
    keys: [
      [['←', '→'], 'Previous or next icon'],
      [['Space'], 'Play the motion'],
      [['M'], 'Specimen or mockup view'],
      [['⌫'], 'Remove the focused icon'],
      [[MOD, 'Z'], 'Undo'],
      [[MOD, '⇧', 'Z'], 'Redo'],
    ],
  },
  {
    title: 'Lab',
    glyph: 'pen-tool',
    keys: [
      [['drag'], 'Move a shape; drag a handle to reshape'],
      [['⌥', 'drag'], 'Move without snapping'],
      [['←', '→', '↑', '↓'], 'Nudge the selected layer (⇧ for 1)'],
      [['R'], 'Cycle the selected layer’s role'],
      [['[', ']'], 'Move the layer up or down the list'],
      [['⌫'], 'Delete the selected layer'],
      [[MOD, 'D'], 'Duplicate the selected layer'],
      [['V'], 'Anatomy or style preview'],
      [['1', '…', '7'], 'Preview a style'],
      [['G'], 'Toggle the grid'],
      [[MOD, 'V'], 'Paste SVG to import it'],
      [[MOD, 'Z'], 'Undo'],
    ],
  },
  {
    title: 'Palette',
    glyph: 'search',
    keys: [
      [['↵'], 'Open the icon'],
      [[MOD, '↵'], 'Add to Studio'],
      [['⇧', '↵'], 'Copy SVG'],
      [['⌥', '↵'], 'Star'],
    ],
  },
]

/** Every shortcut on one sheet. Opens with `?` or `openShortcuts()`. */
export function Shortcuts() {
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?' && !isTyping(e) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === 'Escape') setOpen(false)
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('manicule:shortcuts', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('manicule:shortcuts', onOpen)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    document.documentElement.classList.add('modal-open')
    requestAnimationFrame(() => closeRef.current?.focus())
    return () => {
      document.documentElement.classList.remove('modal-open')
      prev?.focus?.()
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="pal-scrim keys-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} onMouseDown={() => setOpen(false)}>
          <motion.div
            className="keys"
            role="dialog"
            aria-modal="true"
            aria-labelledby="keys-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 520, damping: 38 }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="keys-head">
              <h2 id="keys-title">Keyboard shortcuts</h2>
              <button ref={closeRef} type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
                <Glyph name="x" />
              </button>
            </div>
            <div className="keys-grid">
              {GROUPS.map((g) => (
                <section key={g.title} className="keys-group">
                  <h3>
                    <Glyph name={g.glyph} size={15} />
                    {g.title}
                  </h3>
                  <dl>
                    {g.keys.map(([ks, what]) => (
                      <div key={what} className="keys-row">
                        <dt>{what}</dt>
                        <dd>
                          {ks.map((k, i) => (
                            <kbd key={i}>{k}</kbd>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
