import { polygonPath, starPath } from '../geometry'
import type { IconDef, Layer } from '../types'

const r2 = (n: number) => Math.round(n * 100) / 100

/**
 * The `cloud` silhouette from interface.ts, scaled by `s` and moved by (dx, dy).
 * Every cloud variant uses this so the family stays identical.
 */
function cloud(s = 1, dx = 0, dy = 0): string {
  const X = (x: number) => r2(x * s + dx)
  const Y = (y: number) => r2(y * s + dy)
  const R = (r: number) => r2(r * s)
  return (
    `M${X(7)} ${Y(19)}A${R(4.5)} ${R(4.5)} 0 0 1 ${X(6.4)} ${Y(10)}` +
    `A${R(6)} ${R(6)} 0 0 1 ${X(17.9)} ${Y(11.2)}A${R(4)} ${R(4)} 0 0 1 ${X(17.5)} ${Y(19)}Z`
  )
}

/** Short radial strokes around (cx, cy), from radius r0 to r1, at the given angles (0 = right, 90 = down). */
function rays(cx: number, cy: number, r0: number, r1: number, angles: number[]): Layer[] {
  return angles.map((deg) => {
    const a = (deg * Math.PI) / 180
    const c = Math.cos(a)
    const s = Math.sin(a)
    return { line: [r2(cx + r0 * c), r2(cy + r0 * s), r2(cx + r1 * c), r2(cy + r1 * s)] }
  })
}

/** A four-point sparkle with softly concave sides. */
function sparkle(cx: number, cy: number, r: number): string {
  const k = r2(r * 0.22)
  const p = (x: number, y: number) => `${r2(x)} ${r2(y)}`
  return (
    `M${p(cx, cy - r)}Q${p(cx + k, cy - k)} ${p(cx + r, cy)}Q${p(cx + k, cy + k)} ${p(cx, cy + r)}` +
    `Q${p(cx - k, cy + k)} ${p(cx - r, cy)}Q${p(cx - k, cy - k)} ${p(cx, cy - r)}Z`
  )
}

/** A rosette of `n` round petals: cusps on radius `rc`, petal tips reaching radius `R`. */
function petals(cx: number, cy: number, n: number, rc: number, R: number): string {
  const step = (2 * Math.PI) / n
  const at = (a: number, r: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)]
  const half = rc * Math.sin(step / 2)
  const h = R - rc * Math.cos(step / 2)
  const pr = r2((h * h + half * half) / (2 * h))
  const large = h > pr ? 1 : 0
  let d = ''
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(-step / 2 + i * step, rc)
    d += i === 0 ? `M${r2(x)} ${r2(y)}` : `A${pr} ${pr} 0 ${large} 1 ${r2(x)} ${r2(y)}`
  }
  return d + 'Z'
}

/** Cloud used by the precipitation icons: lifted so there is room underneath. */
const HIGH_CLOUD = cloud(0.8, 2.8, -2.46)


