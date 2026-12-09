import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getIcon, iconToNode, nodeToString, type IconDef, type IconStyle, type SvgNode } from '@maniculeicons/icons'

/** Everything the Studio inspector can change. */
export interface Look {
  style: IconStyle
  /** export size in px */
  size: number
  strokeWidth: number
  absoluteStroke: boolean
  color: string
  secondary: string
  tint: number
  duration: number
  loop: boolean
  /** background plate behind the icon */
  bg: boolean
  bgColor: string
  /** corner radius of the plate, 0–50 (% of its side) */
  radius: number
  /** padding around the 24 grid, in grid units */
  padding: number
}

export const DEFAULT_LOOK: Look = {
  style: 'duotone',
  size: 48,
  strokeWidth: 2,
  absoluteStroke: false,
  color: '#1F1B16',
  secondary: '#E0482A',
  tint: 0.3,
  duration: 0.9,
  loop: true,
  bg: false,
  bgColor: '#F2EDE4',
  radius: 24,
  padding: 4,
}

interface State {
  selection: string[]
  look: Look
  overrides: Record<string, Partial<Look>>
}

/** Defaults that suit the site theme on first visit: light ink on dark, dark ink on light. */
export const DARK_LOOK: Partial<Look> = { color: '#F3EFE8', secondary: '#FF6A47', bgColor: '#1F1D1B' }
const isDark = () => {
  try {
    const t = localStorage.getItem('manicule-theme')
    if (t) return t === 'dark'
  } catch {
    /* storage unavailable */
  }
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
}
const baseLook = (): Look => (isDark() ? { ...DEFAULT_LOOK, ...DARK_LOOK } : DEFAULT_LOOK)

const KEY = 'manicule-studio'
const EMPTY: State = { selection: [], look: DEFAULT_LOOK, overrides: {} }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY, look: baseLook() }
    const s = JSON.parse(raw) as Partial<State>
    return {
      selection: (s.selection ?? []).filter((n) => getIcon(n)),
      look: { ...DEFAULT_LOOK, ...s.look },
      overrides: s.overrides ?? {},
    }
  } catch {
    return EMPTY
  }
}

/* ── share links: the whole studio state in the URL, no server ── */

const b64 = (str: string) => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = (str: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))

/** Only what differs from the defaults goes in the link, to keep it short. */
function diff<T extends object>(a: Partial<T>, base: T): Partial<T> {
  const out: Partial<T> = {}
  for (const k of Object.keys(a) as (keyof T)[]) if (a[k] !== undefined && a[k] !== base[k]) out[k] = a[k]
  return out
}

export function encodeShare(st: State): string {
  const o: Record<string, Partial<Look>> = {}
  for (const [n, l] of Object.entries(st.overrides)) if (Object.keys(l).length) o[n] = l
  return b64(JSON.stringify({ s: st.selection, l: diff(st.look, DEFAULT_LOOK), ...(Object.keys(o).length ? { o } : {}) }))
}

export function decodeShare(code: string): State | null {
  try {
    const d = JSON.parse(unb64(code)) as { s?: string[]; l?: Partial<Look>; o?: Record<string, Partial<Look>> }
    const selection = (d.s ?? []).filter((n) => typeof n === 'string' && getIcon(n))
    if (!selection.length) return null
    return { selection, look: { ...DEFAULT_LOOK, ...d.l }, overrides: d.o ?? {} }
  } catch {
    return null
  }
}

interface Ctx extends State {
  icons: IconDef[]
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  /** replace everything, e.g. from a share link (undoable) */
  replace: (s: State) => void
  shareUrl: () => string
  has: (name: string) => boolean
  toggle: (name: string) => void
  add: (...names: string[]) => void
  remove: (name: string) => void
  clear: () => void
  setLook: (p: Partial<Look>) => void
  setOverride: (name: string, p: Partial<Look> | null) => void
  lookFor: (name: string) => Look
}

const StudioCtx = createContext<Ctx | null>(null)

const LIMIT = 80

