import type { IconDef, Layer, LayerRole, RenderOptions, SvgNode } from './types'

export const DEFAULT_SECONDARY = '#FF5A36'
/** Gap (grid units, beyond the stroke edge) between accent and base in filled styles. */
const GAP = 1.25

type Attrs = Record<string, string | number>

function roleOf(layer: Layer): LayerRole {
  if (layer.role) return layer.role
  return 'line' in layer || 'poly' in layer ? 'line' : 'base'
}

/** Geometry only — paint attributes are added per style. */
function shape(layer: Layer, extra: Attrs = {}): SvgNode {
  if ('path' in layer) return { tag: 'path', attrs: { d: layer.path, ...extra } }
  if ('circle' in layer) {
    const [cx, cy, r] = layer.circle
    return { tag: 'circle', attrs: { cx, cy, r, ...extra } }
  }
  if ('rect' in layer) {
    const [x, y, width, height, rx] = layer.rect
    return { tag: 'rect', attrs: { x, y, width, height, ...(rx ? { rx } : {}), ...extra } }
  }
  if ('ellipse' in layer) {
    const [cx, cy, rx, ry] = layer.ellipse
    return { tag: 'ellipse', attrs: { cx, cy, rx, ry, ...extra } }
  }
  if ('line' in layer) {
    const [x1, y1, x2, y2] = layer.line
    return { tag: 'line', attrs: { x1, y1, x2, y2, ...extra } }
  }
  return { tag: 'polyline', attrs: { points: layer.poly, ...extra } }
}

const g = (attrs: Attrs, children: SvgNode[]): SvgNode => ({ tag: 'g', attrs, children })

function split(icon: IconDef) {
  const by: Record<LayerRole, Layer[]> = { base: [], accent: [], line: [], cut: [] }
  for (const l of icon.layers) by[roleOf(l)].push(l)
  return by
}

/**
 * Builds the mask that punches `cut` details and accent gaps out of filled bases.
 * Returns null when nothing needs punching.
 */
function punchMask(id: string, cuts: Layer[], gaps: Layer[], sw: number, sh = (l: Layer) => shape(l)): SvgNode | null {
  if (!cuts.length && !gaps.length) return null
  const children: SvgNode[] = [{ tag: 'rect', attrs: { x: -2, y: -2, width: 28, height: 28, fill: '#fff' } }]
  if (gaps.length)
    children.push(g({ fill: '#000', stroke: '#000', 'stroke-width': sw + GAP * 2 }, gaps.map(sh)))
  if (cuts.length) children.push(g({ fill: 'none', stroke: '#000', 'stroke-width': sw }, cuts.map(sh)))
  return {
    tag: 'mask',
    attrs: { id, maskUnits: 'userSpaceOnUse', x: -2, y: -2, width: 28, height: 28 },
    children,
  }
}

/** Accent shapes are punched out of their own fill only by cut details. */
function cutMaskOnly(id: string, cuts: Layer[], sw: number, sh?: (l: Layer) => SvgNode) {
  return punchMask(id, cuts, [], sw, sh)
}

