import type { Layer } from '@maniculeicons/icons'

/**
 * Just enough SVG geometry for the Lab and sketch search: parse path data,
 * move and scale it, and flatten any layer (curves and arcs included) to
 * polylines. Pure functions, no DOM, so it runs in tests and workers alike.
 */

export type Pt = [number, number]

/** A command with absolute coordinates; H/V/S/T are expanded to L/C/Q. */
export type Abs =
  | { c: 'M' | 'L'; p: Pt }
  | { c: 'C'; p1: Pt; p2: Pt; p: Pt }
  | { c: 'Q'; p1: Pt; p: Pt }
  | { c: 'A'; rx: number; ry: number; rot: number; large: boolean; sweep: boolean; p: Pt }
  | { c: 'Z'; p: Pt }

const ARGS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }

/** Tokenize path data into commands with their raw numbers. Throws on malformed data. */
export function tokenize(d: string): { cmd: string; args: number[] }[] {
  const out: { cmd: string; args: number[] }[] = []
  let i = 0
  const n = d.length
  const skip = () => {
    while (i < n && /[\s,]/.test(d[i])) i++
  }
  const num = (flag = false): number => {
    skip()
    if (flag) {
      const ch = d[i]
      if (ch !== '0' && ch !== '1') throw new Error(`Expected an arc flag at ${i}`)
      i++
      return ch === '1' ? 1 : 0
    }
    const m = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(d.slice(i))
    if (!m) throw new Error(`Expected a number at ${i}`)
    i += m[0].length
    return parseFloat(m[0])
  }
  let cmd = ''
  while (true) {
    skip()
    if (i >= n) break
    const ch = d[i]
    if (/[a-zA-Z]/.test(ch)) {
      if (!(ch.toUpperCase() in ARGS)) throw new Error(`Unknown command "${ch}"`)
      cmd = ch
      i++
      if (cmd.toUpperCase() === 'Z') {
        out.push({ cmd, args: [] })
        continue
      }
    } else if (!cmd || cmd.toUpperCase() === 'Z') {
      throw new Error(`Path must start with a command`)
    }
    const k = ARGS[cmd.toUpperCase()]
    const args: number[] = []
    for (let j = 0; j < k; j++) args.push(num(cmd.toUpperCase() === 'A' && (j === 3 || j === 4)))
    out.push({ cmd, args })
    // further pairs after M are implicit L
    if (cmd === 'M') cmd = 'L'
    else if (cmd === 'm') cmd = 'l'
  }
  if (out.length && out[0].cmd.toUpperCase() !== 'M') throw new Error('Path must start with M')
  return out
}

/** Absolute, simplified commands. */
export function toAbsolute(d: string): Abs[] {
  const out: Abs[] = []
  let cur: Pt = [0, 0]
  let start: Pt = [0, 0]
  let lastCtrl: Pt | null = null
  let lastQ: Pt | null = null
  for (const { cmd, args: a } of tokenize(d)) {
    const rel = cmd === cmd.toLowerCase()
    const C = cmd.toUpperCase()
    const at = (x: number, y: number): Pt => (rel ? [cur[0] + x, cur[1] + y] : [x, y])
    let ctrl: Pt | null = null
    let q: Pt | null = null
    switch (C) {
      case 'M':
        cur = at(a[0], a[1])
        start = cur
        out.push({ c: 'M', p: cur })
        break
      case 'L':
        cur = at(a[0], a[1])
        out.push({ c: 'L', p: cur })
        break
      case 'H':
        cur = [rel ? cur[0] + a[0] : a[0], cur[1]]
        out.push({ c: 'L', p: cur })
        break
      case 'V':
        cur = [cur[0], rel ? cur[1] + a[0] : a[0]]
        out.push({ c: 'L', p: cur })
        break
      case 'C': {
        const p1 = at(a[0], a[1])
        const p2 = at(a[2], a[3])
        cur = at(a[4], a[5])
        out.push({ c: 'C', p1, p2, p: cur })
        ctrl = p2
        break
      }
      case 'S': {
        const p1: Pt = lastCtrl ? [2 * cur[0] - lastCtrl[0], 2 * cur[1] - lastCtrl[1]] : cur
        const p2 = at(a[0], a[1])
        cur = at(a[2], a[3])
        out.push({ c: 'C', p1, p2, p: cur })
        ctrl = p2
        break
      }
      case 'Q': {
        const p1 = at(a[0], a[1])
        cur = at(a[2], a[3])
        out.push({ c: 'Q', p1, p: cur })
        q = p1
        break
      }
      case 'T': {
        const p1: Pt = lastQ ? [2 * cur[0] - lastQ[0], 2 * cur[1] - lastQ[1]] : cur
        cur = at(a[0], a[1])
        out.push({ c: 'Q', p1, p: cur })
        q = p1
        break
      }
      case 'A':
        cur = at(a[5], a[6])
        out.push({ c: 'A', rx: Math.abs(a[0]), ry: Math.abs(a[1]), rot: a[2], large: !!a[3], sweep: !!a[4], p: cur })
        break
      case 'Z':
        cur = start
        out.push({ c: 'Z', p: start })
        break
    }
    lastCtrl = ctrl
    lastQ = q
  }
  return out
}

