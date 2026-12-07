/**
 * Manicule Icons — source format.
 *
 * Every icon is drawn once, on a 24×24 grid, as a short list of layers.
 * Each layer has a *role* that tells the renderer how to paint it in every
 * style. That is how one drawing becomes seven styles.
 *
 *  role      | what it is                                    | default for
 *  ----------|-----------------------------------------------|-----------------------------
 *  "base"    | the main closed silhouette                    | path, circle, rect, ellipse
 *  "accent"  | a closed secondary part, highlighted in tinted | —
 *            | styles and separated by a gap in filled ones   |
 *  "line"    | an open stroke, drawn as a line in every style | line, poly
 *  "cut"     | an interior detail; a line in outline styles,  | —
 *            | punched out of the fill in filled styles       |
 */

export type LayerRole = 'base' | 'accent' | 'line' | 'cut'

interface LayerCommon {
  role?: LayerRole
}

export type Layer = LayerCommon &
  (
    | { path: string }
    | { circle: [cx: number, cy: number, r: number] }
    | { rect: [x: number, y: number, width: number, height: number, rx?: number] }
    | { ellipse: [cx: number, cy: number, rx: number, ry: number] }
    | { line: [x1: number, y1: number, x2: number, y2: number] }
    | { poly: string }
  )

export interface IconDef {
  /** kebab-case, unique across the set */
  name: string
  category: CategoryId
  /** search keywords; the name is always searchable */
  tags?: string[]
  layers: Layer[]
}

export const CATEGORIES = {
  interface: 'Interface',
  arrows: 'Arrows',
  communication: 'Communication',
  media: 'Media',
  files: 'Files & Docs',
  devices: 'Devices & Tech',
  development: 'Development',
  commerce: 'Commerce & Finance',
  charts: 'Charts & Data',
  people: 'People',
  weather: 'Weather & Nature',
  travel: 'Travel & Maps',
  time: 'Time',
  objects: 'Objects & Life',
  brand: 'Manicule',
} as const

export type CategoryId = keyof typeof CATEGORIES

export const STYLES = ['outline', 'solid', 'duotone', 'bulk', 'gradient', 'glass', 'animated'] as const
export type IconStyle = (typeof STYLES)[number]

export const STYLE_META: Record<IconStyle, { label: string; premium: boolean; blurb: string }> = {
  outline: { label: 'Outline', premium: false, blurb: 'Round 2px line, no fill.' },
  solid: { label: 'Solid', premium: false, blurb: 'Filled, details cut out.' },
  duotone: { label: 'Duotone', premium: false, blurb: 'Line with a soft tinted accent.' },
  bulk: { label: 'Bulk', premium: false, blurb: 'Filled at 40%, accent at full.' },
  gradient: { label: 'Gradient', premium: true, blurb: 'Solid with a two-color sweep.' },
  glass: { label: 'Glass', premium: true, blurb: 'Frosted front over a vivid back.' },
  animated: { label: 'Animated', premium: true, blurb: 'Line that draws itself in.' },
}

export interface RenderOptions {
  style?: IconStyle
  /** CSS size of the svg. Default 24. */
  size?: number | string
  /** Stroke width on the 24 grid. Default 2. */
  strokeWidth?: number
  /** Keep the stroke at `strokeWidth` px regardless of size. */
  absoluteStrokeWidth?: boolean
  /** Primary color. Default `currentColor`. */
  color?: string
  /** Secondary color for gradient + glass. Default a warm vermilion. */
  secondaryColor?: string
  /** Opacity of the tint in duotone / bulk. Defaults 0.3 / 0.4. */
  tintOpacity?: number
  /** Animated style: seconds for one layer to draw. Default 0.9. */
  duration?: number
  /** Animated style: repeat forever instead of drawing once. */
  loop?: boolean
  /** Add data-l / data-role attributes to every layer element, for animation. */
  tagLayers?: boolean
  /** Prefix for ids used by masks and gradients; must be unique per page. */
  idPrefix?: string
}

/** A tiny, framework-free element tree. Serialized to a string or to React. */
export interface SvgNode {
  tag: string
  attrs: Record<string, string | number>
  children?: SvgNode[]
}
