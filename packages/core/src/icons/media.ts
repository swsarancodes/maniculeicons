import type { IconDef, Layer } from '../types'

const r2 = (n: number) => Math.round(n * 100) / 100

/** Aperture blades: each edge of a central hexagon, extended until it meets the lens ring. */
function apertureBlades(cx: number, cy: number, hex: number, ring: number): Layer[] {
  const v = Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180
    return [cx + hex * Math.cos(a), cy + hex * Math.sin(a)] as const
  })
  return v.map(([x, y], i) => {
    const [px, py] = v[(i + 5) % 6]
    const len = Math.hypot(x - px, y - py)
    const dx = (x - px) / len
    const dy = (y - py) / len
    // solve |(x,y) - c + t·d| = ring for t > 0
    const ox = x - cx
    const oy = y - cy
    const b = ox * dx + oy * dy
    const t = -b + Math.sqrt(b * b - (ox * ox + oy * oy - ring * ring))
    return { line: [r2(px), r2(py), r2(x + t * dx), r2(y + t * dy)], role: 'cut' } as Layer
  })
}

/** Speaker cabinet + cone, facing right. */
const SPEAKER =
  'M2.5 9.5A1.5 1.5 0 0 1 4 8h2.5l4.2-3.6a1 1 0 0 1 1.8.7v13.8a1 1 0 0 1-1.8.7L6.5 16H4a1.5 1.5 0 0 1-1.5-1.5Z'

/** Microphone capsule. */
const CAPSULE: Layer = { rect: [9, 2.5, 6, 11.5, 3] }

