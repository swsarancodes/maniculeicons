import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { getIcon, STYLES, STYLE_META, type IconDef, type LayerRole } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { usePrefs } from '../lib/prefs'
import { RegMarks } from './ui'

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin)

const ICON = 'calendar'
/** Bottom to top, the order they're printed. */
const PLATES: LayerRole[] = ['base', 'cut', 'accent', 'line']
const STEPS = ['Draw', 'Separate', 'Render'] as const
const CAPTIONS = [
  'Every icon starts as plain geometry on a 24px grid, with a 2px margin and round 2px strokes.',
  'Each shape gets a role: base is the silhouette, accent the highlight, cut a detail punched out, line an open stroke.',
  'The renderer reads those roles to build every style. No redrawing, no per-style files, no drift between them.',
]
const CYCLE = STYLES.filter((s) => s !== 'animated')

const roleOf = (l: IconDef['layers'][number]): LayerRole => l.role ?? ('line' in l || 'poly' in l ? 'line' : 'base')

export function Anatomy() {
  const { ink, accent } = usePrefs()
  const section = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const [styleIdx, setStyleIdx] = useState(0)
  const icon = getIcon(ICON)!

  useEffect(() => {
    const el = section.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const plates = gsap.utils.toArray<HTMLElement>('.plate')
      const small = innerWidth < 860
      const strokes = el.querySelectorAll('.plate [data-l]')
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          onUpdate: (st) => {
            const p = st.progress * 10
            setStep(p < 2.2 ? 0 : p < 6.8 ? 1 : 2)
            setStyleIdx(p < 7.4 ? 0 : Math.min(CYCLE.length - 1, Math.floor(((p - 7.4) / 2.5) * CYCLE.length)))
          },
        },
      })
      tl.fromTo(strokes, { drawSVG: '0%' }, { drawSVG: '100%', duration: 2, stagger: 0.12 }, 0)
        .to('.plates', { rotationX: 56, rotationZ: -38, scale: small ? 0.56 : 0.8, duration: 2.5 }, 2)
        .to(plates, { z: (i) => (i - (plates.length - 1) / 2) * (small ? 64 : 96), duration: 2.5 }, 2)
        .to('.plate-frame, .plate-label', { opacity: 1, duration: 1.2, stagger: 0.05 }, 2.8)
        .to({}, { duration: 1 })
        .to('.plate-frame, .plate-label', { opacity: 0, duration: 0.8 }, 5.5)
        .to('.plates', { rotationX: 0, rotationZ: 0, scale: 1, duration: 1.5 }, 5.5)
        .to(plates, { z: 0, duration: 1.5 }, 5.5)
        .to('.plates', { opacity: 0, duration: 0.5 }, 7)
        .fromTo('.composite', { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.5 }, 7)
        .to({}, { duration: 2.5 }, 7.5)
    }, el)
    return () => ctx.revert()
  }, [])

  const style = CYCLE[styleIdx]

  return (
    <section ref={section} className="anatomy" aria-label="How an icon is built">
      <div className="anatomy-sticky">
        <ol className="anatomy-steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}>
              <span className="n">0{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>

        <div className="anatomy-stage">
          <RegMarks />
          <div className="plates">
            {PLATES.map((role) => {
              const layers = icon.layers.filter((l) => roleOf(l) === role)
              if (!layers.length) return null
              const sub = { ...icon, layers }
              return (
                <div key={role} className={`plate plate-${role}`}>
                  <div className="plate-frame" />
                  <Icon
                    icon={sub}
                    variant={role === 'accent' ? 'duotone' : 'outline'}
                    tintOpacity={0.9}
                    size="100%"
                    strokeWidth={1.25}
                    color={role === 'accent' || role === 'cut' ? accent : ink}
                  />
                  <span className="plate-label">{role}</span>
                </div>
              )
            })}
          </div>
          <div className="composite">
            <Icon key={style} icon={icon} variant={style} size="100%" strokeWidth={1.25} color={ink} secondaryColor={accent} />
          </div>
        </div>

        <div className="anatomy-caption">
          <h2>How an icon is built</h2>
          <p key={step}>{CAPTIONS[step]}</p>
        </div>

        <div className={`anatomy-style${step === 2 ? ' on' : ''}`} aria-live="polite">
          {STYLE_META[style].label}
        </div>
      </div>
    </section>
  )
}
