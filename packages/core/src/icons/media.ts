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

/** Same outline and lens as `camera` in interface.ts. */
const CAMERA =
  'M3 9a2 2 0 0 1 2-2h2.2l1.4-2.1A2 2 0 0 1 10.3 4h3.4a2 2 0 0 1 1.7.9L16.8 7H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z'

/** The `image` frame. */
const IMAGE_FRAME: Layer = { rect: [3, 4, 18, 16, 2.5] }

/** The `video` layers: body and lens. */
const VIDEO_BODY: Layer = { rect: [2.5, 6, 13, 12, 2.5] }
const VIDEO_LENS = 'M15.5 10 20 7.4a.7.7 0 0 1 1 .6v8a.7.7 0 0 1-1 .6L15.5 14Z'

/** The off slash used by eye-off and mic-off: a closed, zero-area stroke that cuts its own gap in solid. */
const OFF: Layer = { path: 'M3 3 21 21Z', role: 'accent' }

/**
 * Maps points of an upright drawing (centred on 0,0) onto the grid, turned
 * `deg` clockwise and moved to (cx, cy). For instruments that lie on a diagonal.
 */
const turn = (cx: number, cy: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  return (x: number, y: number) => `${r2(cx + x * c - y * s)} ${r2(cy + x * s + y * c)}`
}

/** Acoustic guitar, drawn upright (two bouts, neck, head) and laid on the diagonal. */
const GUITAR = (() => {
  const T = turn(10.25, 13.75, 45)
  const [lo, lr, up, ur] = [4, 4.25, -2, 3.25] // bout centres (y) and radii
  // where the two bouts meet
  const y = (lr * lr - ur * ur - lo * lo + up * up) / (2 * (up - lo))
  const x = r2(Math.sqrt(lr * lr - (y - lo) ** 2))
  const body = `M${T(x, y)}A${lr} ${lr} 0 1 1 ${T(-x, y)}A${ur} ${ur} 0 1 1 ${T(x, y)}Z`
  const head = `M${T(-1.25, -11.5)}L${T(-1.75, -15)}L${T(1.75, -15)}L${T(1.25, -11.5)}Z`
  return [
    { path: body },
    { circle: [...T(0, lo).split(' ').map(Number), 1.25] as [number, number, number], role: 'accent' },
    { path: `M${T(0, up - ur)}L${T(0, -11.5)}`, role: 'line' },
    { path: head },
  ] as Layer[]
})()

/** Hand-held vocal mic: ball head, tapered handle hugging the head, drawn upright and tilted 45°. */
const VOCAL_MIC = (() => {
  const T = turn(11.5, 11.25, 45)
  const [hy, hr] = [-5, 4.5]
  const w = 2.5
  const top = r2(hy + Math.sqrt(hr * hr - w * w))
  return {
    head: { circle: [...T(0, hy).split(' ').map(Number), hr] as [number, number, number], role: 'accent' } as Layer,
    handle: {
      path: `M${T(-w, top)}A${hr} ${hr} 0 0 0 ${T(w, top)}L${T(1.5, 7)}A1.5 1.5 0 0 1 ${T(-1.5, 7)}Z`,
    } as Layer,
    end: T(0, 8.5),
  }
})()

