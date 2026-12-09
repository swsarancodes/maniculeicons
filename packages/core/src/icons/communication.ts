import type { IconDef, Layer } from '../types'

/** Classic handset, earpiece top-left, mouthpiece bottom-right. */
const HANDSET =
  'M5.5 3h2.6a1.5 1.5 0 0 1 1.4 1l1 3.2a1.5 1.5 0 0 1-.4 1.5L8.6 10.2a12 12 0 0 0 5.2 5.2l1.5-1.5a1.5 1.5 0 0 1 1.5-.4l3.2 1a1.5 1.5 0 0 1 1 1.4v2.6a2.5 2.5 0 0 1-2.5 2.5C10.6 21 3 13.4 3 5.5A2.5 2.5 0 0 1 5.5 3Z'

/** Same body as `message-circle`. */
const BUBBLE = 'M7.5 19.8A9 9 0 1 0 4.2 16.5L3 21Z'

const r2 = (n: number) => Math.round(n * 100) / 100

/** The `mail` envelope (18 × 14, r 2.5) with a round bite out of its bottom-right
 *  corner, leaving room for a badge centred at (cx, cy). */
function envelopeBitten(cx: number, cy: number, R: number): string {
  const yR = r2(cy - Math.sqrt(R * R - (21 - cx) ** 2))
  const xB = r2(cx - Math.sqrt(R * R - (19 - cy) ** 2))
  return `M${xB} 19H5.5A2.5 2.5 0 0 1 3 16.5v-9A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5V${yR}A${R} ${R} 0 0 0 ${xB} 19Z`
}
/** Envelope + flap, bitten at the corner around a symbol centred on (18, 18).
 *  The symbol is drawn as plain lines, like the `user-plus` family. */
const mailBadge = (...symbol: Layer[]): Layer[] => [
  { path: envelopeBitten(18, 18, 6.25) },
  { poly: '3.5 7.5 12 13 20.5 7.5', role: 'cut' },
  ...symbol,
]

/** The interface `heart`, scaled by `s` about its own centre and moved to (cx, cy). */
function heartPath(cx: number, cy: number, s: number): string {
  const X = (x: number) => r2(cx + (x - 12) * s)
  const Y = (y: number) => r2(cy + (y - 12.5) * s)
  const D = (d: number) => r2(d * s)
  return (
    `M${X(12)} ${Y(20.5)}S${X(3)} ${Y(15.4)} ${X(3)} ${Y(9.3)}A${D(4.8)} ${D(4.8)} 0 0 1 ${X(7.8)} ${Y(4.5)}` +
    `c${D(1.8)} 0 ${D(3.3)} ${D(0.9)} ${D(4.2)} ${D(2.4)}${D(0.9)}-${D(1.5)} ${D(2.4)}-${D(2.4)} ${D(4.2)}-${D(2.4)}` +
    `A${D(4.8)} ${D(4.8)} 0 0 1 ${X(21)} ${Y(9.3)}c0 ${D(6.1)}-${D(9)} ${D(11.2)}-${D(9)} ${D(11.2)}Z`
  )
}

