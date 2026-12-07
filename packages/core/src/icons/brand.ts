import type { IconDef } from '../types'

export const brandIcons: IconDef[] = [
  {
    name: 'manicule',
    category: 'brand',
    tags: ['hand', 'point', 'index', 'fist', 'logo', 'pointer', 'this way'],
    layers: [
      {
        path: 'M6 10A2.5 2.5 0 0 1 8.5 7.5h12a1.5 1.5 0 0 1 0 3h-7a1.5 1.5 0 0 1 0 3 1.5 1.5 0 0 1 0 3 1.5 1.5 0 0 1 0 3h-5A2.5 2.5 0 0 1 6 17Z',
      },
      { rect: [2, 8.5, 2, 10, 1], role: 'accent' },
      { path: 'M9 10.5h1.5a1.5 1.5 0 0 1 0 3', role: 'cut' },
    ],
  },
]
