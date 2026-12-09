import type { IconDef } from '../types'

const r2 = (n: number) => Math.round(n * 100) / 100

/** The `plane` silhouette below as absolute points (C = cubic), so its variants can turn it. */
const PLANE: (['M' | 'L', number, number] | ['C', number, number, number, number, number, number])[] = [
  ['M', 12, 2.5], ['C', 13, 2.5, 13.5, 3.5, 13.5, 5], ['L', 13.5, 9.2], ['L', 20.5, 13.5], ['L', 20.5, 15.5],
  ['L', 13.5, 13.5], ['L', 13.5, 17.3], ['L', 16, 19.2], ['L', 16, 21], ['L', 12, 20], ['L', 8.5, 21],
  ['L', 8.5, 19.2], ['L', 11, 17.3], ['L', 11, 13.5], ['L', 4, 15.5], ['L', 4, 13.5], ['L', 11, 9.2],
  ['L', 11, 5], ['C', 11, 3.5, 11.5, 2.5, 12, 2.5],
]

/** The plane turned `deg` clockwise about the grid centre, scaled by `s`, then moved by (dx, dy). */
function plane(deg: number, s: number, dx: number, dy: number): string {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const n = Math.sin(a)
  const pt = (x: number, y: number) => {
    const u = (x - 12) * s
    const v = (y - 12) * s
    return `${r2(12 + u * c - v * n + dx)} ${r2(12 + u * n + v * c + dy)}`
  }
  let d = ''
  for (const [cmd, ...p] of PLANE) {
    d += cmd
    for (let i = 0; i < p.length; i += 2) d += (i ? ' ' : '') + pt(p[i], p[i + 1])
  }
  return d + 'Z'
}

