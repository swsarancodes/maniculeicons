import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import type { IconDef } from '@maniculeicons/icons'

gsap.registerPlugin(DrawSVGPlugin)

/**
 * Hover micro-interactions. Each icon is rendered with data-l on every layer element
 * (and on its copies inside masks), so a preset can move one part — a bell's clapper,
 * a lock's shackle — and every style follows: the punched gap moves with the part.
 */

type Ctx = {
  svg: SVGSVGElement
  tl: gsap.core.Timeline
  /** All copies of layer i (visible + inside masks / clips). */
  L: (...i: number[]) => Element[]
  /** Visible copies only, for draw effects. */
  V: (...i: number[]) => Element[]
  role: (r: string) => number[]
  icon: IconDef
}
type Preset = (c: Ctx) => void

const E = 'power3.out'
const IO = 'power2.inOut'

const whole = (c: Ctx) => c.svg

/**
 * Per-element origin from the bbox of the layer's visible copy. Copies inside masks
 * aren't rendered, so they can't measure themselves — they borrow it and stay in sync.
 */
const org = (c: Ctx, ox: number, oy: number) => (_: number, el: Element) => {
  const n = Number(el.getAttribute('data-l'))
  const vis = (c.V(n)[0] ?? el) as SVGGraphicsElement
  const b = vis.getBBox()
  return `${b.x + b.width * ox} ${b.y + b.height * oy}`
}
const pct = (s: string) => s.split(' ').map((v) => parseFloat(v) / 100) as [number, number]

// --- building blocks ------------------------------------------------------------

const swing =
  (origin: string, amp = 14): Preset =>
  (c) =>
    c.tl.to(whole(c), {
      keyframes: { rotation: [0, amp, -amp * 0.8, amp * 0.5, -amp * 0.25, 0], ease: 'none' },
      transformOrigin: origin,
      duration: 0.8,
      ease: 'sine.inOut',
    })

const spin =
  (deg = 180, dur = 0.9): Preset =>
  (c) =>
    c.tl.to(whole(c), { rotation: deg, transformOrigin: '50% 50%', duration: dur, ease: 'back.out(1.4)' })

const beat: Preset = (c) =>
  c.tl.to(whole(c), {
    keyframes: { scale: [1, 1.2, 0.94, 1.1, 1], ease: 'none' },
    transformOrigin: '50% 55%',
    duration: 0.7,
    ease: 'power1.inOut',
  })

const nudge =
  (dx: number, dy: number, layers?: number[]): Preset =>
  (c) =>
    c.tl.to(layers ? c.L(...layers) : whole(c), {
      keyframes: { x: [0, dx, -dx * 0.25, 0], y: [0, dy, -dy * 0.25, 0], ease: 'none' },
      duration: 0.6,
      ease: 'power2.out',
    })

/** Through and back: leave one way, re-enter from the opposite side. */
const fly =
  (dx: number, dy: number): Preset =>
  (c) =>
    c.tl
      .to(whole(c), { x: dx, y: dy, opacity: 0, duration: 0.28, ease: 'power2.in' })
      .set(whole(c), { x: -dx, y: -dy })
      .to(whole(c), { x: 0, y: 0, opacity: 1, duration: 0.5, ease: E })

const lift =
  (layers: number[], dy = -2.5, rot = 0, origin = '0% 100%'): Preset =>
  (c) =>
    c.tl
      .to(c.L(...layers), { y: dy, rotation: rot, svgOrigin: org(c, ...pct(origin)), duration: 0.3, ease: E })
      .to(c.L(...layers), { y: 0, rotation: 0, duration: 0.5, ease: 'bounce.out' }, '+=0.12')

const pop =
  (layers: number[], from = 0.4): Preset =>
  (c) =>
    c.tl.fromTo(
      c.L(...layers),
      { scale: from, svgOrigin: org(c, 0.5, 0.5) },
      { scale: 1, duration: 0.7, ease: 'elastic.out(1.1, 0.45)', stagger: 0.06 },
    )

