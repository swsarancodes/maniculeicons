/**
 * Manicule Icons — 30 second launch film.
 *
 * One paused GSAP timeline drives every frame. The renderer calls
 * window.__seek(t) per frame and screenshots the result, so nothing here may
 * depend on wall-clock time: SMIL icons are paused and seeked, hits and shake
 * are pure functions of t, and the WebGL layers redraw from uniforms.
 *
 * Musical grid: 120 BPM, one beat = 0.5 s, one bar = 2 s.
 */
import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import {
  CATEGORIES,
  STYLE_META,
  STYLES,
  getIcon,
  icons,
  renderSvg,
  type CategoryId,
  type IconDef,
  type IconStyle,
  type RenderOptions,
} from '../../packages/core/src'
import { createGL, type FxState } from './gl'
import { renderAudio, type Cue } from './audio'

gsap.registerPlugin(DrawSVGPlugin)

const DURATION = 30
const INK = '#F3EFE8'
const ACCENT = '#FF6A47'
const stage = document.getElementById('stage')!

// ── helpers ──────────────────────────────────────────────
let uid = 0
const svg = (icon: IconDef | string, style: IconStyle, size: number, o: RenderOptions = {}) =>
  renderSvg(typeof icon === 'string' ? getIcon(icon)! : icon, {
    style,
    size,
    color: INK,
    secondaryColor: ACCENT,
    idPrefix: `m${uid++}`,
    ...o,
  })