export const weatherIcons: IconDef[] = [
  {
    name: 'sun',
    category: 'weather',
    tags: ['day', 'light', 'bright', 'sunny', 'brightness'],
    layers: [{ circle: [12, 12, 4] }, ...rays(12, 12, 7.5, 9.5, [0, 45, 90, 135, 180, 225, 270, 315])],
  },
  {
    name: 'moon',
    category: 'weather',
    tags: ['night', 'dark', 'dark mode', 'sleep', 'crescent'],
    layers: [{ path: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' }, { path: sparkle(17, 7, 3), role: 'accent' }],
  },
  {
    name: 'cloud-sun',
    category: 'weather',
    tags: ['partly cloudy', 'weather', 'forecast', 'overcast', 'day'],
    layers: [
      // Visible part of the sun disc: its edge along the cloud is the cloud's own outline.
      { path: 'M8.34 12.8A3.5 3.5 0 1 1 13 9.62A4.8 4.8 0 0 0 9.32 12.6A3.61 3.61 0 0 0 8.34 12.8Z' },
      { path: cloud(0.8, 4.2, 4.6), role: 'accent' },
      ...rays(9.5, 9.5, 6.5, 7.5, [135, 180, 225, 270, 315]),
    ],
  },
  {
    name: 'cloud-moon',
    category: 'weather',
    tags: ['partly cloudy', 'night', 'weather', 'forecast', 'evening'],
    layers: [
      {
        // Crescent (disc minus bite) with the part behind the cloud removed along the cloud's outline.
        path: 'M21.5 9.27A7 7 0 0 1 17.47 15.84A3.2 3.2 0 0 0 15.22 13.56A4.8 4.8 0 0 0 7.58 10.54A7 7 0 0 1 15.39 2.56A5 5 0 0 0 21.5 9.27Z',
      },
      { path: cloud(0.8, 0.9, 4.6), role: 'accent' },
    ],
  },
  {
    name: 'cloud-rain',
    category: 'weather',
    tags: ['rain', 'rainy', 'shower', 'weather', 'forecast'],
    layers: [
      { path: HIGH_CLOUD },
      { line: [8.5, 16, 7.5, 19] },
      { line: [12.5, 17.5, 11.5, 20.5] },
      { line: [16.5, 16, 15.5, 19] },
    ],
  },
  {
    name: 'cloud-lightning',
    category: 'weather',
    tags: ['storm', 'thunder', 'lightning', 'weather', 'thunderstorm'],
    layers: [{ path: HIGH_CLOUD }, { path: 'M12.6 14.5 8.6 19h3.6l-.8 3 4-4.5h-3.6Z', role: 'accent' }],
  },
  {
    name: 'cloud-snow',
    category: 'weather',
    tags: ['snow', 'snowy', 'winter', 'weather', 'cold'],
    layers: [
      { path: HIGH_CLOUD },
      { line: [8, 16.5, 8, 16.5] },
      { line: [12, 16.5, 12, 16.5] },
      { line: [16, 16.5, 16, 16.5] },
      { line: [10, 20, 10, 20] },
      { line: [14, 20, 14, 20] },
    ],
  },
  {
    name: 'snowflake',
    category: 'weather',
    tags: ['snow', 'winter', 'cold', 'freeze', 'ice'],
    layers: [
      { path: polygonPath(12, 12, 2.5, 6), role: 'accent' },
      ...rays(12, 12, 2.5, 9.5, [-90, -30, 30, 90, 150, 210]),
      {
        path: [-90, -30, 30, 90, 150, 210]
          .map((deg) => {
            const a = (deg * Math.PI) / 180
            const ux = Math.cos(a)
            const uy = Math.sin(a)
            const p = (r: number, side: number) => `${r2(12 + r * ux - side * 1.7 * uy)} ${r2(12 + r * uy + side * 1.7 * ux)}`
            return `M${p(5.6, -1)}L${p(7.25, 0)}L${p(5.6, 1)}`
          })
          .join(''),
        role: 'line',
      },
    ],
  },
  {
    name: 'wind',
    category: 'weather',
    tags: ['air', 'breeze', 'blow', 'gust', 'weather'],
    layers: [
      { path: 'M2.5 8h9a2.5 2.5 0 1 0-2.5-2.5', role: 'line' },
      { path: 'M2.5 12h15a3 3 0 1 0-3-3', role: 'line' },
      { path: 'M2.5 16h11a2.5 2.5 0 1 1-2.5 2.5', role: 'line' },
    ],
  },
  {
    name: 'umbrella',
    category: 'weather',
    tags: ['rain', 'protection', 'insurance', 'cover', 'weather'],
    layers: [
      { path: 'M3 12a9 9 0 0 1 18 0A4 4 0 0 0 15 12A4 4 0 0 0 9 12A4 4 0 0 0 3 12Z' },
      { path: 'M12 3Q8.6 6.5 9 12A4 4 0 0 1 15 12Q15.4 6.5 12 3Z', role: 'accent' },
      { path: 'M12 11v8a2 2 0 0 1-4 0', role: 'line' },
    ],
  },
  {
    name: 'thermometer',
    category: 'weather',
    tags: ['temperature', 'heat', 'cold', 'degrees', 'climate'],
    layers: [
      { path: 'M14.5 13.26V5.5a2.5 2.5 0 0 0-5 0v7.76a4.5 4.5 0 1 0 5 0Z' },
      { line: [12, 7.5, 12, 15.25], role: 'cut' },
      { circle: [12, 17, 1.75], role: 'accent' },
    ],
  },
  {
    name: 'droplet',
    category: 'weather',
    tags: ['water', 'drop', 'liquid', 'humidity', 'rain'],
    layers: [
      { path: 'M12 2.5C9 6 5 10 5 14.5a7 7 0 0 0 14 0C19 10 15 6 12 2.5Z' },
      { path: 'M8.5 14.5a3.5 3.5 0 0 0 3.5 3.5', role: 'cut' },
    ],
  },
  {
    name: 'flame',
    category: 'weather',
    tags: ['fire', 'hot', 'burn', 'trending', 'energy'],
    layers: [
      {
        path: 'M12 21.5A6.5 6.5 0 0 1 5.5 15C5.5 11 8 9 9.5 6.5C10 8.5 11 9.5 12 10C12 7 13 4.5 14.5 2.5C17 5 18.5 9.5 18.5 15A6.5 6.5 0 0 1 12 21.5Z',
      },
      { path: 'M12 13L13.73 15.5A2 2 0 1 1 10.27 15.5Z', role: 'accent' },
    ],
  },
  {
    name: 'leaf',
    category: 'weather',
    tags: ['nature', 'plant', 'eco', 'green', 'organic'],
    layers: [
      { path: 'M4.5 19.5C4.5 11 9 4.5 19.5 4.5c0 10.5-6.5 15-15 15Z' },
      { line: [4.5, 19.5, 15, 9], role: 'cut' },
      { line: [4.5, 19.5, 2.5, 21.5] },
    ],
  },
  {
    name: 'flower',
    category: 'weather',
    tags: ['nature', 'blossom', 'spring', 'garden', 'plant'],
    layers: [{ path: petals(12, 12.4, 5, 5, 9.4) }, { circle: [12, 12.4, 2.5], role: 'accent' }],
  },
  {
    name: 'tree',
    category: 'weather',
    tags: ['nature', 'forest', 'park', 'plant', 'outdoors'],
    layers: [
      { path: 'M7.5 16A3.5 3.5 0 0 1 6.62 9.12A5.5 5.5 0 0 1 17.38 9.12A3.5 3.5 0 0 1 16.5 16Z' },
      { path: 'M12 16v-5.5M12 13.5l2.5-2.5', role: 'cut' },
      { line: [12, 16, 12, 21.5] },
    ],
  },
  {
    name: 'mountain',
    category: 'weather',
    tags: ['nature', 'landscape', 'hike', 'peak', 'outdoors'],
    layers: [
      { path: 'M2.5 20 9 7.5l4 7 3-4.5 5.5 10Z' },
      { circle: [18.5, 5.5, 2], role: 'accent' },
    ],
  },
  {
    name: 'sunrise',
    category: 'weather',
    tags: ['morning', 'dawn', 'day', 'sun', 'early'],
    layers: [
      { path: 'M6.5 18a5.5 5.5 0 0 1 11 0Z' },
      { line: [2.5, 18, 21.5, 18] },
      ...rays(12, 18, 8, 9.5, [225, 315]),
      { line: [12, 9.5, 12, 3] },
      { poly: '9.5 5.5 12 3 14.5 5.5' },
    ],
  },
  {
    name: 'rainbow',
    category: 'weather',
    tags: ['weather', 'colors', 'pride', 'spectrum', 'sky'],
    layers: [
      { path: 'M2.5 17a9.5 9.5 0 0 1 19 0h-6a3.5 3.5 0 0 0-7 0Z' },
      { path: 'M5.5 17a6.5 6.5 0 0 1 13 0', role: 'cut' },
    ],
  },
  {
    name: 'sparkles',
    category: 'weather',
    tags: ['magic', 'ai', 'shine', 'new', 'stars'],
    layers: [
      { path: sparkle(10, 13.5, 7.5) },
      { path: sparkle(18, 6, 3.5), role: 'accent' },
      { path: sparkle(18.5, 18.5, 2.5), role: 'accent' },
    ],
  },
  {
    name: 'sprout',
    category: 'weather',
    tags: ['plant', 'grow', 'seedling', 'eco', 'garden'],
    layers: [
      { path: 'M12 13.5C7 13.5 4 10.5 4 6c5 0 8 3 8 7.5Z' },
      { path: 'M12 10.5C12 6 15 3 20 3c0 4.5-3 7.5-8 7.5Z', role: 'accent' },
      { line: [12, 21.5, 12, 10.5] },
      { line: [7.5, 21.5, 16.5, 21.5] },
    ],
  },
  {
    name: 'cloud-fog',
    category: 'weather',
    tags: ['fog', 'mist', 'haze', 'foggy', 'weather'],
    layers: [{ path: HIGH_CLOUD }, { line: [6, 16.5, 16, 16.5] }, { line: [9, 20, 19, 20] }],
  },
  {
    name: 'cloud-drizzle',
    category: 'weather',
    tags: ['drizzle', 'light rain', 'shower', 'weather', 'forecast'],
    layers: [
      { path: HIGH_CLOUD },
      { line: [8.25, 15.75, 7.75, 17.25] },
      { line: [12.25, 15.75, 11.75, 17.25] },
      { line: [16.25, 15.75, 15.75, 17.25] },
      { line: [10.25, 19.5, 9.75, 21] },
      { line: [14.25, 19.5, 13.75, 21] },
    ],
  },
  {
    name: 'cloud-hail',
    category: 'weather',
    tags: ['hail', 'sleet', 'ice', 'storm', 'weather'],
    layers: [
      { path: HIGH_CLOUD },
      { circle: [8, 17, 1], role: 'accent' },
      { circle: [16, 17, 1], role: 'accent' },
      { circle: [12, 20.5, 1], role: 'accent' },
    ],
  },
  {
    name: 'sunset',
    category: 'weather',
    tags: ['evening', 'dusk', 'sundown', 'sun', 'night'],
    layers: [
      { path: 'M6.5 18a5.5 5.5 0 0 1 11 0Z' },
      { line: [2.5, 18, 21.5, 18] },
      ...rays(12, 18, 8, 9.5, [225, 315]),
      { line: [12, 3, 12, 9.5] },
      { poly: '9.5 7 12 9.5 14.5 7' },
    ],
  },
  {
    name: 'moon-star',
    category: 'weather',
    tags: ['night', 'dark mode', 'sleep', 'bedtime', 'star'],
    layers: [{ path: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' }, { path: starPath(16.5, 7.5, 3.2, 1.4), role: 'accent' }],
  },
  {
    name: 'tornado',
    category: 'weather',
    tags: ['twister', 'storm', 'cyclone', 'hurricane', 'whirlwind'],
    layers: [
      { line: [3, 4, 21, 4] },
      { line: [5, 8, 18, 8] },
      { line: [8.5, 12, 19, 12] },
      { line: [10, 16, 16, 16] },
      { line: [9, 20, 12, 20] },
    ],
  },
  {
    name: 'waves',
    category: 'weather',
    tags: ['water', 'sea', 'ocean', 'tide', 'surf'],
    layers: [
      { path: 'M2.5 6q2.38-2 4.75 0t4.75 0 4.75 0 4.75 0', role: 'line' },
      { path: 'M2.5 12q2.38-2 4.75 0t4.75 0 4.75 0 4.75 0', role: 'line' },
      { path: 'M2.5 18q2.38-2 4.75 0t4.75 0 4.75 0 4.75 0', role: 'line' },
    ],
  },
  {
    name: 'cloud-off',
    category: 'weather',
    tags: ['offline', 'disconnected', 'no sync', 'unavailable', 'cloud'],
    layers: [{ path: cloud() }, { path: 'M3 3 21 21Z', role: 'accent' }],
  },
  {
    name: 'thermometer-sun',
    category: 'weather',
    tags: ['hot', 'heat', 'summer', 'temperature', 'warm'],
    layers: [
      { path: 'M18.5 13.26V5.5a2.5 2.5 0 0 0-5 0v7.76a4.5 4.5 0 1 0 5 0Z' },
      { line: [16, 7.5, 16, 15.25], role: 'cut' },
      { circle: [16, 17, 1.75], role: 'accent' },
      { path: 'M9 8a3 3 0 0 0 0 6', role: 'line' },
      ...rays(9, 11, 5, 6.5, [90, 135, 180, 225, 270]),
    ],
  },
  {
    name: 'clover',
    category: 'weather',
    tags: ['luck', 'lucky', 'shamrock', 'four leaf', 'irish'],
    layers: [
      // Four heart leaves meeting at the centre; the top one is the accent, the cuts split the other three.
      { path: 'M12.5 11.5L16.46 7.54A2.7 2.7 0 1 1 20.1 11.5A2.7 2.7 0 1 1 16.46 15.46A2.7 2.7 0 1 1 12.5 19.1A2.7 2.7 0 1 1 8.54 15.46A2.7 2.7 0 1 1 4.9 11.5A2.7 2.7 0 1 1 8.54 7.54Z' },
      { path: 'M12.5 11.5L8.54 7.54A2.7 2.7 0 1 1 12.5 3.9A2.7 2.7 0 1 1 16.46 7.54Z', role: 'accent' },
      { path: 'M12.5 11.5 8.54 15.46M12.5 11.5 17.4 16.4', role: 'cut' },
      { path: 'M8.54 15.46C7 17.5 5.5 19.5 3 21', role: 'line' },
    ],
  },
  {
    name: 'sun-moon',
    category: 'weather',
    tags: ['day and night', 'theme', 'auto', 'appearance', 'dark mode'],
    layers: [
      { path: 'M12 7.5a3 3 0 0 0 4.5 4.5 4.5 4.5 0 1 1-4.5-4.5Z' },
      ...rays(12, 12, 7.5, 9.5, [90, 135, 180, 225, 270]),
      { path: sparkle(18, 6, 2.5), role: 'accent' },
    ],
  },
]