export const mediaIcons: IconDef[] = [
  {
    name: 'play',
    category: 'media',
    tags: ['start', 'run', 'resume', 'video', 'music'],
    layers: [{ path: 'M7 5.2a1.5 1.5 0 0 1 2.3-1.3l10.5 6.8a1.5 1.5 0 0 1 0 2.6L9.3 20.1A1.5 1.5 0 0 1 7 18.8Z' }],
  },
  {
    name: 'pause',
    category: 'media',
    tags: ['hold', 'break', 'wait', 'music'],
    layers: [{ rect: [6, 4, 4, 16, 1.5] }, { rect: [14, 4, 4, 16, 1.5] }],
  },
  {
    name: 'stop',
    category: 'media',
    tags: ['end', 'halt', 'square', 'record'],
    layers: [{ rect: [5, 5, 14, 14, 2.5] }],
  },
  {
    name: 'skip-forward',
    category: 'media',
    tags: ['next', 'track', 'skip', 'forward'],
    layers: [
      { path: 'M5 6.3a1.2 1.2 0 0 1 1.9-1L15.4 11a1.2 1.2 0 0 1 0 2l-8.5 5.7a1.2 1.2 0 0 1-1.9-1Z' },
      { line: [19, 5, 19, 19] },
    ],
  },
  {
    name: 'skip-back',
    category: 'media',
    tags: ['previous', 'track', 'back', 'prev'],
    layers: [
      { path: 'M19 6.3a1.2 1.2 0 0 0-1.9-1L8.6 11a1.2 1.2 0 0 0 0 2l8.5 5.7a1.2 1.2 0 0 0 1.9-1Z' },
      { line: [5, 5, 5, 19] },
    ],
  },
  {
    name: 'rewind',
    category: 'media',
    tags: ['back', 'reverse', 'seek', 'backward'],
    layers: [
      { path: 'M21.5 7.1a1.1 1.1 0 0 0-1.7-.9l-7.3 4.9a1.1 1.1 0 0 0 0 1.8l7.3 4.9a1.1 1.1 0 0 0 1.7-.9Z' },
      { path: 'M12 7.1a1.1 1.1 0 0 0-1.7-.9L3 11.1a1.1 1.1 0 0 0 0 1.8l7.3 4.9a1.1 1.1 0 0 0 1.7-.9Z' },
    ],
  },
  {
    name: 'fast-forward',
    category: 'media',
    tags: ['forward', 'seek', 'speed', 'skip'],
    layers: [
      { path: 'M2.5 7.1a1.1 1.1 0 0 1 1.7-.9l7.3 4.9a1.1 1.1 0 0 1 0 1.8l-7.3 4.9a1.1 1.1 0 0 1-1.7-.9Z' },
      { path: 'M12 7.1a1.1 1.1 0 0 1 1.7-.9l7.3 4.9a1.1 1.1 0 0 1 0 1.8l-7.3 4.9a1.1 1.1 0 0 1-1.7-.9Z' },
    ],
  },
  {
    name: 'shuffle',
    category: 'media',
    tags: ['random', 'mix', 'playlist', 'crossing'],
    layers: [
      { path: 'M3 17.5h2.8a4 4 0 0 0 3.3-1.8l5.8-8.4a4 4 0 0 1 3.3-1.8H21', role: 'line' },
      { path: 'M3 6.5h2.8a4 4 0 0 1 3.3 1.8l.9 1.3', role: 'line' },
      { path: 'M14 14.4l.9 1.3a4 4 0 0 0 3.3 1.8H21', role: 'line' },
      { poly: '18.5 4 21 6.5 18.5 9' },
      { poly: '18.5 15 21 17.5 18.5 20' },
    ],
  },
  {
    name: 'repeat',
    category: 'media',
    tags: ['loop', 'replay', 'again', 'cycle'],
    layers: [
      { path: 'M4 11.5v-2A3.5 3.5 0 0 1 7.5 6H20', role: 'line' },
      { poly: '17 3 20 6 17 9' },
      { path: 'M20 12.5v2a3.5 3.5 0 0 1-3.5 3.5H4', role: 'line' },
      { poly: '7 15 4 18 7 21' },
    ],
  },
  {
    name: 'music',
    category: 'media',
    tags: ['note', 'song', 'audio', 'melody', 'sound'],
    layers: [
      { path: 'M9 17.5V6l11-2.5v12', role: 'line' },
      { circle: [6.5, 17.5, 2.5], role: 'accent' },
      { circle: [17.5, 15.5, 2.5], role: 'accent' },
    ],
  },
  {
    name: 'mic',
    category: 'media',
    tags: ['microphone', 'record', 'voice', 'audio', 'speak'],
    layers: [CAPSULE, { path: 'M5.5 11a6.5 6.5 0 0 0 13 0', role: 'line' }, { line: [12, 17.5, 12, 21] }],
  },
  {
    name: 'mic-off',
    category: 'media',
    tags: ['mute', 'microphone', 'silent', 'no audio'],
    layers: [
      CAPSULE,
      { path: 'M5.5 11a6.5 6.5 0 0 0 13 0', role: 'line' },
      { line: [12, 17.5, 12, 21] },
      { path: 'M3 3 21 21Z', role: 'accent' },
    ],
  },
  {
    name: 'headphones',
    category: 'media',
    tags: ['audio', 'music', 'listen', 'headset', 'earphones'],
    layers: [
      { path: 'M3.5 15.5V12a8.5 8.5 0 0 1 17 0v3.5', role: 'line' },
      { rect: [3.5, 13, 5, 8, 2], role: 'accent' },
      { rect: [15.5, 13, 5, 8, 2], role: 'accent' },
    ],
  },
  {
    name: 'volume',
    category: 'media',
    tags: ['sound', 'speaker', 'audio', 'loud'],
    layers: [
      { path: SPEAKER },
      { path: 'M16 9a4 4 0 0 1 0 6', role: 'line' },
      { path: 'M18.5 5.5a9 9 0 0 1 0 13', role: 'line' },
    ],
  },
  {
    name: 'volume-x',
    category: 'media',
    tags: ['mute', 'silent', 'sound off', 'speaker'],
    layers: [{ path: SPEAKER }, { line: [15.5, 9.25, 21, 14.75] }, { line: [21, 9.25, 15.5, 14.75] }],
  },
  {
    name: 'image',
    category: 'media',
    tags: ['photo', 'picture', 'gallery', 'landscape'],
    layers: [
      { rect: [3, 4, 18, 16, 2.5] },
      { circle: [8.5, 9.5, 2], role: 'accent' },
      { path: 'M21 15.5l-3.6-3.6a2 2 0 0 0-2.8 0L6.5 20', role: 'cut' },
    ],
  },
  {
    name: 'images',
    category: 'media',
    tags: ['photos', 'gallery', 'album', 'pictures'],
    layers: [
      { rect: [3, 7.5, 14, 12.5, 2] },
      { path: 'M6.5 4.5h12a2 2 0 0 1 2 2V16', role: 'line' },
      { circle: [7.5, 11.5, 1.5], role: 'accent' },
      { path: 'M17 16.5l-2.6-2.6a2 2 0 0 0-2.8 0L5.5 20', role: 'cut' },
    ],
  },
  {
    name: 'film',
    category: 'media',
    tags: ['movie', 'cinema', 'reel', 'video', 'strip'],
    layers: [
      { rect: [3.5, 3, 17, 18, 2.5] },
      { rect: [8, 3, 8, 18], role: 'accent' },
      { line: [3.5, 8, 8, 8], role: 'cut' },
      { line: [3.5, 12, 8, 12], role: 'cut' },
      { line: [3.5, 16, 8, 16], role: 'cut' },
      { line: [16, 8, 20.5, 8], role: 'cut' },
      { line: [16, 12, 20.5, 12], role: 'cut' },
      { line: [16, 16, 20.5, 16], role: 'cut' },
    ],
  },
  {
    name: 'video',
    category: 'media',
    tags: ['camera', 'record', 'movie', 'camcorder', 'clip'],
    layers: [
      { rect: [2.5, 6, 13, 12, 2.5] },
      { path: 'M15.5 10 20 7.4a.7.7 0 0 1 1 .6v8a.7.7 0 0 1-1 .6L15.5 14Z', role: 'accent' },
    ],
  },
  {
    name: 'radio',
    category: 'media',
    tags: ['fm', 'broadcast', 'tuner', 'station'],
    layers: [
      { rect: [3, 8, 18, 13, 2.5] },
      { line: [7, 8, 16.5, 3.5] },
      { circle: [8.5, 14.5, 2.5], role: 'accent' },
      { line: [14.5, 12.5, 17.5, 12.5], role: 'cut' },
      { line: [14.5, 16.5, 17.5, 16.5], role: 'cut' },
    ],
  },
  {
    name: 'disc',
    category: 'media',
    tags: ['cd', 'dvd', 'record', 'album', 'vinyl'],
    layers: [{ circle: [12, 12, 9] }, { circle: [12, 12, 2.5], role: 'accent' }],
  },
  {
    name: 'podcast',
    category: 'media',
    tags: ['broadcast', 'episode', 'audio', 'show', 'listen'],
    layers: [
      { circle: [12, 10.5, 2.25], role: 'accent' },
      { path: 'M10.5 16.5h3a1 1 0 0 1 1 1.1l-.4 2.6a1.5 1.5 0 0 1-1.5 1.3h-1.2a1.5 1.5 0 0 1-1.5-1.3l-.4-2.6a1 1 0 0 1 1-1.1Z' },
      { path: 'M8.46 14.04A5 5 0 1 1 15.54 14.04', role: 'line' },
      { path: 'M6 16.5A8.5 8.5 0 1 1 18 16.5', role: 'line' },
    ],
  },
  {
    name: 'play-circle',
    category: 'media',
    tags: ['play', 'video', 'start', 'watch'],
    layers: [
      { circle: [12, 12, 9] },
      { path: 'M10 8.9a.8.8 0 0 1 1.2-.7l4.6 3.1a.8.8 0 0 1 0 1.4l-4.6 3.1a.8.8 0 0 1-1.2-.7Z', role: 'accent' },
    ],
  },
  {
    name: 'aperture',
    category: 'media',
    tags: ['camera', 'lens', 'shutter', 'photography', 'focus'],
    layers: [
      { circle: [12, 12, 9] },
      ...apertureBlades(12, 12, 3.6, 9),
    ],
  },
]