export const communicationIcons: IconDef[] = [
  {
    name: 'message-circle',
    category: 'communication',
    tags: ['chat', 'comment', 'bubble', 'conversation', 'talk'],
    layers: [{ path: 'M7.5 19.8A9 9 0 1 0 4.2 16.5L3 21Z' }],
  },
  {
    name: 'message-square',
    category: 'communication',
    tags: ['chat', 'comment', 'bubble', 'conversation', 'sms'],
    layers: [
      { path: 'M3 6a2.5 2.5 0 0 1 2.5-2.5h13A2.5 2.5 0 0 1 21 6v9a2.5 2.5 0 0 1-2.5 2.5H7.5L3 21Z' },
      { line: [7.5, 8.5, 16.5, 8.5], role: 'cut' },
      { line: [7.5, 12.5, 13, 12.5], role: 'cut' },
    ],
  },
  {
    name: 'messages',
    category: 'communication',
    tags: ['chat', 'conversation', 'discussion', 'thread', 'reply'],
    layers: [
      {
        path: 'M15 9h3.5A2.5 2.5 0 0 1 21 11.5V21l-3.5-3H11.5A2.5 2.5 0 0 1 9 15.5V13h3.5A2.5 2.5 0 0 0 15 10.5Z',
      },
      { path: 'M3 6a2.5 2.5 0 0 1 2.5-2.5h7A2.5 2.5 0 0 1 15 6v4.5A2.5 2.5 0 0 1 12.5 13H7l-4 3.5Z', role: 'accent' },
    ],
  },
  {
    name: 'send',
    category: 'communication',
    tags: ['paper plane', 'submit', 'message', 'deliver', 'dm'],
    layers: [{ path: 'M20.5 3.5 3 10l7 4 4 7Z' }, { line: [10, 14, 14.5, 9.5], role: 'cut' }],
  },
  {
    name: 'phone',
    category: 'communication',
    tags: ['call', 'telephone', 'contact', 'handset'],
    layers: [{ path: HANDSET }],
  },
  {
    name: 'phone-call',
    category: 'communication',
    tags: ['calling', 'ringing', 'telephone', 'incoming'],
    layers: [
      { path: HANDSET },
      { path: 'M14.5 3a6.5 6.5 0 0 1 6.5 6.5', role: 'line' },
      { path: 'M14.5 6.5a3 3 0 0 1 3 3', role: 'line' },
    ],
  },
  {
    name: 'phone-off',
    category: 'communication',
    tags: ['hang up', 'end call', 'mute', 'disconnect', 'decline'],
    layers: [{ path: HANDSET }, { path: 'M21 3 3 21Z', role: 'accent' }],
  },
  {
    name: 'inbox',
    category: 'communication',
    tags: ['tray', 'mail', 'received', 'messages'],
    layers: [
      {
        path: 'M3 13.5 5.6 5.8A2.5 2.5 0 0 1 8 4h8a2.5 2.5 0 0 1 2.4 1.8L21 13.5h-4.4a1 1 0 0 0-.9.6l-.8 1.8a1 1 0 0 1-.9.6h-3.6a1 1 0 0 1-.9-.6l-.8-1.8a1 1 0 0 0-.9-.6Z',
      },
      {
        path: 'M3 13.5h4.4a1 1 0 0 1 .9.6l.8 1.8a1 1 0 0 0 .9.6h3.6a1 1 0 0 0 .9-.6l.8-1.8a1 1 0 0 1 .9-.6H21v5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z',
        role: 'accent',
      },
    ],
  },
  {
    name: 'at-sign',
    category: 'communication',
    tags: ['email', 'mention', 'address', 'at'],
    layers: [
      { circle: [12, 12, 3.5], role: 'accent' },
      { path: 'M15.5 8.5v4.25a2.75 2.75 0 0 0 5.5 0V12a9 9 0 1 0-3.6 7.2', role: 'line' },
    ],
  },
  {
    name: 'megaphone',
    category: 'communication',
    tags: ['announcement', 'broadcast', 'marketing', 'loudspeaker', 'promote'],
    layers: [
      { path: 'M8 8l8-4.2a1 1 0 0 1 1.5.9v14.6a1 1 0 0 1-1.5.9L8 16Z' },
      { rect: [3, 8, 5, 8, 1.5], role: 'accent' },
      { path: 'M5.5 16v3.5a1.5 1.5 0 0 0 3 0V16.5', role: 'line' },
      { path: 'M20 9a3.5 3.5 0 0 1 0 6', role: 'line' },
    ],
  },
  {
    name: 'mail-open',
    category: 'communication',
    tags: ['email', 'read', 'envelope', 'opened'],
    layers: [
      {
        path: 'M3 10.6a2 2 0 0 1 .9-1.7l7-4.5a2 2 0 0 1 2.2 0l7 4.5a2 2 0 0 1 .9 1.7v7.9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z',
      },
      { poly: '3.5 10.5 12 15.5 20.5 10.5', role: 'cut' },
    ],
  },
  {
    name: 'video-call',
    category: 'communication',
    tags: ['facetime', 'meeting', 'conference', 'webcam', 'zoom'],
    layers: [
      { rect: [2.5, 6, 13, 12, 2.5] },
      { path: 'M15.5 10 20 7.4a.7.7 0 0 1 1 .6v8a.7.7 0 0 1-1 .6L15.5 14Z', role: 'accent' },
      { circle: [9, 10.5, 1.25], role: 'cut' },
      { path: 'M5.5 18a3.5 3.5 0 0 1 7 0', role: 'cut' },
    ],
  },
  {
    name: 'reply',
    category: 'communication',
    tags: ['respond', 'answer', 'back', 'return'],
    layers: [{ poly: '9.5 4.5 4 10 9.5 15.5' }, { path: 'M4 10h9.5a6.5 6.5 0 0 1 6.5 6.5V19', role: 'line' }],
  },
  {
    name: 'rss',
    category: 'communication',
    tags: ['feed', 'subscribe', 'news', 'blog', 'podcast'],
    layers: [
      { circle: [5.5, 18.5, 1.75], role: 'accent' },
      { path: 'M4 11a9 9 0 0 1 9 9', role: 'line' },
      { path: 'M4 4a16 16 0 0 1 16 16', role: 'line' },
    ],
  },
  {
    name: 'hash',
    category: 'communication',
    tags: ['hashtag', 'channel', 'tag', 'number', 'pound'],
    layers: [
      { line: [4, 9, 20, 9] },
      { line: [4, 15, 20, 15] },
      { line: [10.5, 3.5, 8.5, 20.5] },
      { line: [15.5, 3.5, 13.5, 20.5] },
    ],
  },
  // ── Communication: variants ────────────────────────────────────────
  {
    name: 'message-plus',
    category: 'communication',
    tags: ['new message', 'add comment', 'compose', 'chat', 'reply'],
    layers: [{ path: BUBBLE }, { line: [12, 8, 12, 16], role: 'cut' }, { line: [8, 12, 16, 12], role: 'cut' }],
  },
  {
    name: 'message-x',
    category: 'communication',
    tags: ['delete message', 'remove comment', 'close chat', 'dismiss'],
    layers: [{ path: BUBBLE }, { line: [9, 9, 15, 15], role: 'cut' }, { line: [15, 9, 9, 15], role: 'cut' }],
  },
  {
    name: 'message-heart',
    category: 'communication',
    tags: ['love', 'like', 'reaction', 'chat', 'dating'],
    layers: [{ path: BUBBLE }, { path: heartPath(12, 12, 0.5), role: 'accent' }],
  },
  {
    name: 'mail-plus',
    category: 'communication',
    tags: ['new email', 'compose', 'add', 'envelope', 'write'],
    layers: mailBadge({ line: [18, 15.5, 18, 20.5] }, { line: [15.5, 18, 20.5, 18] }),
  },
  {
    name: 'mail-check',
    category: 'communication',
    tags: ['email sent', 'read', 'verified', 'envelope', 'delivered'],
    layers: mailBadge({ poly: '15.75 18.25 17.5 20 20.75 16.5' }),
  },
  {
    name: 'mail-x',
    category: 'communication',
    tags: ['email failed', 'delete', 'unsubscribe', 'envelope', 'bounce'],
    layers: mailBadge({ line: [16, 16, 20, 20] }, { line: [20, 16, 16, 20] }),
  },
  {
    name: 'send-horizontal',
    category: 'communication',
    tags: ['paper plane', 'submit', 'message', 'deliver', 'arrow'],
    layers: [{ path: 'M21 12 3.5 4 7 12l-3.5 8Z' }, { line: [7, 12, 12.5, 12], role: 'cut' }],
  },
  {
    name: 'voicemail',
    category: 'communication',
    tags: ['answering machine', 'message', 'tape', 'recording', 'call'],
    layers: [{ circle: [6.5, 12, 4] }, { circle: [17.5, 12, 4] }, { line: [6.5, 16, 17.5, 16] }],
  },
  {
    name: 'phone-incoming',
    category: 'communication',
    tags: ['call', 'received', 'inbound', 'telephone', 'answer'],
    layers: [{ path: HANDSET }, { line: [20.5, 3.5, 15, 9] }, { poly: '15 4.5 15 9 19.5 9' }],
  },
  {
    name: 'phone-outgoing',
    category: 'communication',
    tags: ['call', 'dial', 'outbound', 'telephone', 'calling'],
    layers: [{ path: HANDSET }, { line: [15, 9, 20.5, 3.5] }, { poly: '16 3.5 20.5 3.5 20.5 8' }],
  },
  {
    name: 'phone-missed',
    category: 'communication',
    tags: ['call', 'missed call', 'unanswered', 'telephone', 'declined'],
    layers: [{ path: HANDSET }, { line: [15, 3.5, 20.5, 9] }, { line: [20.5, 3.5, 15, 9] }],
  },
  {
    name: 'mailbox',
    category: 'communication',
    tags: ['post', 'letterbox', 'mail', 'delivery', 'inbox'],
    layers: [
      { path: 'M7.5 5h10A3.5 3.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5H12V9.5A4.5 4.5 0 0 0 7.5 5Z' },
      { path: 'M3 9.5a4.5 4.5 0 0 1 9 0V19H4.5A1.5 1.5 0 0 1 3 17.5Z', role: 'accent' },
      { poly: '15 13 15 8.5 17.5 8.5', role: 'cut' },
    ],
  },
]