export const travelIcons: IconDef[] = [
  {
    name: 'map',
    category: 'travel',
    tags: ['atlas', 'folded map', 'location', 'directions', 'geography'],
    layers: [
      { path: 'M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20Z' },
      { path: 'M9 4l6 2.5V20l-6-2.5Z', role: 'accent' },
    ],
  },
  {
    name: 'map-pin',
    category: 'travel',
    tags: ['location', 'place', 'marker', 'address', 'gps'],
    layers: [
      { path: 'M12 21.5s-7-6.1-7-11.5a7 7 0 0 1 14 0c0 5.4-7 11.5-7 11.5Z' },
      { circle: [12, 10, 2.5], role: 'accent' },
    ],
  },
  {
    name: 'compass',
    category: 'travel',
    tags: ['direction', 'navigate', 'explore', 'north', 'orientation'],
    layers: [{ circle: [12, 12, 9] }, { path: 'M16 8l-2.5 5.5L8 16l2.5-5.5Z', role: 'accent' }],
  },
  {
    name: 'globe',
    category: 'travel',
    tags: ['world', 'earth', 'international', 'language', 'web'],
    layers: [
      { circle: [12, 12, 9] },
      { ellipse: [12, 12, 4, 9], role: 'cut' },
      { line: [3, 12, 21, 12], role: 'cut' },
    ],
  },
  {
    name: 'navigation',
    category: 'travel',
    tags: ['direction', 'gps', 'arrow', 'location', 'heading'],
    layers: [
      { path: 'M3.5 11 20.5 3.5 13 20.5l-2-7.5Z' },
      { path: 'M20.5 3.5 13 20.5l-2-7.5Z', role: 'accent' },
    ],
  },
  {
    name: 'plane',
    category: 'travel',
    tags: ['flight', 'airplane', 'airport', 'trip', 'aircraft'],
    layers: [
      {
        path: 'M12 2.5c1 0 1.5 1 1.5 2.5v4.2l7 4.3v2l-7-2v3.8l2.5 1.9V21L12 20l-3.5 1v-1.8l2.5-1.9v-3.8l-7 2v-2l7-4.3V5c0-1.5.5-2.5 1.5-2.5Z',
      },
    ],
  },
  {
    name: 'car',
    category: 'travel',
    tags: ['vehicle', 'auto', 'drive', 'transport', 'taxi'],
    layers: [
      { rect: [3, 11, 18, 7.5, 2] },
      { path: 'M5 11 6.9 5.9A2 2 0 0 1 8.8 4.5h6.4a2 2 0 0 1 1.9 1.4L19 11Z', role: 'accent' },
      { path: 'M6.5 14.8h1.5M16 14.8h1.5', role: 'cut' },
      { path: 'M6.5 18.5v2M17.5 18.5v2', role: 'line' },
    ],
  },
  {
    name: 'bike',
    category: 'travel',
    tags: ['bicycle', 'cycling', 'ride', 'sport', 'commute'],
    layers: [
      { path: 'M9 10h6.5l-3.5 6.5Z' },
      { circle: [5.5, 16.5, 3.5], role: 'line' },
      { circle: [18.5, 16.5, 3.5], role: 'line' },
      { poly: '12 16.5 5.5 16.5 9 10 8 7.5', role: 'line' },
      { poly: '18.5 16.5 15 7 17 7', role: 'line' },
      { line: [6.5, 7.5, 9.5, 7.5], role: 'line' },
    ],
  },
  {
    name: 'bus',
    category: 'travel',
    tags: ['transport', 'public transit', 'coach', 'commute', 'school bus'],
    layers: [
      { rect: [4, 3, 16, 15.5, 2.5] },
      { rect: [7, 6, 10, 5, 1], role: 'accent' },
      { path: 'M8 14.5h.01M16 14.5h.01', role: 'cut' },
      { path: 'M7.5 18.5V21M16.5 18.5V21M4 8.5H2.5V11M20 8.5h1.5V11', role: 'line' },
    ],
  },
  {
    name: 'train',
    category: 'travel',
    tags: ['railway', 'metro', 'subway', 'tram', 'transit'],
    layers: [
      { path: 'M5 6.5A4 4 0 0 1 9 2.5h6a4 4 0 0 1 4 4V15a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z' },
      { rect: [8, 5.5, 8, 4.5, 1], role: 'accent' },
      { path: 'M8.5 14h.01M15.5 14h.01', role: 'cut' },
      { path: 'M8.5 18 6.5 21.5M15.5 18l2 3.5', role: 'line' },
    ],
  },
  {
    name: 'rocket',
    category: 'travel',
    tags: ['launch', 'space', 'startup', 'boost', 'ship it'],
    layers: [
      {
        path: 'M12 2.5c3 2 4.5 5.3 4.5 9.5l2.7 2.4a1 1 0 0 1 .3.8V19l-3-1.5h-9L4.5 19v-3.8a1 1 0 0 1 .3-.8L7.5 12c0-4.2 1.5-7.5 4.5-9.5Z',
      },
      { circle: [12, 10, 1.5], role: 'accent' },
      { line: [12, 20, 12, 21.5] },
    ],
  },
  {
    name: 'anchor',
    category: 'travel',
    tags: ['marine', 'harbor', 'port', 'nautical', 'sea'],
    layers: [
      { circle: [12, 5, 2.5], role: 'accent' },
      { line: [12, 7.5, 12, 21] },
      { line: [8.5, 11, 15.5, 11] },
      { path: 'M5 13H3a9 8 0 0 0 18 0h-2', role: 'line' },
    ],
  },
  {
    name: 'building',
    category: 'travel',
    tags: ['office', 'city', 'company', 'hotel', 'apartment'],
    layers: [
      { rect: [4.5, 3, 15, 18, 2] },
      {
        path: 'M8.5 7h.01M12 7h.01M15.5 7h.01M8.5 11h.01M12 11h.01M15.5 11h.01',
        role: 'cut',
      },
      { path: 'M10 21v-3a2 2 0 0 1 4 0v3Z', role: 'accent' },
    ],
  },
  {
    name: 'tent',
    category: 'travel',
    tags: ['camping', 'outdoors', 'campsite', 'adventure', 'shelter'],
    layers: [
      { path: 'M3 20.5 12 4.5l9 16Z' },
      { path: 'M12 12.5 8.5 20.5h7Z', role: 'accent' },
      { poly: '10.5 2.5 12 4.5 13.5 2.5', role: 'line' },
    ],
  },
  {
    name: 'ship',
    category: 'travel',
    tags: ['boat', 'cruise', 'ferry', 'sea', 'shipping'],
    layers: [
      { path: 'M2.5 13.5h19l-2.6 5.6A1.5 1.5 0 0 1 17.5 20h-11a1.5 1.5 0 0 1-1.4-.9Z' },
      {
        path: 'M6.5 13.5v-3A1.5 1.5 0 0 1 8 9h5V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4A1.5 1.5 0 0 1 17.5 10.5v3Z',
        role: 'accent',
      },
      { path: 'M8.5 17h.01M12 17h.01M15.5 17h.01', role: 'cut' },
    ],
  },
  {
    name: 'fuel',
    category: 'travel',
    tags: ['gas', 'petrol', 'station', 'pump', 'refuel'],
    layers: [
      { rect: [3, 3.5, 11, 17, 2] },
      { rect: [6, 6.5, 5, 4, 1], role: 'accent' },
      { path: 'M14 9h1.5a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V7.5L18 5', role: 'line' },
    ],
  },
  {
    name: 'suitcase',
    category: 'travel',
    tags: ['luggage', 'baggage', 'trip', 'vacation', 'travel'],
    layers: [
      { rect: [5.5, 7, 13, 12.5, 2.5] },
      { path: 'M9.5 7V3.5h5V7', role: 'line' },
      { path: 'M10 10v6.5M14 10v6.5', role: 'cut' },
      { path: 'M8.5 21.5h.01M15.5 21.5h.01', role: 'line' },
    ],
  },
  {
    name: 'route',
    category: 'travel',
    tags: ['path', 'journey', 'directions', 'trip', 'way'],
    layers: [
      { circle: [6, 18.5, 2.5] },
      { circle: [18, 5.5, 2.5], role: 'accent' },
      { path: 'M8.5 18.5h8.25a3.25 3.25 0 0 0 0-6.5h-9.5a3.25 3.25 0 0 1 0-6.5h8.25', role: 'line' },
    ],
  },
  {
    name: 'signpost',
    category: 'travel',
    tags: ['direction', 'sign', 'crossroads', 'wayfinding', 'guide'],
    layers: [
      { path: 'M18.5 11H7.25L4.5 13.5 7.25 16H18.5a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1Z' },
      { path: 'M5.5 3h11.25l2.75 2.5L16.75 8H5.5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z', role: 'accent' },
      { path: 'M12 8v3M12 16v5.5', role: 'line' },
    ],
  },
  {
    name: 'plane-takeoff',
    category: 'travel',
    tags: ['departure', 'flight', 'airport', 'take off', 'depart'],
    layers: [{ path: plane(60, 0.95, 0.4, -3.6) }, { line: [3, 21, 21, 21] }],
  },
  {
    name: 'plane-landing',
    category: 'travel',
    tags: ['arrival', 'flight', 'airport', 'land', 'arrive'],
    layers: [{ path: plane(120, 0.95, 0.6, -1.25) }, { line: [3, 21, 21, 21] }],
  },
  {
    name: 'locate',
    category: 'travel',
    tags: ['gps', 'my location', 'crosshair', 'position', 'find me'],
    layers: [
      { circle: [12, 12, 7] },
      { circle: [12, 12, 2.5], role: 'accent' },
      { path: 'M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5', role: 'line' },
    ],
  },
  {
    name: 'milestone',
    category: 'travel',
    tags: ['signpost', 'direction', 'goal', 'progress', 'waypoint'],
    layers: [
      { path: 'M4.5 5h12l4.5 4-4.5 4h-12A1.5 1.5 0 0 1 3 11.5v-5A1.5 1.5 0 0 1 4.5 5Z' },
      { path: 'M12 2.5V5M12 13v8.5', role: 'line' },
    ],
  },
  {
    name: 'hotel',
    category: 'travel',
    tags: ['inn', 'lodging', 'accommodation', 'stay', 'motel'],
    layers: [
      { rect: [4.5, 3, 15, 18, 2] },
      { path: 'M9.5 6.5v6M14.5 6.5v6M9.5 9.5h5', role: 'cut' },
      { path: 'M10 21v-3a2 2 0 0 1 4 0v3Z', role: 'accent' },
    ],
  },
  {
    name: 'luggage',
    category: 'travel',
    tags: ['baggage', 'trolley', 'carry-on', 'rolling suitcase', 'bag'],
    layers: [
      { rect: [5, 7, 14, 12, 2.5] },
      { rect: [9.5, 7, 5, 12], role: 'accent' },
      { path: 'M9.5 7V3.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7', role: 'line' },
      { path: 'M8 21.5h.01M16 21.5h.01', role: 'line' },
    ],
  },
  {
    name: 'tram',
    category: 'travel',
    tags: ['streetcar', 'trolley', 'light rail', 'transit', 'cable car'],
    layers: [
      { rect: [5, 6, 14, 12.5, 2.5] },
      { rect: [7.5, 8.5, 9, 4, 1], role: 'accent' },
      { path: 'M8.5 15.5h.01M15.5 15.5h.01', role: 'cut' },
      { path: 'M8.5 2.5h7M12 2.5V6M8.5 18.5 7 21.5M15.5 18.5l1.5 3', role: 'line' },
    ],
  },
  {
    name: 'scooter',
    category: 'travel',
    tags: ['kick scooter', 'ride', 'micromobility', 'commute', 'e-scooter'],
    layers: [
      { circle: [5, 18.5, 2.5], role: 'accent' },
      { circle: [19, 18.5, 2.5], role: 'accent' },
      { path: 'M14.5 3.5h5M17 3.5l1.9 12.5M7.5 18.5h5.6a1 1 0 0 0 1-.8 6 6 0 0 1 4.5-4.5', role: 'line' },
    ],
  },
  {
    name: 'sailboat',
    category: 'travel',
    tags: ['sailing', 'yacht', 'boat', 'regatta', 'sea'],
    layers: [
      { path: 'M3 16.5h18l-1.8 3.4a2 2 0 0 1-1.8 1.1H6.6a2 2 0 0 1-1.8-1.1Z' },
      { path: 'M12 2.5 19.5 13.5H12Z', role: 'accent' },
      { path: 'M9 6 4 13.5h5Z' },
      { line: [12, 13.5, 12, 16.5] },
    ],
  },
  {
    name: 'caravan',
    category: 'travel',
    tags: ['camper', 'trailer', 'rv', 'motorhome', 'road trip'],
    layers: [
      { path: 'M8 4.5h9a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 14v-4A5.5 5.5 0 0 1 8 4.5Z' },
      { rect: [6, 7.5, 4.5, 3.5, 1], role: 'accent' },
      { path: 'M13.5 16.5v-6a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v6', role: 'cut' },
      { circle: [8.5, 18.5, 2], role: 'accent' },
      { line: [19.5, 14.5, 21.5, 14.5] },
    ],
  },
  {
    name: 'parking',
    category: 'travel',
    tags: ['car park', 'parking lot', 'garage', 'park', 'sign'],
    layers: [{ rect: [3.5, 3.5, 17, 17, 2.5] }, { path: 'M9 17V7h3a3 3 0 0 1 0 6H9', role: 'cut' }],
  },
  {
    name: 'traffic-cone',
    category: 'travel',
    tags: ['construction', 'roadwork', 'caution', 'detour', 'pylon'],
    layers: [
      { path: 'M10.3 4.2a2 2 0 0 1 3.4 0l4.8 14.3h-13Z' },
      { path: 'M8.52 9.5h6.96l1.17 3.5H7.35Z', role: 'accent' },
      { rect: [3, 18.5, 18, 2.5, 1] },
    ],
  },
  {
    name: 'ev-charger',
    category: 'travel',
    tags: ['electric car', 'charging station', 'ev', 'plug', 'recharge'],
    layers: [
      { rect: [3, 3.5, 11, 17, 2] },
      { poly: '9.5 7.5 6.5 12 10.5 12 7.5 16.5', role: 'cut' },
      { path: 'M14 10.5h2a1.5 1.5 0 0 1 1.5 1.5v4.5a1.5 1.5 0 0 0 3 0V11M20.5 4.5V7', role: 'line' },
      { rect: [19, 7, 3, 4, 1], role: 'accent' },
    ],
  },
  {
    name: 'earth',
    category: 'travel',
    tags: ['planet', 'world', 'continents', 'globe', 'environment'],
    layers: [
      { circle: [12, 12, 9] },
      { path: 'M20.59 14.7H16.5a1.8 1.8 0 0 0-1.8 1.8v4.09A9 9 0 0 0 20.59 14.7Z', role: 'accent' },
      {
        path: 'M7.5 4.21V5.7a2.7 2.7 0 0 0 2.7 2.7 1.8 1.8 0 0 1 1.8 1.8c0 .99.81 1.8 1.8 1.8a1.8 1.8 0 0 0 1.8-1.8c0-.99.81-1.8 1.8-1.8h2.85M11.1 20.96V17.4a1.8 1.8 0 0 0-1.8-1.8 1.8 1.8 0 0 1-1.8-1.8v-.9a1.8 1.8 0 0 0-1.8-1.8H3.05',
        role: 'cut',
      },
    ],
  },
]
