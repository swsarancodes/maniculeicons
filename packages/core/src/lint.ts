import { CATEGORIES, type IconDef, type Layer, type LayerRole } from './types'

/** One finding about an icon. Errors fail `bun run check`; warnings are advice. */
export interface LintIssue {
  level: 'error' | 'warn'
  /** index of the layer the issue is about, when it is about one */
  layer?: number
  message: string
}

export const layerRole = (l: Layer): LayerRole => l.role ?? ('line' in l || 'poly' in l ? 'line' : 'base')

const inBounds = (...n: number[]) => n.every((v) => v >= 0.5 && v <= 23.5)
const finite = (...n: number[]) => n.every((v) => Number.isFinite(v))
const A = (role: LayerRole) => (role === 'accent' ? 'An' : 'A')

/**
 * The drawing rules every icon in the set follows — the same rules `bun run check`
 * enforces, so the Lab can say up front what a pull request would be told.
 */
export function lintIcon(icon: IconDef): LintIssue[] {
  const out: LintIssue[] = []
  const err = (message: string, layer?: number) => out.push({ level: 'error', message, layer })
  const warn = (message: string, layer?: number) => out.push({ level: 'warn', message, layer })

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(icon.name)) err('Name must be kebab-case, like "arrow-up".')
  if (!(icon.category in CATEGORIES)) err(`Unknown category "${icon.category}".`)
  if (!icon.layers.length) err('No layers yet.')
  else if (!icon.layers.some((l) => ['base', 'accent'].includes(layerRole(l))))
    warn('No base or accent layer, so the solid styles will look like outline.')

  icon.layers.forEach((l, i) => {
    const r = layerRole(l)
    if ((r === 'base' || r === 'accent') && ('line' in l || 'poly' in l)) err(`${A(r)} ${r} must be a closed shape, not a line or poly.`, i)
    if ('path' in l) {
      if (!l.path.trim()) err('Empty path.', i)
      else if (/[^MmLlHhVvCcSsQqTtAaZz0-9.,eE\s+-]/.test(l.path)) err('Invalid characters in the path data.', i)
      else if ((r === 'base' || r === 'accent') && !/z\s*$/i.test(l.path.trim())) err(`${A(r)} ${r} path must be closed (end with Z).`, i)
    }
    if ('circle' in l) {
      const [cx, cy, rr] = l.circle
      if (!finite(cx, cy, rr) || rr <= 0) err('Circle needs a center and a positive radius.', i)
      else if (!inBounds(cx - rr, cy - rr, cx + rr, cy + rr)) warn('Circle leaves the grid.', i)
    }
    if ('rect' in l) {
      const [x, y, w, h] = l.rect
      if (!finite(x, y, w, h) || w <= 0 || h <= 0) err('Rect needs a position and a positive size.', i)
      else if (!inBounds(x, y, x + w, y + h)) warn('Rect leaves the grid.', i)
    }
    if ('ellipse' in l) {
      const [cx, cy, rx, ry] = l.ellipse
      if (!finite(cx, cy, rx, ry) || rx <= 0 || ry <= 0) err('Ellipse needs a center and positive radii.', i)
      else if (!inBounds(cx - rx, cy - ry, cx + rx, cy + ry)) warn('Ellipse leaves the grid.', i)
    }
    if ('line' in l) {
      if (!finite(...l.line)) err('Line needs two points.', i)
      else if (!inBounds(...l.line)) warn('Line leaves the grid.', i)
    }
    if ('poly' in l) {
      const n = l.poly.trim().split(/[\s,]+/).filter(Boolean).map(Number)
      if (n.length < 4 || n.length % 2 || !finite(...n)) err('Poly needs pairs of numbers, at least two points.', i)
      else if (!inBounds(...n)) warn('Poly leaves the grid.', i)
    }
  })
  return out
}
