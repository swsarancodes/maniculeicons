/**
 * Social preview image (1200×630) → public/social-card.png
 *
 *   bun scripts/og.ts
 *
 * Builds the card as HTML with the site's real fonts (Instrument Serif, Geist)
 * and screenshots it with a headless Chromium browser (Chrome, Brave, Edge or
 * Chromium; set CHROME_PATH to pick one).
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { getIcon, iconToNode, icons, nodeToString, type IconStyle } from '../packages/core/src'

const W = 1200
const H = 630
const bg = '#0F0F0E'
const ink = '#F3EFE8'
const muted = '#8F8A82'
const accent = '#FF6A47'

const svg = (name: string, style: IconStyle, size: number, color: string, id: string) => {
  const icon = getIcon(name)
  if (!icon) throw new Error(`no icon ${name}`)
  return nodeToString(iconToNode(icon, { style, size, color, secondaryColor: accent, idPrefix: id }))
}

// The field: a grid of outline icons, like the hero. The loupe shows the same
// grid magnified, in color, clipped to a circle.
const FIELD = [
  'bell', 'camera', 'heart', 'cloud', 'lock', 'calendar', 'mail', 'home', 'settings', 'star',
  'folder', 'music', 'shield-check', 'zap', 'gift', 'rocket', 'compass', 'trophy', 'flame', 'globe',
  'map-pin', 'message-circle', 'lightbulb', 'play-circle', 'bookmark', 'user', 'search', 'image',
  'coffee', 'headphones', 'sparkles', 'palette', 'key', 'wallet', 'umbrella', 'leaf', 'plane',
  'chart-candlestick', 'fingerprint', 'sailboat', 'brain', 'clapperboard', 'piano', 'earth',
]
const CELL = 84
const cols = Math.ceil(W / CELL) + 1
const rows = Math.ceil(H / CELL) + 1
const offX = (W - cols * CELL) / 2
const offY = (H - rows * CELL) / 2
const cx = 900
const cy = 300
const R = 172
const MAG = 1.18
const LENS: IconStyle[] = ['glass', 'duotone', 'gradient', 'bulk', 'solid']

let field = ''
let lens = ''
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const i = r * cols + c
    const name = FIELD[(i * 7) % FIELD.length]
    const x = offX + c * CELL + CELL / 2
    const y = offY + r * CELL + CELL / 2
    field += `<div class="cell" style="left:${x - 13}px;top:${y - 13}px">${svg(name, 'outline', 26, ink, `f${i}`)}</div>`
    // magnified copy around the loupe centre
    const mx = cx + (x - cx) * MAG
    const my = cy + (y - cy) * MAG
    if (Math.hypot(mx - cx, my - cy) < R + 40) {
      const s = 26 * MAG
      lens += `<div class="cell" style="left:${mx - s / 2}px;top:${my - s / 2}px">${svg(name, LENS[i % LENS.length], s, ink, `l${i}`)}</div>`
    }
  }
}

const mark = svg('manicule', 'solid', 30, ink, 'mk')
const tick = (x1: number, y1: number, x2: number, y2: number) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${accent}" stroke-width="1.5" stroke-linecap="round"/>`

const html = `<!doctype html>
<html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${bg}; }
  body { position: relative; font-family: Geist, sans-serif; color: ${ink}; -webkit-font-smoothing: antialiased; }
  .cell { position: absolute; display: grid; }
  .field { position: absolute; inset: 0; opacity: 0.16;
    -webkit-mask-image: linear-gradient(90deg, transparent 50%, #000 72%); }
  .lens { position: absolute; inset: 0; clip-path: circle(${R}px at ${cx}px ${cy}px); background: #151413; }
  .ring { position: absolute; inset: 0; }
  .copy { position: absolute; left: 80px; top: 0; bottom: 0; width: 600px; display: flex; flex-direction: column; justify-content: center; }
  .brand { position: absolute; left: 80px; top: 64px; display: flex; align-items: center; gap: 12px; font: 600 26px Geist; letter-spacing: -0.01em; }
  h1 { font: 400 82px/0.98 'Instrument Serif', serif; letter-spacing: -0.015em; margin-top: 8px; }
  p { margin-top: 28px; font: 400 23px/1.4 Geist; color: ${muted}; }
  p b { color: ${ink}; font-weight: 500; }
  .url { position: absolute; left: 80px; bottom: 60px; font: 500 20px 'Geist Mono', monospace; color: ${ink}; display: flex; align-items: center; gap: 10px; }
  .url i { width: 8px; height: 8px; border-radius: 50%; background: ${accent}; display: inline-block; }
  .label { position: absolute; left: ${cx}px; top: ${cy + R + 22}px; transform: translateX(-50%); font: 500 15px 'Geist Mono', monospace; color: ${accent}; letter-spacing: 0.02em; }
</style></head>
<body>
  <div class="field">${field}</div>
  <div class="lens">${lens}</div>
  <svg class="ring" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${accent}" stroke-opacity="0.85" stroke-width="1.5"/>
    ${tick(cx, cy - R - 14, cx, cy - R + 10)}${tick(cx, cy + R - 10, cx, cy + R + 14)}
    ${tick(cx - R - 14, cy, cx - R + 10, cy)}${tick(cx + R - 10, cy, cx + R + 14, cy)}
  </svg>
  <div class="label">7 styles · 1 drawing</div>
  <div class="brand">${mark}<span>Manicule</span></div>
  <div class="copy">
    <h1>Icons drawn once,<br>rendered seven ways</h1>
    <p><b>${icons.length} open-source icons</b> in outline, solid, duotone, bulk, gradient, glass and animated. MIT.</p>
  </div>
  <div class="url"><i></i>manicule.online</div>
</body></html>`

const out = resolve(join(process.env.TMPDIR ?? '/tmp', 'manicule-og'))
mkdirSync(out, { recursive: true })
const page = join(out, 'og.html')
writeFileSync(page, html)

const candidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean) as string[]
const chrome = candidates.find((p) => existsSync(p))
if (!chrome) throw new Error('No Chromium browser found; set CHROME_PATH.')

const png = join(import.meta.dir, '..', 'public', 'social-card.png')
execFileSync(
  chrome,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${W},${H}`,
    '--virtual-time-budget=4000',
    `--screenshot=${png}`,
    `file://${page}`,
  ],
  { stdio: 'ignore' },
)
console.log(png)