/** Short, stable number formatting: at most 3 decimals, no trailing zeros. */
export const fmt = (v: number) => {
  const r = Math.round(v * 1000) / 1000
  return String(Object.is(r, -0) ? 0 : r)
}

/** Absolute commands back to compact path data. */
export function absToPath(abs: Abs[], map: (p: Pt) => Pt = (p) => p, scale = 1): string {
  const T = (p: Pt) => {
    const [x, y] = map(p)
    return `${fmt(x)} ${fmt(y)}`
  }
  return abs
    .map((s) => {
      switch (s.c) {
        case 'M':
        case 'L':
          return `${s.c}${T(s.p)}`
        case 'C':
          return `C${T(s.p1)} ${T(s.p2)} ${T(s.p)}`
        case 'Q':
          return `Q${T(s.p1)} ${T(s.p)}`
        case 'A':
          return `A${fmt(s.rx * scale)} ${fmt(s.ry * scale)} ${fmt(s.rot)} ${s.large ? 1 : 0} ${s.sweep ? 1 : 0} ${T(s.p)}`
        case 'Z':
          return 'Z'
      }
    })
    .join('')
}

/** Move and scale path data (uniformly), returning absolute path data. */
export function transformPath(d: string, scale: number, tx = 0, ty = 0): string {
  return absToPath(toAbsolute(d), ([x, y]) => [x * scale + tx, y * scale + ty], scale)
}

/** An editable point of a path: an on-curve node or a curve handle. */
export interface PathNode {
  /** index into toAbsolute(d) */
  i: number
  key: 'p' | 'p1' | 'p2'
  pt: Pt
  /** the on-curve point a handle belongs to, to draw its arm */
  arm?: Pt
}

export function pathNodes(d: string): PathNode[] {
  const out: PathNode[] = []
  let prev: Pt = [0, 0]
  toAbsolute(d).forEach((s, i) => {
    if (s.c === 'C') {
      out.push({ i, key: 'p1', pt: s.p1, arm: prev }, { i, key: 'p2', pt: s.p2, arm: s.p })
    } else if (s.c === 'Q') out.push({ i, key: 'p1', pt: s.p1, arm: prev })
    if (s.c !== 'Z') out.push({ i, key: 'p', pt: s.p })
    prev = s.p
  })
  return out
}