function h(cls: string, html = '', parent?: Element) {
  const e = document.createElement('div')
  e.className = cls
  e.innerHTML = html
  parent?.append(e)
  return e
}
const chars = (text: string, cls = '') =>
  [...text].map((c) => `<span class="ch ${cls}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')
const $ = <T extends Element = HTMLElement>(root: Element, sel: string) => root.querySelector(sel) as T
const $$ = <T extends Element = HTMLElement>(root: Element, sel: string) => [...root.querySelectorAll(sel)] as T[]

const CROSS = `<svg viewBox="0 0 28 28" fill="none" stroke="${ACCENT}" stroke-width="1.5"><circle cx="14" cy="14" r="5"/><path d="M14 0v9M14 19v9M0 14h9M19 14h9"/></svg>`
function crosses(parent: Element, pts: [number, number][]) {
  return pts.map(([x, y]) => {
    const c = h('cross', CROSS, parent)
    c.style.cssText = `left:${x}px;top:${y}px;right:auto;bottom:auto;width:28px;height:28px;inset:auto;left:${x}px;top:${y}px`
    return c
  })
}

// seeded random, so every render is identical
let seed = 7
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// ── timeline, cues, hits ────────────────────────────────
const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
const cues: Cue[] = []
const cue = (k: Cue['k'], t: number, o: Omit<Cue, 'k' | 't'> = {}) => cues.push({ k, t, ...o })
const hits: { t: number; a: number; s: number; shake: number }[] = []
/** A visual hit: white-hot flash, anamorphic streak, optional camera shake. */
function hit(t: number, a: number, s = a, shake = 0) {
  hits.push({ t, a, s, shake })
}
const smil: { el: SVGSVGElement; t0: number }[] = []
const playSmil = (root: Element, t0: number) => {
  const el = root.querySelector('svg') as SVGSVGElement
  el.pauseAnimations()
  smil.push({ el, t0 })
}

const S: FxState = { glow: 0, gx: 0.5, gy: 0.5, warmth: 0.5, grid: 0, sx: 0, sy: 0, vig: 0.9, fade: 1, grain: 0.11 }

function scene(cls: string, start: number, end: number) {
  const el = h(`scene ${cls}`, '', stage)
  tl.set(el, { visibility: 'visible' }, start)
  tl.set(el, { display: 'none' }, end)
  return el
}

// ═════════════════════════════════════════════════════════
// S1  0.0 – 3.0   Ignite: the grid, the mark draws itself
// ═════════════════════════════════════════════════════════
{
  const s = scene('s1', 0, 3.0)
  const cam = h('cam center', '', s)
  let gl = ''
  for (let i = 0; i <= 24; i++) gl += `<line x1="${i}" y1="0" x2="${i}" y2="24"/><line x1="0" y1="${i}" x2="24" y2="${i}"/>`
  const kl = h(
    'kl',
    `<svg viewBox="0 0 24 24" width="760" height="760" fill="none">
      <g class="g" stroke="rgba(243,239,232,.11)" stroke-width=".035">${gl}</g>
      <g class="k" stroke="rgba(255,106,71,.55)" stroke-width=".05">
        <circle cx="12" cy="12" r="10"/><rect x="3" y="3" width="18" height="18" rx="2"/>
        <rect x="4" y="2" width="16" height="20" rx="2"/><rect x="2" y="4" width="20" height="16" rx="2"/>
        <path d="M0 0L24 24M24 0L0 24" stroke="rgba(243,239,232,.10)"/>
      </g></svg>`,
    cam,
  )
  const m1 = h('m1', svg('manicule', 'outline', 760, { tagLayers: true, strokeWidth: 1.6 }), cam)
  const m2 = h('m2', svg('manicule', 'solid', 760), cam)
  const cs = crosses(cam, [
    [0, 0],
    [760, 0],
    [0, 760],
    [760, 760],
  ])
  const cap = h('abs cap mono muted', '24 × 24 grid&nbsp;&nbsp;·&nbsp;&nbsp;2px stroke&nbsp;&nbsp;·&nbsp;&nbsp;round caps', s)

  tl.to(S, { fade: 0, duration: 0.7, ease: 'power2.out' }, 0)
  tl.to(S, { glow: 0.85, gx: 0.5, gy: 0.5, warmth: 0.35, duration: 1.6, ease: 'power2.out' }, 0.3)
  tl.fromTo(cam, { rotateX: 26, rotateY: -32, scale: 0.78 }, { rotateX: 0, rotateY: 0, scale: 1, duration: 2.2, ease: 'power3.out' }, 0)
  tl.from($$(kl, '.g line'), { drawSVG: '50% 50%', duration: 0.7, ease: 'power3.out', stagger: { each: 0.011, from: 'center' } }, 0.05)
  tl.from($$(kl, '.k > *'), { drawSVG: 0, duration: 0.6, ease: 'power2.inOut', stagger: 0.07 }, 0.3)
  tl.from(cs, { scale: 0, rotate: -90, duration: 0.45, ease: 'back.out(3)', stagger: 0.08 }, 0.2)
  cs.forEach((_, i) => cue('tick', 0.2 + i * 0.08, { p: 1 + i * 0.12, g: 0.5 }))
  tl.from(cap, { opacity: 0, y: 12, duration: 0.6 }, 0.6)
  tl.to(cap, { opacity: 0, duration: 0.3, ease: 'power2.in' }, 2.1)

  const lines = $$(m1, '[data-l]')
  tl.from(lines, { drawSVG: 0, duration: 0.8, ease: 'power2.inOut', stagger: 0.14 }, 0.75)
  cue('zip', 0.75, { d: 1.05, g: 0.6 })
  cue('shimmer', 0.7, { d: 1.2, g: 0.25 })

  tl.fromTo(m2, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.55 }, 1.85)
  tl.to(m1, { autoAlpha: 0, duration: 0.15 }, 1.85)
  tl.to(kl, { opacity: 0.35, duration: 0.4 }, 1.85)
  hit(1.85, 0.55, 0.8)
  cue('impact', 1.85, { g: 0.75 })

  tl.to(cam, { scale: 7.5, duration: 0.78, ease: 'power4.in' }, 2.22)
  tl.to(cam, { filter: 'blur(16px)', duration: 0.4, ease: 'power2.in' }, 2.6)
  cue('whoosh', 2.25, { d: 0.75, g: 0.8 })
}

// ═════════════════════════════════════════════════════════
// S2  3.0 – 5.0   "Drawn once. Rendered seven ways."
// ═════════════════════════════════════════════════════════
{
  const s = scene('s2', 3.0, 5.0)
  const w1 = h('wrap center', `<div class="serif t1"><span class="line-mask">${chars('Drawn once.')}</span></div>`, s)
  const w2 = h(
    'wrap center',
    `<div class="serif t2 a"><span class="line-mask">${chars('Rendered')}</span></div>
     <div class="serif t2 b"><span class="line-mask">${chars('seven', 'acc')}${chars(' ways.')}</span></div>`,
    s,
  )
  tl.to(S, { glow: 0.55, warmth: 0.7, duration: 0.6 }, 3.0)
  tl.fromTo(w1, { scale: 1.08 }, { scale: 1, duration: 1.0, ease: 'power2.out' }, 3.0)
  tl.from($$(w1, '.ch'), { yPercent: 118, duration: 0.6, stagger: 0.028 }, 3.0)
  hit(3.0, 0.6, 1.0, 0.6)
  cue('impact', 3.0, { g: 0.9 })
  tl.to($$(w1, '.ch'), { yPercent: -118, duration: 0.24, ease: 'power3.in', stagger: 0.012 }, 3.8)
  cue('swish', 3.82, { g: 0.5 })

  const a = $(w2, '.a')
  tl.from(a, { scale: 1.6, autoAlpha: 0, filter: 'blur(24px)', duration: 0.34 }, 4.03)
  hit(4.05, 0.35, 0.5)
  cue('punch', 4.05, { g: 0.8 })
  tl.from($$(w2, '.b .ch'), { yPercent: 118, duration: 0.42, stagger: 0.03 }, 4.38)
  hit(4.4, 0.5, 0.8, 0.5)
  cue('impact', 4.4, { g: 0.85 })
  tl.to(w2, { scale: 1.35, autoAlpha: 0, filter: 'blur(14px)', duration: 0.26, ease: 'power3.in' }, 4.74)
  cue('whoosh', 4.6, { d: 0.45, g: 0.7 })
}

// ═════════════════════════════════════════════════════════
// S3  5.0 – 10.0  Seven styles, one rocket, then its anatomy
// ═════════════════════════════════════════════════════════
{
  const s = scene('s3', 5.0, 10.0)
  const rocket = getIcon('rocket')!
  const left = h('abs left', '', s)
  const count = h('count mono acc', '', left)
  const names = h('names serif', '', left)
  const blurbs = h('blurbs mono dim', '', left)
  const chips = h('chips', '', left)
  const box = h('abs box', '', s)
  h('ring', '', box)

  let gl = ''
  for (let i = 0; i <= 24; i++) gl += `<line x1="${i}" y1="0" x2="${i}" y2="24"/><line x1="0" y1="${i}" x2="24" y2="${i}"/>`
  const kl = h('kl', `<svg viewBox="0 0 24 24" width="560" height="560" fill="none" stroke="rgba(243,239,232,.07)" stroke-width=".04">${gl}</svg>`, box)
  kl.style.cssText = 'position:absolute;inset:120px'
  const cs = crosses(box, [
    [120, 120],
    [680, 120],
    [120, 680],
    [680, 680],
  ])

  const labels = [...STYLES.map((st) => STYLE_META[st].label), 'One drawing']
  const blurbText = [...STYLES.map((st) => STYLE_META[st].blurb), 'Layered by role: base, accent, line.']
  const countText = [...STYLES.map((_, i) => `0${i + 1} / 07`), 'anatomy']
  const nameEls = labels.map((l) => h('', `<span class="line-mask">${chars(l)}</span>`, names))
  const blurbEls = blurbText.map((b) => h('', b, blurbs))
  const countEls = countText.map((c) => h('abs', c, count))
  for (const e of [...nameEls, ...blurbEls, ...countEls]) e.style.visibility = 'hidden'

  STYLES.forEach((st) => h('chip', svg('rocket', st, 30), chips))
  const sel = h('chip on', '', chips)
  sel.style.cssText = 'position:absolute;left:0;margin:0;background:transparent;pointer-events:none'
  chips.style.position = 'relative'

  const ics = STYLES.map((st) => h('ic', svg(rocket, st, 560, { tagLayers: st === 'outline', duration: 0.7 }), box))
  ics.forEach((e) => (e.style.visibility = 'hidden'))
  const ring = $(box, '.ring')

  tl.from(left, { x: -60, autoAlpha: 0, duration: 0.6 }, 5.0)
  tl.from(cs, { scale: 0, rotate: 90, duration: 0.4, ease: 'back.out(3)', stagger: 0.05 }, 5.0)
  tl.from(kl, { opacity: 0, scale: 0.9, duration: 0.8 }, 5.0)
  tl.to(S, { glow: 0.95, gx: 1360 / 1920, gy: 0.5, warmth: 0.75, grid: 0.35, duration: 0.6 }, 5.0)
  tl.fromTo(box, { rotateY: -14, rotateX: 6 }, { rotateY: 8, rotateX: -3, duration: 3.5, ease: 'sine.inOut' }, 5.0)

  const show = (el: Element, a: number, b: number) => {
    tl.set(el, { visibility: 'visible' }, a)
    tl.set(el, { visibility: 'hidden' }, b)
  }
  const NOTES = [0, 3, 5, 7, 10, 12, 15]
  STYLES.forEach((st, i) => {
    const T = 5.0 + i * 0.5
    const end = i === 6 ? 8.55 : T + 0.5
    show(ics[i], T, end)
    show(nameEls[i], T, end)
    show(blurbEls[i], T, end)
    show(countEls[i], T, end)
    const art = $(ics[i], 'svg')
    tl.from(art, { scale: 1.16, duration: 0.5 }, T)
    if (st === 'outline') tl.from($$(ics[i], '[data-l]'), { drawSVG: 0, duration: 0.45, ease: 'power2.inOut', stagger: 0.06 }, T)
    if (st === 'animated') playSmil(ics[i], T)
    tl.from($$(nameEls[i], '.ch'), { yPercent: 112, duration: 0.34, stagger: 0.014 }, T)
    tl.from(blurbEls[i], { opacity: 0, x: -24, duration: 0.3 }, T + 0.04)
    tl.to(sel, { x: i * 72, duration: 0.28 }, T)
    tl.fromTo(ring, { scale: 0.72, opacity: 0.85 }, { scale: 1.3, opacity: 0, duration: 0.65, immediateRender: false }, T)
    hit(T, 0.18 + i * 0.03, 0.35)
    cue('style', T, { p: NOTES[i], g: 0.8 })
  })

  // Anatomy — the rocket comes apart by layer role.
  const roles = ['base', 'accent', 'line'] as const
  const sub = (r: string) => ({ ...rocket, layers: rocket.layers.filter((l) => (l.role ?? 'base') === r) }) as IconDef
  const anat = h('anat', '', box)
  anat.style.visibility = 'hidden'
  const lays = roles.map((r, i) => {
    const st: IconStyle = r === 'base' ? 'bulk' : r === 'accent' ? 'solid' : 'outline'
    const lay = h('lay', svg(sub(r), st, 560, { color: r === 'accent' ? ACCENT : INK, tintOpacity: 0.5 }), anat)
    const desc = r === 'base' ? 'the silhouette' : r === 'accent' ? 'the highlight' : 'an open stroke'
    const tag = h('tag mono', `<i></i><span>${r}<span class="muted">&nbsp;&nbsp;${desc}</span></span>`, lay)
    tag.style.top = `${[64, 44, 78][i]}%`
    return { lay, tag }
  })
  for (const e of [nameEls[7], blurbEls[7], countEls[7]]) show(e, 8.55, 9.75)
  tl.from($$(nameEls[7], '.ch'), { yPercent: 112, duration: 0.4, stagger: 0.016 }, 8.55)
  tl.from(blurbEls[7], { opacity: 0, x: -24, duration: 0.3 }, 8.6)
  tl.to(sel, { autoAlpha: 0, duration: 0.2 }, 8.55)
  show(anat, 8.55, 9.75)
  tl.fromTo(anat, { rotateY: 0, rotateX: 0, scale: 1 }, { rotateY: -40, rotateX: 24, scale: 0.8, duration: 0.6, ease: 'power3.inOut' }, 8.55)
  lays.forEach(({ lay, tag }, i) => {
    tl.fromTo(lay, { z: 0 }, { z: (i - 1) * 230, duration: 0.6, ease: 'power3.inOut' }, 8.55)
    tl.from($(tag, 'i'), { scaleX: 0, duration: 0.35, ease: 'expo.inOut' }, 8.95 + i * 0.07)
    tl.from($(tag, 'span'), { opacity: 0, x: -10, duration: 0.3 }, 9.05 + i * 0.07)
    tl.to(tag, { opacity: 0, duration: 0.15, ease: 'power2.in' }, 9.4)
    tl.to(lay, { z: 0, duration: 0.32, ease: 'power3.in' }, 9.42)
    cue('click', 8.7 + i * 0.08, { p: 1 + i * 0.1, g: 0.6 })
  })
  cue('servo', 8.55, { d: 0.6, g: 0.5 })
  tl.to(anat, { rotateY: 0, rotateX: 0, scale: 1, duration: 0.32, ease: 'power3.in' }, 9.42)
  // reassembled → glass again, with a hit
  show(ics[5], 9.74, 10.0)
  tl.from($(ics[5], 'svg'), { scale: 1.2, duration: 0.3, immediateRender: false }, 9.74)
  hit(9.74, 0.6, 0.9, 0.5)
  cue('impact', 9.74, { g: 0.7 })
  tl.to([box, left], { x: '-=280', autoAlpha: 0, filter: 'blur(14px)', duration: 0.22, ease: 'power3.in' }, 9.8)
  cue('whoosh', 9.6, { d: 0.42, g: 0.75 })
}

// ═════════════════════════════════════════════════════════
// S4  10.0 – 15.0 The wall: all 499, then the loupe
// ═════════════════════════════════════════════════════════
{
  const s = scene('s4', 10.0, 15.0)
  const COLS = 32
  const ROWS = 16
  const CELL = 80
  const W = COLS * CELL
  const H = ROWS * CELL
  const world = h('world', '', s)
  const plane = h('plane', '', world)
  plane.style.cssText = `width:${W}px;height:${H}px;left:${-W / 2}px;top:${-H / 2}px`
  const grid = h('grid', '', plane)
  grid.style.gridTemplateColumns = `repeat(${COLS}, ${CELL}px)`
  const LOUPE_STYLES: IconStyle[] = ['glass', 'gradient', 'duotone', 'bulk', 'solid']
  const color = h('grid', '', plane)
  color.style.gridTemplateColumns = `repeat(${COLS}, ${CELL}px)`
  color.style.background = '#151413'
  const cells: HTMLElement[] = []
  for (let i = 0; i < COLS * ROWS; i++) {
    const ic = icons[i]
    cells.push(h('cell', ic ? svg(ic, 'outline', 32, { color: 'rgba(243,239,232,.82)' }) : '', grid))
    h('cell', ic ? svg(ic, LOUPE_STYLES[i % LOUPE_STYLES.length], 34) : '', color)
  }
  const ringEl = h('loupe-ring', '', plane)
  const ringTag = h('abs mono acc', 'glass · gradient · duotone · bulk · solid', plane)
  ringTag.style.cssText += ';font-size:15px;white-space:nowrap;translate:-50% 0'

  const shade = h('abs', '', s)
  shade.style.cssText = 'left:0;top:0;width:1300px;height:760px;background:radial-gradient(ellipse 60% 62% at 18% 26%, rgba(15,15,14,.94) 0%, rgba(15,15,14,.75) 45%, rgba(15,15,14,0) 100%)'
  tl.from(shade, { autoAlpha: 0, duration: 0.4 }, 10.05)
  tl.to(shade, { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, 12.15)
  const hud = h('abs hud', `<div class="n serif">000</div><div class="l mono dim">icons, every one on the 24px grid</div>`, s)
  const num = $(hud, '.n')

  tl.to(S, { glow: 0.7, gx: 0.5, gy: 0.55, warmth: 0.55, grid: 0.6, duration: 0.5 }, 10.0)
  tl.to(S, { sx: 240, sy: 120, duration: 5, ease: 'none' }, 10.0)
  hit(10.0, 0.9, 1.3, 1)
  cue('drop', 10.0, { g: 1 })

  tl.fromTo(
    plane,
    { rotateX: 58, rotateZ: -30, z: -500, x: 420, y: 120, scale: 1 },
    { rotateX: 0, rotateZ: 0, z: 0, x: 0, y: 0, scale: 1.35, duration: 2.4, ease: 'power3.inOut' },
    10.0,
  )
  tl.from(cells, {
    scale: 0,
    opacity: 0,
    duration: 0.45,
    ease: 'back.out(2.6)',
    stagger: { amount: 1.0, from: 'center', grid: [ROWS, COLS] },
  }, 10.02)
  cue('grains', 10.05, { d: 1.0, g: 0.55 })

  const counter = { v: 0 }
  tl.to(counter, { v: 499, duration: 1.25, ease: 'power2.out', onUpdate: () => (num.textContent = String(Math.round(counter.v)).padStart(3, '0')) }, 10.05)
  tl.from(hud, { autoAlpha: 0, x: -40, duration: 0.5 }, 10.05)
  for (let i = 0; i < 14; i++) cue('tick', 10.05 + i * 0.085 * (1 + i * 0.05), { p: 1.6 + i * 0.04, g: 0.22 })
  tl.to(hud, { autoAlpha: 0, x: -40, duration: 0.3, ease: 'power2.in' }, 12.15)

  // Loupe: a circle that reveals the colored grid underneath.
  const L = { x: 640, y: 700, r: 0 }
  const applyLoupe = () => {
    color.style.clipPath = `circle(${L.r}px at ${L.x}px ${L.y}px)`
    ringEl.style.cssText = `left:${L.x}px;top:${L.y}px;width:${L.r * 2}px;height:${L.r * 2}px;opacity:${L.r > 2 ? 1 : 0}`
    ringTag.style.left = `${L.x}px`
    ringTag.style.top = `${L.y + L.r + 18}px`
    ringTag.style.opacity = L.r > 120 ? '1' : '0'
  }
  applyLoupe()
  tl.to(L, { r: 170, duration: 0.45, ease: 'back.out(1.6)', onUpdate: applyLoupe }, 12.35)
  tl.to(L, {
    keyframes: [
      { x: 1080, y: 560, duration: 0.6, ease: 'power2.inOut' },
      { x: 1540, y: 760, duration: 0.55, ease: 'power2.inOut' },
      { x: 1820, y: 620, duration: 0.45, ease: 'power2.inOut' },
    ],
    onUpdate: applyLoupe,
  }, 12.4)
  cue('click', 12.35, { p: 0.8, g: 0.7 })
  cue('whoosh', 12.45, { d: 0.6, g: 0.4 })
  cue('whoosh', 13.05, { d: 0.55, g: 0.4 })
  cue('whoosh', 13.55, { d: 0.5, g: 0.4 })
  tl.to(S, { gx: 0.62, gy: 0.5, warmth: 0.85, glow: 0.9, duration: 1.6, ease: 'sine.inOut' }, 12.4)

  // Zoom through the loupe. Plane scale 1.35 about its centre: point → screen offset.
  const off = { x: (1820 - W / 2) * 1.35, y: (620 - H / 2) * 1.35 }
  tl.to(world, { x: -off.x, y: -off.y, duration: 0.42, ease: 'power3.inOut' }, 14.0)
  tl.to(world, { scale: 7, duration: 0.55, ease: 'power4.in' }, 14.42)
  tl.to(world, { filter: 'blur(12px)', duration: 0.3, ease: 'power2.in' }, 14.68)
  cue('riser', 14.0, { d: 0.98, g: 0.55 })
  cue('whoosh', 14.45, { d: 0.55, g: 0.85 })
}

// ═════════════════════════════════════════════════════════
// S5  15.0 – 18.0 Category montage, twelve cuts on the 8ths
// ═════════════════════════════════════════════════════════
{
  const s = scene('s5', 15.0, 18.0)
  const CATS: CategoryId[] = ['interface', 'communication', 'media', 'files', 'devices', 'development', 'commerce', 'charts', 'people', 'weather', 'travel', 'objects']
  const ROW_STYLES: IconStyle[] = ['outline', 'solid', 'duotone', 'bulk', 'gradient', 'glass']
  tl.fromTo(s, { scale: 1 }, { scale: 1.07, duration: 3, ease: 'none' }, 15.0)
  tl.to(S, { glow: 0.75, gx: 0.36, gy: 0.55, warmth: 0.6, grid: 0.25, duration: 0.3 }, 15.0)
  CATS.forEach((cat, k) => {
    const T = 15.0 + k * 0.25
    const list = icons.filter((i) => i.category === cat)
    const pick = [0, 1, 2, 3, 5, 7].map((j) => list[(j * 3 + k) % list.length])
    const cut = h('cut', '', s)
    h('abs meta mono', `<span class="acc">${String(k + 1).padStart(2, '0')} / 12</span><span class="muted">${list.length} icons</span>`, cut)
    const name = h('abs name serif', `<span class="line-mask">${chars(CATEGORIES[cat])}</span>`, cut)
    const row = h('abs row', pick.map((ic, j) => `<div>${svg(ic, ROW_STYLES[(j + k) % 6], 84)}</div>`).join(''), cut)
    tl.set(cut, { visibility: 'visible' }, T)
    if (k < CATS.length - 1) tl.set(cut, { visibility: 'hidden' }, T + 0.25)
    tl.from($$(name, '.ch'), { yPercent: 80, duration: 0.22, stagger: 0.008 }, T)
    tl.from([...row.children], { scale: 0.6, opacity: 0, y: 30, duration: 0.24, stagger: 0.016 }, T)
    hit(T, k % 4 === 0 ? 0.32 : 0.14, k % 4 === 0 ? 0.6 : 0.25)
    cue(k % 4 === 0 ? 'punch' : 'tick', T, { p: k % 4 === 0 ? 1 : 1.2 + (k % 4) * 0.18, g: k % 4 === 0 ? 0.7 : 0.45 })
  })
  const last = s.lastElementChild!
  tl.to(last, { autoAlpha: 0, scale: 0.94, filter: 'blur(10px)', duration: 0.2, ease: 'power3.in' }, 17.8)
  cue('whoosh', 17.6, { d: 0.45, g: 0.7 })
}

// ═════════════════════════════════════════════════════════
// S6  18.0 – 23.0 The real product, in 2.5D
// ═════════════════════════════════════════════════════════
{
  const s = scene('s6', 18.0, 23.0)
  const world = h('world', '', s)
  const panel = (src: string) => h('panel', `<img src="./assets/ui-${src}.png" alt="">`, world)
  const pHome = panel('home')
  const pLib = panel('library')
  const pStu = panel('studio')
  const cursorSvg = svg('manicule', 'solid', 64, { color: INK })
  const cursor = (p: HTMLElement) => {
    const r = h('ripple', '', p)
    const c = h('cursor', cursorSvg, p)
    return { c, r }
  }
  // Panel is 1200×750; screenshots are 1600×1000 CSS px → factor 0.75.
  const P = (x: number, y: number) => ({ x: x * 0.75, y: y * 0.75 })
  const cap = h('abs cap', '', s)
  const caps = [
    ['01 — Library', 'Find it in a keystroke <span class="keycap">⌘K</span>'],
    ['02 — Studio', 'Style the whole set'],
    ['03 — Export', 'SVG, PNG, sprites, React'],
  ].map(([k, t]) => h('', `<div class="k mono acc">${k}</div><div class="h serif"><span class="line-mask">${t}</span></div>`, cap))
  caps.forEach((c) => (c.style.visibility = 'hidden'))
  const capIn = (i: number, a: number, b: number) => {
    tl.set(caps[i], { visibility: 'visible' }, a)
    tl.set(caps[i], { visibility: 'hidden' }, b)
    tl.from($(caps[i], '.h'), { yPercent: 40, opacity: 0, duration: 0.45 }, a)
    tl.from($(caps[i], '.k'), { opacity: 0, x: -16, duration: 0.35 }, a + 0.05)
  }
  for (const p of [pHome, pLib, pStu]) gsap.set(p, { autoAlpha: 0 })
  tl.to(S, { glow: 0.8, gx: 0.6, gy: 0.5, warmth: 0.5, grid: 0.15, duration: 0.5 }, 18.0)

  // Library
  tl.fromTo(pLib, { autoAlpha: 0, z: -1800, x: 600, y: 70, rotateY: 40, rotateX: 14, scale: 0.92 }, { autoAlpha: 1, z: 0, x: 230, y: 70, rotateY: -14, rotateX: 6, scale: 0.92, duration: 1.0 }, 18.0)
  hit(18.0, 0.5, 0.9, 0.5)
  cue('drop', 18.0, { g: 0.8 })
  cue('whoosh', 17.85, { d: 0.5, g: 0.7 })
  capIn(0, 18.15, 19.75)
  {
    const { c, r } = cursor(pLib)
    const a = P(1000, 900)
    const b = P(620, 294) // heart tile
    const d = P(1310, 642) // Copy SVG
    tl.fromTo(c, { x: a.x, y: a.y, autoAlpha: 0 }, { x: b.x, y: b.y, autoAlpha: 1, duration: 0.55, ease: 'power3.inOut' }, 18.35)
    tl.fromTo(r, { x: b.x + 14, y: b.y + 6, scale: 0.3, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 0.45, immediateRender: false }, 18.92)
    tl.to(c, { scale: 0.85, duration: 0.06, yoyo: true, repeat: 1, ease: 'power2.inOut' }, 18.9)
    cue('click', 18.92, { g: 0.8 })
    tl.to(c, { x: d.x, y: d.y, duration: 0.42, ease: 'power3.inOut' }, 19.05)
    tl.fromTo(r, { x: d.x + 14, y: d.y + 6, scale: 0.3, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 0.45, immediateRender: false }, 19.5)
    tl.to(c, { scale: 0.85, duration: 0.06, yoyo: true, repeat: 1, ease: 'power2.inOut' }, 19.48)
    cue('click', 19.5, { g: 0.8 })
    const toast = h('abs mono', `<span style="color:#7fd1a8">✓</span>&nbsp; Copied rocket.svg`, pLib)
    toast.style.cssText += `;left:${d.x - 60}px;top:${d.y - 74}px;padding:10px 16px;border-radius:10px;background:#222120;border:1px solid rgba(243,239,232,.15);font-size:17px;white-space:nowrap`
    tl.from(toast, { autoAlpha: 0, y: 10, scale: 0.9, duration: 0.3 }, 19.52)
    cue('chime', 19.55, { g: 0.35 })
  }

  // Studio
  tl.to(pLib, { x: -560, z: -800, rotateY: 22, autoAlpha: 0.35, duration: 0.8 }, 19.75)
  tl.fromTo(pStu, { autoAlpha: 0, x: 1500, y: 70, z: -300, rotateY: -46, rotateX: 8, scale: 0.92 }, { autoAlpha: 1, x: 200, y: 70, z: 60, rotateY: -10, rotateX: 5, scale: 0.92, duration: 0.85 }, 19.75)
  hit(19.75, 0.3, 0.6)
  cue('whoosh', 19.6, { d: 0.5, g: 0.75 })
  cue('punch', 19.78, { g: 0.6 })
  capIn(1, 19.85, 21.0)
  {
    const { c, r } = cursor(pStu)
    const g = P(1330, 276) // Gradient style
    const t2 = P(1404, 276) // Glass
    tl.fromTo(c, { x: 700, y: 640, autoAlpha: 0 }, { x: g.x, y: g.y, autoAlpha: 1, duration: 0.45, ease: 'power3.inOut' }, 20.05)
    tl.fromTo(r, { x: g.x + 14, y: g.y + 6, scale: 0.3, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 0.4, immediateRender: false }, 20.52)
    cue('click', 20.52, { g: 0.8 })
    tl.to(c, { x: t2.x, y: t2.y, duration: 0.2, ease: 'power3.inOut' }, 20.62)
    tl.fromTo(r, { x: t2.x + 14, y: t2.y + 6, scale: 0.3, opacity: 1 }, { scale: 1.6, opacity: 0, duration: 0.4, immediateRender: false }, 20.84)
    cue('click', 20.84, { g: 0.8, p: 1.1 })
  }

  // Fan of three, camera orbit
  tl.fromTo(pHome, { x: 1700, y: 70, z: -300, rotateY: -50, rotateX: 4, scale: 0.6, autoAlpha: 0 }, { x: 760, y: 70, z: -320, rotateY: -32, rotateX: 4, scale: 0.6, autoAlpha: 1, duration: 0.6 }, 21.0)
  tl.to(pLib, { x: -760, y: 70, z: -320, rotateY: 32, rotateX: 4, scale: 0.6, autoAlpha: 1, duration: 0.6 }, 21.0)
  tl.to(pStu, { x: 0, y: 70, z: 40, rotateY: 0, rotateX: 4, scale: 0.64, duration: 0.6 }, 21.0)
  tl.fromTo(world, { rotateY: 12, y: 60 }, { rotateY: -10, y: 60, duration: 1.6, ease: 'sine.inOut' }, 21.0)
  cue('whoosh', 20.9, { d: 0.5, g: 0.6 })
  cue('punch', 21.0, { g: 0.7 })
  hit(21.0, 0.3, 0.6)
  capIn(2, 21.05, 22.55)
  tl.to(world, { z: 1500, filter: 'blur(16px)', autoAlpha: 0, duration: 0.42, ease: 'power3.in' }, 22.58)
  cue('whoosh', 22.45, { d: 0.55, g: 0.85 })
}

