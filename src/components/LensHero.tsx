import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion, useAnimationFrame, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react'
import gsap from 'gsap'
import { icons, STYLES, STYLE_META, type IconDef, type IconStyle } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { usePrefs } from '../lib/prefs'
import { href } from '../lib/router'
import { playMotion } from '../lib/motion'
import { CopyButton } from './ui'

/** Icons worth looking at through a loupe: anything with a filled part. */
const FIELD: IconDef[] = (() => {
  const solid = icons.filter((i) => i.layers.some((l) => l.role === 'accent') && i.name !== 'manicule')
  // Deterministic shuffle so the field is the same on every visit.
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  return [...solid].sort(() => rnd() - 0.5)
})()

const LENS_STYLES = STYLES.filter((s) => s !== 'outline' && s !== 'animated')
const MAG = 1.14

function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

export function LensHero() {
  const { ink, accent } = usePrefs()
  const root = useRef<HTMLElement>(null)
  const baseRef = useRef<HTMLDivElement>(null)
  const lensCells = useRef<(HTMLSpanElement | null)[]>([])
  const { w, h } = useSize(root)
  const narrow = w > 0 && w < 860
  const cell = narrow ? 64 : 84
  const R = narrow ? 84 : 128

  const cols = Math.max(1, Math.ceil(w / cell) + 1)
  const rows = Math.max(1, Math.ceil(h / cell) + 1)
  const offX = (w - cols * cell) / 2
  const offY = (h - rows * cell) / 2
  const cells = useMemo(() => Array.from({ length: cols * rows }, (_, i) => FIELD[i % FIELD.length]), [cols, rows])

  const [style, setStyle] = useState<IconStyle>('glass')
  const [auto, setAuto] = useState(true)
  const [ready, setReady] = useState(false)

  // Lens position: raw pointer → spring. When the pointer is away, it wanders.
  const mx = useMotionValue(-999)
  const my = useMotionValue(-999)
  const sx = useSpring(mx, { stiffness: 260, damping: 28, mass: 0.7 })
  const sy = useSpring(my, { stiffness: 260, damping: 28, mass: 0.7 })
  const r = useSpring(0, { stiffness: 180, damping: 20 })
  const pointer = useRef(false)
  const last = useRef(-1)

  const clip = useMotionTemplate`circle(${r}px at ${sx}px ${sy}px)`
  const origin = useMotionTemplate`${sx}px ${sy}px`
  const ringX = useTransform(sx, (v) => v - R)
  const ringY = useTransform(sy, (v) => v - R)
  const ringScale = useTransform(r, (v) => v / R)
  // Fade the loupe as it nears the headline — that zone is kept calm.
  const ringOpacity = useTransform(sx, (v) => (narrow ? 1 : Math.min(1, Math.max(0, (v - w * 0.34) / (w * 0.12)))))

  useAnimationFrame((t) => {
    if (!w || !h) return
    if (!pointer.current && ready) {
      const k = t / 1000
      mx.set(w * (narrow ? 0.5 + 0.3 * Math.sin(k * 0.45) : 0.7 + 0.18 * Math.sin(k * 0.38)))
      my.set(h * (narrow ? 0.72 + 0.12 * Math.sin(k * 0.6 + 1) : 0.5 + 0.26 * Math.sin(k * 0.52 + 1.2)))
    }
    // Wake the icon under the loupe's centre.
    const c = Math.floor((sx.get() - offX) / cell)
    const rr = Math.floor((sy.get() - offY) / cell)
    const i = c >= 0 && c < cols && rr >= 0 && rr < rows ? rr * cols + c : -1
    if (i !== last.current) {
      last.current = i
      const el = lensCells.current[i]
      if (el && ready) playMotion(el.querySelector('svg'), cells[i])
    }
  })

  // Cycle the loupe's style until someone picks one.
  useEffect(() => {
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setStyle((s) => LENS_STYLES[(LENS_STYLES.indexOf(s as never) + 1) % LENS_STYLES.length]), 2600)
    return () => clearInterval(id)
  }, [auto])

  // Intro: the field draws itself from the right, then the loupe opens.
  useEffect(() => {
    const el = baseRef.current
    if (!el || !w || ready) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Each cell draws after a delay set by its distance from the loupe's start.
    const cellsEls = Array.from(el.children) as HTMLElement[]
    const ox = w * 0.85
    const oy = h * 0.5
    const far = Math.hypot(w, h)
    const tweens = reduce
      ? []
      : cellsEls.map((c) => {
          const d = Math.hypot(c.offsetLeft + offX + cell / 2 - ox, c.offsetTop + offY + cell / 2 - oy) / far
          return gsap.fromTo(
            c.querySelectorAll('[data-l]'),
            { drawSVG: '0%' },
            { drawSVG: '100%', duration: 0.9, delay: d * 1.2, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' },
          )
        })
    const ctx = { revert: () => tweens.forEach((t) => t.progress(1).kill()) }
    const t = setTimeout(() => {
      setReady(true)
      r.set(R)
    }, reduce ? 0 : 700)
    // Animation frames can stall (background tabs, throttled webviews); never leave the field undrawn.
    const failsafe = setTimeout(ctx.revert, 2600)
    return () => {
      clearTimeout(t)
      clearTimeout(failsafe)
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w > 0])

  useEffect(() => {
    if (ready) r.set(R)
  }, [R, ready, r])

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const b = root.current!.getBoundingClientRect()
    pointer.current = true
    mx.set(e.clientX - b.left)
    my.set(e.clientY - b.top)
  }

  const pick = (s: IconStyle) => {
    setAuto(false)
    setStyle(s)
    r.set(R * 0.82)
    setTimeout(() => r.set(R), 90)
  }

  const grid = { gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gridAutoRows: `${cell}px`, left: offX, top: offY }
  const iconSize = narrow ? 26 : 30

  return (
    <section ref={root} className="lens-hero" onPointerMove={move} onPointerLeave={() => (pointer.current = false)}>
      <div ref={baseRef} className="field field-base" style={grid} aria-hidden="true">
        {cells.map((icon, i) => (
          <span key={i} className="cell">
            <Icon icon={icon} size={iconSize} strokeWidth={1.5} />
          </span>
        ))}
      </div>

      <motion.div className="lens-clip" style={{ clipPath: clip }} aria-hidden="true">
        <motion.div className="field field-lens" style={{ ...grid, scale: MAG, transformOrigin: origin }}>
          {cells.map((icon, i) => (
            <span key={i} className="cell" ref={(el) => void (lensCells.current[i] = el)}>
              <Icon icon={icon} variant={style} size={iconSize} strokeWidth={1.75} color={ink} secondaryColor={accent} />
            </span>
          ))}
        </motion.div>
      </motion.div>

      <motion.div className="loupe" style={{ x: ringX, y: ringY, width: R * 2, height: R * 2, scale: ringScale, opacity: ringOpacity }} aria-hidden="true">
        <svg className="loupe-marks" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="49.6" />
          <path d="M50 -6v8M50 98v8M-6 50h8M98 50h8" />
        </svg>
        <span className="loupe-label">{STYLE_META[style].label}</span>
      </motion.div>

      <div className="lens-copy">
        <h1>
          {['Icons drawn once,', 'rendered seven ways'].map((line, i) => (
            <span key={i} className="line">
              <motion.span
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.15 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          <p className="lede">
            An open-source set of {icons.length} icons, drawn once on a 24px grid and rendered as outline, solid, duotone, bulk, gradient, glass
            or animated. For React or plain SVG, free under MIT.
          </p>
          <div className="actions">
            <a className="btn primary lg" href={href('icons')}>
              Browse icons
            </a>
            <div className="install">
              <code>npm i @maniculeicons/react</code>
              <CopyButton text="npm i @maniculeicons/react" label="Copy" />
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="lens-styles"
        role="radiogroup"
        aria-label="Loupe style"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
      >
        <span className="lens-hint">{narrow ? 'Loupe' : 'Move to inspect'}</span>
        {LENS_STYLES.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={s === style} className={s === style ? 'on' : ''} onClick={() => pick(s)}>
            {s === style && <motion.span layoutId="lens-pill" className="pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
            <span className="t">{STYLE_META[s].label}</span>
          </button>
        ))}
      </motion.div>
    </section>
  )
}
