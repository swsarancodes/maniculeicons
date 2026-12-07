import type { IconDef, Layer } from '../types'

/** Shared document silhouette: 15 × 18 page with a folded top-right corner. */
const PAGE = 'M4.5 5.5A2.5 2.5 0 0 1 7 3h7.5l5 5v10.5a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5Z'
const FOLD = 'M14.5 3v3.5A1.5 1.5 0 0 0 16 8h3.5Z'
const page = (...details: Layer[]): Layer[] => [{ path: PAGE }, { path: FOLD, role: 'accent' }, ...details]

/** Same outline as `folder` in interface.ts. */
const FOLDER =
  'M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.6.8l1.1 1.4a2 2 0 0 0 1.6.8h5.1A2.5 2.5 0 0 1 21 10.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z'

export const filesIcons: IconDef[] = [
  {
    name: 'file',
    category: 'files',
    tags: ['document', 'page', 'paper', 'blank'],
    layers: page(),
  },
  {
    name: 'file-text',
    category: 'files',
    tags: ['document', 'text', 'page', 'notes', 'report'],
    layers: page(
      { line: [8.5, 9, 10, 9], role: 'cut' },
      { line: [8.5, 12.5, 15.5, 12.5], role: 'cut' },
      { line: [8.5, 16, 15.5, 16], role: 'cut' },
    ),
  },
  {
    name: 'file-plus',
    category: 'files',
    tags: ['new file', 'add', 'create', 'document'],
    layers: page({ line: [12, 11.5, 12, 17.5], role: 'cut' }, { line: [9, 14.5, 15, 14.5], role: 'cut' }),
  },
  {
    name: 'file-check',
    category: 'files',
    tags: ['approved', 'done', 'verified', 'document', 'complete'],
    layers: page({ poly: '8.8 14.6 11 16.8 15.2 12.4', role: 'cut' }),
  },
  {
    name: 'file-code',
    category: 'files',
    tags: ['source', 'script', 'programming', 'developer', 'html'],
    layers: page(
      { poly: '10 11.5 7.8 14 10 16.5', role: 'cut' },
      { poly: '14 11.5 16.2 14 14 16.5', role: 'cut' },
    ),
  },
  {
    name: 'folder-open',
    category: 'files',
    tags: ['directory', 'open', 'browse', 'explore'],
    layers: [
      {
        path: 'M5.5 21A2.5 2.5 0 0 1 3 18.5V7.5A2.5 2.5 0 0 1 5.5 5h3.6a2 2 0 0 1 1.6.8l1.1 1.4a2 2 0 0 0 1.6.8h4.6a2 2 0 0 1 2 2v1.5H9.5a2 2 0 0 0-1.9 1.4Z',
      },
      {
        path: 'M7.6 12.9a2 2 0 0 1 1.9-1.4h11a1.5 1.5 0 0 1 1.45 1.9l-1.5 5.7A2.5 2.5 0 0 1 18 21H5.5Z',
        role: 'accent',
      },
    ],
  },
  {
    name: 'folder-plus',
    category: 'files',
    tags: ['new folder', 'add', 'create', 'directory'],
    layers: [
      { path: FOLDER },
      { line: [12, 11.5, 12, 17.5], role: 'cut' },
      { line: [9, 14.5, 15, 14.5], role: 'cut' },
    ],
  },
  {
    name: 'archive',
    category: 'files',
    tags: ['box', 'storage', 'backup', 'store'],
    layers: [
      { path: 'M4.5 8.5h15v10a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5Z' },
      { rect: [3, 3.5, 18, 5, 1.5], role: 'accent' },
      { line: [10, 13, 14, 13], role: 'cut' },
    ],
  },
  {
    name: 'paperclip',
    category: 'files',
    tags: ['attachment', 'attach', 'clip', 'file'],
    layers: [
      {
        path: 'M15.5 7.5 8.6 14.4a1.8 1.8 0 0 0 2.55 2.55L18.1 10a3.9 3.9 0 0 0-5.5-5.5L5.6 11.5a6 6 0 0 0 8.5 8.5l6.4-6.4',
        role: 'line',
      },
    ],
  },
  {
    name: 'book',
    category: 'files',
    tags: ['read', 'library', 'guide', 'manual', 'docs'],
    layers: [
      { path: 'M4.5 18.75V5.5A2.5 2.5 0 0 1 7 3h12.5v13.5H6.75a2.25 2.25 0 0 0-2.25 2.25Z' },
      { path: 'M19.5 16.5V21H6.75a2.25 2.25 0 0 1 0-4.5', role: 'line' },
      { rect: [9, 6.5, 6, 3.5, 1], role: 'accent' },
    ],
  },
  {
    name: 'book-open',
    category: 'files',
    tags: ['read', 'reading', 'library', 'docs', 'learn'],
    layers: [
      { path: 'M12 6.5C9.6 4.9 6 4.5 3 5.5v13c3-1 6.6-.6 9 1 2.4-1.6 6-2 9-1v-13c-3-1-6.6-.6-9 1Z' },
      { line: [12, 6.5, 12, 19.5], role: 'cut' },
    ],
  },
  {
    name: 'notebook',
    category: 'files',
    tags: ['journal', 'notes', 'diary', 'notepad', 'spiral'],
    layers: [
      { rect: [5.5, 3, 14, 18, 2.5] },
      { rect: [10.5, 7, 5.5, 3.5, 1], role: 'accent' },
      { line: [3, 7.5, 7, 7.5] },
      { line: [3, 12, 7, 12] },
      { line: [3, 16.5, 7, 16.5] },
    ],
  },
  {
    name: 'clipboard-list',
    category: 'files',
    tags: ['checklist', 'tasks', 'todo', 'list', 'plan'],
    layers: [
      {
        path: 'M8.5 4.5h-2a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-13a2 2 0 0 0-2-2h-2v1a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1Z',
      },
      { rect: [8.5, 2.5, 7, 4, 1], role: 'accent' },
      { line: [8.5, 11.5, 8.5, 11.5], role: 'cut' },
      { line: [11.5, 11.5, 15.5, 11.5], role: 'cut' },
      { line: [8.5, 15.5, 8.5, 15.5], role: 'cut' },
      { line: [11.5, 15.5, 15.5, 15.5], role: 'cut' },
    ],
  },
  {
    name: 'printer',
    category: 'files',
    tags: ['print', 'printing', 'paper', 'office', 'output'],
    layers: [
      { path: 'M7 8V4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V8', role: 'line' },
      {
        path: 'M7 17.5H5.5A2.5 2.5 0 0 1 3 15v-4.5A2.5 2.5 0 0 1 5.5 8h13a2.5 2.5 0 0 1 2.5 2.5V15a2.5 2.5 0 0 1-2.5 2.5H17v-2a1.5 1.5 0 0 0-1.5-1.5h-7A1.5 1.5 0 0 0 7 15.5Z',
      },
      { path: 'M7 15.5A1.5 1.5 0 0 1 8.5 14h7a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 15.5 21h-7A1.5 1.5 0 0 1 7 19.5Z', role: 'accent' },
    ],
  },
  {
    name: 'save',
    category: 'files',
    tags: ['floppy', 'disk', 'store', 'keep'],
    layers: [
      {
        path: 'M3.5 6A2.5 2.5 0 0 1 6 3.5h9.9a2 2 0 0 1 1.4.6l2.6 2.6a2 2 0 0 1 .6 1.4V18a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18Z',
      },
      { path: 'M8 3.5V7a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V3.5', role: 'cut' },
      { path: 'M7 20.5V15a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 17 15v5.5Z', role: 'accent' },
    ],
  },
  {
    name: 'newspaper',
    category: 'files',
    tags: ['news', 'article', 'press', 'journal', 'blog'],
    layers: [
      { path: 'M6 5.5A2.5 2.5 0 0 1 8.5 3h10A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5H4a2 2 0 0 0 2-2Z' },
      { path: 'M4 21a1.5 1.5 0 0 1-1.5-1.5V11A1.5 1.5 0 0 1 4 9.5h2', role: 'line' },
      { rect: [9.5, 6.5, 8, 4, 1], role: 'accent' },
      { line: [9.5, 14.5, 17.5, 14.5], role: 'cut' },
      { line: [9.5, 18, 15, 18], role: 'cut' },
    ],
  },
  {
    name: 'sticky-note',
    category: 'files',
    tags: ['note', 'memo', 'post-it', 'reminder'],
    layers: [
      { path: 'M3.5 6A2.5 2.5 0 0 1 6 3.5h12A2.5 2.5 0 0 1 20.5 6v8.5l-6 6H6A2.5 2.5 0 0 1 3.5 18Z' },
      { path: 'M20.5 14.5H16a1.5 1.5 0 0 0-1.5 1.5v4.5Z', role: 'accent' },
    ],
  },
]
