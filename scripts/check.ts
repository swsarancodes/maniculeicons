/** Validates the icon set. Exits non-zero on errors. `bun scripts/check.ts` */
import { CATEGORIES, type Layer } from '../packages/core/src/types'
import { icons } from '../packages/core/src/icons'

const errors: string[] = []
const warn: string[] = []
const seen = new Map<string, number>()

const roleOf = (l: Layer) => l.role ?? ('line' in l || 'poly' in l ? 'line' : 'base')
const inBounds = (...n: number[]) => n.every((v) => v >= 0.5 && v <= 23.5)

for (const icon of icons) {
  const at = `"${icon.name}"`
  seen.set(icon.name, (seen.get(icon.name) ?? 0) + 1)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(icon.name)) errors.push(`${at}: name must be kebab-case`)
  if (!(icon.category in CATEGORIES)) errors.push(`${at}: unknown category "${icon.category}"`)
  if (!icon.layers.length) errors.push(`${at}: no layers`)
  if (!icon.layers.some((l) => ['base', 'accent'].includes(roleOf(l))))
    warn.push(`${at}: no base/accent layer — solid styles will look like outline`)

  icon.layers.forEach((l, i) => {
    const r = roleOf(l)
    const where = `${at} layer ${i}`
    if ((r === 'base' || r === 'accent') && ('line' in l || 'poly' in l))
      errors.push(`${where}: ${r} must be a closed shape, not line/poly`)
    if ((r === 'base' || r === 'accent') && 'path' in l && !/z\s*$/i.test(l.path.trim()))
      errors.push(`${where}: ${r} path must be closed (end with Z)`)
    if ('circle' in l) {
      const [cx, cy, rr] = l.circle
      if (!inBounds(cx - rr, cy - rr, cx + rr, cy + rr)) warn.push(`${where}: circle leaves the grid`)
    }
    if ('rect' in l) {
      const [x, y, w, h] = l.rect
      if (!inBounds(x, y, x + w, y + h)) warn.push(`${where}: rect leaves the grid`)
    }
    if ('line' in l && !inBounds(...l.line)) warn.push(`${where}: line leaves the grid`)
    if ('path' in l && /[^MmLlHhVvCcSsQqTtAaZz0-9.,\s-]/.test(l.path)) errors.push(`${where}: invalid characters in path`)
  })
}
for (const [n, c] of seen) if (c > 1) errors.push(`"${n}": duplicate name (${c}×)`)

const byCat: Record<string, number> = {}
for (const i of icons) byCat[i.category] = (byCat[i.category] ?? 0) + 1
console.log(`${icons.length} icons`, byCat)
warn.forEach((w) => console.log('warn ', w))
errors.forEach((e) => console.log('ERROR', e))
if (errors.length) process.exit(1)