// ═════════════════════════════════════════════════════════
// S7  23.0 – 26.5 One line to install, one to use. Liftoff.
// ═════════════════════════════════════════════════════════
{
  const s = scene('s7', 23.0, 26.5)
  const head = h('abs head serif', `<span class="line-mask">${chars('Ship it in one line')}</span>`, s)
  const card = h('abs card', '', s)
  h('tabs', '<span class="on">terminal</span><span>App.tsx</span>', card)
  const tabs2 = h('tabs', '<span>terminal</span><span class="on">App.tsx</span>', card)
  tabs2.style.cssText = 'position:absolute;left:0;right:0;top:0;background:#141312;visibility:hidden'

  type Tok = [string, string]
  const typed = (toks: Tok[]) => {
    const pre = document.createElement('pre')
    const spans: HTMLElement[] = []
    for (const [cls, text] of toks) {
      for (const ch of text) {
        const sp = document.createElement('span')
        sp.className = cls
        sp.textContent = ch
        sp.style.display = 'none'
        pre.append(sp)
        spans.push(sp)
      }
    }
    const caret = document.createElement('span')
    caret.className = 'caret'
    pre.append(caret)
    card.append(pre)
    return { pre, spans, caret }
  }
  const typeOut = (spans: HTMLElement[], t0: number, dur: number) => {
    const visible = spans.filter((s) => s.textContent !== '\n')
    spans.forEach((sp, i) => tl.set(sp, { display: 'inline' }, t0 + (i / spans.length) * dur))
    for (let i = 0; i < visible.length; i += 2) cue('key', t0 + (i / visible.length) * dur, { p: 0.85 + rnd() * 0.35, g: 0.35 })
  }

  const term = typed([
    ['p', '$ '],
    ['c', 'npm i @maniculeicons/react'],
  ])
  const out = h('', '<span class="ok">+ @maniculeicons/react@0.1.0</span>\n<span class="p">added 2 packages in 0.8s</span>', card)
  out.style.cssText = 'position:absolute;left:44px;top:170px;font-family:var(--mono);font-size:28px;line-height:1.6;white-space:pre'

  const code = typed([
    ['k', 'import '],
    ['c', '{ RocketIcon } '],
    ['k', 'from '],
    ['s', "'@maniculeicons/react'"],
    ['c', '\n\n'],
    ['k', 'export const '],
    ['c', 'Launch = () => (\n  '],
    ['p', '<'],
    ['c', 'RocketIcon '],
    ['k', 'variant'],
    ['p', '='],
    ['s', '"glass"'],
    ['k', ' size'],
    ['p', '='],
    ['c', '{96}'],
    ['p', ' />'],
    ['c', '\n)'],
  ])
  code.pre.style.visibility = 'hidden'
  // the variant value, re-typed as the preview swaps style
  const quoted = code.spans.filter((sp) => sp.className === 's').slice(-7)
  const alts = ['"gradient"', '"duotone"', '"glass"'].map((v) => {
    const a = document.createElement('span')
    a.className = 's'
    a.textContent = v
    a.style.display = 'none'
    quoted[quoted.length - 1].after(a)
    return a
  })

  tl.from(card, { autoAlpha: 0, y: 80, rotateX: 16, duration: 0.6 }, 23.0)
  tl.from($$(head, '.ch'), { yPercent: 115, duration: 0.5, stagger: 0.018 }, 23.0)
  hit(23.0, 0.45, 0.8, 0.5)
  cue('drop', 23.0, { g: 0.7 })
  tl.to(S, { glow: 0.7, gx: 0.3, gy: 0.5, warmth: 0.4, grid: 0.2, duration: 0.5 }, 23.0)

  typeOut(term.spans, 23.2, 0.5)
  tl.set(term.caret, { display: 'none' }, 23.7)
  cue('enter', 23.72, { g: 0.7 })
  tl.from(out.children, { opacity: 0, y: 10, duration: 0.2, stagger: 0.12 }, 23.75)
  cue('chime', 23.82, { g: 0.35 })

  tl.set([term.pre, out], { visibility: 'hidden' }, 24.05)
  tl.set(tabs2, { visibility: 'visible' }, 24.05)
  tl.set(code.pre, { visibility: 'visible' }, 24.05)
  cue('click', 24.05, { g: 0.6 })
  typeOut(code.spans, 24.1, 0.95)

  // Preview
  const prev = h('abs prev', '', s)
  crosses(prev, [
    [0, 0],
    [500, 0],
    [0, 500],
    [500, 500],
  ])
  const pStyles: IconStyle[] = ['glass', 'gradient', 'duotone', 'glass']
  const pIcs = pStyles.map((st) => h('ic', svg('rocket', st, 300), prev))
  pIcs.forEach((e) => (e.style.visibility = 'hidden'))
  tl.from($$(prev, '.cross'), { scale: 0, rotate: 90, duration: 0.4, ease: 'back.out(3)', stagger: 0.05 }, 23.1)
  const swaps = [25.1, 25.42, 25.74, 26.02]
  swaps.forEach((T, i) => {
    tl.set(pIcs[i], { visibility: 'visible' }, T)
    if (i < 3) tl.set(pIcs[i], { visibility: 'hidden' }, swaps[i + 1])
    tl.from($(pIcs[i], 'svg'), { scale: 1.2, duration: 0.35 }, T)
    cue('style', T, { p: [12, 15, 17, 19][i], g: 0.65 })
    hit(T, 0.2, 0.35)
    if (i > 0) {
      tl.set(i === 1 ? quoted : alts[i - 2], { display: 'none' }, T)
      tl.set(alts[i - 1], { display: 'inline' }, T)
    }
  })

  const chipRow = h('abs chips', ['React', 'Web component', 'SVG sprite', 'Plain SVG', 'TypeScript'].map((c) => `<span>${c}</span>`).join(''), s)
  tl.from(chipRow.children, { autoAlpha: 0, y: 18, duration: 0.3, stagger: 0.06 }, 25.05)
  for (let i = 0; i < 5; i++) cue('tick', 25.05 + i * 0.06, { p: 1.3 + i * 0.1, g: 0.3 })

  // Liftoff
  const last = $(pIcs[3], 'svg')
  const streaks = [-60, 0, 60].map((dx, i) => {
    const st = h('streak', '', pIcs[3])
    st.style.cssText = `left:${248 + dx}px;top:330px;height:0px;opacity:.9`
    tl.to(st, { height: 520 - i * 80, y: 0, duration: 0.35, ease: 'power3.in' }, 26.12)
    return st
  })
  tl.to(last, { y: -900, scale: 1.25, duration: 0.42, ease: 'power3.in' }, 26.08)
  tl.to(streaks, { y: -700, duration: 0.3, ease: 'power3.in' }, 26.22)
  tl.to([card, head, chipRow], { y: 40, autoAlpha: 0, duration: 0.24, ease: 'power2.in' }, 26.2)
  tl.to($$(prev, '.cross'), { autoAlpha: 0, duration: 0.2 }, 26.2)
  cue('riser', 25.0, { d: 1.42, g: 0.75 })
  cue('launch', 26.06, { d: 0.45, g: 0.9 })
}

