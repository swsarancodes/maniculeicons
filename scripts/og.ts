/**
 * Social preview image (1200×630) → public/og.png
 *
 *   bun scripts/og.ts
 *
 * Renders with macOS qlmanage (square thumbnails only), so the card is drawn
 * in the middle band of a 1200×1200 canvas and cropped with sips.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { getIcon, iconToNode, icons, nodeToString, type IconStyle } from '../packages/core/src'

const W = 1200
const H = 630
const S = 1200
const top = (S - H) / 2
const bg = '#161513'
const ink = '#EFE9DE'
const muted = '#8A847A'
const accent = '#FF6A47'

let body = `<rect width="${S}" height="${S}" fill="${bg}"/>`
body += `<g transform="translate(0 ${top})">`

// faint 24-unit grid on the right, like the specimen frames on the site
for (let x = 700; x <= 1140; x += 22) body += `<line x1="${x}" y1="84" x2="${x}" y2="546" stroke="${ink}" stroke-opacity="0.05"/>`
for (let y = 84; y <= 546; y += 22) body += `<line x1="700" y1="${y}" x2="1140" y2="${y}" stroke="${ink}" stroke-opacity="0.05"/>`

// registration marks
const reg = (x: number, y: number) =>
  `<g stroke="${accent}" stroke-width="1.5" fill="none"><circle cx="${x}" cy="${y}" r="6"/><line x1="${x - 12}" y1="${y}" x2="${x + 12}" y2="${y}"/><line x1="${x}" y1="${y - 12}" x2="${x}" y2="${y + 12}"/></g>`
body += reg(48, 48) + reg(W - 48, 48) + reg(48, H - 48) + reg(W - 48, H - 48)

// wordmark
const mark = iconToNode(getIcon('manicule')!, { style: 'solid', size: 34, color: ink, idPrefix: 'mk' })
mark.attrs.x = 88
mark.attrs.y = 92
body += nodeToString(mark)
body += `<text x="132" y="117" font-family="Helvetica Neue, Helvetica, Arial" font-size="26" font-weight="600" fill="${ink}">Manicule</text>`

// headline
body += `<text font-family="Georgia, 'Times New Roman', serif" font-size="60" fill="${ink}" letter-spacing="-0.5">`
body += `<tspan x="88" y="292">Icons drawn once,</tspan><tspan x="88" y="362">rendered seven ways</tspan></text>`
body += `<text x="88" y="440" font-family="Helvetica Neue, Helvetica, Arial" font-size="22" fill="${muted}">${icons.length} open-source icons · seven styles · MIT</text>`

// specimen: rows of icons, each row a different style
const rows: { style: IconStyle; names: string[] }[] = [
  { style: 'outline', names: ['bell', 'camera', 'heart', 'cloud', 'lock'] },
  { style: 'duotone', names: ['calendar', 'mail', 'home', 'settings', 'star'] },
  { style: 'glass', names: ['folder', 'music', 'shield-check', 'zap', 'gift'] },
  { style: 'gradient', names: ['rocket', 'compass', 'trophy', 'flame', 'globe'] },
]
rows.forEach((row, r) => {
  row.names.forEach((n, c) => {
    const icon = getIcon(n)
    if (!icon) return
    const node = iconToNode(icon, { style: row.style, size: 52, color: ink, secondaryColor: accent, idPrefix: `og${r}${c}` })
    node.attrs.x = 734 + c * 82
    node.attrs.y = 128 + r * 100
    body += nodeToString(node)
  })
})
body += '</g>'

const out = resolve(join(process.env.TMPDIR ?? '/tmp', 'manicule-og'))
mkdirSync(out, { recursive: true })
const svgPath = join(out, 'og.svg')
writeFileSync(svgPath, `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${body}</svg>`)
execFileSync('qlmanage', ['-t', '-s', String(S), '-o', out, svgPath], { stdio: 'ignore' })
const png = join(import.meta.dir, '..', 'public', 'og.png')
renameSync(`${svgPath}.png`, png)
execFileSync('sips', ['-c', String(H), String(W), png], { stdio: 'ignore' })
console.log(png)
