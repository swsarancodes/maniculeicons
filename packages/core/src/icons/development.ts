import type { IconDef } from '../types'

const r2 = (n: number) => Math.round(n * 100) / 100
/** Point on a circle; angle 0 points up, positive is clockwise. */
const at = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)]
}
const pt = ([x, y]: [number, number]) => `${r2(x)} ${r2(y)}`

/** Same page + fold as `file` in files.ts. */
const PAGE = 'M4.5 5.5A2.5 2.5 0 0 1 7 3h7.5l5 5v10.5a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5Z'
const FOLD = 'M14.5 3v3.5A1.5 1.5 0 0 0 16 8h3.5Z'

/**
 * Webhook: three nodes on a triangle. From each node an arm runs toward the next
 * node, bends onto a circle round it and hooks round its outside. One arm is
 * built, then turned 120° twice.
 */
function webhookArms(): string[] {
  const [ox, oy, rho, r, reach] = [12, 13.75, 7, 3.75, 5.5]
  const A = at(ox, oy, rho, 0)
  const B = at(ox, oy, rho, 120)
  const d = Math.hypot(B[0] - A[0], B[1] - A[1])
  const u = [(B[0] - A[0]) / d, (B[1] - A[1]) / d]
  const P: [number, number] = [B[0] - u[0] * reach, B[1] - u[1] * reach]
  const c1: [number, number] = [P[0] + u[0] * 1.2, P[1] + u[1] * 1.2]
  const W: [number, number] = [B[0], B[1] - r]
  const c2: [number, number] = [W[0] - 1.2, W[1]]
  const E: [number, number] = [B[0], B[1] + r]
  const rot = (p: [number, number], deg: number): string => {
    const a = (deg * Math.PI) / 180
    const [x, y] = [p[0] - ox, p[1] - oy]
    return pt([ox + x * Math.cos(a) - y * Math.sin(a), oy + x * Math.sin(a) + y * Math.cos(a)])
  }
  return [0, 120, 240].map(
    (g) => `M${rot(A, g)}L${rot(P, g)}C${rot(c1, g)} ${rot(c2, g)} ${rot(W, g)}A${r} ${r} 0 0 1 ${rot(E, g)}`,
  )
}
const WEBHOOK = webhookArms()

/** One brain hemisphere: bumps through `pts` (from the top of the midline round to its foot), closed along the midline. */
const lobes = (pts: number[][], r: number, sweep: 0 | 1) =>
  'M' + pts.map(([x, y], i) => (i ? `A${r} ${r} 0 0 ${sweep} ` : '') + `${x} ${y}`).join('') + 'Z'
const BRAIN_L = [[12, 5], [7.5, 3.5], [3.75, 7], [3, 12], [4.5, 16.5], [8.5, 20], [12, 19]]
const BRAIN_R = BRAIN_L.map(([x, y]) => [24 - x, y])