export function StudioProvider({ children }: { children: ReactNode }) {
  const [hist, setHist] = useState<{ past: State[]; now: State; future: State[] }>(() => ({ past: [], now: load(), future: [] }))
  const state = hist.now
  // rapid edits to the same control (dragging a slider or colour) collapse into one undo step
  const lastEdit = useRef<{ key: string; at: number }>({ key: '', at: 0 })

  const commit = useCallback((fn: (s: State) => State, key = '') => {
    const now = Date.now()
    const merge = key !== '' && key === lastEdit.current.key && now - lastEdit.current.at < 600
    lastEdit.current = { key, at: now }
    setHist((h) => {
      const next = fn(h.now)
      if (next === h.now) return h
      return merge ? { ...h, now: next, future: [] } : { past: [...h.past, h.now].slice(-LIMIT), now: next, future: [] }
    })
  }, [])
  const setState = commit
  const undo = useCallback(() => {
    lastEdit.current = { key: '', at: 0 }
    setHist((h) => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] } : h))
  }, [])
  const redo = useCallback(() => {
    lastEdit.current = { key: '', at: 0 }
    setHist((h) => (h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h))
  }, [])
  const replace = useCallback((next: State) => commit(() => next), [commit])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage unavailable */
    }
  }, [state])

  const toggle = useCallback(
    (name: string) =>
      setState((s) => ({
        ...s,
        selection: s.selection.includes(name) ? s.selection.filter((n) => n !== name) : [...s.selection, name],
      })),
    [setState],
  )
  const add = useCallback(
    (...names: string[]) => setState((s) => ({ ...s, selection: [...s.selection, ...names.filter((n) => !s.selection.includes(n))] })),
    [setState],
  )
  const remove = useCallback(
    (name: string) =>
      setState((s) => {
        const { [name]: _, ...overrides } = s.overrides
        return { ...s, selection: s.selection.filter((n) => n !== name), overrides }
      }),
    [setState],
  )
  const clear = useCallback(() => setState((s) => ({ ...s, selection: [], overrides: {} })), [setState])
  const setLook = useCallback((p: Partial<Look>) => setState((s) => ({ ...s, look: { ...s.look, ...p } }), `look:${Object.keys(p).join()}`), [setState])
  const setOverride = useCallback(
    (name: string, p: Partial<Look> | null) =>
      setState(
        (s) => {
          const overrides = { ...s.overrides }
          if (p === null) delete overrides[name]
          else overrides[name] = { ...overrides[name], ...p }
          return { ...s, overrides }
        },
        p ? `o:${name}:${Object.keys(p).join()}` : '',
      ),
    [setState],
  )

  const value = useMemo<Ctx>(() => {
    const set = new Set(state.selection)
    return {
      ...state,
      icons: state.selection.map((n) => getIcon(n)).filter(Boolean) as IconDef[],
      undo,
      redo,
      canUndo: hist.past.length > 0,
      canRedo: hist.future.length > 0,
      replace,
      shareUrl: () => `${location.origin}${location.pathname}#/studio?share=${encodeShare(state)}`,
      has: (n) => set.has(n),
      toggle,
      add,
      remove,
      clear,
      setLook,
      setOverride,
      lookFor: (n) => ({ ...state.look, ...state.overrides[n] }),
    }
  }, [state, hist.past.length, hist.future.length, undo, redo, replace, toggle, add, remove, clear, setLook, setOverride])

  return <StudioCtx.Provider value={value}>{children}</StudioCtx.Provider>
}

export function useStudio() {
  const c = useContext(StudioCtx)
  if (!c) throw new Error('useStudio outside StudioProvider')
  return c
}

/* ── composing and exporting ─────────────────────────────────── */

/** The icon as an svg node, with the optional background plate. */
export function composeNode(icon: IconDef, look: Look, opts: { idPrefix?: string; tag?: boolean; still?: boolean } = {}): SvgNode {
  const style = opts.still && look.style === 'animated' ? 'outline' : look.style
  const node = iconToNode(icon, {
    style,
    size: look.size,
    strokeWidth: look.strokeWidth,
    absoluteStrokeWidth: look.absoluteStroke,
    color: look.color,
    secondaryColor: look.secondary,
    tintOpacity: style === 'duotone' || style === 'bulk' ? look.tint : undefined,
    duration: look.duration,
    loop: look.loop,
    idPrefix: opts.idPrefix ?? 'mi',
    tagLayers: opts.tag,
  })
  if (look.bg) {
    const p = look.padding
    const side = 24 + p * 2
    node.attrs.viewBox = `${-p} ${-p} ${side} ${side}`
    node.children!.splice(node.children![0]?.tag === 'defs' ? 1 : 0, 0, {
      tag: 'rect',
      attrs: { x: -p, y: -p, width: side, height: side, rx: +((side * look.radius) / 100).toFixed(2), fill: look.bgColor, stroke: 'none' },
    })
  }
  return node
}

export const composeSvg = (icon: IconDef, look: Look, pretty = true, still = false) =>
  nodeToString(composeNode(icon, look, { still }), pretty)