/** Clapperboard stick: hinged at the board's top-left, opened 10°. */
const CLAPPER = (() => {
  const T = turn(3, 8.25, -10)
  const [L, H] = [17, 3.25]
  return {
    stick: `M${T(0, 0)}L${T(L, 0)}L${T(L, -H)}L${T(0, -H)}Z`,
    stripes: `M${T(4.5, 0)}L${T(6.5, -H)}M${T(9.5, 0)}L${T(11.5, -H)}`,
  }
})()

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
  {
    name: 'camera-off',
    category: 'media',
    tags: ['no camera', 'disabled', 'photo off', 'privacy'],
    layers: [{ path: CAMERA }, { circle: [12, 13, 3.5], role: 'cut' }, OFF],
  },
  {
    name: 'image-plus',
    category: 'media',
    tags: ['add image', 'upload photo', 'new picture', 'insert'],
    layers: [
      { rect: [3, 8.5, 14, 12.5, 2] },
      { circle: [7.5, 12.5, 1.5], role: 'accent' },
      { path: 'M17 17.5l-2.6-2.6a2 2 0 0 0-2.8 0L5.5 21', role: 'cut' },
      { line: [19, 2.5, 19, 7.5] },
      { line: [16.5, 5, 21.5, 5] },
    ],
  },
  {
    name: 'image-off',
    category: 'media',
    tags: ['no image', 'broken image', 'hidden photo', 'missing picture'],
    layers: [
      IMAGE_FRAME,
      // the image hills, broken where the slash crosses them; the sun sits on the slash, so it goes
      { path: 'M21 15.5l-3.6-3.6A2 2 0 0 0 16 11.33M11.13 15.37 6.5 20', role: 'cut' },
      OFF,
    ],
  },
  {
    name: 'video-off',
    category: 'media',
    tags: ['camera off', 'no video', 'disabled', 'stop recording'],
    layers: [VIDEO_BODY, { path: VIDEO_LENS }, OFF],
  },
  {
    name: 'clapperboard',
    category: 'media',
    tags: ['movie', 'film', 'cinema', 'scene', 'production', 'action'],
    layers: [
      { path: 'M3 10.5h18v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z' },
      { path: CLAPPER.stick, role: 'accent' },
      { path: CLAPPER.stripes, role: 'cut' },
    ],
  },
  {
    name: 'volume-1',
    category: 'media',
    tags: ['sound', 'speaker', 'audio', 'quiet', 'low volume'],
    layers: [{ path: SPEAKER }, { path: 'M16 9a4 4 0 0 1 0 6', role: 'line' }],
  },
  {
    name: 'list-music',
    category: 'media',
    tags: ['playlist', 'queue', 'songs', 'tracks', 'album'],
    layers: [
      { path: 'M3.5 6h12M3.5 12h9.5M3.5 18h7', role: 'line' },
      { line: [20, 17.5, 20, 4] },
      { circle: [17.5, 17.5, 2.5], role: 'accent' },
    ],
  },
  {
    name: 'guitar',
    category: 'media',
    tags: ['music', 'instrument', 'acoustic', 'strings', 'band'],
    layers: GUITAR,
  },
  {
    name: 'drum',
    category: 'media',
    tags: ['music', 'percussion', 'instrument', 'beat', 'rhythm'],
    layers: [
      { path: 'M3.5 9.5v8c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3v-8c0 1.66-3.8 3-8.5 3S3.5 11.16 3.5 9.5Z' },
      { ellipse: [12, 9.5, 8.5, 3], role: 'accent' },
      { path: 'M7.5 14v4M12 14.5v4M16.5 14v4', role: 'cut' },
      { path: 'M4.5 2.5 9.5 7M19.5 2.5 14.5 7', role: 'line' },
    ],
  },
  {
    name: 'mic-vocal',
    category: 'media',
    tags: ['karaoke', 'singing', 'microphone', 'vocals', 'performance'],
    layers: [
      VOCAL_MIC.head,
      VOCAL_MIC.handle,
      { path: `M${VOCAL_MIC.end}c-1.5 1.5-1 3.75 1 3.75 2.25 0 3.25-2 5.5-2 1.5 0 2.5.75 3.25 1.75`, role: 'line' },
    ],
  },
  {
    name: 'audio-waveform',
    category: 'media',
    tags: ['sound wave', 'audio', 'voice', 'frequency', 'signal'],
    layers: [
      {
        path: 'M2 12a2 2 0 0 0 2-2V8a2 2 0 0 1 4 0v10a2 2 0 0 0 4 0V6a2 2 0 0 1 4 0v10a2 2 0 0 0 4 0v-2a2 2 0 0 1 2-2',
        role: 'line',
      },
    ],
  },
  {
    name: 'captions',
    category: 'media',
    tags: ['subtitles', 'cc', 'closed captions', 'transcript', 'accessibility'],
    layers: [
      { rect: [3, 5, 18, 14, 2.5] },
      { path: 'M7 10h2.5M13 10h4M7 14h5M15.5 14H17', role: 'cut' },
    ],
  },
  {
    name: 'picture-in-picture',
    category: 'media',
    tags: ['pip', 'overlay', 'floating video', 'mini player', 'window'],
    layers: [
      { rect: [3, 4, 18, 16, 2.5] },
      { rect: [12, 11.5, 6, 5.5, 1.5], role: 'accent' },
    ],
  },
  {
    name: 'piano',
    category: 'media',
    tags: ['music', 'keys', 'keyboard', 'instrument', 'synth'],
    layers: [
      // grand piano from above: curved case, keyboard along the front
      { path: 'M3 14V9.5a6.5 6.5 0 0 1 12.4-2.7c.6 1.3 1.8 2.2 3.3 2.2a2.3 2.3 0 0 1 2.3 2.3V14Z' },
      { path: 'M3 14h18v4.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z', role: 'accent' },
      { path: 'M7.5 14v3M12 14v3M16.5 14v3', role: 'cut' },
    ],
  },
]
