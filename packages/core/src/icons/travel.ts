import type { IconDef } from '../types'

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
]
