import type { IconDef } from '@maniculeicons/icons'
import { layerPolylines, type Pt } from './pathdata'

/**
 * Draw to search. Both the sketch and every icon are reduced to the same thing:
 * their strokes, fitted into an N×N box (aspect kept), rasterized, and turned
 * into a distance field. Likeness is the symmetric chamfer distance — how far,
 * on average, each drawn pixel is from the icon's lines and vice versa.
 */

export const N = 32
/** distances beyond this count the same, so one stray stroke can't sink a match */
const CAP = 6

export interface Signature {
  /** indices of the pixels the strokes touch */
  on: Int32Array
  /** distance from every pixel to the nearest stroke pixel */
  field: Float32Array
}

/** Fit polylines into the grid, centered, leaving a margin. */
function fit(lines: Pt[][]): Pt[][] {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const l of lines)
    for (const [x, y] of l) {
      if (x < x0) x0 = x
      if (y < y0) y0 = y
      if (x > x1) x1 = x
      if (y > y1) y1 = y
    }
  if (!Number.isFinite(x0)) return []
  const span = Math.max(x1 - x0, y1 - y0, 1e-6)
  const s = (N * 0.82) / span
  const ox = N / 2 - ((x0 + x1) / 2) * s
  const oy = N / 2 - ((y0 + y1) / 2) * s
  return lines.map((l) => l.map(([x, y]) => [x * s + ox, y * s + oy] as Pt))
}

function raster(lines: Pt[][]): Uint8Array {
  const g = new Uint8Array(N * N)
  const plot = (x: number, y: number) => {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    if (ix >= 0 && iy >= 0 && ix < N && iy < N) g[iy * N + ix] = 1
  }
  for (const l of lines) {
    if (l.length === 1) plot(...l[0])
    for (let i = 1; i < l.length; i++) {
      const [ax, ay] = l[i - 1]
      const [bx, by] = l[i]
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2))
      for (let k = 0; k <= n; k++) plot(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n)
    }
  }
  return g
}

/** Two-pass chamfer distance transform (1, √2). */
function field(g: Uint8Array): Float32Array {
  const D = new Float32Array(N * N).fill(1e6)
  for (let i = 0; i < g.length; i++) if (g[i]) D[i] = 0
  const R = Math.SQRT2
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x
      let v = D[i]
      if (x > 0) v = Math.min(v, D[i - 1] + 1)
      if (y > 0) {
        v = Math.min(v, D[i - N] + 1)
        if (x > 0) v = Math.min(v, D[i - N - 1] + R)
        if (x < N - 1) v = Math.min(v, D[i - N + 1] + R)
      }
      D[i] = v
    }
  for (let y = N - 1; y >= 0; y--)
    for (let x = N - 1; x >= 0; x--) {
      const i = y * N + x
      let v = D[i]
      if (x < N - 1) v = Math.min(v, D[i + 1] + 1)
      if (y < N - 1) {
        v = Math.min(v, D[i + N] + 1)
        if (x < N - 1) v = Math.min(v, D[i + N + 1] + R)
        if (x > 0) v = Math.min(v, D[i + N - 1] + R)
      }
      D[i] = v
    }
  return D
}

export function signature(lines: Pt[][]): Signature | null {
  const g = raster(fit(lines.filter((l) => l.length)))
  const on: number[] = []
  for (let i = 0; i < g.length; i++) if (g[i]) on.push(i)
  if (!on.length) return null
  return { on: Int32Array.from(on), field: field(g) }
}

const iconSigs = new Map<string, Signature | null>()
/** The icon's signature, computed once. */
export function iconSignature(icon: IconDef): Signature | null {
  let s = iconSigs.get(icon.name)
  if (s === undefined) {
    s = signature(icon.layers.flatMap(layerPolylines))
    iconSigs.set(icon.name, s)
  }
  return s
}

const mean = (on: Int32Array, f: Float32Array) => {
  let t = 0
  for (let i = 0; i < on.length; i++) t += Math.min(CAP, f[on[i]])
  return t / on.length
}

/** Lower is more alike; 0 is identical. */
export function likeness(a: Signature, b: Signature): number {
  return mean(a.on, b.field) + mean(b.on, a.field)
}

/** Icons ranked by how much they look like the strokes, best first. */
export function rankBySketch<T extends IconDef>(pool: readonly T[], strokes: Pt[][], limit = 48): T[] {
  const sk = signature(strokes)
  if (!sk) return []
  return pool
    .map((icon) => {
      const s = iconSignature(icon)
      return [icon, s ? likeness(sk, s) : Infinity] as const
    })
    .filter(([, d]) => Number.isFinite(d))
    .sort((a, b) => a[1] - b[1])
    .slice(0, limit)
    .map(([i]) => i)
}
