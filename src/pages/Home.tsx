import { getIcon, icons as ALL, STYLES, STYLE_META, type IconDef, type IconStyle } from '@maniculeicons/icons'
import { Icon } from '@maniculeicons/react'
import { GITHUB_URL } from '../components/Chrome'
import { Anatomy } from '../components/Anatomy'
import { LensHero } from '../components/LensHero'
import { Code, CopyButton, Glyph, RegMarks } from '../components/ui'
import { openPalette } from '../lib/events'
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
const PROMO_INKS = {
  light: ['#1F1B16', '#2F6BFF', '#1E9E6A', '#7A4DFF', '#E0482A'],
  dark: ['#F3EFE8', '#7FA6FF', '#4CC795', '#A98BFF', '#FF6A47'],
}
const PROMO_STYLES: IconStyle[] = ['duotone', 'bulk', 'gradient', 'glass']

function StudioPromo() {
  const { add } = useStudio()
  const { accent, theme } = usePrefs()
  const inks = PROMO_INKS[theme]
  const [pick, setPick] = useState(1)
  const ink = inks[pick]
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
            {inks.map((c, i) => (
              <button key={c} type="button" className={`sw${i === pick ? ' on' : ''}`} style={{ background: c }} onClick={() => setPick(i)} aria-label={c} />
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

const SAMPLES = {
  react: {
    lang: 'tsx',
    code: `import { BellIcon, CameraIcon } from '@maniculeicons/react'

<CameraIcon variant="duotone" />
<BellIcon variant="glass" />
<BellIcon variant="animated" />`,
  },
  html: {
    lang: 'html',
    code: `<script type="module">
  import '@maniculeicons/icons/element'
</script>

<manicule-icon name="camera" variant="duotone"></manicule-icon>
<manicule-icon name="bell" variant="glass"></manicule-icon>
<manicule-icon name="bell" variant="animated"></manicule-icon>`,
  },
  svg: {
    lang: 'html',
    code: `<!-- one sprite per style, from @maniculeicons/svg -->
<svg width="24" height="24">
  <use href="sprite-duotone.svg#camera" />
</svg>`,
  },
  core: {
    lang: 'ts',
    code: `import { getIcon, renderSvg } from '@maniculeicons/icons'

const svg = renderSvg(getIcon('bell')!, {
  style: 'glass',
  size: 32,
})`,
  },
} as const
type SampleKey = keyof typeof SAMPLES
const SAMPLE_LABEL: Record<SampleKey, string> = { react: 'React', html: 'Web component', svg: 'SVG sprite', core: 'Core' }

function Use() {
  const { ink, accent } = usePrefs()
  const [tab, setTab] = useState<SampleKey>('react')
  const cam = getIcon('camera')!
  const bell = getIcon('bell')!
  return (
    <section className="section pair" id="packages">
      <div>
        <h2 className="section-title">Use it anywhere</h2>
        <p className="section-lede">
          One component per icon, typed and tree-shakable — import three icons and ship three. Not on React? Drop in the web component, or use
          the plain SVG files and sprites.
        </p>
        <ul className="facts">
          <li><b>@maniculeicons/react</b> components with a shared provider</li>
          <li><b>@maniculeicons/icons</b> drawings, renderer and a {'<manicule-icon>'} element for Vue, Svelte and HTML</li>
          <li><b>@maniculeicons/svg</b> files and sprites for any stack</li>
        </ul>
      </div>
      <div className="pair-body">
        <div className="tabs" role="tablist" aria-label="Framework">
          {(Object.keys(SAMPLES) as SampleKey[]).map((k) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              {SAMPLE_LABEL[k]}
            </button>
          ))}
        </div>
        <Code code={SAMPLES[tab].code} lang={SAMPLES[tab].lang} />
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
        <p className="section-lede">An icon is a few shapes and a role for each. Draw yours in the Lab — or paste an SVG from anywhere — and watch it render in all seven styles as you go.</p>
      </div>
      <div className="pair-body">
        <Code code={SOURCE} lang="icons/media.ts" copy={false} />
        <div className="render-row">
          {(['outline', 'solid', 'bulk', 'gradient', 'glass'] as const).map((s) => (
            <Icon key={s} icon={cam} variant={s} size={32} color={ink} secondaryColor={accent} />
          ))}
        </div>
        <div className="draw-ctas">
          <a className="btn primary" href={href('lab')}>
            <Glyph name="pen-tool" size={15} /> Open the Lab
          </a>
          <a className="btn" href={`${GITHUB_URL}/blob/main/docs/DRAWING-ICONS.md`} target="_blank" rel="noreferrer">
            Drawing guide
          </a>
        </div>
      </div>
    </section>
  )
}

const MARQUEE_STYLES: IconStyle[] = ['outline', 'duotone', 'glass', 'solid', 'gradient', 'bulk']

/** Two rows drifting in opposite directions: the whole set, in every style. */
function Finale() {
  const { ink, accent } = usePrefs()
  const pick = (offset: number) => ALL.filter((_, i) => i % 5 === offset).slice(0, 28)
  const rows = [pick(1), pick(3)]
  return (
    <section className="finale" aria-labelledby="finale-title">
      <div className="finale-rows" aria-hidden="true">
        {rows.map((row, r) => (
          <div key={r} className={`marquee${r % 2 ? ' rev' : ''}`}>
            {[0, 1].map((dup) => (
              <div key={dup} className="marquee-track">
                {row.map((icon, i) => (
                  <span key={icon.name} className="marquee-cell" {...hoverMotion(icon)}>
                    <Icon icon={icon} variant={MARQUEE_STYLES[(i + r * 2) % MARQUEE_STYLES.length]} size={30} color={ink} secondaryColor={accent} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="finale-copy">
        <h2 id="finale-title" className="section-title">
          {ALL.length} icons, seven styles,
          <br />
          no license fees
        </h2>
        <p className="section-lede">MIT for everything, the premium styles included. Use them in products, client work and templates without attribution.</p>
        <div className="finale-actions">
          <a className="btn primary lg" href={href('icons')}>
            Browse icons
          </a>
          <button type="button" className="btn ghost lg" onClick={() => openPalette()}>
            <Glyph name="search" size={16} />
            Search
            <kbd>⌘K</kbd>
          </button>
          <div className="finale-install">
            <code>npm i @maniculeicons/react</code>
            <CopyButton text="npm i @maniculeicons/react" label="Copy" className="btn ghost sm" />
          </div>
        </div>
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
      <Finale />
    </>
  )
}
