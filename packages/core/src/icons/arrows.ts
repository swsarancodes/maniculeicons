import type { IconDef } from '../types'

export const arrowsIcons: IconDef[] = [
  // ── Straight arrows ────────────────────────────────────────────────
  {
    name: 'arrow-up',
    category: 'arrows',
    tags: ['up', 'north', 'top', 'increase'],
    layers: [{ line: [12, 19, 12, 5] }, { poly: '6 11 12 5 18 11' }],
  },
  {
    name: 'arrow-down',
    category: 'arrows',
    tags: ['down', 'south', 'bottom', 'decrease'],
    layers: [{ line: [12, 5, 12, 19] }, { poly: '6 13 12 19 18 13' }],
  },
  {
    name: 'arrow-left',
    category: 'arrows',
    tags: ['left', 'west', 'back', 'previous'],
    layers: [{ line: [19, 12, 5, 12] }, { poly: '11 6 5 12 11 18' }],
  },
  {
    name: 'arrow-right',
    category: 'arrows',
    tags: ['right', 'east', 'next', 'forward', 'go'],
    layers: [{ line: [5, 12, 19, 12] }, { poly: '13 6 19 12 13 18' }],
  },
  {
    name: 'arrow-up-right',
    category: 'arrows',
    tags: ['diagonal', 'northeast', 'outward', 'open'],
    layers: [{ line: [7, 17, 17, 7] }, { poly: '8 7 17 7 17 16' }],
  },
  {
    name: 'arrow-down-left',
    category: 'arrows',
    tags: ['diagonal', 'southwest', 'inward', 'incoming'],
    layers: [{ line: [17, 7, 7, 17] }, { poly: '16 17 7 17 7 8' }],
  },
  {
    name: 'arrow-left-right',
    category: 'arrows',
    tags: ['swap', 'exchange', 'transfer', 'horizontal'],
    layers: [
      { poly: '8 3.5 4 7.5 8 11.5' },
      { line: [4, 7.5, 20, 7.5] },
      { poly: '16 12.5 20 16.5 16 20.5' },
      { line: [20, 16.5, 4, 16.5] },
    ],
  },
  {
    name: 'corner-down-right',
    category: 'arrows',
    tags: ['reply', 'forward', 'turn', 'indent'],
    layers: [{ path: 'M4.5 4v7a4 4 0 0 0 4 4H20', role: 'line' }, { poly: '15 10 20 15 15 20' }],
  },

  // ── Chevrons ───────────────────────────────────────────────────────
  {
    name: 'chevron-up',
    category: 'arrows',
    tags: ['caret', 'collapse', 'up', 'less'],
    layers: [{ poly: '6 15 12 9 18 15' }],
  },
  {
    name: 'chevron-down',
    category: 'arrows',
    tags: ['caret', 'expand', 'dropdown', 'down', 'more'],
    layers: [{ poly: '6 9 12 15 18 9' }],
  },
  {
    name: 'chevron-left',
    category: 'arrows',
    tags: ['caret', 'back', 'previous', 'left'],
    layers: [{ poly: '15 6 9 12 15 18' }],
  },
  {
    name: 'chevron-right',
    category: 'arrows',
    tags: ['caret', 'next', 'forward', 'right'],
    layers: [{ poly: '9 6 15 12 9 18' }],
  },
  {
    name: 'chevrons-up-down',
    category: 'arrows',
    tags: ['select', 'sort', 'dropdown', 'unfold'],
    layers: [{ poly: '7 9 12 4 17 9' }, { poly: '7 15 12 20 17 15' }],
  },
  {
    name: 'chevrons-left',
    category: 'arrows',
    tags: ['rewind', 'first', 'double', 'back'],
    layers: [{ poly: '11 17 6 12 11 7' }, { poly: '18 17 13 12 18 7' }],
  },
  {
    name: 'chevrons-right',
    category: 'arrows',
    tags: ['fast forward', 'last', 'double', 'skip'],
    layers: [{ poly: '13 17 18 12 13 7' }, { poly: '6 17 11 12 6 7' }],
  },

  // ── Curved ─────────────────────────────────────────────────────────
  {
    name: 'undo',
    category: 'arrows',
    tags: ['back', 'revert', 'history', 'return'],
    layers: [{ poly: '9 14 4 9 9 4' }, { path: 'M4 9h10.5a5.5 5.5 0 0 1 0 11H11', role: 'line' }],
  },
  {
    name: 'redo',
    category: 'arrows',
    tags: ['forward', 'repeat', 'history', 'again'],
    layers: [{ poly: '15 14 20 9 15 4' }, { path: 'M20 9H9.5a5.5 5.5 0 0 0 0 11H13', role: 'line' }],
  },
  {
    name: 'rotate-cw',
    category: 'arrows',
    tags: ['clockwise', 'redo', 'reload', 'turn'],
    layers: [
      { path: 'M20 12a8 8 0 1 1-8-8c2.24 0 4.38.9 5.99 2.44L20 8.5', role: 'line' },
      { poly: '20 4 20 8.5 15.5 8.5' },
    ],
  },
  {
    name: 'rotate-ccw',
    category: 'arrows',
    tags: ['counterclockwise', 'undo', 'reset', 'turn'],
    layers: [
      { path: 'M4 12a8 8 0 1 0 8-8c-2.24 0-4.38.9-5.99 2.44L4 8.5', role: 'line' },
      { poly: '4 4 4 8.5 8.5 8.5' },
    ],
  },

  // ── Multi-direction ────────────────────────────────────────────────
  {
    name: 'move',
    category: 'arrows',
    tags: ['drag', 'pan', 'reposition', 'arrows'],
    layers: [
      { line: [12, 3, 12, 21] },
      { line: [3, 12, 21, 12] },
      { poly: '9 6 12 3 15 6' },
      { poly: '9 18 12 21 15 18' },
      { poly: '6 9 3 12 6 15' },
      { poly: '18 9 21 12 18 15' },
    ],
  },
  {
    name: 'expand',
    category: 'arrows',
    tags: ['enlarge', 'fullscreen', 'grow', 'scale'],
    layers: [
      { poly: '14 4 20 4 20 10' },
      { line: [20, 4, 13.5, 10.5] },
      { poly: '10 20 4 20 4 14' },
      { line: [4, 20, 10.5, 13.5] },
    ],
  },
  {
    name: 'shrink',
    category: 'arrows',
    tags: ['reduce', 'collapse', 'minimize', 'contract'],
    layers: [
      { poly: '19.5 10.5 13.5 10.5 13.5 4.5' },
      { line: [13.5, 10.5, 20, 4] },
      { poly: '4.5 13.5 10.5 13.5 10.5 19.5' },
      { line: [10.5, 13.5, 4, 20] },
    ],
  },

  // ── In a circle ────────────────────────────────────────────────────
  {
    name: 'arrow-right-circle',
    category: 'arrows',
    tags: ['next', 'forward', 'go', 'proceed'],
    layers: [
      { circle: [12, 12, 9] },
      { line: [7.5, 12, 16, 12], role: 'cut' },
      { poly: '12.5 8.5 16 12 12.5 15.5', role: 'cut' },
    ],
  },
  {
    name: 'arrow-up-circle',
    category: 'arrows',
    tags: ['up', 'upload', 'top', 'increase'],
    layers: [
      { circle: [12, 12, 9] },
      { line: [12, 16.5, 12, 8], role: 'cut' },
      { poly: '8.5 11.5 12 8 15.5 11.5', role: 'cut' },
    ],
  },
  // ── More straight arrows ───────────────────────────────────────────
  {
    name: 'arrow-up-left',
    category: 'arrows',
    tags: ['diagonal', 'northwest', 'back', 'top left'],
    layers: [{ line: [17, 17, 7, 7] }, { poly: '16 7 7 7 7 16' }],
  },
  {
    name: 'arrow-down-right',
    category: 'arrows',
    tags: ['diagonal', 'southeast', 'bottom right', 'descend'],
    layers: [{ line: [7, 7, 17, 17] }, { poly: '8 17 17 17 17 8' }],
  },
  {
    name: 'arrow-up-down',
    category: 'arrows',
    tags: ['sort', 'vertical', 'swap', 'reorder', 'exchange'],
    layers: [
      { poly: '3.5 8 7.5 4 11.5 8' },
      { line: [7.5, 4, 7.5, 20] },
      { poly: '12.5 16 16.5 20 20.5 16' },
      { line: [16.5, 20, 16.5, 4] },
    ],
  },
  {
    name: 'corner-up-left',
    category: 'arrows',
    tags: ['back', 'return', 'turn', 'reply'],
    layers: [{ path: 'M19.5 20v-7a4 4 0 0 0-4-4H4', role: 'line' }, { poly: '9 14 4 9 9 4' }],
  },
  {
    name: 'corner-up-right',
    category: 'arrows',
    tags: ['forward', 'share', 'turn', 'redirect'],
    layers: [{ path: 'M4.5 20v-7a4 4 0 0 1 4-4H20', role: 'line' }, { poly: '15 14 20 9 15 4' }],
  },
  {
    name: 'corner-down-left',
    category: 'arrows',
    tags: ['enter', 'return', 'newline', 'turn'],
    layers: [{ path: 'M19.5 4v7a4 4 0 0 1-4 4H4', role: 'line' }, { poly: '9 10 4 15 9 20' }],
  },

  // ── More chevrons ──────────────────────────────────────────────────
  {
    name: 'chevrons-up',
    category: 'arrows',
    tags: ['double', 'top', 'collapse', 'priority'],
    layers: [{ poly: '7 11 12 6 17 11' }, { poly: '7 18 12 13 17 18' }],
  },
  {
    name: 'chevrons-down',
    category: 'arrows',
    tags: ['double', 'bottom', 'expand', 'more'],
    layers: [{ poly: '7 6 12 11 17 6' }, { poly: '7 13 12 18 17 13' }],
  },
  {
    name: 'chevrons-down-up',
    category: 'arrows',
    tags: ['collapse', 'fold', 'shrink', 'compress'],
    layers: [{ poly: '7 4 12 9 17 4' }, { poly: '7 20 12 15 17 20' }],
  },

  // ── More in a circle ───────────────────────────────────────────────
  {
    name: 'arrow-down-circle',
    category: 'arrows',
    tags: ['down', 'download', 'bottom', 'decrease'],
    layers: [
      { circle: [12, 12, 9] },
      { line: [12, 7.5, 12, 16], role: 'cut' },
      { poly: '8.5 12.5 12 16 15.5 12.5', role: 'cut' },
    ],
  },
  {
    name: 'arrow-left-circle',
    category: 'arrows',
    tags: ['back', 'previous', 'return', 'left'],
    layers: [
      { circle: [12, 12, 9] },
      { line: [16.5, 12, 8, 12], role: 'cut' },
      { poly: '11.5 8.5 8 12 11.5 15.5', role: 'cut' },
    ],
  },

  // ── More multi-direction & curved ──────────────────────────────────
  {
    name: 'move-diagonal',
    category: 'arrows',
    tags: ['resize', 'diagonal', 'scale', 'stretch'],
    layers: [{ line: [5, 19, 19, 5] }, { poly: '12 5 19 5 19 12' }, { poly: '12 19 5 19 5 12' }],
  },
  {
    name: 'refresh-ccw',
    category: 'arrows',
    tags: ['reload', 'sync', 'counterclockwise', 'reverse', 'update'],
    layers: [
      { path: 'M20 12a8 8 0 0 0-8-8 8.5 8.5 0 0 0-5.9 2.5L4 8.5', role: 'line' },
      { poly: '4 4 4 8.5 8.5 8.5' },
      { path: 'M4 12a8 8 0 0 0 8 8 8.5 8.5 0 0 0 5.9-2.5L20 15.5', role: 'line' },
      { poly: '20 20 20 15.5 15.5 15.5' },
    ],
  },
  {
    name: 'split',
    category: 'arrows',
    tags: ['fork', 'divide', 'branch', 'diverge'],
    layers: [
      { path: 'M12 20.5v-7.34a4 4 0 0 0-1.17-2.83L4 3.5', role: 'line' },
      { line: [20, 3.5, 14, 9.5] },
      { poly: '4 9.5 4 3.5 10 3.5' },
      { poly: '14 3.5 20 3.5 20 9.5' },
    ],
  },
  {
    name: 'merge',
    category: 'arrows',
    tags: ['combine', 'join', 'converge', 'unite'],
    layers: [
      { path: 'M12 3.5v7.34a4 4 0 0 1-1.17 2.83L4 20.5', role: 'line' },
      { line: [14, 14.5, 20, 20.5] },
      { poly: '7 8.5 12 3.5 17 8.5' },
    ],
  },

  // ── Big (filled) arrows ────────────────────────────────────────────
  {
    name: 'arrow-big-up',
    category: 'arrows',
    tags: ['up', 'shift', 'upvote', 'bold'],
    layers: [{ path: 'M12 3 20.5 11.5H15.5V19a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 8.5 19V11.5H3.5Z' }],
  },
  {
    name: 'arrow-big-right',
    category: 'arrows',
    tags: ['right', 'next', 'forward', 'bold'],
    layers: [{ path: 'M21 12 12.5 20.5V15.5H5a1.5 1.5 0 0 1-1.5-1.5v-4A1.5 1.5 0 0 1 5 8.5h7.5V3.5Z' }],
  },
]
