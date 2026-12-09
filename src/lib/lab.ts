import { CATEGORIES, layerRole, type CategoryId, type IconDef, type Layer, type LayerRole } from '@maniculeicons/icons'
import { b64, unb64 } from './look'
import { tokenize } from './pathdata'
import { isLayer } from './svgImport'

/** The Lab's working copy of an icon. */
export interface Draft {
  name: string
  category: CategoryId
  tags: string[]
  layers: Layer[]
}

export const KINDS = ['path', 'circle', 'rect', 'ellipse', 'line', 'poly'] as const
export type Kind = (typeof KINDS)[number]
export const ROLES: LayerRole[] = ['base', 'accent', 'line', 'cut']

export const ROLE_META: Record<LayerRole, { label: string; blurb: string }> = {
  base: { label: 'Base', blurb: 'The main closed shape: a line in outline, filled in solid.' },
  accent: { label: 'Accent', blurb: 'A highlighted part: tinted in duotone, the vivid back pane in glass.' },
  line: { label: 'Line', blurb: 'An open stroke, drawn as a line in every style.' },
  cut: { label: 'Cut', blurb: 'An interior detail, punched out of the fill in solid styles.' },
}

/** What each kind's geometry field holds, for placeholders and help. */
export const KIND_HINT: Record<Kind, string> = {
  path: 'M4 4h16v16H4Z',
  circle: 'cx cy r',
  rect: 'x y width height [radius]',
  ellipse: 'cx cy rx ry',
  line: 'x1 y1 x2 y2',
  poly: 'x y x y …',
}

export const kindOf = (l: Layer): Kind => KINDS.find((k) => k in l)!

export function geomText(l: Layer): string {
  if ('path' in l) return l.path
  if ('poly' in l) return l.poly
  const k = kindOf(l)
  return ((l as unknown as Record<Kind, number[]>)[k] ?? []).join(' ')
}

const COUNTS: Record<Exclude<Kind, 'path' | 'poly'>, [min: number, max: number]> = {
  circle: [3, 3],
  rect: [4, 5],
  ellipse: [4, 4],
  line: [4, 4],
}

/** Parse geometry text for a kind. Returns null (with a reason) when it won't render. */
export function parseGeom(kind: Kind, text: string, role?: LayerRole): { layer: Layer | null; error?: string } {
  const keep = role ? { role } : {}
  const t = text.trim()
  if (kind === 'path') {
    if (!t) return { layer: null, error: 'Empty path.' }
    try {
      tokenize(t)
      return { layer: { path: t.replace(/\s+/g, ' '), ...keep } }
    } catch (e) {
      return { layer: null, error: (e as Error).message }
    }
  }
  const n = t.split(/[\s,]+/).filter(Boolean).map(Number)
  if (n.some((v) => !Number.isFinite(v))) return { layer: null, error: 'Numbers only.' }
  if (kind === 'poly') {
    if (n.length < 4 || n.length % 2) return { layer: null, error: 'Pairs of x y, at least two points.' }
    return { layer: { poly: t.replace(/\s+/g, ' '), ...keep } }
  }
  const [min, max] = COUNTS[kind]
  if (n.length < min || n.length > max) return { layer: null, error: `${KIND_HINT[kind]}` }
  return { layer: { [kind]: n, ...keep } as Layer }
}

export function defaultLayer(kind: Kind): Layer {
  switch (kind) {
    case 'path':
      return { path: 'M6 18 12 5l6 13Z' }
    case 'circle':
      return { circle: [12, 12, 4] }
    case 'rect':
      return { rect: [5, 5, 14, 14, 3] }
    case 'ellipse':
      return { ellipse: [12, 12, 7, 4] }
    case 'line':
      return { line: [6, 12, 18, 12] }
    case 'poly':
      return { poly: '6 15 12 9 18 15' }
  }
}

/** Set a layer's role, leaving it implicit when it is the default for its kind. */
export function withRole(l: Layer, role: LayerRole): Layer {
  const { role: _old, ...rest } = l as Layer & { role?: LayerRole }
  const bare = rest as Layer
  return layerRole(bare) === role ? bare : ({ ...bare, role } as Layer)
}

export const draftIcon = (d: Draft, hidden: ReadonlySet<number> = new Set()): IconDef => ({
  name: d.name || 'untitled',
  category: d.category,
  tags: d.tags,
  layers: d.layers.filter((_, i) => !hidden.has(i)),
})

export const BLANK: Draft = {
  name: 'my-icon',
  category: 'objects',
  tags: [],
  layers: [{ rect: [4, 5, 16, 14, 3] }, { circle: [12, 12, 3], role: 'accent' }, { line: [8, 2.5, 16, 2.5] }],
}

export const fromIcon = (icon: IconDef): Draft => ({
  name: icon.name,
  category: icon.category,
  tags: [...(icon.tags ?? [])],
  layers: icon.layers.map((l) => ({ ...l })) as Layer[],
})

const q = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n|\r/g, ' ')}'`

function layerSource(l: Layer): string {
  const k = kindOf(l)
  const geo = k === 'path' || k === 'poly' ? q(geomText(l)) : `[${geomText(l).split(' ').join(', ')}]`
  const role = (l as { role?: LayerRole }).role
  return `{ ${k}: ${geo}${role && role !== layerRole({ ...l, role: undefined } as Layer) ? `, role: ${q(role)}` : ''} }`
}

/** The draft as an entry for `packages/core/src/icons/<category>.ts`. */
export function iconSource(d: Draft): string {
  const lines = [
    '{',
    `  name: ${q(d.name || 'untitled')},`,
    `  category: ${q(d.category)},`,
    ...(d.tags.length ? [`  tags: [${d.tags.map(q).join(', ')}],`] : []),
    '  layers: [',
    ...d.layers.map((l) => `    ${layerSource(l)},`),
    '  ],',
    '},',
  ]
  return lines.join('\n')
}

/* ── share links ── */

export function encodeDraft(d: Draft): string {
  return b64(JSON.stringify({ n: d.name, c: d.category, t: d.tags.length ? d.tags : undefined, l: d.layers }))
}

export function decodeDraft(code: string): Draft | null {
  try {
    const o = JSON.parse(unb64(code)) as { n?: string; c?: string; t?: string[]; l?: Layer[] }
    if (!Array.isArray(o.l)) return null
    return {
      name: typeof o.n === 'string' ? o.n : 'untitled',
      category: o.c && o.c in CATEGORIES ? (o.c as CategoryId) : 'objects',
      tags: Array.isArray(o.t) ? o.t.filter((x) => typeof x === 'string') : [],
      layers: o.l.filter(isLayer),
    }
  } catch {
    return null
  }
}

/** kebab-case a free-typed name as you type it, without fighting a trailing dash. */
export const kebab = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-/, '')
