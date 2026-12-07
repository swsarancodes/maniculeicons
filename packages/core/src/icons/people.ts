import type { IconDef, Layer } from '../types'

const r2 = (n: number) => Math.round(n * 100) / 100

/**
 * The `user` figure from interface.ts (body + head accent), scaled by `s`
 * and moved by (dx, dy). The user variants all use this so they stay in step.
 */
function person(s = 1, dx = 0, dy = 0): Layer[] {
  const X = (x: number) => r2(x * s + dx)
  const Y = (y: number) => r2(y * s + dy)
  const D = (d: number) => r2(d * s)
  return [
    {
      path: `M${X(4.5)} ${Y(20.5)}c0-${D(3.6)} ${D(3.4)}-${D(6)} ${D(7.5)}-${D(6)}s${D(7.5)} ${D(2.4)} ${D(7.5)} ${D(6)}Z`,
    },
    { circle: [X(12), Y(7.5), D(4)], role: 'accent' },
  ]
}

/** User shifted left to make room for a badge on the right. */
const BADGED = person(1, -2.5, 0)

export const peopleIcons: IconDef[] = [
  {
    name: 'users',
    category: 'people',
    tags: ['group', 'team', 'people', 'members', 'community'],
    layers: [
      ...person(1, -2.5, 0),
      { path: 'M16.5 3.6a4 4 0 0 1 0 7.8', role: 'line' },
      { path: 'M18 14.9c2.1.8 3.5 2.8 3.5 5.6', role: 'line' },
    ],
  },
  {
    name: 'user-plus',
    category: 'people',
    tags: ['add user', 'invite', 'new member', 'signup', 'person'],
    layers: [...BADGED, { line: [19.5, 5.5, 19.5, 10.5] }, { line: [17, 8, 22, 8] }],
  },
  {
    name: 'user-minus',
    category: 'people',
    tags: ['remove user', 'delete member', 'unfollow', 'person'],
    layers: [...BADGED, { line: [17, 8, 22, 8] }],
  },
  {
    name: 'user-check',
    category: 'people',
    tags: ['verified', 'approved', 'member', 'friend', 'person'],
    layers: [...BADGED, { poly: '16.5 8.2 18.6 10.2 22 6.5' }],
  },
  {
    name: 'user-x',
    category: 'people',
    tags: ['remove user', 'block', 'ban', 'reject', 'person'],
    layers: [...BADGED, { line: [17.25, 5.75, 21.75, 10.25] }, { line: [21.75, 5.75, 17.25, 10.25] }],
  },
  {
    name: 'user-circle',
    category: 'people',
    tags: ['account', 'profile', 'avatar', 'person', 'login'],
    layers: [
      { circle: [12, 12, 9.5] },
      { circle: [12, 9.5, 3.5], role: 'accent' },
      { path: 'M5.4 18.8C6.8 16.6 9.2 15.2 12 15.2s5.2 1.4 6.6 3.6', role: 'cut' },
    ],
  },
  {
    name: 'smile',
    category: 'people',
    tags: ['happy', 'emoji', 'face', 'emotion', 'feedback'],
    layers: [
      { circle: [12, 12, 9.5] },
      { line: [9, 9, 9, 10], role: 'cut' },
      { line: [15, 9, 15, 10], role: 'cut' },
      { path: 'M8 14c.9 1.7 2.3 2.6 4 2.6s3.1-.9 4-2.6', role: 'cut' },
    ],
  },
  {
    name: 'frown',
    category: 'people',
    tags: ['sad', 'emoji', 'face', 'emotion', 'unhappy'],
    layers: [
      { circle: [12, 12, 9.5] },
      { line: [9, 9, 9, 10], role: 'cut' },
      { line: [15, 9, 15, 10], role: 'cut' },
      { path: 'M8 16.6c.9-1.7 2.3-2.6 4-2.6s3.1.9 4 2.6', role: 'cut' },
    ],
  },
  {
    name: 'id-card',
    category: 'people',
    tags: ['identity', 'badge', 'license', 'profile', 'credentials'],
    layers: [
      { rect: [2.5, 4.5, 19, 15, 2.5] },
      { circle: [8.5, 9.25, 1.75], role: 'accent' },
      { path: 'M5.5 16.75c0-1.7 1.3-2.75 3-2.75s3 1.05 3 2.75Z', role: 'accent' },
      { line: [14.5, 10, 18.5, 10], role: 'cut' },
      { line: [14.5, 14, 17, 14], role: 'cut' },
    ],
  },
  {
    name: 'contact',
    category: 'people',
    tags: ['address book', 'contacts', 'phonebook', 'person', 'directory'],
    layers: [
      { rect: [5, 2.5, 15, 19, 2.5] },
      { circle: [12.5, 8.75, 2.5], role: 'accent' },
      { path: 'M8 18.25c0-2.2 2-3.75 4.5-3.75s4.5 1.55 4.5 3.75Z', role: 'accent' },
      { line: [2.5, 7, 5, 7] },
      { line: [2.5, 12, 5, 12] },
      { line: [2.5, 17, 5, 17] },
    ],
  },
  {
    name: 'crown',
    category: 'people',
    tags: ['king', 'queen', 'premium', 'vip', 'royal', 'leader'],
    layers: [
      { path: 'M5 18 3 8l5 4 4-6.5 4 6.5 5-4-2 10Z' },
      { circle: [12, 14, 1.25], role: 'accent' },
      { line: [5.5, 21, 18.5, 21] },
    ],
  },
  {
    name: 'award',
    category: 'people',
    tags: ['medal', 'prize', 'achievement', 'badge', 'winner'],
    layers: [
      { circle: [12, 9, 6.5] },
      { circle: [12, 9, 2.5], role: 'accent' },
      { path: 'M8.4 14.4 7 21.5l5-2.5 5 2.5-1.4-7.1', role: 'line' },
    ],
  },
  {
    name: 'trophy',
    category: 'people',
    tags: ['winner', 'cup', 'prize', 'champion', 'achievement'],
    layers: [
      { path: 'M6.5 3h11v6a5.5 5.5 0 0 1-11 0Z' },
      { path: 'M6.5 5.5h-2A1.5 1.5 0 0 0 3 7c0 2.3 1.6 4.1 3.9 4.4', role: 'line' },
      { path: 'M17.5 5.5h2A1.5 1.5 0 0 1 21 7c0 2.3-1.6 4.1-3.9 4.4', role: 'line' },
      { line: [12, 14.5, 12, 17.5] },
      { rect: [7.5, 17.5, 9, 3.5, 1.25], role: 'accent' },
    ],
  },
  {
    name: 'hand',
    category: 'people',
    tags: ['wave', 'hello', 'hi', 'greeting', 'palm'],
    layers: [
      // An open right hand, tilted 10° as it waves.
      {
        path: 'M5.9 7.22A1.75 1.75 0 0 1 9.35 6.61L9.09 5.14A1.75 1.75 0 0 1 12.54 4.53L12.71 5.51A1.75 1.75 0 0 1 16.16 4.91L16.64 7.61A1.5 1.5 0 0 1 19.59 7.09L20.54 12.51C21.27 16.64 18.6 20.47 14.46 21.2C11.7 21.68 9.29 20.69 7.26 18.35L2.88 14.25A1.75 1.75 0 0 1 5.27 11.7L6.98 13.3Z',
      },
      { path: 'M9.35 6.61L10.44 12.77M12.71 5.51L13.88 12.16M16.64 7.61L17.33 11.55', role: 'cut' },
      { path: 'M18.5 2.5a4 4 0 0 1 3 2.5', role: 'line' },
      { path: 'M2.5 8a5 5 0 0 1 1-3', role: 'line' },
    ],
  },
  {
    name: 'accessibility',
    category: 'people',
    tags: ['a11y', 'universal access', 'disability', 'inclusive', 'person'],
    layers: [
      { circle: [12, 12, 9.5] },
      { circle: [12, 7, 1.25], role: 'accent' },
      { poly: '7.5 10.25 12 11.25 16.5 10.25', role: 'cut' },
      { poly: '9.5 17.75 12 14 14.5 17.75', role: 'cut' },
      { line: [12, 11.25, 12, 14], role: 'cut' },
    ],
  },
]
