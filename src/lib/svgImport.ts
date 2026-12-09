import type { Layer, LayerRole } from '@maniculeicons/icons'
import { fmt, transformPath } from './pathdata'

/**
 * Turn whatever someone pastes into Lab layers:
 *   - SVG markup from any icon set (24 grid or not — it is rescaled to 24),
 *   - bare path data (`M3 9a2 2 0 0 1…`),
 *   - an IconDef or a layer list copied out of a category file or the Lab.
 * No DOM needed, so it runs in tests too.
 */

export interface Imported {
  layers: Layer[]
  name?: string
  tags?: string[]
  category?: string
  notes: string[]
}

const num = (v: string | undefined, d = 0) => {
  const n = parseFloat(v ?? '')
  return Number.isFinite(n) ? n : d
}

function attrs(tag: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)')/g)) out[m[1].toLowerCase()] = m[3] ?? m[4] ?? ''
  // inline style declarations count too (fill:none and friends)
  if (out.style)
    for (const decl of out.style.split(';')) {
      const [k, v] = decl.split(':').map((s) => s?.trim())
      if (k && v && !(k in out)) out[k.toLowerCase()] = v
    }
  return out
}

const closed = (d: string) => /z\s*$/i.test(d.trim())

/** Bare path data, a layer list, or an IconDef as JSON or a TS object literal. */
function fromCode(text: string): Imported | null {
  const t = text.trim()
  if (/^[Mm][\s\d.+-]/.test(t)) {
    try {
      transformPath(t, 1) // validates
      return { layers: [{ path: t, ...(closed(t) ? {} : { role: 'line' as const }) }], notes: [] }
    } catch (e) {
      return { layers: [], notes: [`That path data doesn’t parse: ${(e as Error).message}.`] }
    }
  }
  if (!/^[[{]/.test(t)) return null
  // TS object literal → JSON: quote keys, single → double quotes, drop trailing commas and comments
  const json = t
    .replace(/\/\/.*$/gm, '')
    .replace(/([{,]\s*)([a-zA-Z_$][\w$]*)\s*:/g, '$1"$2":')
    .replace(/'((?:\\.|[^'\\])*)'/g, (_, s: string) => JSON.stringify(s.replace(/\\(.)/g, '$1')))
    .replace(/,\s*([}\]])/g, '$1')
    .replace(/,\s*$/, '')
  try {
    const v = JSON.parse(json) as unknown
    const obj = (Array.isArray(v) ? { layers: v } : v) as { name?: unknown; tags?: unknown; category?: unknown; layers?: unknown }
    if (!Array.isArray(obj.layers)) return null
    const layers = obj.layers.filter(isLayer)
    const notes = layers.length < obj.layers.length ? [`Skipped ${obj.layers.length - layers.length} entries that aren’t layers.`] : []
    return {
      layers,
      name: typeof obj.name === 'string' ? obj.name : undefined,
      category: typeof obj.category === 'string' ? obj.category : undefined,
      tags: Array.isArray(obj.tags) ? obj.tags.filter((x): x is string => typeof x === 'string') : undefined,
      notes,
    }
  } catch {
    return null
  }
}

const ROLES = ['base', 'accent', 'line', 'cut']
const nums = (v: unknown, n: number) => Array.isArray(v) && v.length >= n && v.every((x) => typeof x === 'number')
export function isLayer(l: unknown): l is Layer {
  if (!l || typeof l !== 'object') return false
  const o = l as Record<string, unknown>
  if (o.role !== undefined && !ROLES.includes(o.role as string)) return false
  return (
    typeof o.path === 'string' ||
    typeof o.poly === 'string' ||
    nums(o.circle, 3) ||
    nums(o.rect, 4) ||
    nums(o.ellipse, 4) ||
    nums(o.line, 4)
  )
}

