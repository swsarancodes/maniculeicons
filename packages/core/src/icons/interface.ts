import { gearPath, starPath } from '../geometry'
import type { IconDef } from '../types'

export const interfaceIcons: IconDef[] = [
  {
    name: 'home',
    category: 'interface',
    tags: ['house', 'start', 'dashboard'],
    layers: [
      { path: 'M3.5 10.2 12 3.5l8.5 6.7V19a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z' },
      { path: 'M9.5 21v-5a2.5 2.5 0 0 1 5 0v5Z', role: 'accent' },
    ],
  },
  {
    name: 'search',
    category: 'interface',
    tags: ['find', 'magnifier', 'lookup', 'zoom'],
    layers: [{ circle: [11, 11, 7] }, { line: [16.2, 16.2, 21, 21] }],
  },
  {
    name: 'heart',
    category: 'interface',
    tags: ['love', 'like', 'favorite', 'health'],
    layers: [
      {
        path: 'M12 20.5S3 15.4 3 9.3A4.8 4.8 0 0 1 7.8 4.5c1.8 0 3.3.9 4.2 2.4.9-1.5 2.4-2.4 4.2-2.4A4.8 4.8 0 0 1 21 9.3c0 6.1-9 11.2-9 11.2Z',
      },
    ],
  },
  {
    name: 'bell',
    category: 'interface',
    tags: ['notification', 'alert', 'alarm', 'ring'],
    layers: [
      { path: 'M6 9.5a6 6 0 0 1 12 0c0 5.5 2.5 7 2.5 7h-17S6 15 6 9.5Z' },
      { path: 'M9.8 19.5h4.4a2.2 2.2 0 0 1-4.4 0Z', role: 'accent' },
    ],
  },
  {
    name: 'settings',
    category: 'interface',
    tags: ['gear', 'cog', 'preferences', 'options'],
    layers: [{ path: gearPath(12, 12, 8, 9.5, 7.2) }, { circle: [12, 12, 2.8], role: 'accent' }],
  },
  {
    name: 'star',
    category: 'interface',
    tags: ['favorite', 'rating', 'bookmark'],
    layers: [{ path: starPath(12, 12.6, 9.4, 4.4) }],
  },
  {
    name: 'user',
    category: 'people',
    tags: ['person', 'account', 'profile', 'avatar'],
    layers: [{ path: 'M4.5 20.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6Z' }, { circle: [12, 7.5, 4], role: 'accent' }],
  },
  {
    name: 'mail',
    category: 'communication',
    tags: ['email', 'envelope', 'message', 'inbox'],
    layers: [{ rect: [3, 5, 18, 14, 2.5] }, { poly: '3.5 7.5 12 13 20.5 7.5', role: 'cut' }],
  },
  {
    name: 'lock',
    category: 'interface',
    tags: ['secure', 'password', 'private', 'padlock'],
    layers: [
      { rect: [4.5, 10.5, 15, 10.5, 2.5] },
      { path: 'M8 10.5V7.5a4 4 0 0 1 8 0v3', role: 'line' },
      { line: [12, 14.5, 12, 17], role: 'cut' },
    ],
  },
  {
    name: 'trash',
    category: 'interface',
    tags: ['delete', 'remove', 'bin', 'garbage'],
    layers: [
      { path: 'M5.5 7l1 12.2A2 2 0 0 0 8.5 21h7a2 2 0 0 0 2-1.8l1-12.2Z' },
      { line: [3.5, 7, 20.5, 7] },
      { path: 'M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7', role: 'line' },
      { line: [10, 11, 10, 17], role: 'cut' },
      { line: [14, 11, 14, 17], role: 'cut' },
    ],
  },
  {
    name: 'calendar',
    category: 'time',
    tags: ['date', 'schedule', 'event', 'month'],
    layers: [
      { rect: [3.5, 5, 17, 16, 2.5] },
      { line: [3.5, 10, 20.5, 10], role: 'cut' },
      { line: [8, 3, 8, 6.5] },
      { line: [16, 3, 16, 6.5] },
      { rect: [7, 13, 4, 4, 1], role: 'accent' },
    ],
  },
  {
    name: 'check-circle',
    category: 'interface',
    tags: ['done', 'success', 'complete', 'verified', 'tick'],
    layers: [{ circle: [12, 12, 9] }, { poly: '8 12.2 10.8 15 16 9.5', role: 'cut' }],
  },
  {
    name: 'folder',
    category: 'files',
    tags: ['directory', 'files', 'organize'],
    layers: [
      {
        path: 'M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.6.8l1.1 1.4a2 2 0 0 0 1.6.8h5.1A2.5 2.5 0 0 1 21 10.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z',
      },
    ],
  },
  {
    name: 'camera',
    category: 'media',
    tags: ['photo', 'picture', 'snapshot'],
    layers: [
      {
        path: 'M3 9a2 2 0 0 1 2-2h2.2l1.4-2.1A2 2 0 0 1 10.3 4h3.4a2 2 0 0 1 1.7.9L16.8 7H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
      },
      { circle: [12, 13, 3.5], role: 'accent' },
    ],
  },
  {
    name: 'bookmark',
    category: 'interface',
    tags: ['save', 'read later', 'flag'],
    layers: [{ path: 'M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15.5l-6-3.8-6 3.8Z' }],
  },
  {
    name: 'cloud',
    category: 'weather',
    tags: ['weather', 'storage', 'sky'],
    layers: [{ path: 'M7 19a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.2A4 4 0 0 1 17.5 19Z' }],
  },
  // ── Interface: core UI ─────────────────────────────────────────────
  {
    name: 'menu',
    category: 'interface',
    tags: ['hamburger', 'navigation', 'lines', 'drawer'],
    layers: [{ line: [4, 6, 20, 6] }, { line: [4, 12, 20, 12] }, { line: [4, 18, 20, 18] }],
  },
  {
    name: 'x',
    category: 'interface',
    tags: ['close', 'cancel', 'dismiss', 'remove', 'times'],
    layers: [{ line: [6, 6, 18, 18] }, { line: [18, 6, 6, 18] }],
  },
  {
    name: 'plus',
    category: 'interface',
    tags: ['add', 'new', 'create', 'more'],
    layers: [{ line: [12, 5, 12, 19] }, { line: [5, 12, 19, 12] }],
  },
  {
    name: 'minus',
    category: 'interface',
    tags: ['subtract', 'remove', 'less', 'collapse'],
    layers: [{ line: [5, 12, 19, 12] }],
  },
  {
    name: 'check',
    category: 'interface',
    tags: ['done', 'tick', 'confirm', 'success', 'ok'],
    layers: [{ poly: '4.5 12.5 9.5 17.5 19.5 6.5' }],
  },
  {
    name: 'more-horizontal',
    category: 'interface',
    tags: ['ellipsis', 'dots', 'options', 'overflow', 'menu'],
    layers: [{ circle: [5, 12, 1], role: 'accent' }, { circle: [12, 12, 1], role: 'accent' }, { circle: [19, 12, 1], role: 'accent' }],
  },
  {
    name: 'more-vertical',
    category: 'interface',
    tags: ['ellipsis', 'dots', 'options', 'overflow', 'kebab'],
    layers: [{ circle: [12, 5, 1], role: 'accent' }, { circle: [12, 12, 1], role: 'accent' }, { circle: [12, 19, 1], role: 'accent' }],
  },
  {
    name: 'grid',
    category: 'interface',
    tags: ['apps', 'tiles', 'layout', 'gallery', 'view'],
    layers: [
      { rect: [3.5, 3.5, 6.5, 6.5, 1.5] },
      { rect: [14, 3.5, 6.5, 6.5, 1.5], role: 'accent' },
      { rect: [3.5, 14, 6.5, 6.5, 1.5] },
      { rect: [14, 14, 6.5, 6.5, 1.5] },
    ],
  },
  {
    name: 'list',
    category: 'interface',
    tags: ['bullets', 'items', 'rows', 'view', 'todo'],
    layers: [
      { line: [4.5, 6, 4.51, 6] },
      { line: [4.5, 12, 4.51, 12] },
      { line: [4.5, 18, 4.51, 18] },
      { line: [9, 6, 20, 6] },
      { line: [9, 12, 20, 12] },
      { line: [9, 18, 20, 18] },
    ],
  },
  {
    name: 'filter',
    category: 'interface',
    tags: ['funnel', 'sort', 'refine', 'narrow'],
    layers: [{ path: 'M3.5 4.5h17L14 12.5V19l-4 2v-8.5Z' }],
  },
  {
    name: 'sliders',
    category: 'interface',
    tags: ['controls', 'adjust', 'settings', 'mixer', 'tune'],
    layers: [
      { line: [3.5, 5.5, 12.5, 5.5] },
      { line: [17.5, 5.5, 20.5, 5.5] },
      { circle: [15, 5.5, 2.5], role: 'accent' },
      { line: [3.5, 12, 5.5, 12] },
      { line: [10.5, 12, 20.5, 12] },
      { circle: [8, 12, 2.5], role: 'accent' },
      { line: [3.5, 18.5, 11.5, 18.5] },
      { line: [16.5, 18.5, 20.5, 18.5] },
      { circle: [14, 18.5, 2.5], role: 'accent' },
    ],
  },
  {
    name: 'eye',
    category: 'interface',
    tags: ['view', 'show', 'visible', 'watch', 'preview'],
    layers: [
      { path: 'M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12Z' },
      { circle: [12, 12, 3], role: 'accent' },
    ],
  },
  {
    name: 'eye-off',
    category: 'interface',
    tags: ['hide', 'hidden', 'invisible', 'private'],
    layers: [
      { path: 'M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12Z' },
      { circle: [12, 12, 3], role: 'cut' },
      // a closed, zero-area stroke: draws as a line and cuts its own gap in solid
      { path: 'M4 4 20 20Z', role: 'accent' },
    ],
  },
  {
    name: 'unlock',
    category: 'interface',
    tags: ['unlocked', 'open', 'padlock', 'access'],
    layers: [
      { rect: [4.5, 10.5, 15, 10.5, 2.5] },
      { path: 'M8 10.5V7.5a4 4 0 0 1 7.75-1.4', role: 'line' },
      { line: [12, 14.5, 12, 17], role: 'cut' },
    ],
  },
  {
    name: 'key',
    category: 'interface',
    tags: ['password', 'access', 'login', 'credential'],
    layers: [
      { circle: [7.5, 16.5, 4.5] },
      { circle: [7.5, 16.5, 1], role: 'accent' },
      { line: [10.7, 13.3, 20, 4] },
      { line: [17.5, 6.5, 19.75, 8.75] },
      { line: [14.5, 9.5, 16.5, 11.5] },
    ],
  },
  {
    name: 'shield',
    category: 'interface',
    tags: ['security', 'protection', 'safe', 'guard'],
    layers: [{ path: 'M12 3l7.5 2.8v5.7c0 4.6-3.1 8.1-7.5 9.5-4.4-1.4-7.5-4.9-7.5-9.5V5.8Z' }],
  },
  {
    name: 'shield-check',
    category: 'interface',
    tags: ['secure', 'verified', 'protected', 'safe', 'trust'],
    layers: [
      { path: 'M12 3l7.5 2.8v5.7c0 4.6-3.1 8.1-7.5 9.5-4.4-1.4-7.5-4.9-7.5-9.5V5.8Z' },
      { poly: '8.75 12 11 14.25 15.5 9.75', role: 'cut' },
    ],
  },
  {
    name: 'info',
    category: 'interface',
    tags: ['information', 'about', 'details', 'help'],
    layers: [
      { circle: [12, 12, 9] },
      { line: [12, 11, 12, 16.5], role: 'cut' },
      { line: [12, 7.75, 12, 7.76], role: 'cut' },
    ],
  },
  {
    name: 'alert-triangle',
    category: 'interface',
    tags: ['warning', 'caution', 'danger', 'error'],
    layers: [
      { path: 'M10.3 4.2a2 2 0 0 1 3.4 0l7.6 13.2a2 2 0 0 1-1.7 3H4.4a2 2 0 0 1-1.7-3Z' },
      { line: [12, 9.5, 12, 13.5], role: 'cut' },
      { line: [12, 16.75, 12, 16.76], role: 'cut' },
    ],
  },
  {
    name: 'alert-circle',
    category: 'interface',
    tags: ['warning', 'error', 'attention', 'exclamation'],
    layers: [
      { circle: [12, 12, 9] },
      { line: [12, 7.5, 12, 12.5], role: 'cut' },
      { line: [12, 16.25, 12, 16.26], role: 'cut' },
    ],
  },
  {
    name: 'help-circle',
    category: 'interface',
    tags: ['question', 'support', 'faq', 'unknown'],
    layers: [
      { circle: [12, 12, 9] },
      { path: 'M9.25 9.5a2.8 2.8 0 0 1 5.5.5c0 1.75-2.75 2.25-2.75 3.25', role: 'cut' },
      { line: [12, 16.75, 12, 16.76], role: 'cut' },
    ],
  },
  {
    name: 'x-circle',
    category: 'interface',
    tags: ['close', 'cancel', 'error', 'failed', 'clear'],
    layers: [{ circle: [12, 12, 9] }, { line: [9, 9, 15, 15], role: 'cut' }, { line: [15, 9, 9, 15], role: 'cut' }],
  },
  {
    name: 'plus-circle',
    category: 'interface',
    tags: ['add', 'new', 'create', 'insert'],
    layers: [{ circle: [12, 12, 9] }, { line: [12, 8, 12, 16], role: 'cut' }, { line: [8, 12, 16, 12], role: 'cut' }],
  },
  {
    name: 'minus-circle',
    category: 'interface',
    tags: ['remove', 'subtract', 'delete', 'less'],
    layers: [{ circle: [12, 12, 9] }, { line: [8, 12, 16, 12], role: 'cut' }],
  },
  {
    name: 'edit',
    category: 'interface',
    tags: ['pencil', 'write', 'compose', 'change', 'rename'],
    layers: [
      { path: 'M4 20l1.25-4.75 8-8 3.5 3.5-8 8Z' },
      { path: 'M13.25 7.25l3-3a2.47 2.47 0 0 1 3.5 3.5l-3 3Z', role: 'accent' },
    ],
  },
  {
    name: 'copy',
    category: 'interface',
    tags: ['duplicate', 'clone', 'paste', 'clipboard'],
    layers: [
      { path: 'M15.5 8.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h3.5v-5a2 2 0 0 1 2-2Z' },
      { rect: [8.5, 8.5, 12.5, 12.5, 2], role: 'accent' },
    ],
  },
  {
    name: 'clipboard',
    category: 'interface',
    tags: ['paste', 'board', 'notes', 'tasks'],
    layers: [
      {
        path: 'M8.5 4.5H7a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6.5a2 2 0 0 0-2-2h-1.5v.8a1.2 1.2 0 0 1-1.2 1.2H9.7a1.2 1.2 0 0 1-1.2-1.2Z',
      },
      { rect: [8.5, 2.5, 7, 4, 1.2], role: 'accent' },
    ],
  },
  {
    name: 'external-link',
    category: 'interface',
    tags: ['open', 'new tab', 'outside', 'launch'],
    layers: [
      { path: 'M19 13.5v5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5h5', role: 'line' },
      { line: [10.5, 13.5, 21, 3] },
      { poly: '15 3 21 3 21 9' },
    ],
  },
  {
    name: 'link',
    category: 'interface',
    tags: ['url', 'chain', 'hyperlink', 'attach'],
    layers: [
      { path: 'M10 13a4.8 4.8 0 0 0 7.2.5l2.8-2.8a4.8 4.8 0 0 0-6.8-6.8l-1.6 1.6', role: 'line' },
      { path: 'M14 11a4.8 4.8 0 0 0-7.2-.5L4 13.3a4.8 4.8 0 0 0 6.8 6.8l1.6-1.6', role: 'line' },
    ],
  },
  {
    name: 'share',
    category: 'interface',
    tags: ['network', 'send', 'social', 'connect'],
    layers: [
      { circle: [17.5, 5.5, 2.75] },
      { circle: [6.5, 12, 2.75], role: 'accent' },
      { circle: [17.5, 18.5, 2.75] },
      { line: [8.87, 10.6, 15.13, 6.9] },
      { line: [8.87, 13.4, 15.13, 17.1] },
    ],
  },
  {
    name: 'download',
    category: 'interface',
    tags: ['save', 'import', 'get', 'arrow down'],
    layers: [
      { path: 'M3.5 15v3a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5v-3', role: 'line' },
      { line: [12, 3.5, 12, 15] },
      { poly: '7 10 12 15 17 10' },
    ],
  },
  {
    name: 'upload',
    category: 'interface',
    tags: ['export', 'send', 'publish', 'arrow up'],
    layers: [
      { path: 'M3.5 15v3a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5v-3', role: 'line' },
      { line: [12, 15, 12, 3.5] },
      { poly: '7 8.5 12 3.5 17 8.5' },
    ],
  },
  {
    name: 'refresh',
    category: 'interface',
    tags: ['reload', 'sync', 'update', 'repeat'],
    layers: [
      { path: 'M4 12a8 8 0 0 1 8-8 8.5 8.5 0 0 1 5.9 2.5L20 8.5', role: 'line' },
      { poly: '20 4 20 8.5 15.5 8.5' },
      { path: 'M20 12a8 8 0 0 1-8 8 8.5 8.5 0 0 1-5.9-2.5L4 15.5', role: 'line' },
      { poly: '4 20 4 15.5 8.5 15.5' },
    ],
  },
  {
    name: 'power',
    category: 'interface',
    tags: ['on', 'off', 'shutdown', 'switch'],
    layers: [{ line: [12, 3, 12, 11.5] }, { path: 'M6.34 6.84a8 8 0 1 0 11.32 0', role: 'line' }],
  },
  {
    name: 'toggle',
    category: 'interface',
    tags: ['switch', 'on', 'enable', 'setting'],
    layers: [{ rect: [2.5, 6, 19, 12, 6] }, { circle: [15.5, 12, 3], role: 'accent' }],
  },
  {
    name: 'maximize',
    category: 'interface',
    tags: ['fullscreen', 'expand', 'enlarge', 'corners'],
    layers: [
      { path: 'M3.5 8.5V6A2.5 2.5 0 0 1 6 3.5h2.5', role: 'line' },
      { path: 'M15.5 3.5H18A2.5 2.5 0 0 1 20.5 6v2.5', role: 'line' },
      { path: 'M20.5 15.5V18a2.5 2.5 0 0 1-2.5 2.5h-2.5', role: 'line' },
      { path: 'M8.5 20.5H6A2.5 2.5 0 0 1 3.5 18v-2.5', role: 'line' },
    ],
  },
  {
    name: 'minimize',
    category: 'interface',
    tags: ['exit fullscreen', 'collapse', 'reduce', 'corners'],
    layers: [
      { path: 'M8.5 3.5V6A2.5 2.5 0 0 1 6 8.5H3.5', role: 'line' },
      { path: 'M15.5 3.5V6a2.5 2.5 0 0 0 2.5 2.5h2.5', role: 'line' },
      { path: 'M20.5 15.5H18a2.5 2.5 0 0 0-2.5 2.5v2.5', role: 'line' },
      { path: 'M3.5 15.5H6a2.5 2.5 0 0 1 2.5 2.5v2.5', role: 'line' },
    ],
  },
  {
    name: 'log-in',
    category: 'interface',
    tags: ['sign in', 'enter', 'login', 'access'],
    layers: [
      { path: 'M14.5 3.5H18a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5h-3.5', role: 'line' },
      { line: [3.5, 12, 15, 12] },
      { poly: '10.5 7.5 15 12 10.5 16.5' },
    ],
  },
  {
    name: 'log-out',
    category: 'interface',
    tags: ['sign out', 'exit', 'logout', 'leave'],
    layers: [
      { path: 'M9.5 20.5H6a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 6 3.5h3.5', role: 'line' },
      { line: [9.5, 12, 20.5, 12] },
      { poly: '16 7.5 20.5 12 16 16.5' },
    ],
  },
  {
    name: 'flag',
    category: 'interface',
    tags: ['report', 'mark', 'milestone', 'priority'],
    layers: [
      { path: 'M5 14.5s1.2-1 3.8-1c2.8 0 4.5 2 7.2 2 2 0 3-1 3-1v-10s-1 1-3 1c-2.7 0-4.4-2-7.2-2-2.6 0-3.8 1-3.8 1Z' },
      { line: [5, 14.5, 5, 21] },
    ],
  },
  {
    name: 'pin',
    category: 'interface',
    tags: ['pushpin', 'attach', 'stick', 'keep', 'favorite'],
    layers: [
      { path: 'M9 6h6v4.5l3.5 3.5V16h-13v-2L9 10.5Z' },
      { rect: [7.5, 2.5, 9, 3.5, 1.5], role: 'accent' },
      { line: [12, 16, 12, 21.5] },
    ],
  },
  {
    name: 'zap',
    category: 'interface',
    tags: ['lightning', 'flash', 'power', 'energy', 'fast'],
    layers: [{ path: 'M13 2.5 4.5 13.5h7l-1 8 8.5-11h-7Z' }],
  },
  {
    name: 'thumbs-up',
    category: 'interface',
    tags: ['like', 'approve', 'agree', 'good', 'vote'],
    layers: [
      { path: 'M8 10.5l3.6-7a2.2 2.2 0 0 1 4 1.6L15 9.5h4.2a2 2 0 0 1 1.95 2.45l-1.6 7A2 2 0 0 1 17.6 20.5H8Z' },
      { rect: [3, 10.5, 5, 10, 1.5], role: 'accent' },
    ],
  },
  {
    name: 'thumbs-down',
    category: 'interface',
    tags: ['dislike', 'disapprove', 'disagree', 'bad', 'vote'],
    layers: [
      { path: 'M8 13.5l3.6 7a2.2 2.2 0 0 0 4-1.6L15 14.5h4.2a2 2 0 0 0 1.95-2.45l-1.6-7A2 2 0 0 0 17.6 3.5H8Z' },
      { rect: [3, 3.5, 5, 10, 1.5], role: 'accent' },
    ],
  },
  {
    name: 'layout',
    category: 'interface',
    tags: ['panels', 'dashboard', 'columns', 'sidebar', 'template'],
    layers: [
      { rect: [3.5, 3.5, 6.5, 17, 2], role: 'accent' },
      { rect: [13.5, 3.5, 7, 7, 2] },
      { rect: [13.5, 14, 7, 6.5, 2] },
    ],
  },
  {
    name: 'badge-check',
    category: 'interface',
    tags: ['verified', 'approved', 'certified', 'official', 'trusted'],
    layers: [{ path: scallopPath(12, 12, 8.2, 8, 3.6) }, { poly: '8.75 12 11 14.25 15.5 9.75', role: 'cut' }],
  },
]

/** A rosette: `bumps` outward arcs joining valley points that sit on a circle of radius `r`. */
function scallopPath(cx: number, cy: number, r: number, bumps: number, bumpR: number): string {
  const r2 = (n: number) => Math.round(n * 100) / 100
  const at = (deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180
    return `${r2(cx + r * Math.cos(a))} ${r2(cy + r * Math.sin(a))}`
  }
  const step = 360 / bumps
  let d = `M${at(step / 2)}`
  for (let i = 1; i <= bumps; i++) d += `A${bumpR} ${bumpR} 0 0 1 ${at(step / 2 + i * step)}`
  return d + 'Z'
}
