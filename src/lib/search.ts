import type { IconDef } from '@maniculeicons/icons'

/** Ranks name matches above tag matches; every word in the query must hit. */
export function searchIcons(list: IconDef[], q: string): IconDef[] {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!words.length) return list
  const scored: [IconDef, number][] = []
  for (const icon of list) {
    const name = icon.name
    const hay = [name.replace(/-/g, ' '), ...(icon.tags ?? []), icon.category].join(' ').toLowerCase()
    let score = 0
    let ok = true
    for (const w of words) {
      if (name === w) score += 100
      else if (name.startsWith(w)) score += 40
      else if (name.includes(w)) score += 20
      else if (hay.includes(w)) score += 5
      else {
        ok = false
        break
      }
    }
    if (ok) scored.push([icon, score])
  }
  return scored.sort((a, b) => b[1] - a[1]).map(([i]) => i)
}