export const developmentIcons: IconDef[] = [
  {
    name: 'code',
    category: 'development',
    tags: ['programming', 'html', 'markup', 'brackets', 'developer'],
    layers: [
      { poly: '8 7.5 3.5 12 8 16.5' },
      { poly: '16 7.5 20.5 12 16 16.5' },
      { line: [13.5, 5, 10.5, 19] },
    ],
  },
  {
    name: 'terminal',
    category: 'development',
    tags: ['console', 'shell', 'command line', 'cli', 'prompt'],
    layers: [
      { rect: [2.5, 4, 19, 16, 2.5] },
      { poly: '6.5 9 9.5 12 6.5 15', role: 'cut' },
      { line: [13, 15, 17, 15], role: 'cut' },
    ],
  },
  {
    name: 'git-branch',
    category: 'development',
    tags: ['version control', 'branch', 'fork', 'source'],
    layers: [
      { circle: [6, 18, 2.5] },
      { circle: [18, 6, 2.5], role: 'accent' },
      { line: [6, 3, 6, 15.5] },
      { path: 'M18 8.5a9.5 9.5 0 0 1-9.5 9.5', role: 'line' },
    ],
  },
  {
    name: 'git-commit',
    category: 'development',
    tags: ['version control', 'commit', 'save', 'history'],
    layers: [{ circle: [12, 12, 3.5], role: 'accent' }, { line: [2.5, 12, 8.5, 12] }, { line: [15.5, 12, 21.5, 12] }],
  },
  {
    name: 'git-merge',
    category: 'development',
    tags: ['version control', 'merge', 'combine', 'join'],
    layers: [
      { circle: [6, 5.5, 2.5] },
      { circle: [17.5, 17, 2.5], role: 'accent' },
      { line: [6, 8, 6, 21] },
      { path: 'M6 8.5a8.5 8.5 0 0 0 9 8.5', role: 'line' },
    ],
  },
  {
    name: 'git-pull-request',
    category: 'development',
    tags: ['version control', 'pull request', 'pr', 'review', 'merge'],
    layers: [
      { circle: [6, 6, 2.5] },
      { circle: [18, 18, 2.5], role: 'accent' },
      { line: [6, 8.5, 6, 21] },
      { path: 'M18 15.5V9a3 3 0 0 0-3-3h-3.5', role: 'line' },
      { poly: '14 3.5 11.5 6 14 8.5' },
    ],
  },
  {
    name: 'bug',
    category: 'development',
    tags: ['debug', 'error', 'issue', 'insect', 'defect'],
    layers: [
      { rect: [7, 10, 10, 11, 5] },
      { path: 'M8.5 7a3.5 3.5 0 0 1 7 0Z', role: 'accent' },
      { line: [12, 13.5, 12, 18], role: 'cut' },
      { path: 'M7.2 13.5H3.5M16.8 13.5h3.7M7.4 18l-3 2M16.6 18l3 2', role: 'line' },
    ],
  },
  {
    name: 'layers',
    category: 'development',
    tags: ['stack', 'levels', 'arrange', 'design'],
    layers: [
      { path: 'M12 3l9 4.5-9 4.5-9-4.5Z' },
      { path: 'M3 12l9 4.5 9-4.5', role: 'line' },
      { path: 'M3 16.5l9 4.5 9-4.5', role: 'line' },
    ],
  },
  {
    name: 'box',
    category: 'development',
    tags: ['archive', 'storage', 'container', 'store'],
    layers: [
      { path: 'M4.5 11h15v8a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Z' },
      { rect: [2.5, 3, 19, 5, 1.5], role: 'accent' },
      { line: [10, 14.5, 14, 14.5], role: 'cut' },
    ],
  },
  {
    name: 'command',
    category: 'development',
    tags: ['keyboard', 'shortcut', 'mac', 'cmd', 'hotkey'],
    layers: [
      { path: 'M9 9V6a3 3 0 1 0-3 3Z' },
      { path: 'M15 9V6a3 3 0 1 1 3 3Z' },
      { path: 'M9 15v3a3 3 0 1 1-3-3Z' },
      { path: 'M15 15v3a3 3 0 1 0 3-3Z' },
      { rect: [9, 9, 6, 6], role: 'line' },
    ],
  },
  {
    name: 'braces',
    category: 'development',
    tags: ['curly', 'json', 'object', 'code', 'brackets'],
    layers: [
      { path: 'M8 3.5H7a2 2 0 0 0-2 2V10a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4.5a2 2 0 0 0 2 2h1', role: 'line' },
      { path: 'M16 3.5h1a2 2 0 0 1 2 2V10a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4.5a2 2 0 0 1-2 2h-1', role: 'line' },
    ],
  },
  {
    name: 'cube',
    category: 'development',
    tags: ['3d', 'model', 'object', 'block', 'shape'],
    layers: [
      { path: 'M12 2.5l8.5 4.75v9.5L12 21.5l-8.5-4.75v-9.5Z' },
      { path: 'M12 2.5l8.5 4.75L12 12 3.5 7.25Z', role: 'accent' },
      { line: [12, 12, 12, 21.5], role: 'cut' },
    ],
  },
  {
    name: 'component',
    category: 'development',
    tags: ['module', 'figma', 'design system', 'instance'],
    layers: [
      { path: 'M12 2l3.9 3.9L12 9.8 8.1 5.9Z', role: 'accent' },
      { path: 'M18.1 8.1l3.9 3.9-3.9 3.9-3.9-3.9Z' },
      { path: 'M12 14.2l3.9 3.9L12 22l-3.9-3.9Z' },
      { path: 'M5.9 8.1L9.8 12l-3.9 3.9L2 12Z' },
    ],
  },
  {
    name: 'variable',
    category: 'development',
    tags: ['math', 'function', 'parameter', 'value', 'x'],
    layers: [
      { path: 'M8 21s-4-3-4-9 4-9 4-9', role: 'line' },
      { path: 'M16 3s4 3 4 9-4 9-4 9', role: 'line' },
      { line: [9.5, 9, 14.5, 15] },
      { line: [14.5, 9, 9.5, 15] },
    ],
  },
  {
    name: 'code-xml',
    category: 'development',
    tags: ['code block', 'embed', 'snippet', 'markup', 'html', 'xml'],
    layers: [
      { rect: [2.5, 4, 19, 16, 2.5] },
      { poly: '8.5 9.5 6 12 8.5 14.5', role: 'cut' },
      { poly: '15.5 9.5 18 12 15.5 14.5', role: 'cut' },
      { line: [13, 9, 11, 15], role: 'cut' },
    ],
  },
  {
    name: 'git-fork',
    category: 'development',
    tags: ['version control', 'fork', 'branch', 'copy', 'repository'],
    layers: [
      { circle: [6, 5.5, 2.5] },
      { circle: [18, 5.5, 2.5], role: 'accent' },
      { circle: [12, 18.5, 2.5] },
      { path: 'M6 8v1a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V8', role: 'line' },
      { line: [12, 12, 12, 16] },
    ],
  },
  {
    name: 'git-compare',
    category: 'development',
    tags: ['version control', 'diff', 'compare', 'changes', 'review'],
    layers: [
      { circle: [6, 6, 2.5] },
      { circle: [18, 18, 2.5], role: 'accent' },
      { path: 'M18 15.5V9a3 3 0 0 0-3-3h-3.5', role: 'line' },
      { poly: '14 3.5 11.5 6 14 8.5' },
      { path: 'M6 8.5V15a3 3 0 0 0 3 3h3.5', role: 'line' },
      { poly: '10 15.5 12.5 18 10 20.5' },
    ],
  },
  {
    name: 'webhook',
    category: 'development',
    tags: ['callback', 'integration', 'api', 'event', 'trigger'],
    layers: WEBHOOK.map((path) => ({ path, role: 'line' as const })),
  },
  {
    name: 'bot',
    category: 'development',
    tags: ['robot', 'ai', 'assistant', 'chatbot', 'automation'],
    layers: [
      { rect: [4, 9, 16, 12, 2.5] },
      { circle: [12, 4.5, 1.5], role: 'accent' },
      { line: [12, 6, 12, 9] },
      { path: 'M9 14v2M15 14v2', role: 'cut' },
      { path: 'M2 15h2M20 15h2', role: 'line' },
    ],
  },
  {
    name: 'brain',
    category: 'development',
    tags: ['ai', 'mind', 'intelligence', 'thinking', 'machine learning'],
    layers: [
      { path: lobes(BRAIN_L, 3, 0) },
      { path: lobes(BRAIN_R, 3, 1), role: 'accent' },
      { path: 'M12 11.5H9.5A2.5 2.5 0 0 1 7 9', role: 'cut' },
      { path: 'M12 14h2.5a2.5 2.5 0 0 1 2.5 2.5', role: 'cut' },
    ],
  },
  {
    name: 'workflow',
    category: 'development',
    tags: ['flow', 'pipeline', 'automation', 'process', 'steps'],
    layers: [
      { rect: [3, 3, 7.5, 7.5, 2] },
      { rect: [13.5, 13.5, 7.5, 7.5, 2], role: 'accent' },
      { path: 'M6.75 10.5v4.25a2.5 2.5 0 0 0 2.5 2.5h4.25', role: 'line' },
    ],
  },
  {
    name: 'binary',
    category: 'development',
    tags: ['bits', 'zeros and ones', 'data', 'digital', 'machine code'],
    layers: [
      { rect: [4.5, 3, 5, 7, 2.5] },
      { rect: [14.5, 14, 5, 7, 2.5], role: 'accent' },
      { poly: '15 4.5 17 3 17 10' },
      { line: [15, 10, 19, 10] },
      { poly: '5 15.5 7 14 7 21' },
      { line: [5, 21, 9, 21] },
    ],
  },
  {
    name: 'regex',
    category: 'development',
    tags: ['regular expression', 'pattern', 'match', 'search', 'wildcard'],
    layers: [
      { rect: [3.5, 15, 5.5, 5.5, 1.5], role: 'accent' },
      { line: [16.5, 3, 16.5, 12] },
      { line: [12.6, 5.25, 20.4, 9.75] },
      { line: [12.6, 9.75, 20.4, 5.25] },
    ],
  },
  {
    name: 'container',
    category: 'development',
    tags: ['docker', 'shipping', 'image', 'deploy', 'kubernetes'],
    layers: [
      { path: 'M8.96 21.25 21.08 14.25v-8L15.02 2.75 2.9 9.75v8Z' },
      { path: 'M8.96 13.25 21.08 6.25 15.02 2.75 2.9 9.75Z', role: 'accent' },
      { line: [8.96, 13.25, 8.96, 21.25], role: 'cut' },
      { path: 'M11.99 13.25v4.5M15.02 11.5V16M18.05 9.75v4.5', role: 'cut' },
    ],
  },
  {
    name: 'test-tube',
    category: 'development',
    tags: ['test', 'experiment', 'lab', 'science', 'qa'],
    layers: [
      { path: 'M8.5 3.5h7V12h-7Z' },
      { path: 'M8.5 12h7v5.5a3.5 3.5 0 0 1-7 0Z', role: 'accent' },
      { line: [6.5, 3.5, 17.5, 3.5] },
    ],
  },
  {
    name: 'file-diff',
    category: 'development',
    tags: ['diff', 'changes', 'patch', 'compare', 'document'],
    layers: [
      { path: PAGE },
      { path: FOLD, role: 'accent' },
      { path: 'M12 8.5v5M9.5 11h5', role: 'cut' },
      { line: [9.5, 17, 14.5, 17], role: 'cut' },
    ],
  },
]