/** Move one node of a path. The result is absolute path data. */
export function movePathNode(d: string, i: number, key: PathNode['key'], to: Pt): string {
  const abs = toAbsolute(d)
  const s = abs[i] as Abs & { p1?: Pt; p2?: Pt }
  if (!s) return d
  if (key === 'p') {
    const [dx, dy] = [to[0] - s.p[0], to[1] - s.p[1]]
    // curve handles ride along with their node
    if (s.c === 'C') s.p2 = [s.p2![0] + dx, s.p2![1] + dy]
    const next = abs[i + 1] as (Abs & { p1?: Pt }) | undefined
    if (next?.c === 'C') next.p1 = [next.p1![0] + dx, next.p1![1] + dy]
    // the subpath start also closes it — and a last point drawn back onto the start moves with it
    if (s.c === 'M') {
      let last = -1
      for (let j = i + 1; j < abs.length && abs[j].c !== 'M'; j++) {
        if (abs[j].c === 'Z') abs[j].p = to
        else last = j
      }
      const end = abs[last] as (Abs & { p2?: Pt }) | undefined
      if (end && Math.abs(end.p[0] - s.p[0]) < 1e-6 && Math.abs(end.p[1] - s.p[1]) < 1e-6) {
        if (end.c === 'C') end.p2 = [end.p2![0] + dx, end.p2![1] + dy]
        end.p = to
      }
    }
    s.p = to
  } else s[key] = to
  return absToPath(abs)
}

/* ── flattening ─────────────────────────────────────────────── */

const steps = (len: number, per = 1.2) => Math.max(4, Math.min(64, Math.ceil(len / per)))
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1])

/** Endpoint → center arc parameterization (SVG spec F.6.5), sampled. */
function arcPoints(from: Pt, s: Extract<Abs, { c: 'A' }>): Pt[] {
  const [x1, y1] = from
  const [x2, y2] = s.p
  let { rx, ry } = s
  if (!rx || !ry || (x1 === x2 && y1 === y2)) return [s.p]
  const phi = (s.rot * Math.PI) / 180
  const cos = Math.cos(phi)
  const sin = Math.sin(phi)
  const dx = (x1 - x2) / 2
  const dy = (y1 - y2) / 2
  const x1p = cos * dx + sin * dy
  const y1p = -sin * dx + cos * dy
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
  if (lambda > 1) {
    rx *= Math.sqrt(lambda)
    ry *= Math.sqrt(lambda)
  }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
  let co = Math.sqrt(Math.max(0, num / den))
  if (s.large === s.sweep) co = -co
  const cxp = (co * rx * y1p) / ry
  const cyp = (-co * ry * x1p) / rx
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2
  const ang = (ux: number, uy: number, vx: number, vy: number) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
    return a
  }
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
  if (!s.sweep && dt > 0) dt -= 2 * Math.PI
  if (s.sweep && dt < 0) dt += 2 * Math.PI
  const n = steps(Math.abs(dt) * Math.max(rx, ry))
  const pts: Pt[] = []
  for (let i = 1; i <= n; i++) {
    const t = t1 + (dt * i) / n
    pts.push([cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos])
  }
  pts[pts.length - 1] = s.p
  return pts
}

/** Flatten path data to polylines, one per subpath. */
export function flattenPath(d: string): Pt[][] {
  const lines: Pt[][] = []
  let line: Pt[] = []
  let cur: Pt = [0, 0]
  for (const s of toAbsolute(d)) {
    if (s.c === 'M') {
      if (line.length > 1) lines.push(line)
      line = [s.p]
    } else if (s.c === 'L' || s.c === 'Z') {
      line.push(s.p)
    } else if (s.c === 'C') {
      const n = steps(dist(cur, s.p1) + dist(s.p1, s.p2) + dist(s.p2, s.p))
      for (let i = 1; i <= n; i++) {
        const t = i / n
        const u = 1 - t
        line.push([
          u * u * u * cur[0] + 3 * u * u * t * s.p1[0] + 3 * u * t * t * s.p2[0] + t * t * t * s.p[0],
          u * u * u * cur[1] + 3 * u * u * t * s.p1[1] + 3 * u * t * t * s.p2[1] + t * t * t * s.p[1],
        ])
      }
    } else if (s.c === 'Q') {
      const n = steps(dist(cur, s.p1) + dist(s.p1, s.p))
      for (let i = 1; i <= n; i++) {
        const t = i / n
        const u = 1 - t
        line.push([u * u * cur[0] + 2 * u * t * s.p1[0] + t * t * s.p[0], u * u * cur[1] + 2 * u * t * s.p1[1] + t * t * s.p[1]])
      }
    } else if (s.c === 'A') {
      line.push(...arcPoints(cur, s))
    }
    cur = s.p
    if (s.c === 'Z') {
      if (line.length > 1) lines.push(line)
      line = [s.p]
    }
  }
  if (line.length > 1) lines.push(line)
  return lines
}

