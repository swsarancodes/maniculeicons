/** Validates the icon set. Exits non-zero on errors. `bun scripts/check.ts` */
import { lintIcon } from '../packages/core/src/lint'
import { icons } from '../packages/core/src/icons'

const errors: string[] = []
const warn: string[] = []
const seen = new Map<string, number>()

for (const icon of icons) {
  seen.set(icon.name, (seen.get(icon.name) ?? 0) + 1)
  for (const issue of lintIcon(icon)) {
    const line = `"${icon.name}"${issue.layer != null ? ` layer ${issue.layer}` : ''}: ${issue.message}`
    ;(issue.level === 'error' ? errors : warn).push(line)
  }
}
for (const [n, c] of seen) if (c > 1) errors.push(`"${n}": duplicate name (${c}×)`)

const byCat: Record<string, number> = {}
for (const i of icons) byCat[i.category] = (byCat[i.category] ?? 0) + 1
console.log(`${icons.length} icons`, byCat)
warn.forEach((w) => console.log('warn ', w))
errors.forEach((e) => console.log('ERROR', e))
if (errors.length) process.exit(1)
