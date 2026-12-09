/**
 * Real Manicule icons as 3D objects.
 *
 * Every icon is a list of layers on a 24 grid (base, accent, line, cut).
 * Filled layers become bevelled extrusions; strokes become round tubes with
 * the same 2px weight. The seven styles become seven physical materials, so
 * "one drawing, seven styles" reads as one object in seven finishes.
 */
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { IconDef, IconStyle, Layer } from '../../packages/core/src'

export const INK = new THREE.Color('#F3EFE8')
export const ACCENT = new THREE.Color('#FF6A47')
const DEPTH = 1.1
const R = 1 // tube radius: the 2px stroke on the 24 grid

// ── geometry ─────────────────────────────────────────────
function layerPath(l: Layer): { d: string; closed: boolean } {
  if ('path' in l) return { d: l.path, closed: /z\s*$/i.test(l.path.trim()) }
  if ('circle' in l) {
    const [cx, cy, r] = l.circle
    return { d: `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, closed: true }
  }
  if ('ellipse' in l) {
    const [cx, cy, rx, ry] = l.ellipse
    return { d: `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`, closed: true }
  }
  if ('rect' in l) {
    const [x, y, w, h, rx = 0] = l.rect
    const r = Math.min(rx, w / 2, h / 2)
    return {
      d: `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`,
      closed: true,
    }
  }
  if ('line' in l) {
    const [x1, y1, x2, y2] = l.line
    return { d: `M${x1} ${y1}L${x2} ${y2}`, closed: false }
  }
  const pts = l.poly.trim().split(/[\s,]+/).map(Number)
  let d = `M${pts[0]} ${pts[1]}`
  for (let i = 2; i < pts.length; i += 2) d += `L${pts[i]} ${pts[i + 1]}`
  return { d, closed: false }
}

const NS = 'http://www.w3.org/2000/svg'
const scratch = (() => {
  const s = document.createElementNS(NS, 'svg')
  s.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'
  document.body.append(s)
  return s
})()

/** Points along a path, split into subpaths at every M. */
function sample(d: string, density = 10): { pts: THREE.Vector3[]; closed: boolean }[] {
  const parts = d.match(/[Mm][^Mm]*/g) ?? [d]
  let pen = { x: 0, y: 0 }
  return parts.map((raw) => {
    // make relative moves absolute so each subpath stands alone
    let part = raw
    if (raw[0] === 'm') {
      const [dx, dy] = raw.slice(1).trim().split(/[\s,]+/).map(Number)
      part = `M${pen.x + dx} ${pen.y + dy}${raw.slice(1).trim().replace(/^[-\d.]+[\s,]+[-\d.]+/, '')}`
    }
    const p = document.createElementNS(NS, 'path')
    p.setAttribute('d', part)
    scratch.append(p)
    const len = p.getTotalLength()
    const n = Math.max(8, Math.ceil(len * density))
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= n; i++) {
      const q = p.getPointAtLength((i / n) * len)
      pts.push(new THREE.Vector3(q.x - 12, 12 - q.y, 0))
    }
    const end = p.getPointAtLength(len)
    pen = { x: end.x, y: end.y }
    p.remove()
    const closed = /z\s*$/i.test(part.trim())
    if (closed) pts.pop()
    return { pts, closed }
  })
}

/** A 2px round-capped tube along the path. */
let LO = false
function tube(d: string, z = 0, r = R): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = []
  for (const { pts, closed } of sample(d, LO ? 2.5 : 10)) {
    if (pts.length < 2) continue
    pts.forEach((p) => (p.z = z))
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal', 0.05)
    const segs = Math.max(24, pts.length * 3)
    geos.push(new THREE.TubeGeometry(curve, LO ? Math.max(12, pts.length * 2) : segs, r, LO ? 8 : 20, closed).toNonIndexed())
    if (!closed) {
      for (const e of [pts[0], pts[pts.length - 1]]) {
        const s = (LO ? new THREE.SphereGeometry(r, 8, 6) : new THREE.SphereGeometry(r, 20, 14)).toNonIndexed()
        s.translate(e.x, e.y, z)
        geos.push(s)
      }
    }
  }
  const g = mergeGeometries(geos.map((x) => { x.deleteAttribute('uv'); return x }))!
  return g
}

const svgLoader = new SVGLoader()
/** A bevelled solid from a closed path. */
function slab(d: string, depth = DEPTH, bevel = 0.32): THREE.BufferGeometry {
  const data = svgLoader.parse(`<svg xmlns="${NS}"><path d="${d}"/></svg>`)
  const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p))
  const g = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: LO ? 2 : 8,
    curveSegments: LO ? 10 : 48,
  })
  // flip Y (SVG → GL) and Z together so winding stays correct
  g.scale(1, -1, -1)
  g.translate(-12, 12, depth / 2)
  g.computeVertexNormals()
  return g
}

// ── materials ────────────────────────────────────────────
export interface Mats {
  ceramic: THREE.MeshPhysicalMaterial
  chrome: THREE.MeshPhysicalMaterial
  enamel: THREE.MeshPhysicalMaterial
  frost: THREE.MeshPhysicalMaterial
  tint: THREE.MeshPhysicalMaterial
  glass: THREE.MeshPhysicalMaterial
  gradient: THREE.MeshPhysicalMaterial
  ink: THREE.MeshPhysicalMaterial
  light: THREE.MeshBasicMaterial
  lightAccent: THREE.MeshBasicMaterial
}

export const allMats = (m: Mats) => Object.values(m) as THREE.Material[]

export function createMats(): Mats {
  return {
    ceramic: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#ddd6cb'), roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
    chrome: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#e9e4dc'), metalness: 1, roughness: 0.16, envMapIntensity: 1.5 }),
    enamel: new THREE.MeshPhysicalMaterial({ color: ACCENT, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    frost: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#e7e1d7'), roughness: 0.5, transparent: true, opacity: 0.42, depthWrite: false, clearcoat: 0.4 }),
    tint: new THREE.MeshPhysicalMaterial({ color: ACCENT, roughness: 0.4, transparent: true, opacity: 0.32, depthWrite: false }),
    glass: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#ffffff'), roughness: 0.22, transmission: 1, thickness: 2.6, ior: 1.5, dispersion: 3, specularIntensity: 0.8, envMapIntensity: 2.4, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
    gradient: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    ink: new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#121110'), roughness: 0.6 }),
    light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7, 2.55, 2.4), toneMapped: false }),
    lightAccent: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.9, 1.2, 0.75), toneMapped: false }),
  }
}

function paintGradient(g: THREE.BufferGeometry) {
  const pos = g.getAttribute('position')
  const c = new Float32Array(pos.count * 3)
  const a = new THREE.Color('#FFF4EA')
  const b = new THREE.Color('#FF5A36')
  const t = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const u = THREE.MathUtils.clamp((pos.getX(i) - pos.getY(i) + 14) / 28, 0, 1)
    t.copy(a).lerp(b, THREE.MathUtils.smoothstep(u, 0.2, 0.85))
    c.set([t.r, t.g, t.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return g
}

export interface Icon3D {
  group: THREE.Group
  /** 0–1: how much of the line work is drawn (animated style; tubes only). */
  setDraw: (p: number) => void
}

/** Build one icon in one style as a group centred on the origin, 24 units wide. */
export function buildIcon(icon: IconDef, style: IconStyle, m: Mats, quality: 'hi' | 'lo' = 'hi', neon = R): Icon3D {
  LO = quality === 'lo'
  const group = new THREE.Group()
  const draws: { mesh: THREE.Mesh; total: number; start: number; span: number }[] = []
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, z = 0) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.z = z
    group.add(mesh)
    return mesh
  }
  const role = (l: Layer) => l.role ?? 'base'
  const front = DEPTH / 2 + 0.32

  icon.layers.forEach((l, i) => {
    const { d, closed } = layerPath(l)
    const r = role(l)
    const filled = closed && (r === 'base' || r === 'accent')
    switch (style) {
      case 'outline':
        add(tube(d), m.chrome)
        break
      case 'solid':
        if (filled) add(slab(d), m.ceramic)
        else if (r === 'cut') add(tube(d, front, 0.62), m.ink)
        else add(tube(d), m.ceramic)
        break
      case 'duotone':
        if (filled && r === 'base') {
          add(tube(d, 0.2), m.ceramic)
          add(slab(d, 0.25, 0.12), m.tint, -0.5)
        } else if (filled) add(slab(d, 0.5, 0.2), m.enamel)
        else add(tube(d, 0.2), m.ceramic)
        break
      case 'bulk':
        if (filled && r === 'base') add(slab(d), m.frost)
        else if (filled) add(slab(d, DEPTH * 1.2), m.enamel, 0.6)
        else add(tube(d, 0.4), m.enamel)
        break
      case 'gradient':
        if (filled) add(paintGradient(slab(d)), m.gradient)
        else if (r === 'cut') add(tube(d, front, 0.62), m.ink)
        else add(paintGradient(tube(d)), m.gradient)
        break
      case 'glass':
        if (filled && r === 'base') add(slab(d, DEPTH * 1.6, 0.45), m.glass, 0.9)
        else if (filled) add(slab(d, DEPTH), m.enamel, -1.6)
        else add(tube(d, -1.2), m.enamel)
        if (filled && r === 'base') add(slab(d, 0.6, 0.2), m.enamel, -1.9).scale.set(0.86, 0.86, 1)
        break
      case 'animated': {
        const geo = tube(d, 0, neon)
        const mesh = add(geo, r === 'accent' ? m.lightAccent : m.light)
        const total = geo.getAttribute('position').count
        draws.push({ mesh, total, start: i * 0.18, span: 0.7 })
        break
      }
    }
  })
  const setDraw = (p: number) => {
    for (const x of draws) {
      const u = THREE.MathUtils.clamp((p - x.start) / x.span, 0, 1)
      const n = Math.floor((u * x.total) / 3) * 3
      x.mesh.geometry.setDrawRange(0, n)
      x.mesh.visible = n > 0
    }
  }
  if (draws.length) setDraw(1)
  return { group, setDraw }
}
