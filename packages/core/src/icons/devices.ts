import type { IconDef } from '../types'

const r2 = (n: number) => Math.round(n * 100) / 100
/** Point on a circle; angle 0 points up, positive is clockwise. */
const at = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180
  return [r2(cx + r * Math.sin(a)), r2(cy - r * Math.cos(a))]
}
/** Open arc from angle a0 to a1 (clockwise). */
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = at(cx, cy, r, a0)
  const [x1, y1] = at(cx, cy, r, a1)
  return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`
}

/**
 * Wi-fi arcs, broken where they cross a slash from (sx0, sy0) to (sx1, sy1),
 * keeping `clear` units between the arc and the slash.
 */
function brokenArc(cx: number, cy: number, r: number, a0: number, a1: number, slash: number[], clear: number) {
  const [x0, y0, x1, y1] = slash
  const dx = x1 - x0
  const dy = y1 - y0
  const len2 = dx * dx + dy * dy
  const dist = (x: number, y: number) => {
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len2))
    return Math.hypot(x - (x0 + t * dx), y - (y0 + t * dy))
  }
  const parts: string[] = []
  let start: number | null = null
  const step = 0.5
  for (let a = a0; a <= a1 + 1e-9; a += step) {
    const [x, y] = at(cx, cy, r, a)
    const ok = dist(x, y) >= clear
    if (ok && start === null) start = a
    if ((!ok || a + step > a1 + 1e-9) && start !== null) {
      const end = ok ? a : a - step
      if (end - start > 2) parts.push(arc(cx, cy, r, start, end))
      start = null
    }
  }
  return parts.join('')
}

const WIFI = { cx: 12, cy: 19, a: 45 }
const SLASH = [3.5, 3.5, 20.5, 20.5]

export const devicesIcons: IconDef[] = [
  {
    name: 'laptop',
    category: 'devices',
    tags: ['computer', 'notebook', 'macbook', 'work', 'pc'],
    layers: [
      { rect: [4, 3.5, 16, 12.5, 2] },
      { rect: [7, 6.5, 10, 6.5, 1], role: 'accent' },
      { line: [2, 19.5, 22, 19.5] },
    ],
  },
  {
    name: 'smartphone',
    category: 'devices',
    tags: ['phone', 'mobile', 'iphone', 'cell', 'device'],
    layers: [
      { rect: [5.5, 2, 13, 20, 3] },
      { rect: [8.5, 5, 7, 10.5, 1], role: 'accent' },
      { path: 'M11 18.5h2Z', role: 'accent' },
    ],
  },
  {
    name: 'tablet',
    category: 'devices',
    tags: ['ipad', 'device', 'touchscreen', 'reader'],
    layers: [
      { rect: [3.5, 2.5, 17, 19, 2.5] },
      { rect: [6.5, 5.5, 11, 13, 1], role: 'accent' },
    ],
  },
  {
    name: 'monitor',
    category: 'devices',
    tags: ['display', 'screen', 'desktop', 'computer', 'imac'],
    layers: [
      { rect: [2.5, 3, 19, 13.5, 2] },
      { rect: [5.5, 6, 13, 7.5, 1], role: 'accent' },
      { path: 'M12 16.5v4M8 20.5h8', role: 'line' },
    ],
  },
  {
    name: 'watch',
    category: 'devices',
    tags: ['smartwatch', 'wearable', 'wrist', 'time', 'fitness'],
    layers: [
      { rect: [5.5, 6, 12.5, 12, 3.5] },
      { rect: [8.5, 9, 6.5, 6, 1.5], role: 'accent' },
      { path: 'M8.5 6l.5-2.3A1.5 1.5 0 0 1 10.5 2.5h2.5a1.5 1.5 0 0 1 1.5 1.2L15 6', role: 'line' },
      { path: 'M8.5 18l.5 2.3a1.5 1.5 0 0 0 1.5 1.2h2.5a1.5 1.5 0 0 0 1.5-1.2L15 18', role: 'line' },
      { line: [21, 10.5, 21, 13.5] },
    ],
  },
  {
    name: 'keyboard',
    category: 'devices',
    tags: ['typing', 'keys', 'input', 'type'],
    layers: [
      { rect: [2, 5, 20, 14, 2.5] },
      { path: 'M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12.5h.01M10 12.5h.01M14 12.5h.01M18 12.5h.01', role: 'cut' },
      { line: [8, 16, 16, 16], role: 'cut' },
    ],
  },
  {
    name: 'mouse',
    category: 'devices',
    tags: ['pointer', 'click', 'cursor', 'input'],
    layers: [
      { rect: [6, 2.5, 12, 19, 6] },
      { rect: [11, 6, 2, 3, 1], role: 'accent' },
    ],
  },
  {
    name: 'battery',
    category: 'devices',
    tags: ['power', 'charge', 'energy', 'level'],
    layers: [
      { rect: [2.5, 7, 16.5, 10, 2.5] },
      { rect: [5.5, 10, 6, 4, 1], role: 'accent' },
      { line: [21.5, 10.5, 21.5, 13.5] },
    ],
  },
  {
    name: 'battery-charging',
    category: 'devices',
    tags: ['power', 'charging', 'energy', 'plugged'],
    layers: [
      { rect: [2.5, 7, 16.5, 10, 2.5] },
      { poly: '11.75 9.5 9.25 12.25 12.25 11.75 9.75 14.5', role: 'cut' },
      { line: [21.5, 10.5, 21.5, 13.5] },
    ],
  },
  {
    name: 'wifi',
    category: 'devices',
    tags: ['wireless', 'internet', 'network', 'signal', 'connection'],
    layers: [
      { path: arc(WIFI.cx, WIFI.cy, 4.5, -WIFI.a, WIFI.a), role: 'line' },
      { path: arc(WIFI.cx, WIFI.cy, 9, -WIFI.a, WIFI.a), role: 'line' },
      { path: arc(WIFI.cx, WIFI.cy, 13.5, -WIFI.a, WIFI.a), role: 'line' },
      { circle: [WIFI.cx, WIFI.cy, 1.25], role: 'accent' },
    ],
  },
  {
    name: 'wifi-off',
    category: 'devices',
    tags: ['offline', 'disconnected', 'no signal', 'network'],
    layers: [
      { path: brokenArc(WIFI.cx, WIFI.cy, 4.5, -WIFI.a, WIFI.a, SLASH, 3), role: 'line' },
      { path: brokenArc(WIFI.cx, WIFI.cy, 9, -WIFI.a, WIFI.a, SLASH, 3), role: 'line' },
      { path: brokenArc(WIFI.cx, WIFI.cy, 13.5, -WIFI.a, WIFI.a, SLASH, 3), role: 'line' },
      { circle: [WIFI.cx, WIFI.cy, 1.25], role: 'accent' },
      { line: SLASH as [number, number, number, number] },
    ],
  },
  {
    name: 'bluetooth',
    category: 'devices',
    tags: ['wireless', 'pairing', 'connect', 'headphones'],
    layers: [
      { rect: [5.5, 2, 13, 20, 6.5] },
      { poly: '8.75 8.75 15.25 14.75 12 17.75 12 6.25 15.25 9.25 8.75 15.25', role: 'cut' },
    ],
  },
  {
    name: 'cpu',
    category: 'devices',
    tags: ['processor', 'chip', 'hardware', 'computer'],
    layers: [
      { rect: [5.5, 5.5, 13, 13, 2] },
      { rect: [9, 9, 6, 6, 1], role: 'accent' },
      {
        path: 'M9.5 2.5v3M14.5 2.5v3M9.5 18.5v3M14.5 18.5v3M2.5 9.5h3M2.5 14.5h3M18.5 9.5h3M18.5 14.5h3',
        role: 'line',
      },
    ],
  },
  {
    name: 'hard-drive',
    category: 'devices',
    tags: ['storage', 'disk', 'hdd', 'ssd'],
    layers: [
      {
        path: 'M2.5 13 5.3 5.6A2.5 2.5 0 0 1 7.6 4h8.8a2.5 2.5 0 0 1 2.3 1.6l2.8 7.4v4.5a2.5 2.5 0 0 1-2.5 2.5h-14a2.5 2.5 0 0 1-2.5-2.5Z',
      },
      { line: [2.5, 13, 21.5, 13], role: 'cut' },
      { path: 'M6.5 16.75h.01M10 16.75h.01', role: 'cut' },
    ],
  },
  {
    name: 'server',
    category: 'devices',
    tags: ['hosting', 'rack', 'backend', 'datacenter'],
    layers: [
      { rect: [3, 2.5, 18, 8, 2.5] },
      { rect: [3, 13.5, 18, 8, 2.5] },
      { path: 'M7 6.5h.01M7 17.5h.01', role: 'cut' },
      { path: 'M11 6.5h6M11 17.5h6', role: 'cut' },
    ],
  },
  {
    name: 'database',
    category: 'devices',
    tags: ['storage', 'sql', 'data', 'db', 'table'],
    layers: [
      { ellipse: [12, 6, 8, 3], role: 'accent' },
      { path: 'M4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6c0 1.66-3.58 3-8 3S4 7.66 4 6Z' },
      { path: 'M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3', role: 'cut' },
    ],
  },
  {
    name: 'cloud-upload',
    category: 'devices',
    tags: ['upload', 'backup', 'sync', 'storage'],
    layers: [
      { path: 'M7 19a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.2A4 4 0 0 1 17.5 19Z' },
      { path: 'M12 16.5V11M9.5 13.5 12 11l2.5 2.5', role: 'cut' },
    ],
  },
  {
    name: 'cloud-download',
    category: 'devices',
    tags: ['download', 'restore', 'sync', 'storage'],
    layers: [
      { path: 'M7 19a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.2A4 4 0 0 1 17.5 19Z' },
      { path: 'M12 10.5V16M9.5 13.5 12 16l2.5-2.5', role: 'cut' },
    ],
  },
  {
    name: 'plug',
    category: 'devices',
    tags: ['power', 'electric', 'connect', 'socket'],
    layers: [
      { path: 'M5.5 7h13v4a6.5 6.5 0 0 1-13 0Z' },
      { path: 'M9 2.5V7M15 2.5V7M12 17.5v4', role: 'line' },
    ],
  },
  {
    name: 'speaker',
    category: 'devices',
    tags: ['audio', 'sound', 'music', 'woofer'],
    layers: [
      { rect: [5, 2.5, 14, 19, 2.5] },
      { circle: [12, 14.5, 3.5], role: 'accent' },
      { line: [12, 7, 12, 7.01], role: 'cut' },
    ],
  },
  {
    name: 'usb',
    category: 'devices',
    tags: ['connector', 'cable', 'port', 'plug'],
    layers: [
      { rect: [8, 2, 8, 7, 1] },
      { path: 'M10.75 4.5h.01M13.25 4.5h.01', role: 'cut' },
      { rect: [6.5, 9, 11, 9, 2.5], role: 'accent' },
      { line: [12, 18, 12, 21.5] },
    ],
  },
  {
    name: 'qr-code',
    category: 'devices',
    tags: ['scan', 'barcode', 'code', 'link'],
    layers: [
      { rect: [3, 3, 7, 7, 1.5] },
      { rect: [14, 3, 7, 7, 1.5] },
      { rect: [3, 14, 7, 7, 1.5] },
      { path: 'M6.5 6.5h.01M17.5 6.5h.01M6.5 17.5h.01', role: 'cut' },
      { rect: [14, 14, 3, 3, 0.75], role: 'accent' },
      { path: 'M21 14v.01M14 21h.01M17.5 21H21v-3.5', role: 'line' },
    ],
  },
]
