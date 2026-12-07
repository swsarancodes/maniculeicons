import { getIcon, STYLES, STYLE_META, type IconDef, type IconStyle } from '@manicule/icons'
import { Icon } from '@manicule/react'
import { GITHUB_URL } from '../components/Chrome'
import { Anatomy } from '../components/Anatomy'
import { LensHero } from '../components/LensHero'
import { Code, RegMarks } from '../components/ui'
import { hoverMotion } from '../lib/motion'
import { usePrefs } from '../lib/prefs'
import { href, navigate } from '../lib/router'
import { useStudio } from '../lib/studio'
import { useState } from 'react'

function SectionHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="section-head">
      <h2 className="section-title">{title}</h2>
      {children && <p className="section-lede">{children}</p>}
    </div>
  )
}

const SHEET_ROWS = ['home', 'camera', 'bell', 'heart', 'lock', 'settings', 'map-pin', 'message-circle', 'lightbulb', 'play-circle']

/** Hovering a row plays the icon's motion in every style at once. */
const rowMotion = (icon: IconDef) => {
  const one = hoverMotion(icon)
  return {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) =>
      e.currentTarget.querySelectorAll('.sheet-cell').forEach((c) => one.onPointerEnter({ currentTarget: c })),
  }
}

function StyleSheet() {
  const { ink, accent, set } = usePrefs()
  const rows = SHEET_ROWS.map((n) => getIcon(n)).filter(Boolean) as IconDef[]
  const open = (s: IconStyle) => {
    set({ style: s })
    navigate(href('icons'))
  }
  return (
    <section className="section" id="styles">
      <SectionHead title="Seven styles">
        Outline, solid, duotone and bulk for everyday interfaces; gradient, glass and animated for the moments that should stand out. Every
        style comes from the same drawing, so a set never drifts. Hover a row to see it move.
      </SectionHead>
      <div className="sheet-wrap">
        <div className="sheet" style={{ ['--cols' as string]: STYLES.length }}>
          <RegMarks />
          <div className="sheet-row sheet-headrow">
            {STYLES.map((s) => (
              <button key={s} type="button" className="sheet-col" onClick={() => open(s)}>
                <span>{STYLE_META[s].label}</span>
                <small>{STYLE_META[s].blurb}</small>
              </button>
            ))}
          </div>
          {rows.map((icon) => (
            <a key={icon.name} className="sheet-row" href={href('icons', icon.name)} aria-label={icon.name} {...rowMotion(icon)}>
              {STYLES.map((s) => (
                <span key={s} className="sheet-cell">
                  <Icon icon={icon} variant={s} size={28} color={ink} secondaryColor={accent} loop={s === 'animated'} duration={1.1} />
                </span>
              ))}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

const PROMO = ['home', 'search', 'bell', 'heart', 'camera', 'map-pin', 'settings', 'user']
const PROMO_INKS = ['#1F1B16', '#2F6BFF', '#1E9E6A', '#7A4DFF', '#E0482A']
const PROMO_STYLES: IconStyle[] = ['duotone', 'bulk', 'gradient', 'glass']

function StudioPromo() {
  const { add } = useStudio()
  const { accent } = usePrefs()
  const [ink, setInk] = useState(PROMO_INKS[1])
  const [style, setStyle] = useState<IconStyle>('bulk')
  const set = PROMO.map((n) => getIcon(n)!)
  return (
    <section className="section pair" id="studio">
      <div>
        <h2 className="section-title">Make the set yours</h2>
        <p className="section-lede">
          Collect icons in the library and open them in Studio. Set the style, colors, stroke and a background plate for the whole set or one
          icon at a time, preview every size, then export SVG, PNG, a sprite or React code in one zip.
        </p>
        <div className="actions">
          <a className="btn primary" href={href('studio')} onClick={() => add(...PROMO)}>
            Open Studio with these
          </a>
          <a className="btn ghost" href={href('icons')}>
            Pick your own
          </a>
        </div>
      </div>
      <div className="promo">
        <RegMarks />
        <div className="promo-bar">
          <div className="st-seg">
            {PROMO_STYLES.map((s) => (
              <button key={s} type="button" className={s === style ? 'on' : ''} onClick={() => setStyle(s)}>
                {STYLE_META[s].label}
              </button>
            ))}
          </div>
          <div className="st-swatches">
            {PROMO_INKS.map((c) => (
              <button key={c} type="button" className={`sw${c === ink ? ' on' : ''}`} style={{ background: c }} onClick={() => setInk(c)} aria-label={c} />
            ))}
          </div>
        </div>
        <div className="promo-grid">
          {set.map((icon) => (
            <span key={icon.name} className="promo-cell" {...hoverMotion(icon)}>
              <Icon icon={icon} variant={style} size={36} color={ink} secondaryColor={accent} />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

const SAMPLE = `import { BellIcon, CameraIcon } from '@manicule/react'

<CameraIcon variant="duotone" />
<BellIcon variant="glass" />
<BellIcon variant="animated" />`

function Use() {
  const { ink, accent } = usePrefs()
  const cam = getIcon('camera')!
  const bell = getIcon('bell')!
  return (
    <section className="section pair" id="packages">
      <div>
        <h2 className="section-title">Use it anywhere</h2>
        <p className="section-lede">One component per icon, typed and tree-shakable — import three icons and ship three. No React? Every style also ships as plain SVG files and sprites.</p>
        <ul className="facts">
          <li><b>@manicule/react</b> components with a shared provider</li>
          <li><b>@manicule/svg</b> files and sprites for any stack</li>
          <li><b>@manicule/icons</b> the raw drawings and renderer</li>
        </ul>
      </div>
      <div className="pair-body">
        <Code code={SAMPLE} lang="tsx" />
        <div className="render-row">
          <Icon icon={cam} variant="duotone" size={32} color={ink} />
          <Icon icon={bell} variant="glass" size={32} color={ink} secondaryColor={accent} />
          <Icon icon={bell} variant="animated" size={32} color={ink} loop />
        </div>
      </div>
    </section>
  )
}

const SOURCE = `{
  name: 'camera',
  layers: [
    { path: 'M3 9a2 2 0 0 1 2-2h2.2…Z' },
    { circle: [12, 13, 3.5], role: 'accent' },
  ],
}`

function Draw() {
  const { ink, accent } = usePrefs()
  const cam = getIcon('camera')!
  return (
    <section className="section pair" id="contribute">
      <div>
        <h2 className="section-title">Draw one</h2>
        <p className="section-lede">An icon is a few shapes and a role for each. Add yours to the set, open a pull request, and it renders in all seven styles — nothing else to draw.</p>
      </div>
      <div className="pair-body">
        <Code code={SOURCE} lang="icons/media.ts" copy={false} />
        <div className="render-row">
          {(['outline', 'solid', 'bulk', 'gradient', 'glass'] as const).map((s) => (
            <Icon key={s} icon={cam} variant={s} size={32} color={ink} secondaryColor={accent} />
          ))}
        </div>
        <a className="btn" href={`${GITHUB_URL}/blob/main/docs/DRAWING-ICONS.md`} target="_blank" rel="noreferrer">
          Drawing guide
        </a>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <LensHero />
      <Anatomy />
      <StyleSheet />
      <StudioPromo />
      <Use />
      <Draw />
    </>
  )
}
