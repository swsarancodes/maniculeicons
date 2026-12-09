import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import type { Pt } from '../lib/pathdata'
import { Glyph } from './ui'

/**
 * A small pad to draw the shape you're after. Reports the strokes as you draw,
 * so the library can rank icons by likeness live.
 */
export function SketchPad({ strokes, onChange, onClose }: { strokes: Pt[][]; onChange: (s: Pt[][]) => void; onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const live = useRef<Pt[] | null>(null)
  /** the strokes before the one being drawn; the parent's list already holds the live one mid-stroke */
  const base = useRef<Pt[][]>([])
  const frame = useRef(0)

  // repaint whenever the strokes change (or the pad resizes with the theme)
  const paint = (all: Pt[][]) => {
    const c = ref.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    const { width, height } = c.getBoundingClientRect()
    if (c.width !== Math.round(width * dpr)) {
      c.width = Math.round(width * dpr)
      c.height = Math.round(height * dpr)
    }
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, width, height)
    g.strokeStyle = getComputedStyle(c).color
    g.lineWidth = 3.5
    g.lineCap = 'round'
    g.lineJoin = 'round'
    for (const s of all) {
      g.beginPath()
      s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
      if (s.length === 1) g.lineTo(s[0][0] + 0.1, s[0][1])
      g.stroke()
    }
  }
  useEffect(() => paint(strokes))

  const at = (e: React.PointerEvent): Pt => {
    const r = ref.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const push = () => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => live.current && onChange([...base.current, [...live.current]]))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && strokes.length) {
        e.preventDefault()
        e.stopPropagation()
        onChange(strokes.slice(0, -1))
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [strokes, onChange])

  return (
    <motion.div
      className="sketch"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16 }}
    >
      <div className="sketch-pad">
        <canvas
          ref={ref}
          aria-label="Sketch pad: draw the shape of the icon you want"
          onPointerDown={(e) => {
            try {
              e.currentTarget.setPointerCapture(e.pointerId)
            } catch {
              /* synthetic or already-released pointer */
            }
            base.current = strokes
            live.current = [at(e)]
            paint([...strokes, live.current])
          }}
          onPointerMove={(e) => {
            if (!live.current) return
            live.current.push(at(e))
            paint([...base.current, live.current])
            push()
          }}
          onPointerUp={() => {
            if (!live.current) return
            cancelAnimationFrame(frame.current)
            onChange([...base.current, live.current])
            live.current = null
          }}
          onPointerCancel={() => {
            cancelAnimationFrame(frame.current)
            live.current = null
            onChange(base.current)
          }}
        />
        {!strokes.length && (
          <span className="sketch-hint" aria-hidden="true">
            Draw here
          </span>
        )}
      </div>
      <div className="sketch-side">
        <h2>Draw to search</h2>
        <p className="muted">Sketch the shape you have in mind — a bell, a heart, an arrow. The grid ranks icons by likeness as you draw — or type a name in Search above.</p>
        <div className="sketch-actions">
          <button type="button" className="btn sm" onClick={() => onChange(strokes.slice(0, -1))} disabled={!strokes.length}>
            <Glyph name="undo" size={14} /> Undo
          </button>
          <button type="button" className="btn sm" onClick={() => onChange([])} disabled={!strokes.length}>
            <Glyph name="eraser" size={14} /> Clear
          </button>
          <button type="button" className="btn ghost sm" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </motion.div>
  )
}
