/**
 * Contact sheet for reviewing icons by eye.
 *
 *   bun scripts/sheet.ts                       # every icon, every style
 *   bun scripts/sheet.ts --file media          # only icons from icons/media.ts
 *   bun scripts/sheet.ts --names home,heart    # chosen icons
 *   bun scripts/sheet.ts --styles outline,solid --scale 3
 *
 * Writes an SVG and a PNG (via macOS qlmanage) and prints the PNG path.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync, renameSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { iconToNode, nodeToString, STYLES, type IconDef, type IconStyle } from '../packages/core/src'
import { icons as all } from '../packages/core/src/icons'

const args = process.argv.slice(2)
const arg = (k: string) => {
  const i = args.indexOf(`--${k}`)
  return i >= 0 ? args[i + 1] : undefined
}

let list: IconDef[] = all
const file = arg('file')
if (file) {
  const mod = await import(`../packages/core/src/icons/${file}.ts`)
  list = Object.values(mod).flat() as IconDef[]
}
const names = arg('names')
if (names) {
  const want = new Set(names.split(','))
  list = all.filter((i) => want.has(i.name))
}
const styles = (arg('styles')?.split(',') as IconStyle[]) ?? STYLES.filter((s) => s !== 'animated')
const scale = Number(arg('scale') ?? 2)
const out = resolve(arg('out') ?? join(process.env.TMPDIR ?? '/tmp', 'manicule-sheet'))

const cell = 24 * scale
const pad = 14 * scale
const labelW = 130
const colW = cell + pad
const rowH = cell + pad
const W = labelW + styles.length * colW + pad
// qlmanage renders square thumbnails, so split long lists into roughly square pages.
const perPage = Math.max(1, Math.floor((W - 40 - pad) / rowH))
const pages: IconDef[][] = []
for (let i = 0; i < list.length; i += perPage) pages.push(list.slice(i, i + perPage))

mkdirSync(out, { recursive: true })
const tag = file ?? (names ? 'names' : 'all')
const written: string[] = []

pages.forEach((page, p) => {
  const H = Math.max(W, 40 + page.length * rowH + pad)
  let body = ''
  styles.forEach((s, c) => {
    body += `<text x="${labelW + c * colW + cell / 2}" y="26" font-size="12" text-anchor="middle" fill="#888" font-family="Helvetica">${s}</text>`
  })
  page.forEach((icon, r) => {
    const y = 40 + r * rowH
    body += `<text x="10" y="${y + cell / 2 + 4}" font-size="12" fill="#333" font-family="Helvetica">${icon.name}</text>`
    styles.forEach((s, c) => {
      const x = labelW + c * colW
      body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="#f4f4f2" stroke="#e6e6e2" stroke-width="1"/>`
      const node = iconToNode(icon, { style: s, size: cell, color: '#16140f', idPrefix: `p${p}r${r}c${c}` })
      node.attrs.x = x
      node.attrs.y = y
      body += nodeToString(node)
    })
  })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`
  const base = pages.length > 1 ? `sheet-${tag}-${p + 1}` : `sheet-${tag}`
  const svgPath = join(out, `${base}.svg`)
  writeFileSync(svgPath, svg)
  try {
    execFileSync('qlmanage', ['-t', '-s', String(H), '-o', out, svgPath], { stdio: 'ignore' })
    const png = `${svgPath}.png`
    const final = join(out, `${base}.png`)
    if (existsSync(png)) renameSync(png, final)
    written.push(final)
  } catch {
    written.push(`${svgPath} (PNG render failed)`)
  }
})
console.log(`${list.length} icons →\n${written.join('\n')}`)
