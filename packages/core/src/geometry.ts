/** Small helpers for icons whose geometry is easier to compute than to hand-write. */

const r2 = (n: number) => Math.round(n * 100) / 100
const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return `${r2(cx + r * Math.cos(a))} ${r2(cy + r * Math.sin(a))}`
}

/** A star with `points` tips; angle 0 points straight up. */
export function starPath(cx: number, cy: number, outer: number, inner: number, points = 5): string {
  const parts: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    parts.push((i === 0 ? 'M' : 'L') + pt(cx, cy, r, (i * 180) / points))
  }
  return parts.join('') + 'Z'
}

/** A regular polygon; angle 0 points straight up. */
export function polygonPath(cx: number, cy: number, r: number, sides: number, rotate = 0): string {
  const parts: string[] = []
  for (let i = 0; i < sides; i++) parts.push((i === 0 ? 'M' : 'L') + pt(cx, cy, r, rotate + (i * 360) / sides))
  return parts.join('') + 'Z'
}

/** A gear with flat-topped teeth and arcs for the valleys between them. */
export function gearPath(cx: number, cy: number, teeth: number, outer: number, inner: number, toothDeg?: number): string {
  const step = 360 / teeth
  const half = (toothDeg ?? step * 0.26) / 2
  const flare = half * 1.55
  let d = ''
  for (let i = 0; i < teeth; i++) {
    const c = i * step
    d += (i === 0 ? 'M' : 'L') + pt(cx, cy, inner, c - flare)
    d += 'L' + pt(cx, cy, outer, c - half)
    d += 'L' + pt(cx, cy, outer, c + half)
    d += 'L' + pt(cx, cy, inner, c + flare)
    d += `A${inner} ${inner} 0 0 1 ${pt(cx, cy, inner, c + step - flare)}`
  }
  return d + 'Z'
}