const draw =
  (layers?: number[]): Preset =>
  (c) => {
    const els = layers ? c.V(...layers) : c.V(...c.icon.layers.map((_, i) => i))
    c.tl.fromTo(els, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: IO, stagger: 0.08 })
  }

const turn =
  (layers: number[], deg: number, origin = '12 12'): Preset =>
  (c) =>
    c.tl.fromTo(c.L(...layers), { rotation: 0 }, { rotation: deg, svgOrigin: origin, duration: 1, ease: 'power3.inOut' })

const grow =
  (layers: number[], origin = '50% 100%'): Preset =>
  (c) =>
    c.tl.fromTo(
      c.L(...layers),
      { scaleY: 0.2, svgOrigin: org(c, ...pct(origin)) },
      { scaleY: 1, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.07 },
    )

const wave =
  (layers: number[]): Preset =>
  (c) =>
    c.tl.fromTo(c.L(...layers), { opacity: 0.1 }, { opacity: 1, duration: 0.3, stagger: 0.12, ease: 'power1.out' })

const shake: Preset = (c) =>
  c.tl.to(whole(c), { keyframes: { x: [0, -2, 2, -1.5, 1, 0], ease: 'none' }, duration: 0.45 })

const blink =
  (layers?: number[]): Preset =>
  (c) =>
    c.tl.to(layers ? c.L(...layers) : whole(c), {
      keyframes: { scaleY: [1, 0.1, 1], ease: 'none' },
      ...(layers ? { svgOrigin: org(c, 0.5, 0.5) } : { transformOrigin: '50% 50%' }),
      duration: 0.32,
      ease: 'power2.inOut',
    })

/** Squash, jump, land — the generic "I noticed you" for a solid silhouette. */
const hop: Preset = (c) =>
  c.tl
    .to(whole(c), { scaleY: 0.86, scaleX: 1.08, y: 1, transformOrigin: '50% 100%', duration: 0.12, ease: 'power2.out' })
    .to(whole(c), { scaleY: 1.06, scaleX: 0.96, y: -3.5, duration: 0.22, ease: 'power2.out' })
    .to(whole(c), { scaleY: 1, scaleX: 1, y: 0, duration: 0.5, ease: 'bounce.out' })

const float: Preset = (c) =>
  c.tl.to(whole(c), { keyframes: { y: [0, -2.5, 0], ease: 'none' }, duration: 0.7, ease: 'sine.inOut' })

const all =
  (...ps: Preset[]): Preset =>
  (c) => {
    for (const p of ps) {
      const sub = gsap.timeline()
      p({ ...c, tl: sub })
      c.tl.add(sub, 0)
    }
  }

// --- the vocabulary -------------------------------------------------------------

