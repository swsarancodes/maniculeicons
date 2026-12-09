import { starPath } from '../geometry'
import type { IconDef } from '../types'

export const objectsIcons: IconDef[] = [
  {
    name: 'coffee',
    category: 'objects',
    tags: ['cup', 'mug', 'drink', 'cafe', 'tea', 'break'],
    layers: [
      { path: 'M4 8.5h12.5v7a5 5 0 0 1-5 5h-2.5a5 5 0 0 1-5-5Z' },
      { path: 'M16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.5', role: 'line' },
      { path: 'M8 2.5v3M12.5 2.5v3', role: 'line' },
    ],
  },
  {
    name: 'pizza',
    category: 'objects',
    tags: ['food', 'slice', 'restaurant', 'fast food', 'italian'],
    layers: [
      { path: 'M12 21.5 3 6a18 18 0 0 1 18 0Z' },
      { path: 'M4.6 8.8a15.5 15.5 0 0 1 14.8 0', role: 'cut' },
      { circle: [12, 12.5, 1.5], role: 'accent' },
    ],
  },
  {
    name: 'apple',
    category: 'objects',
    tags: ['fruit', 'food', 'healthy', 'nutrition', 'teacher'],
    layers: [
      {
        path: 'M12 7.5c-1.5-1-3-1.3-4.5-1-2.8.6-4.5 3.2-4.5 6.5 0 4 2.7 8.5 5.5 8.5 1.3 0 2.2-.6 3.5-.6s2.2.6 3.5.6c2.8 0 5.5-4.5 5.5-8.5 0-3.3-1.7-5.9-4.5-6.5-1.5-.3-3 0-4.5 1Z',
      },
      { path: 'M12.5 5.5c.3-1.9 1.8-3.1 4-3-.3 1.9-1.8 3.1-4 3Z', role: 'accent' },
    ],
  },
  {
    name: 'cake',
    category: 'objects',
    tags: ['birthday', 'party', 'celebration', 'dessert', 'anniversary'],
    layers: [
      { rect: [4, 11, 16, 9.5, 2] },
      { path: 'M4 15.5c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5', role: 'cut' },
      { line: [12, 11, 12, 8] },
      { path: 'M12 2.5c1 1.2 1.5 2 1.5 2.8a1.5 1.5 0 0 1-3 0c0-.8.5-1.6 1.5-2.8Z', role: 'accent' },
    ],
  },
  {
    name: 'wine',
    category: 'objects',
    tags: ['glass', 'drink', 'alcohol', 'bar', 'celebrate'],
    layers: [
      { path: 'M7.5 3h9l.5 5H7Z' },
      { path: 'M7 8h10a5 5 0 0 1-10 0Z', role: 'accent' },
      { path: 'M12 13v7.5M8.5 20.5h7', role: 'line' },
    ],
  },
  {
    name: 'graduation-cap',
    category: 'objects',
    tags: ['education', 'school', 'university', 'learning', 'degree'],
    layers: [
      { path: 'M6 11v5c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-5l-6 3Z' },
      { path: 'M12 4.5 2.5 9.5 12 14.5l9.5-5Z', role: 'accent' },
      { line: [20, 10.5, 20, 15] },
    ],
  },
  {
    name: 'briefcase',
    category: 'objects',
    tags: ['work', 'business', 'job', 'portfolio', 'office'],
    layers: [
      { rect: [3, 7, 18, 13.5, 2.5] },
      { path: 'M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7', role: 'line' },
      { path: 'M3 12.75h7.5M13.5 12.75H21', role: 'cut' },
      { rect: [10.5, 11, 3, 3.5, 1], role: 'accent' },
    ],
  },
  {
    name: 'palette',
    category: 'objects',
    tags: ['paint', 'art', 'color', 'design', 'creative', 'theme'],
    layers: [
      {
        path: 'M12 3a9 9 0 0 0 0 18c1.4 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3s-.5-.8-.5-1.3c0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z',
      },
      { path: 'M8.5 8h.01M12.5 6.5h.01M16.5 8.5h.01', role: 'cut' },
      { circle: [8, 13, 1.5], role: 'accent' },
    ],
  },
  {
    name: 'brush',
    category: 'objects',
    tags: ['paint', 'paintbrush', 'art', 'draw', 'design'],
    layers: [
      { path: 'M20.6 3.4a1.9 1.9 0 0 1 0 2.7L13 13.5 10.5 11l7.4-7.6a1.9 1.9 0 0 1 2.7 0Z' },
      { path: 'M10.5 11 13 13.5c-.3 3.5-3 6.5-7 7H3.5c1-1 1.5-2.2 1.5-3.5 0-3 2.5-5.5 5.5-6Z', role: 'accent' },
    ],
  },
  {
    name: 'pen-tool',
    category: 'objects',
    tags: ['vector', 'bezier', 'design', 'nib', 'draw'],
    layers: [
      { path: 'M12 2.5l6 8.5-2.5 6h-7L6 11Z' },
      { line: [12, 3.5, 12, 7.5], role: 'cut' },
      { circle: [12, 11, 1.5], role: 'accent' },
      { line: [8.5, 20.5, 15.5, 20.5] },
    ],
  },
  {
    name: 'magic-wand',
    category: 'objects',
    tags: ['magic', 'sparkle', 'auto', 'ai', 'enhance', 'wizard'],
    layers: [
      { path: starPath(16.5, 7.5, 5, 1.6, 4), role: 'accent' },
      { line: [3.5, 20.5, 12, 12] },
      { path: 'M6.5 3.5v3M5 5h3M19.5 15v3M18 16.5h3', role: 'line' },
    ],
  },
  {
    name: 'lightbulb',
    category: 'objects',
    tags: ['idea', 'tip', 'insight', 'light', 'innovation'],
    layers: [
      { rect: [9.5, 16.5, 5, 4.5, 1.5] },
      {
        path: 'M9.5 16.5c0-1.3-.7-2.4-1.6-3.3A6 6 0 1 1 16.1 13.2c-.9.9-1.6 2-1.6 3.3Z',
        role: 'accent',
      },
      { path: 'M9.5 9a2.5 2.5 0 0 1 2.5-2.5', role: 'cut' },
    ],
  },
  {
    name: 'target',
    category: 'objects',
    tags: ['goal', 'aim', 'bullseye', 'focus', 'objective'],
    layers: [{ circle: [12, 12, 9] }, { circle: [12, 12, 5.5], role: 'accent' }, { circle: [12, 12, 2], role: 'cut' }],
  },
  {
    name: 'gamepad',
    category: 'objects',
    tags: ['game', 'controller', 'play', 'console', 'joystick'],
    layers: [
      {
        path: 'M7.5 6.5h9a4.5 4.5 0 0 1 4.4 3.6l.9 4.9a2.5 2.5 0 0 1-4.3 2.1L16 15.5H8l-1.5 1.6A2.5 2.5 0 0 1 2.2 15l.9-4.9a4.5 4.5 0 0 1 4.4-3.6Z',
      },
      { path: 'M7.5 9.5v3M6 11h3', role: 'cut' },
      { path: 'M15 12h.01M17.5 9.5h.01', role: 'cut' },
    ],
  },
  {
    name: 'dice',
    category: 'objects',
    tags: ['game', 'random', 'chance', 'luck', 'board game'],
    layers: [
      { rect: [3.5, 3.5, 17, 17, 3] },
      { path: 'M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01', role: 'cut' },
    ],
  },
  {
    name: 'puzzle',
    category: 'objects',
    tags: ['piece', 'plugin', 'extension', 'jigsaw', 'solve'],
    layers: [
      {
        path: 'M3 9a2 2 0 0 1 2-2h3a2.5 2.5 0 1 1 4 0h3a2 2 0 0 1 2 2v3a2.5 2.5 0 1 1 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
      },
    ],
  },
  {
    name: 'scissors',
    category: 'objects',
    tags: ['cut', 'trim', 'clip', 'crop', 'craft'],
    layers: [
      { circle: [6, 6, 3] },
      { circle: [6, 18, 3] },
      { path: 'M20 4 8.2 15.8M14.5 14.5 20 20M8.2 8.2 12 12', role: 'line' },
    ],
  },
  {
    name: 'ruler',
    category: 'objects',
    tags: ['measure', 'length', 'size', 'scale', 'dimension'],
    layers: [
      { path: 'M3.7 16.4 16.4 3.7l3.9 3.9L7.6 20.3Z' },
      { path: 'M6.2 13.9l1.1 1.1M8.2 12l1.5 1.5M10 10l1.1 1.1M12 8.2l1.5 1.5M13.9 6.2l1.1 1.1', role: 'cut' },
    ],
  },
  {
    name: 'glasses',
    category: 'objects',
    tags: ['eyewear', 'spectacles', 'vision', 'read', 'nerd'],
    layers: [
      { circle: [6.5, 15, 3.5] },
      { circle: [17.5, 15, 3.5] },
      {
        path: 'M10 14.5a2 2 0 0 1 4 0M3.2 13.5 5.5 7.5c.5-1.2 1.3-1.8 2.5-1.8M20.8 13.5l-2.3-6c-.5-1.2-1.3-1.8-2.5-1.8',
        role: 'line',
      },
    ],
  },
  {
    name: 'shirt',
    category: 'objects',
    tags: ['clothing', 'apparel', 't-shirt', 'fashion', 'merch'],
    layers: [
      {
        path: 'M8.5 3.5 4.3 5.1a2 2 0 0 0-1.2 2.3l.6 2.4a1 1 0 0 0 1 .8h1.8V19a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-8.4h1.8a1 1 0 0 0 1-.8l.6-2.4a2 2 0 0 0-1.2-2.3l-4.2-1.6a3.5 3.5 0 0 1-7 0Z',
      },
    ],
  },
  {
    name: 'hammer',
    category: 'objects',
    tags: ['tool', 'build', 'construction', 'fix', 'diy'],
    layers: [
      { path: 'M13.1 9.2 4.2 18.1a1.2 1.2 0 0 0 1.7 1.7l8.9-8.9Z' },
      { path: 'M13.5 3.4 20.6 10.5 17.5 13.6 10.4 6.5Z', role: 'accent' },
    ],
  },
  {
    name: 'wrench',
    category: 'objects',
    tags: ['tool', 'settings', 'repair', 'maintenance', 'fix'],
    layers: [
      {
        path: 'M14.5 6.5a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.4-3.4a6 6 0 0 1-7.8 7.8L6.6 20.4a2.1 2.1 0 0 1-3-3l6.5-6.5a6 6 0 0 1 7.8-7.8Z',
      },
    ],
  },
  {
    name: 'atom',
    category: 'objects',
    tags: ['science', 'physics', 'react', 'nuclear', 'chemistry'],
    layers: [
      { path: 'M3 12a9 4 0 1 0 18 0 9 4 0 1 0-18 0Z', role: 'line' },
      { path: 'M7.5 4.2A9 4 60 1 0 16.5 19.8 9 4 60 1 0 7.5 4.2Z', role: 'line' },
      { path: 'M16.5 4.2A9 4 120 1 0 7.5 19.8 9 4 120 1 0 16.5 4.2Z', role: 'line' },
      { circle: [12, 12, 1], role: 'accent' },
    ],
  },
  {
    name: 'flask',
    category: 'objects',
    tags: ['science', 'lab', 'chemistry', 'experiment', 'beaker'],
    layers: [
      { path: 'M9.5 3.5v5.3L6.6 14h10.8l-2.9-5.2V3.5Z' },
      { path: 'M6.6 14h10.8l2.3 4.2a1.9 1.9 0 0 1-1.7 2.8H6a1.9 1.9 0 0 1-1.7-2.8Z', role: 'accent' },
      { path: 'M10 18h.01M13.5 16.5h.01', role: 'cut' },
      { line: [8, 3.5, 16, 3.5] },
    ],
  },
  {
    name: 'heart-pulse',
    category: 'objects',
    tags: ['health', 'heartbeat', 'medical', 'cardio', 'vitals'],
    layers: [
      {
        path: 'M12 20.5S3 15.4 3 9.3A4.8 4.8 0 0 1 7.8 4.5c1.8 0 3.3.9 4.2 2.4.9-1.5 2.4-2.4 4.2-2.4A4.8 4.8 0 0 1 21 9.3c0 6.1-9 11.2-9 11.2Z',
      },
      { poly: '3.5 12 8 12 9.5 9 12.5 15 14 12 20.5 12', role: 'cut' },
    ],
  },
  {
    name: 'pill',
    category: 'objects',
    tags: ['medicine', 'capsule', 'drug', 'pharmacy', 'health'],
    layers: [
      { path: 'M3.7 14.7 14.7 3.7a4 4 0 0 1 5.6 5.6L9.3 20.3a4 4 0 0 1-5.6-5.6Z' },
      { path: 'M9.2 9.2 14.7 3.7a4 4 0 0 1 5.6 5.6l-5.5 5.5Z', role: 'accent' },
    ],
  },
  {
    name: 'stethoscope',
    category: 'objects',
    tags: ['doctor', 'medical', 'health', 'clinic', 'checkup'],
    layers: [
      { path: 'M6.5 3H5.5a1 1 0 0 0-1 1v4.5a5 5 0 0 0 10 0V4a1 1 0 0 0-1-1h-1', role: 'line' },
      { path: 'M9.5 13.5v1a4.5 4.5 0 0 0 9 0v-2', role: 'line' },
      { circle: [18.5, 10, 2.5], role: 'accent' },
    ],
  },
  {
    name: 'dumbbell',
    category: 'objects',
    tags: ['fitness', 'gym', 'workout', 'exercise', 'weight'],
    layers: [
      { rect: [4, 5.5, 4, 13, 1.5] },
      { rect: [16, 5.5, 4, 13, 1.5] },
      { path: 'M8 12h8M2 12h2M20 12h2', role: 'line' },
    ],
  },
  {
    name: 'paw',
    category: 'objects',
    tags: ['pet', 'dog', 'cat', 'animal', 'footprint'],
    layers: [
      { ellipse: [4.5, 11, 2, 2.5] },
      { ellipse: [8.5, 6, 2, 2.5] },
      { ellipse: [15.5, 6, 2, 2.5] },
      { ellipse: [19.5, 11, 2, 2.5] },
      {
        path: 'M12 12.5c-2.5 0-6 3.5-6 6A2.5 2.5 0 0 0 8.5 21c1.2 0 2.2-.8 3.5-.8s2.3.8 3.5.8a2.5 2.5 0 0 0 2.5-2.5c0-2.5-3.5-6-6-6Z',
        role: 'accent',
      },
    ],
  },
  {
    name: 'bed',
    category: 'objects',
    tags: ['sleep', 'hotel', 'bedroom', 'rest', 'night'],
    layers: [
      { path: 'M3 11.5h16a2 2 0 0 1 2 2V17H3Z' },
      { rect: [5.5, 7, 5, 4.5, 1.5], role: 'accent' },
      { path: 'M3 4.5v16M21 17v3.5', role: 'line' },
    ],
  },
  {
    name: 'lamp',
    category: 'objects',
    tags: ['light', 'table lamp', 'lighting', 'furniture', 'interior'],
    layers: [
      { path: 'M8.5 3h7l4 8h-15Z', role: 'accent' },
      { line: [12, 11, 12, 20.5] },
      { line: [8, 20.5, 16, 20.5] },
    ],
  },
  {
    name: 'sofa',
    category: 'objects',
    tags: ['couch', 'furniture', 'living room', 'lounge', 'interior'],
    layers: [
      { path: 'M5 10V7a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7v3a2 2 0 0 0-2 2v1.5H7V12a2 2 0 0 0-2-2Z' },
      { path: 'M3 17a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5H7V12a2 2 0 0 0-4 0Z', role: 'accent' },
      { path: 'M5 19v2M19 19v2', role: 'line' },
    ],
  },
  {
    name: 'bath',
    category: 'objects',
    tags: ['bathtub', 'bathroom', 'shower', 'tub', 'wash'],
    layers: [
      { path: 'M4 12h16v2.5a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 14.5Z' },
      { line: [2.5, 12, 21.5, 12] },
      { path: 'M5.5 12V5.5a2.5 2.5 0 0 1 5 0v.5', role: 'line' },
      { path: 'M8 8.5a2.5 2.5 0 0 1 5 0Z', role: 'accent' },
      { path: 'M7.5 19l-1 2M16.5 19l1 2', role: 'line' },
    ],
  },
  {
    name: 'utensils',
    category: 'objects',
    tags: ['restaurant', 'food', 'fork', 'knife', 'dining', 'eat'],
    layers: [
      { path: 'M4 2.5V8a3 3 0 0 0 6 0V2.5', role: 'line' },
      { line: [7, 2.5, 7, 21.5] },
      { path: 'M19.5 15V2.5A4.5 4.5 0 0 0 15 7v6a2 2 0 0 0 2 2Z', role: 'accent' },
      { line: [19.5, 15, 19.5, 21.5] },
    ],
  },
  {
    name: 'chef-hat',
    category: 'objects',
    tags: ['cooking', 'chef', 'kitchen', 'recipe', 'cook'],
    layers: [
      { path: 'M6.5 16V13.61A3.75 3.75 0 0 1 7.31 6.25A4.75 4.75 0 0 1 16.69 6.25A3.75 3.75 0 0 1 17.5 13.61V16Z' },
      { rect: [6.5, 16, 11, 5, 1.5], role: 'accent' },
    ],
  },
  {
    name: 'ice-cream',
    category: 'objects',
    tags: ['dessert', 'cone', 'sweet', 'summer', 'gelato'],
    layers: [
      { path: 'M6.5 12h11l-4.6 9a1 1 0 0 1-1.8 0Z' },
      { path: 'M5.5 10.5a6.5 6.5 0 0 1 13 0A1.5 1.5 0 0 1 17 12H7a1.5 1.5 0 0 1-1.5-1.5Z', role: 'accent' },
    ],
  },
  {
    name: 'cookie',
    category: 'objects',
    tags: ['biscuit', 'snack', 'cookies', 'privacy', 'consent'],
    layers: [
      { path: 'M12 3A9 9 0 1 0 21 12A3.5 3.5 0 0 1 16.5 7.5A3.5 3.5 0 0 1 12 3Z' },
      { path: 'M8.5 9h.01M15.5 15h.01M10 16h.01M12 12h.01', role: 'cut' },
    ],
  },
  {
    name: 'beer',
    category: 'objects',
    tags: ['drink', 'pint', 'bar', 'pub', 'alcohol', 'cheers'],
    layers: [
      { path: 'M4.5 9.5h11V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2Z' },
      { path: 'M4 9.5V7A2.5 2.5 0 0 1 6.59 4.5A3.25 3.25 0 0 1 12.91 4.5A2.5 2.5 0 0 1 15.5 7V9.5Z', role: 'accent' },
      { path: 'M15.5 11.5h1.5a2.5 2.5 0 0 1 2.5 2.5v1a2.5 2.5 0 0 1-2.5 2.5h-1.5', role: 'line' },
      { path: 'M8.5 13v4.5M11.5 13v4.5', role: 'cut' },
    ],
  },
  {
    name: 'carrot',
    category: 'objects',
    tags: ['vegetable', 'food', 'healthy', 'vegan', 'garden'],
    layers: [
      { path: 'M3 21s9.3-3.3 12-6a4.24 4.24 0 0 0-6-6C6.3 11.7 3 21 3 21Z' },
      {
        path: 'M15 9s1.5-2 3.5-2 3.5 2 3.5 2-1.5 2-3.5 2S15 9 15 9ZM15 9s-2-1.5-2-3.5S15 2 15 2s2 1.5 2 3.5S15 9 15 9Z',
        role: 'accent',
      },
      { path: 'M8.5 14 7 12.5M13 15.5 11.5 14', role: 'cut' },
    ],
  },
  {
    name: 'fish',
    category: 'objects',
    tags: ['seafood', 'animal', 'aquarium', 'pet', 'food'],
    layers: [
      { path: 'M7 12c1.6-3.8 5-6.5 8.5-6.5s5.4 2.6 6 6.5c-.6 3.9-2.5 6.5-6 6.5S8.6 15.8 7 12Z' },
      { path: 'M7 12 2.5 7.5v9Z', role: 'accent' },
      { path: 'M17.5 10.5h.01M12.5 9a5 5 0 0 0 0 6', role: 'cut' },
    ],
  },
  {
    name: 'bone',
    category: 'objects',
    tags: ['dog', 'pet', 'treat', 'skeleton', 'chew'],
    layers: [
      { path: 'M8.24 13.5L13.5 8.24A2.6 2.6 0 1 1 17.4 6.6A2.6 2.6 0 1 1 15.76 10.5L10.5 15.76A2.6 2.6 0 1 1 6.6 17.4A2.6 2.6 0 1 1 8.24 13.5Z' },
    ],
  },
  {
    name: 'footprints',
    category: 'objects',
    tags: ['steps', 'walk', 'trail', 'track', 'feet'],
    layers: [
      { path: 'M4.5 16v-2.4C4.5 11.5 3.5 10.5 3.5 8c0-2.7 1.5-5.5 4-5.5 1.9 0 2.5 1.8 2.5 3.5 0 3.1-1.5 5.2-1.5 8.2V16a2 2 0 1 1-4 0Z' },
      { path: 'M19.5 19.5v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-5.5-4-5.5-1.9 0-2.5 1.8-2.5 3.5 0 3.1 1.5 5.2 1.5 8.2v1.8a2 2 0 1 0 4 0Z' },
      { path: 'M4.5 13.5h4M15.5 17h4', role: 'cut' },
    ],
  },
  {
    name: 'balloon',
    category: 'objects',
    tags: ['party', 'birthday', 'celebration', 'festive', 'event'],
    layers: [
      { path: 'M12 15.5c-3.6 0-6.5-3.3-6.5-7a6.5 6.5 0 0 1 13 0c0 3.7-2.9 7-6.5 7Z' },
      { path: 'M12 15.5l1 1.75h-2Z' },
      { path: 'M12 17.25c-1.75 1.5 1.25 2.5-.5 4.25', role: 'line' },
      { path: 'M8.5 8.5a3.5 3.5 0 0 1 3.5-3.5', role: 'cut' },
    ],
  },
  {
    name: 'candle',
    category: 'objects',
    tags: ['light', 'flame', 'birthday', 'relax', 'spa'],
    layers: [
      { rect: [8.5, 11.5, 7, 10, 2] },
      { line: [12, 8, 12, 11.5] },
      { path: 'M12 2c1.4 1.7 2.1 2.8 2.1 3.9a2.1 2.1 0 0 1-4.2 0C9.9 4.8 10.6 3.7 12 2Z', role: 'accent' },
    ],
  },
]