// ═════════════════════════════════════════════════════════
// S8  26.5 – 30.0 Finale
// ═════════════════════════════════════════════════════════
{
  const s = scene('s8', 26.5, 30.0)
  const ORB_STYLES: IconStyle[] = ['glass', 'gradient', 'duotone', 'bulk', 'solid', 'outline']
  const orbits = [
    { y: -580, n: 36, r: 1250, dir: 1 },
    { y: 600, n: 36, r: 1250, dir: -1 },
  ].map(({ y, n, r, dir }, k) => {
    const o = h('orbit', '', s)
    for (let i = 0; i < n; i++) {
      const ic = icons[(i * 13 + k * 7) % icons.length]
      const e = h('o', svg(ic, ORB_STYLES[(i + k) % ORB_STYLES.length], 56), o)
      e.style.transform = `rotateY(${(i * 360) / n}deg) translateZ(${r}px)`
    }
    tl.fromTo(o, { y, z: -1300, rotateX: -10, rotateY: 0 }, { y, z: -1300, rotateX: -10, rotateY: dir * 40, duration: 3.5, ease: 'power1.out' }, 26.5)
    tl.from(o, { autoAlpha: 0, scale: 0.6, duration: 1.2 }, 26.5)
    return o
  })
  void orbits

  const lock = h(
    'abs lock',
    `<div class="brand"><span class="mk">${svg('manicule', 'solid', 132)}</span><span class="line-mask">${chars('Manicule Icons')}</span></div>
     <div class="tag serif"><span class="line-mask"><span class="ch">Icons drawn once, rendered seven ways</span></span></div>
     <div class="facts mono">${['499 icons', '7 styles', 'MIT', 'React · Web component · SVG'].map((f) => `<span>${f}</span>`).join('<span>·</span>')}</div>
     <div class="url"><i></i>manicule.online<b></b></div>`,
    s,
  )
  hit(26.5, 1, 1.6, 1.2)
  cue('drop', 26.5, { g: 1.1 })
  tl.to(S, { glow: 1, gx: 0.5, gy: 0.42, warmth: 0.85, grid: 0.3, duration: 0.6 }, 26.5)
  tl.fromTo(lock, { scale: 1 }, { scale: 1.04, duration: 3.5, ease: 'none' }, 26.5)
  tl.from($(lock, '.mk'), { scale: 0, rotate: -40, duration: 0.8, ease: 'back.out(1.7)' }, 26.5)
  tl.from($$(lock, '.brand .ch'), { yPercent: 115, duration: 0.6, stagger: 0.022 }, 26.58)
  tl.from($(lock, '.tag .ch'), { yPercent: 115, duration: 0.7 }, 27.15)
  cue('swish', 27.1, { g: 0.4 })
  tl.from($$(lock, '.facts span'), { opacity: 0, y: 14, duration: 0.35, stagger: 0.06 }, 27.6)
  for (let i = 0; i < 4; i++) cue('tick', 27.6 + i * 0.12, { p: 1.4 + i * 0.12, g: 0.3 })
  tl.from($(lock, '.url'), { opacity: 0, y: 20, duration: 0.5 }, 28.1)
  tl.from($(lock, '.url b'), { scaleX: 0, duration: 0.7, ease: 'expo.inOut' }, 28.25)
  cue('shimmer', 28.2, { d: 1.6, g: 0.35 })
  cue('chime', 28.25, { g: 0.4 })
  tl.to(S, { fade: 1, duration: 0.5, ease: 'power2.in' }, 29.5)
}

