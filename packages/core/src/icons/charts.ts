import type { IconDef } from '../types'

const r2 = (n: number) => Math.round(n * 100) / 100
const rad = (d: number) => (d * Math.PI) / 180
/** Point on a circle; angle 0 points up, positive is clockwise. */
const at = (cx: number, cy: number, r: number, deg: number) =>
  `${r2(cx + r * Math.sin(rad(deg)))} ${r2(cy - r * Math.cos(rad(deg)))}`

/**
 * A closed ring segment from angle a0 to a1 (clockwise), with its ends pulled in
 * by `gap` units so neighbouring segments sit apart along a parallel seam.
 */
function ring(cx: number, cy: number, ro: number, ri: number, a0: number, a1: number, g0 = 1.5, g1 = g0) {
  const deg = (g: number, r: number) => (Math.asin(g / r) * 180) / Math.PI
  const o0 = a0 + deg(g0, ro)
  const o1 = a1 - deg(g1, ro)
  const i0 = a0 + deg(g0, ri)
  const i1 = a1 - deg(g1, ri)
  return (
    `M${at(cx, cy, ro, o0)}A${ro} ${ro} 0 ${o1 - o0 > 180 ? 1 : 0} 1 ${at(cx, cy, ro, o1)}` +
    `L${at(cx, cy, ri, i1)}A${ri} ${ri} 0 ${i1 - i0 > 180 ? 1 : 0} 0 ${at(cx, cy, ri, i0)}Z`
  )
}

export const chartsIcons: IconDef[] = [
  {
    name: 'bar-chart',
    category: 'charts',
    tags: ['graph', 'statistics', 'analytics', 'columns', 'data'],
    layers: [
      { rect: [4, 11, 3.5, 7, 1.25] },
      { rect: [10.25, 4, 3.5, 14, 1.25], role: 'accent' },
      { rect: [16.5, 8, 3.5, 10, 1.25] },
      { line: [3, 21, 21, 21] },
    ],
  },
  {
    name: 'bar-chart-horizontal',
    category: 'charts',
    tags: ['graph', 'statistics', 'analytics', 'rows', 'ranking'],
    layers: [
      { rect: [6, 4, 7, 3.5, 1.25] },
      { rect: [6, 10.25, 14, 3.5, 1.25], role: 'accent' },
      { rect: [6, 16.5, 10, 3.5, 1.25] },
      { line: [3, 3, 3, 21] },
    ],
  },
  {
    name: 'line-chart',
    category: 'charts',
    tags: ['graph', 'trend', 'statistics', 'analytics', 'growth'],
    layers: [
      { poly: '3 3 3 21 21 21' },
      { poly: '7 16 10.5 11 14 13.5 17.6 8.4' },
      { circle: [19, 6.5, 2], role: 'accent' },
    ],
  },
  {
    name: 'pie-chart',
    category: 'charts',
    tags: ['graph', 'share', 'proportion', 'statistics', 'segment'],
    layers: [
      { path: 'M10.5 5.5A8 8 0 1 0 18.5 13.5H10.5Z' },
      { path: 'M13.5 2.5a8 8 0 0 1 8 8h-8Z', role: 'accent' },
    ],
  },
  {
    name: 'trending-up',
    category: 'charts',
    tags: ['growth', 'increase', 'profit', 'rise', 'stocks'],
    layers: [{ poly: '2.5 17.5 9 11 13 15 21 7' }, { poly: '15 7 21 7 21 13' }],
  },
  {
    name: 'trending-down',
    category: 'charts',
    tags: ['decline', 'decrease', 'loss', 'fall', 'stocks'],
    layers: [{ poly: '2.5 6.5 9 13 13 9 21 17' }, { poly: '15 17 21 17 21 11' }],
  },
  {
    name: 'activity',
    category: 'charts',
    tags: ['pulse', 'heartbeat', 'health', 'monitor', 'signal'],
    layers: [{ poly: '2.5 12 6 12 9 4.5 15 19.5 18 12 21.5 12' }],
  },
  {
    name: 'area-chart',
    category: 'charts',
    tags: ['graph', 'volume', 'statistics', 'analytics', 'trend'],
    layers: [
      { poly: '3 3 3 21 21 21' },
      { path: 'M7 17.5V13l3.5-4 3.5 3 4.5-5.5v11Z' },
    ],
  },
  {
    name: 'donut-chart',
    category: 'charts',
    tags: ['graph', 'ring', 'proportion', 'share', 'statistics'],
    layers: [
      { path: ring(12, 12, 9, 4.5, 0, 110), role: 'accent' },
      { path: ring(12, 12, 9, 4.5, 110, 235) },
      { path: ring(12, 12, 9, 4.5, 235, 360) },
    ],
  },
  {
    name: 'gauge',
    category: 'charts',
    tags: ['speedometer', 'performance', 'meter', 'dashboard', 'speed'],
    layers: [
      { path: ring(12, 14, 9, 5.5, -125, 30, 1.5, 2.75), role: 'accent' },
      { path: ring(12, 14, 9, 5.5, 30, 125, 2.75, 1.5) },
      { line: [12, 14, r2(12 + 7.25 * Math.sin(rad(30))), r2(14 - 7.25 * Math.cos(rad(30)))] },
    ],
  },
  {
    name: 'presentation',
    category: 'charts',
    tags: ['slides', 'board', 'meeting', 'pitch', 'keynote'],
    layers: [
      { path: 'M3.5 4h17v10a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z' },
      { line: [2, 4, 22, 4] },
      { poly: '7.5 21 12 16 16.5 21' },
      { poly: '7 12 10 9 12.5 11 17 6.5', role: 'cut' },
    ],
  },
  {
    name: 'kanban',
    category: 'charts',
    tags: ['board', 'tasks', 'project', 'columns', 'agile'],
    layers: [
      { rect: [3, 3, 18, 18, 2.5] },
      { path: 'M7.5 7.5v9M12 7.5v4.5M16.5 7.5v6.5', role: 'cut' },
    ],
  },
]