export function importText(text: string): Imported {
  const code = fromCode(text)
  if (code) return code
  if (!/<svg[\s>]/i.test(text)) return { layers: [], notes: ['Paste SVG markup, path data, or an icon definition.'] }

  const notes: string[] = []
  // typed by hand, the opening tag may not be finished yet
  const svgTag = /<svg\b[^>]*>/i.exec(text)?.[0]
  if (!svgTag) return { layers: [], notes: ['Finish the opening <svg …> tag.'] }
  const sa = attrs(svgTag)
  let [vx, vy, vw, vh] = [0, 0, 24, 24]
  if (sa.viewbox) {
    const v = sa.viewbox.split(/[\s,]+/).map(Number)
    if (v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0) [vx, vy, vw, vh] = v
  } else if (sa.width && sa.height) {
    ;[vw, vh] = [num(sa.width, 24), num(sa.height, 24)]
  }
  const s = 24 / Math.max(vw, vh)
  // center a non-square box on the grid
  const tx = -vx * s + (24 - vw * s) / 2
  const ty = -vy * s + (24 - vh * s) / 2
  if (vw !== 24 || vh !== 24) notes.push(`Rescaled from a ${fmt(vw)}×${fmt(vh)} box to the 24 grid.`)
  const P = (x: number, y: number) => [+fmt(x * s + tx), +fmt(y * s + ty)] as const
  const L = (v: number) => +fmt(v * s)
  const rootFill = (sa.fill ?? 'black').toLowerCase()

  // drop comments, defs, masks and clip paths: they hold no drawing of their own
  const body = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(defs|mask|clipPath|title|desc|style|metadata)\b[\s\S]*?<\/\1>/gi, '')
  let transformed = false
  if (/<g\b[^>]*\btransform=/i.test(body)) transformed = true

  const layers: Layer[] = []
  let skipped = 0
  // fills inherit through <g>: keep a stack of them while walking the tags in order
  const fills = [rootFill]
  for (const m of body.matchAll(/<(\/?)(g|path|circle|rect|ellipse|line|polyline|polygon)\b[^>]*>/gi)) {
    const tag = m[2].toLowerCase()
    if (tag === 'g') {
      if (m[1]) {
        if (fills.length > 1) fills.pop()
      } else if (!/\/\s*>$/.test(m[0])) fills.push((attrs(m[0]).fill ?? fills[fills.length - 1]).toLowerCase())
      continue
    }
    if (m[1]) continue
    const a = attrs(m[0])
    if (a.transform) transformed = true
    // A white fill on a filled icon is a knock-out: treat it as a cut.
    const fill = (a.fill ?? fills[fills.length - 1]).toLowerCase()
    const knock = ['#fff', '#ffffff', 'white'].includes(fill)
    const role = (isClosed: boolean): LayerRole | undefined => (knock ? 'cut' : isClosed ? undefined : 'line')
    try {
      if (tag === 'path') {
        if (!a.d?.trim()) continue
        const d = transformPath(a.d, s, tx, ty)
        const r = role(closed(d))
        layers.push({ path: d, ...(r ? { role: r } : {}) })
      } else if (tag === 'circle') {
        const [cx, cy] = P(num(a.cx), num(a.cy))
        const r = role(true)
        layers.push({ circle: [cx, cy, L(num(a.r))], ...(r ? { role: r } : {}) })
      } else if (tag === 'ellipse') {
        const [cx, cy] = P(num(a.cx), num(a.cy))
        const r = role(true)
        layers.push({ ellipse: [cx, cy, L(num(a.rx)), L(num(a.ry))], ...(r ? { role: r } : {}) })
      } else if (tag === 'rect') {
        const [x, y] = P(num(a.x), num(a.y))
        const rx = L(num(a.rx, num(a.ry)))
        const r = role(true)
        layers.push({ rect: rx ? [x, y, L(num(a.width)), L(num(a.height)), rx] : [x, y, L(num(a.width)), L(num(a.height))], ...(r ? { role: r } : {}) })
      } else if (tag === 'line') {
        const [x1, y1] = P(num(a.x1), num(a.y1))
        const [x2, y2] = P(num(a.x2), num(a.y2))
        layers.push({ line: [x1, y1, x2, y2] })
      } else {
        const n = (a.points ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number)
        const pts: string[] = []
        for (let i = 0; i + 1 < n.length; i += 2) pts.push(P(n[i], n[i + 1]).join(' '))
        if (pts.length < 2) continue
        if (tag === 'polygon') {
          const r = role(true)
          layers.push({ path: `M${pts.join('L')}Z`, ...(r ? { role: r } : {}) })
        } else layers.push({ poly: pts.join(' ') })
      }
    } catch {
      skipped++
    }
  }
  if (transformed) notes.push('Transforms aren’t applied; check the placement.')
  if (skipped) notes.push(`Skipped ${skipped} element${skipped > 1 ? 's' : ''} that didn’t parse.`)
  if (!layers.length) notes.push('No drawable elements found.')
  return { layers, notes }
}