tl.set({}, {}, DURATION)

// ── runtime ──────────────────────────────────────────────
const draw = createGL()
function flashAt(t: number) {
  let f = 0
  let st = 0
  let sh = 0
  for (const x of hits) {
    if (t < x.t) continue
    const dt = t - x.t
    f += x.a * Math.exp(-dt / 0.085)
    st += x.s * Math.exp(-dt / 0.2)
    sh += x.shake * Math.exp(-dt / 0.14)
  }
  return { f: Math.min(f, 1.2), st: Math.min(st, 1.6), sh }
}

function seek(t: number) {
  tl.seek(t, false)
  for (const { el, t0 } of smil) el.setCurrentTime(Math.max(0, t - t0))
  const { f, st, sh } = flashAt(t)
  // deterministic shake
  const x = sh * 14 * Math.sin(t * 91.7) * Math.cos(t * 37.1)
  const y = sh * 10 * Math.sin(t * 73.3 + 1.3)
  stage.style.transform = sh > 0.01 ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)` : ''
  draw(t, S, f, st)
}

declare global {
  interface Window {
    __seek: (t: number) => void
    __ready: boolean
    __duration: number
    __audio: () => Promise<string>
  }
}
window.__seek = seek
window.__duration = DURATION
window.__audio = () => renderAudio(cues, DURATION)

await document.fonts.ready
await Promise.all(['400 100px "Instrument Serif"', '400 20px Geist', '600 20px Geist', '400 20px "Geist Mono"'].map((f) => document.fonts.load(f)))
await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
seek(0)
window.__ready = true

// Live preview: ?play plays in real time, ?t=12.3 freezes on a frame.
const q = new URLSearchParams(location.search)
if (q.has('t')) seek(Number(q.get('t')))
if (q.has('play')) {
  const t0 = performance.now()
  const loop = () => {
    const t = ((performance.now() - t0) / 1000) % DURATION
    seek(t)
    requestAnimationFrame(loop)
  }
  loop()
}