function ellipsePts(cx: number, cy: number, rx: number, ry: number): Pt[] {
  const n = steps(2 * Math.PI * Math.max(rx, ry))
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * 2 * Math.PI
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)] as Pt
  })
}

/** Rect as path data, honoring a corner radius. */
export function rectPath(x: number, y: number, w: number, h: number, rx = 0): string {
  const r = Math.max(0, Math.min(rx, w / 2, h / 2))
  if (!r) return `M${fmt(x)} ${fmt(y)}H${fmt(x + w)}V${fmt(y + h)}H${fmt(x)}Z`
  const a = `A${fmt(r)} ${fmt(r)} 0 0 1`
  return (
    `M${fmt(x + r)} ${fmt(y)}H${fmt(x + w - r)}${a} ${fmt(x + w)} ${fmt(y + r)}V${fmt(y + h - r)}` +
    `${a} ${fmt(x + w - r)} ${fmt(y + h)}H${fmt(x + r)}${a} ${fmt(x)} ${fmt(y + h - r)}V${fmt(y + r)}${a} ${fmt(x + r)} ${fmt(y)}Z`
  )
}

export function parsePoints(s: string): Pt[] {
  const n = s.trim().split(/[\s,]+/).filter(Boolean).map(Number)
  const pts: Pt[] = []
  for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]])
  return pts
}

/** Any layer as polylines on the 24 grid. Malformed geometry yields nothing. */
export function layerPolylines(l: Layer): Pt[][] {
  try {
    if ('path' in l) return flattenPath(l.path)
    if ('circle' in l) return [ellipsePts(l.circle[0], l.circle[1], l.circle[2], l.circle[2])]
    if ('ellipse' in l) return [ellipsePts(...l.ellipse)]
    if ('rect' in l) return flattenPath(rectPath(...(l.rect as [number, number, number, number, number?])))
    if ('line' in l) return [[[l.line[0], l.line[1]], [l.line[2], l.line[3]]]]
    if ('poly' in l) return [parsePoints(l.poly)]
  } catch {
    /* fall through */
  }
  return []
}

/** Move a whole layer on the grid. */
export function translateLayer(l: Layer, dx: number, dy: number): Layer {
  const r = (v: number) => +fmt(v)
  if ('path' in l) return { ...l, path: transformPath(l.path, 1, dx, dy) }
  if ('circle' in l) return { ...l, circle: [r(l.circle[0] + dx), r(l.circle[1] + dy), l.circle[2]] }
  if ('ellipse' in l) return { ...l, ellipse: [r(l.ellipse[0] + dx), r(l.ellipse[1] + dy), l.ellipse[2], l.ellipse[3]] }
  if ('rect' in l) {
    const [x, y, w, h, rx] = l.rect
    return { ...l, rect: rx ? [r(x + dx), r(y + dy), w, h, rx] : [r(x + dx), r(y + dy), w, h] }
  }
  if ('line' in l) return { ...l, line: [r(l.line[0] + dx), r(l.line[1] + dy), r(l.line[2] + dx), r(l.line[3] + dy)] }
  return { ...l, poly: parsePoints(l.poly).map(([x, y]) => `${fmt(x + dx)} ${fmt(y + dy)}`).join(' ') }
}

/** Bounding box of a layer: [x0, y0, x1, y1]. */
export function layerBounds(l: Layer): [number, number, number, number] | null {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const line of layerPolylines(l))
    for (const [x, y] of line) {
      x0 = Math.min(x0, x)
      y0 = Math.min(y0, y)
      x1 = Math.max(x1, x)
      y1 = Math.max(y1, y)
    }
  return Number.isFinite(x0) ? [x0, y0, x1, y1] : null
}