const PRESETS: Record<string, Preset> = {
  manicule: nudge(2.5, 0),
  bell: all(swing('50% 8%', 16), nudge(-1.2, 0, [1])),
  'alarm-clock': all(shake, nudge(0, -1, [2, 3])),
  settings: spin(120, 1),
  aperture: turn([1, 2, 3, 4, 5, 6], 60),
  sun: turn([1, 2, 3, 4, 5, 6, 7, 8], 45),
  heart: beat,
  'heart-pulse': all(beat, draw([1])),
  lock: lift([1], -2.4),
  unlock: lift([1], -1.6, -14, '0% 100%'),
  trash: lift([1, 2], -2.2, -12, '0% 100%'),
  camera: all(pop([1], 0.55), blink([1])),
  eye: blink(),
  'eye-off': blink(),
  search: (c) =>
    c.tl.to(whole(c), {
      keyframes: { x: [0, -1.5, 1.5, 0], rotation: [0, -8, 8, 0], ease: 'none' },
      transformOrigin: '45% 45%',
      duration: 0.8,
      ease: 'sine.inOut',
    }),
  send: fly(7, -7),
  plane: fly(0, -8),
  rocket: fly(0, -8),
  'paper-plane': fly(7, -7),
  'map-pin': (c) =>
    c.tl.to(whole(c), { y: -4, duration: 0.25, ease: 'power2.out' }).to(whole(c), { y: 0, duration: 0.6, ease: 'bounce.out' }),
  navigation: fly(6, -6),
  compass: turn([1], 360),
  clock: turn([1], 360),
  history: all(turn([1], -360), spin(-30, 0.8)),
  stopwatch: turn([1], 360, '12 13.5'),
  timer: turn([1], 360, '12 13.5'),
  hourglass: spin(180, 0.9),
  refresh: spin(360, 0.9),
  'rotate-cw': spin(360, 0.9),
  'rotate-ccw': spin(-360, 0.9),
  repeat: spin(180, 0.9),
  // ── added with the expanded set ──
  'bell-ring': swing('50% 8%', 18),
  'bell-off': swing('50% 8%', 8),
  'refresh-ccw': spin(-360, 0.9),
  loader: spin(360, 1),
  'circle-dashed': spin(90, 0.9),
  contrast: spin(180, 0.9),
  'sun-moon': spin(45, 0.9),
  cookie: spin(30, 0.8),
  earth: spin(30, 0.9),
  webhook: spin(120, 0.9),
  'mouse-pointer': nudge(1.5, 1.5),
  'send-horizontal': fly(8, 0),
  'plane-takeoff': fly(6, -5),
  'plane-landing': fly(6, 4),
  'message-heart': beat,
  'calendar-heart': beat,
  'heart-handshake': beat,
  brain: beat,
  locate: beat,
  'radio-tower': beat,
  'battery-low': blink(),
  lamp: blink(),
  'party-popper': swing('20% 90%', 12),
  tornado: swing('50% 100%', 10),
  sailboat: swing('50% 90%', 8),
  candle: swing('50% 90%', 6),
  'ice-cream': swing('50% 95%', 8),
  beer: swing('50% 95%', 10),
  guitar: swing('50% 90%', 8),
  'test-tube': swing('50% 10%', 10),
  scale: swing('50% 20%', 10),
  drum: shake,
  'traffic-cone': shake,
  balloon: float,
  waves: float,
  fish: nudge(2, 0),
  scooter: nudge(2, 0),
  tram: nudge(2, 0),
  caravan: nudge(2, 0),
  undo: nudge(-2.5, 0),
  redo: nudge(2.5, 0),
  download: nudge(0, 2.5, [1, 2]),
  upload: nudge(0, -2.5, [1, 2]),
  'cloud-download': nudge(0, 2, [1]),
  'cloud-upload': nudge(0, -2, [1]),
  'log-in': nudge(2.5, 0, [1, 2]),
  'log-out': nudge(2.5, 0, [1, 2]),
  'external-link': nudge(1.8, -1.8, [1, 2]),
  toggle: (c) =>
    c.tl.to(c.L(1), { x: -7, duration: 0.35, ease: 'back.inOut(2)' }).to(c.L(1), { x: 0, duration: 0.4, ease: 'back.out(2)' }, '+=0.15'),
  'thumbs-up': swing('20% 90%', -14),
  'thumbs-down': swing('20% 10%', 14),
  hand: swing('50% 90%', 14),
  copy: (c) =>
    c.tl.fromTo(c.L(1), { x: -3, y: -3 }, { x: 0, y: 0, duration: 0.6, ease: 'back.out(2)' }),
  link: (c) =>
    c.tl
      .to(c.L(0), { x: 1.5, y: -1.5, duration: 0.25, ease: E })
      .to(c.L(1), { x: -1.5, y: 1.5, duration: 0.25, ease: E }, 0)
      .to(c.L(0, 1), { x: 0, y: 0, duration: 0.5, ease: 'back.out(3)' }),
  share: pop([0, 1, 2], 0.3),
  wifi: wave([3, 0, 1, 2]),
  'wifi-off': wave([3, 0, 1, 2]),
  volume: wave([1, 2]),
  rss: wave([0, 1, 2]),
  podcast: wave([0, 2, 3]),
  'bar-chart': grow([0, 1, 2]),
  'bar-chart-horizontal': grow([0, 1, 2], '0% 50%'),
  'line-chart': draw([0, 1]),
  'trending-up': draw(),
  'trending-down': draw(),
  activity: draw(),
  coffee: (c) =>
    c.tl.fromTo(c.L(2), { y: 2, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: E }),
  star: all(spin(72, 0.8), beat),
  sparkles: all(pop([0], 0.7), pop([1, 2], 0)),
  'magic-wand': all(swing('10% 90%', -10), pop([0], 0)),
  zap: (c) => c.tl.to(whole(c), { keyframes: { opacity: [1, 0.2, 1, 0.4, 1], ease: 'none' }, duration: 0.5 }),
  lightbulb: (c) => c.tl.to(c.L(1), { keyframes: { opacity: [1, 0.3, 1, 0.5, 1], ease: 'none' }, duration: 0.6 }),
  flame: all(swing('50% 100%', 5), pop([1], 0.5)),
  moon: swing('50% 50%', -18),
  cloud: nudge(2.5, 0),
  'cloud-rain': nudge(0, 1.5, [1, 2, 3]),
  'cloud-snow': nudge(0, 1.5, [1, 2, 3, 4, 5]),
  wind: nudge(2.5, 0),
  snowflake: spin(60, 0.9),
  user: nudge(0, -1.5, [1]),
  music: (c) =>
    c.tl.to(c.L(1, 2), { keyframes: { y: [0, -2, 0], ease: 'none' }, duration: 0.45, stagger: 0.12, ease: 'power1.out' }),
  'shopping-cart': nudge(3, 0),
  truck: nudge(3, 0),
  car: nudge(3, 0),
  bike: nudge(3, 0),
  bus: nudge(3, 0),
  train: nudge(3, 0),
  ship: swing('50% 90%', 6),
  key: (c) =>
    c.tl.to(whole(c), { keyframes: { rotation: [0, 30, 0], ease: 'none' }, transformOrigin: '50% 50%', duration: 0.8, ease: 'power2.inOut' }),
  plus: spin(90, 0.6),
  x: spin(90, 0.6),
  'plus-circle': spin(90, 0.6),
  'x-circle': shake,
  'alert-triangle': shake,
  'alert-circle': shake,
  'help-circle': swing('50% 50%', 12),
  menu: (c) =>
    c.tl.fromTo(c.L(0, 1, 2), { scaleX: 0.3, svgOrigin: org(c, 0, 0.5) }, { scaleX: 1, duration: 0.5, stagger: 0.06, ease: 'back.out(2)' }),
  maximize: (c) => c.tl.to(whole(c), { keyframes: { scale: [1, 1.15, 1], ease: 'none' }, transformOrigin: '50% 50%', duration: 0.6 }),
  expand: (c) => c.tl.to(whole(c), { keyframes: { scale: [1, 1.15, 1], ease: 'none' }, transformOrigin: '50% 50%', duration: 0.6 }),
  minimize: (c) => c.tl.to(whole(c), { keyframes: { scale: [1, 0.85, 1], ease: 'none' }, transformOrigin: '50% 50%', duration: 0.6 }),
  shrink: (c) => c.tl.to(whole(c), { keyframes: { scale: [1, 0.85, 1], ease: 'none' }, transformOrigin: '50% 50%', duration: 0.6 }),
  power: draw([1]),
  check: draw(),
  'check-circle': draw([1]),
  dice: spin(180, 0.8),
  globe: swing('50% 50%', 14),
  target: pop([1, 2], 0.2),
  gift: lift([1], -2),
  mail: blink([1]),
  bookmark: (c) =>
    c.tl.to(whole(c), { keyframes: { scaleY: [1, 1.12, 1], ease: 'none' }, transformOrigin: '50% 0%', duration: 0.5 }),
  flag: swing('20% 90%', 8),
  'message-circle': float,
  'message-square': float,
  messages: float,
  inbox: nudge(0, 1.5, [1]),
  smile: beat,
  'battery-charging': (c) => c.tl.to(c.L(1), { keyframes: { opacity: [1, 0.2, 1, 0.2, 1], ease: 'none' }, duration: 0.7 }),
  battery: grow([1], '0% 50%'),
  gem: spin(360, 1),
  coins: nudge(0, -2.5, [1]),
  dumbbell: nudge(0, -2.5),
  atom: turn([0, 1, 2], 60),
  disc: turn([0, 1], 360),
  'play-circle': pop([1], 0.4),
  play: nudge(2, 0),
  'skip-forward': nudge(2.5, 0),
  'skip-back': nudge(-2.5, 0),
  'fast-forward': nudge(2.5, 0),
  rewind: nudge(-2.5, 0),
  shuffle: draw(),
  scissors: swing('30% 50%', 10),
  brush: swing('80% 90%', -12),
  hammer: swing('20% 80%', -20),
  wrench: swing('20% 80%', -18),
  anchor: swing('50% 10%', 10),
  tent: swing('50% 100%', 4),
}