export const fileName = (icon: IconDef, look: Look, ext: string, scale?: number) =>
  `${icon.name}-${look.style}${scale && scale !== 1 ? `@${scale}x` : ''}.${ext}`

export async function pngBlob(icon: IconDef, look: Look, scale: number): Promise<Blob> {
  const px = Math.round(look.size * scale)
  const svg = nodeToString(composeNode({ ...icon }, { ...look, size: px }, { still: true, idPrefix: 'png' }))
  const img = new Image()
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = px
  canvas.getContext('2d')!.drawImage(img, 0, 0, px, px)
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'))
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** One <symbol> per icon, ids = icon names. */
export function spriteSvg(icons: IconDef[], lookFor: (n: string) => Look) {
  const symbols = icons.map((icon) => {
    const n = composeNode(icon, lookFor(icon.name), { idPrefix: `s-${icon.name}`, still: true })
    const { viewBox, xmlns: _x, width: _w, height: _h, ...rest } = n.attrs
    return nodeToString({ tag: 'symbol', attrs: { id: icon.name, viewBox, ...rest }, children: n.children }, true, 1)
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols.join('\n')}\n</svg>\n`
}

const pascal = (s: string) => s.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase())

/** React usage for the whole set, overrides included. */
export function reactCode(icons: IconDef[], look: Look, overrides: Record<string, Partial<Look>>) {
  const names = icons.map((i) => `${pascal(i.name)}Icon`)
  const props = (l: Look, base?: Look) => {
    const p: string[] = []
    const diff = <K extends keyof Look>(k: K) => !base || base[k] !== l[k]
    if (diff('style') && l.style !== 'outline') p.push(`variant="${l.style}"`)
    if (diff('size')) p.push(`size={${l.size}}`)
    if (diff('strokeWidth') && l.strokeWidth !== 2) p.push(`strokeWidth={${l.strokeWidth}}`)
    if (diff('absoluteStroke') && l.absoluteStroke) p.push('absoluteStrokeWidth')
    if (diff('color')) p.push(`color="${l.color}"`)
    if (diff('secondary') && ['gradient', 'glass'].includes(l.style)) p.push(`secondaryColor="${l.secondary}"`)
    if (diff('tint') && ['duotone', 'bulk'].includes(l.style)) p.push(`tintOpacity={${l.tint}}`)
    if (l.style === 'animated' && diff('loop') && l.loop) p.push('loop')
    return p
  }
  const base = props(look)
  const lines = icons.map((icon, i) => {
    const o = overrides[icon.name]
    const extra = o ? props({ ...look, ...o }, look) : []
    return `  <${names[i]}${extra.length ? ' ' + extra.join(' ') : ''} />`
  })
  const wrap = (names.length ? names : ['BellIcon']).join(', ')
  return `import { ManiculeProvider, ${wrap} } from '@maniculeicons/react'

<ManiculeProvider ${base.join(' ')}>
${lines.join('\n') || '  <BellIcon />'}
</ManiculeProvider>`
}

/* ── a minimal zip (stored, no compression) ──────────────────── */

const CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
const crc32 = (d: Uint8Array) => {
  let c = 0xffffffff
  for (const b of d) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

export async function zip(files: { name: string; data: Blob | string }[]): Promise<Blob> {
  const enc = new TextEncoder()
  const parts: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  for (const f of files) {
    const data = typeof f.data === 'string' ? enc.encode(f.data) : new Uint8Array(await f.data.arrayBuffer())
    const name = enc.encode(f.name)
    const crc = crc32(data)
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(8, 0, true)
    local.setUint32(14, crc, true)
    local.setUint32(18, data.length, true)
    local.setUint32(22, data.length, true)
    local.setUint16(26, name.length, true)
    parts.push(new Uint8Array(local.buffer), name, data)
    const cd = new DataView(new ArrayBuffer(46))
    cd.setUint32(0, 0x02014b50, true)
    cd.setUint16(4, 20, true)
    cd.setUint16(6, 20, true)
    cd.setUint32(16, crc, true)
    cd.setUint32(20, data.length, true)
    cd.setUint32(24, data.length, true)
    cd.setUint16(28, name.length, true)
    cd.setUint32(42, offset, true)
    central.push(new Uint8Array(cd.buffer), name)
    offset += 30 + name.length + data.length
  }
  const size = central.reduce((s, p) => s + p.length, 0)
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, size, true)
  end.setUint32(16, offset, true)
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)] as BlobPart[], { type: 'application/zip' })
}
