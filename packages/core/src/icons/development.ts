import type { IconDef } from '../types'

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
]