const DIRS: Record<string, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
  'up-right': [0.75, -0.75],
  'down-left': [-0.75, 0.75],
  'down-right': [0.75, 0.75],
  'up-left': [-0.75, -0.75],
}

function presetFor(icon: IconDef): Preset {
  const p = PRESETS[icon.name] ?? (icon.name.startsWith('zoom-') ? PRESETS.search : undefined)
  if (p) return p
  // Arrows and chevrons nudge the way they point; corner arrows the way their head points.
  const m =
    icon.name.match(/^corner-(?:up|down)-(left|right)$/) ??
    icon.name.match(/^(?:arrow(?:-big)?|chevrons?)-(up-right|up-left|down-left|down-right|up|down|left|right)/)
  if (m) {
    const [dx, dy] = DIRS[m[1]]
    return nudge(dx * 3, dy * 3)
  }
  const roles = icon.layers.map((l) => l.role ?? ('line' in l || 'poly' in l ? 'line' : 'base'))
  const accents = roles.flatMap((r, i) => (r === 'accent' ? [i] : []))
  const lines = roles.flatMap((r, i) => (r === 'line' ? [i] : []))
  if (roles.every((r) => r === 'line')) return all(draw(), nudge(0, -1.5))
  if (accents.length) return all(hop, pop(accents, 0.3), ...(lines.length ? [draw(lines)] : []))
  if (lines.length) return all(hop, draw(lines))
  return hop
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

const running = new WeakMap<SVGSVGElement, gsap.core.Timeline>()

/** Play the icon's hover motion on an already rendered (tagLayers) svg. */
export function playMotion(svg: SVGSVGElement | null | undefined, icon: IconDef) {
  if (!svg || reduced()) return
  // The animated style draws itself: rewind its SMIL clock so it draws again,
  // then let the motion play on top.
  if (svg.querySelector('animate')) svg.setCurrentTime(0)
  const prev = running.get(svg)
  if (prev?.isActive()) return
  prev?.progress(1).kill()
  const L = (...i: number[]) => i.flatMap((n) => Array.from(svg.querySelectorAll(`[data-l="${n}"]`)))
  const V = (...i: number[]) => L(...i).filter((el) => !el.closest('mask,clipPath'))
  const role = (r: string) =>
    Array.from(new Set(Array.from(svg.querySelectorAll(`[data-role="${r}"]`)).map((el) => Number(el.getAttribute('data-l')))))
  const touched = () => [svg, ...Array.from(svg.querySelectorAll('[data-l]'))]
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(touched(), { clearProps: 'transform,opacity,strokeDasharray,strokeDashoffset' })
    },
  })
  presetFor(icon)({ svg, tl, L, V, role, icon })
  running.set(svg, tl)
  return tl
}

/** Handlers for a hover target that contains an icon svg. */
export function hoverMotion(icon: IconDef) {
  return {
    onPointerEnter: (e: { currentTarget: Element }) => playMotion(e.currentTarget.querySelector('svg'), icon),
    onFocus: (e: { currentTarget: Element }) => playMotion(e.currentTarget.querySelector('svg'), icon),
  }
}