export function iconToNode(icon: IconDef, opts: RenderOptions = {}): SvgNode {
  const style = opts.style ?? 'outline'
  const color = opts.color ?? 'currentColor'
  const secondary = opts.secondaryColor ?? DEFAULT_SECONDARY
  const baseSw = opts.strokeWidth ?? 2
  const size = opts.size ?? 24
  const numericSize = typeof size === 'number' ? size : 24
  const sw = opts.absoluteStrokeWidth ? (baseSw * 24) / numericSize : baseSw
  const id = (s: string) => `${opts.idPrefix ?? 'mi'}-${icon.name}-${s}`
  const { base, accent, line, cut } = split(icon)
  // Optional data-l / data-role hooks so motion code can address each layer — and its
  // copies inside masks and clip paths, which then move with it.
  const index = new Map(icon.layers.map((l, i) => [l, i]))
  const S = (l: Layer, extra: Attrs = {}) =>
    shape(l, opts.tagLayers ? { ...extra, 'data-l': index.get(l)!, 'data-role': roleOf(l) } : extra)
  const tintTargets = accent.length ? accent : base

  const root: SvgNode = {
    tag: 'svg',
    attrs: {
      xmlns: 'http://www.w3.org/2000/svg',
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: color,
      'stroke-width': sw,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    children: [],
  }
  const kids = root.children!
  const defs: SvgNode[] = []
  const strokeAll = () => icon.layers.map((l) => S(l))

  switch (style) {
    case 'outline': {
      kids.push(...strokeAll())
      break
    }

    case 'duotone': {
      const op = opts.tintOpacity ?? 0.3
      kids.push(g({ fill: color, stroke: 'none', opacity: op }, tintTargets.map((l) => S(l))))
      kids.push(...strokeAll())
      break
    }

    case 'solid':
    case 'gradient':
    case 'bulk': {
      let paint = color
      if (style === 'gradient') {
        defs.push(linearGradient(id('grad'), secondary, color))
        paint = `url(#${id('grad')})`
      }
      const baseMask = punchMask(id('base'), cut, accent, sw, (l) => S(l))
      const accentMask = cutMaskOnly(id('accent'), cut, sw, (l) => S(l))
      if (baseMask) defs.push(baseMask)
      if (accentMask) defs.push(accentMask)

      const baseAttrs: Attrs = { fill: paint, stroke: paint }
      if (baseMask) baseAttrs.mask = `url(#${id('base')})`
      if (style === 'bulk') baseAttrs.opacity = opts.tintOpacity ?? 0.4
      if (base.length) kids.push(g(baseAttrs, base.map((l) => S(l))))

      const accAttrs: Attrs = { fill: paint, stroke: paint }
      if (accentMask) accAttrs.mask = `url(#${id('accent')})`
      if (accent.length) kids.push(g(accAttrs, accent.map((l) => S(l))))

      // In bulk the base is translucent, so its details read better drawn on top —
      // but not over accents, where the cut must stay a hole in the full-strength fill.
      if (style === 'bulk' && cut.length) {
        const attrs: Attrs = { stroke: paint }
        if (accent.length) {
          defs.push({
            tag: 'mask',
            attrs: { id: id('bulkcut'), maskUnits: 'userSpaceOnUse', x: -2, y: -2, width: 28, height: 28 },
            children: [
              { tag: 'rect', attrs: { x: -2, y: -2, width: 28, height: 28, fill: '#fff' } },
              g({ fill: '#000', stroke: '#000', 'stroke-width': sw + GAP * 2 }, accent.map((l) => S(l))),
            ],
          })
          attrs.mask = `url(#${id('bulkcut')})`
        }
        kids.push(g(attrs, cut.map((l) => S(l))))
      }
      if (line.length) kids.push(g({ stroke: paint }, line.map((l) => S(l))))
      break
    }

    case 'glass': {
      defs.push(linearGradient(id('grad'), secondary, color))
      defs.push(linearGradient(id('sheen'), '#fff', '#fff', [0.7, 0.1]))
      const paint = `url(#${id('grad')})`
      // Line-only icons (arrows, chevrons…) have nothing to frost: draw the lines in the gradient.
      if (!base.length && !accent.length) {
        kids.push(g({ stroke: paint }, [...cut, ...line].map((l) => S(l))))
        break
      }
      // With an accent, the accent is the vivid back pane and the base is frosted glass
      // in front of it. Without one, the base is layered: a vivid copy offset up-right
      // behind a frosted copy offset down-left.
      const layered = !accent.length
      const k = 0.84
      const backT = layered ? `translate(${12 * (1 - k) + 1.7} ${12 * (1 - k) - 1.7}) scale(${k})` : undefined
      const frontT = layered ? `translate(${12 * (1 - k) - 1.7} ${12 * (1 - k) + 1.7}) scale(${k})` : undefined
      const back = layered ? base : accent
      const front = base
      const wrap = (t: string | undefined, nodes: SvgNode[]) =>
        t ? [g({ transform: t, 'stroke-width': sw / k }, nodes)] : nodes

      kids.push(g({ fill: paint, stroke: paint }, wrap(backT, back.map((l) => S(l)))))
      if (front.length) {
        defs.push({ tag: 'clipPath', attrs: { id: id('clip') }, children: wrap(frontT, front.map((l) => S(l))) })
        defs.push({
          tag: 'filter',
          attrs: { id: id('blur'), filterUnits: 'userSpaceOnUse', x: -4, y: -4, width: 32, height: 32 },
          children: [{ tag: 'feGaussianBlur', attrs: { stdDeviation: 1.4 } }],
        })
        // Frosted body: a faint tint, a blurred copy of the back pane, and a sheen.
        kids.push(g({ fill: color, stroke: 'none', opacity: 0.14 }, wrap(frontT, front.map((l) => S(l)))))
        kids.push(
          g({ 'clip-path': `url(#${id('clip')})` }, [
            g({ filter: `url(#${id('blur')})`, fill: paint, stroke: paint, opacity: 0.85 }, wrap(backT, back.map((l) => S(l)))),
          ]),
        )
        kids.push(g({ fill: `url(#${id('sheen')})`, stroke: 'none' }, wrap(frontT, front.map((l) => S(l)))))
        kids.push(g({ stroke: color, 'stroke-width': sw * 0.8 }, wrap(frontT, front.map((l) => S(l)))))
      }
      if (cut.length || line.length)
        kids.push(g({ stroke: color }, wrap(frontT, [...cut, ...line].map((l) => S(l)))))
      break
    }

    case 'animated': {
      const dur = opts.duration ?? 0.9
      const n = icon.layers.length
      const step = n > 1 ? Math.min(0.18, (dur * 0.9) / n) : 0
      icon.layers.forEach((l, i) => {
        const begin = +(i * step).toFixed(3)
        const node = S(l, { pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 })
        node.children = [
          {
            tag: 'animate',
            attrs: opts.loop
              ? {
                  attributeName: 'stroke-dashoffset',
                  values: '1;0;0;1',
                  keyTimes: '0;0.4;0.75;1',
                  dur: `${(dur * 2.6).toFixed(2)}s`,
                  begin: `${begin}s`,
                  repeatCount: 'indefinite',
                  calcMode: 'spline',
                  keySplines: '.6 0 .2 1;0 0 1 1;.6 0 .2 1',
                }
              : {
                  attributeName: 'stroke-dashoffset',
                  from: 1,
                  to: 0,
                  dur: `${dur}s`,
                  begin: `${begin}s`,
                  fill: 'freeze',
                  calcMode: 'spline',
                  keyTimes: '0;1',
                  keySplines: '.6 0 .2 1',
                },
          },
        ]
        kids.push(node)
      })
      break
    }
  }

  if (defs.length) kids.unshift({ tag: 'defs', attrs: {}, children: defs })
  return root
}

function linearGradient(gid: string, from: string, to: string, opacities?: [number, number]): SvgNode {
  return {
    tag: 'linearGradient',
    attrs: { id: gid, x1: 2, y1: 2, x2: 22, y2: 22, gradientUnits: 'userSpaceOnUse' },
    children: [
      { tag: 'stop', attrs: { offset: 0, 'stop-color': from, ...(opacities ? { 'stop-opacity': opacities[0] } : {}) } },
      { tag: 'stop', attrs: { offset: 1, 'stop-color': to, ...(opacities ? { 'stop-opacity': opacities[1] } : {}) } },
    ],
  }
}

const esc = (v: string | number) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function nodeToString(node: SvgNode, pretty = false, depth = 0): string {
  const pad = pretty ? '  '.repeat(depth) : ''
  const nl = pretty ? '\n' : ''
  const attrs = Object.entries(node.attrs)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join('')
  if (!node.children?.length) return `${pad}<${node.tag}${attrs}/>`
  const inner = node.children.map((c) => nodeToString(c, pretty, depth + 1)).join(nl)
  return `${pad}<${node.tag}${attrs}>${nl}${inner}${nl}${pad}</${node.tag}>`
}

/** Render an icon to an SVG string. */
export function renderSvg(icon: IconDef, opts: RenderOptions = {}, pretty = false): string {
  return nodeToString(iconToNode(icon, opts), pretty)
}
