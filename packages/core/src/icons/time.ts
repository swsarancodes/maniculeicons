import type { IconDef, Layer } from '../types'

/** The `calendar` frame from interface.ts: body, header rule and the two rings. */
const CALENDAR: Layer[] = [
  { rect: [3.5, 5, 17, 16, 2.5] },
  { line: [3.5, 10, 20.5, 10], role: 'cut' },
  { line: [8, 3, 8, 6.5] },
  { line: [16, 3, 16, 6.5] },
]

/** A round dot punched out of a filled base. */
const dot = (x: number, y: number): Layer => ({ line: [x, y, x, y], role: 'cut' })

/**
 * The calendar body with its bottom-right corner given over to a round badge
 * (centre 17 17.5, r 4.5): the outline closes along the badge's circle.
 */
const CALENDAR_BADGED: Layer[] = [
  { path: 'M6 5h12a2.5 2.5 0 0 1 2.5 2.5v7.17A4.5 4.5 0 1 0 14.17 21H6a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 6 5Z' },
  ...CALENDAR.slice(1),
]

/** The slash every "-off" icon shares: a closed, zero-area stroke that cuts its own gap in solid. */
const SLASH: Layer = { path: 'M3 3 21 21Z', role: 'accent' }

export const timeIcons: IconDef[] = [
  {
    name: 'clock',
    category: 'time',
    tags: ['time', 'hour', 'watch', 'schedule', 'pending'],
    layers: [{ circle: [12, 12, 9] }, { poly: '12 7 12 12 15.5 14', role: 'cut' }],
  },
  {
    name: 'alarm-clock',
    category: 'time',
    tags: ['alarm', 'wake up', 'reminder', 'morning', 'alert'],
    layers: [
      { circle: [12, 13.5, 7] },
      { poly: '12 10 12 13.5 14.5 15', role: 'cut' },
      { path: 'M2.5 9A5 5 0 0 1 9 2.5Z', role: 'accent' },
      { path: 'M15 2.5A5 5 0 0 1 21.5 9Z', role: 'accent' },
      { line: [7.05, 18.45, 5.25, 20.25] },
      { line: [16.95, 18.45, 18.75, 20.25] },
    ],
  },
  {
    name: 'hourglass',
    category: 'time',
    tags: ['time', 'wait', 'loading', 'sand', 'timer'],
    layers: [
      { path: 'M7 3.5h10v2c0 3.5-5 6.5-5 6.5s5 3 5 6.5v2H7v-2c0-3.5 5-6.5 5-6.5S7 9 7 5.5Z' },
      { path: 'M9.75 18Q12 15 14.25 18Z', role: 'accent' },
      { line: [5, 3.5, 19, 3.5] },
      { line: [5, 20.5, 19, 20.5] },
    ],
  },
  {
    name: 'timer',
    category: 'time',
    tags: ['countdown', 'time', 'duration', 'cooking', 'limit'],
    layers: [
      { circle: [12, 13.5, 7.5] },
      { path: 'M12 13.5V9a4.5 4.5 0 0 1 3.9 6.75Z', role: 'accent' },
      { line: [10, 2.5, 14, 2.5] },
      { line: [12, 2.5, 12, 6] },
    ],
  },
  {
    name: 'history',
    category: 'time',
    tags: ['recent', 'past', 'undo', 'log', 'restore', 'time'],
    layers: [
      { circle: [12, 12, 5.5] },
      { poly: '12 9 12 12 14 13.5', role: 'cut' },
      { path: 'M3 12a9 9 0 1 0 2.64-6.36L3 8.3', role: 'line' },
      { poly: '3 3.5 3 8.3 7.8 8.3' },
    ],
  },
  {
    name: 'stopwatch',
    category: 'time',
    tags: ['timer', 'lap', 'speed', 'sport', 'chronometer'],
    layers: [
      { circle: [12, 13.5, 7.5] },
      { line: [12, 13.5, 12, 9.5], role: 'cut' },
      { line: [10, 2.5, 14, 2.5] },
      { line: [12, 2.5, 12, 6] },
      { line: [17.8, 7.7, 19.5, 6] },
    ],
  },
  {
    name: 'calendar-check',
    category: 'time',
    tags: ['date', 'event', 'scheduled', 'booked', 'done'],
    layers: [...CALENDAR, { poly: '8.75 15.5 11 17.75 15.25 13.5', role: 'cut' }],
  },
  {
    name: 'calendar-plus',
    category: 'time',
    tags: ['add event', 'new date', 'schedule', 'booking', 'create'],
    layers: [...CALENDAR, { line: [12, 13, 12, 18], role: 'cut' }, { line: [9.5, 15.5, 14.5, 15.5], role: 'cut' }],
  },
  {
    name: 'calendar-days',
    category: 'time',
    tags: ['date', 'month', 'schedule', 'agenda', 'planner'],
    layers: [
      ...CALENDAR,
      dot(8, 13.5),
      dot(12, 13.5),
      dot(16, 13.5),
      dot(8, 17.5),
      dot(12, 17.5),
      { rect: [15, 16.5, 2, 2, 0.75], role: 'accent' },
    ],
  },
  {
    name: 'calendar-x',
    category: 'time',
    tags: ['cancel event', 'remove date', 'unavailable', 'declined', 'busy'],
    layers: [...CALENDAR, { line: [9.75, 13.25, 14.25, 17.75], role: 'cut' }, { line: [14.25, 13.25, 9.75, 17.75], role: 'cut' }],
  },
  {
    name: 'calendar-clock',
    category: 'time',
    tags: ['schedule', 'appointment', 'deadline', 'reminder', 'time'],
    layers: [
      ...CALENDAR_BADGED,
      { circle: [17, 17.5, 4.5], role: 'accent' },
      { poly: '17 15.5 17 17.5 18.5 18.5', role: 'cut' },
    ],
  },
  {
    name: 'calendar-range',
    category: 'time',
    tags: ['date range', 'period', 'duration', 'booking', 'span'],
    layers: [
      ...CALENDAR,
      dot(8, 13.5),
      { line: [12, 13.5, 16, 13.5], role: 'cut' },
      { line: [8, 17.5, 12, 17.5], role: 'cut' },
      dot(16, 17.5),
    ],
  },
  {
    name: 'calendar-heart',
    category: 'time',
    tags: ['anniversary', 'date night', 'wedding', 'valentine', 'favorite'],
    layers: [
      ...CALENDAR,
      {
        path: 'M12 18.5S8.85 16.72 8.85 14.58A1.68 1.68 0 0 1 10.53 12.9c.63 0 1.16.32 1.47.84.32-.53.84-.84 1.47-.84a1.68 1.68 0 0 1 1.68 1.68c0 2.14-3.15 3.92-3.15 3.92Z',
        role: 'accent',
      },
    ],
  },
  {
    name: 'calendar-minus',
    category: 'time',
    tags: ['remove event', 'delete date', 'cancel', 'subtract'],
    layers: [...CALENDAR, { line: [9.5, 15.5, 14.5, 15.5], role: 'cut' }],
  },
  {
    name: 'clock-alert',
    category: 'time',
    tags: ['overdue', 'late', 'deadline', 'warning', 'expired'],
    layers: [
      { circle: [10, 12, 8] },
      { poly: '10 7.5 10 12 13 13.75', role: 'cut' },
      { path: 'M21 7 21 14Z', role: 'accent' },
      { path: 'M21 17.5 21 17.51Z', role: 'accent' },
    ],
  },
  {
    name: 'alarm-clock-off',
    category: 'time',
    tags: ['alarm off', 'snooze', 'silent', 'disabled', 'no alarm'],
    layers: [
      // The slash takes the place of the left bell and the right leg, which it would run along.
      { circle: [12, 13.5, 7] },
      { path: 'M15 2.5A5 5 0 0 1 21.5 9Z', role: 'accent' },
      { line: [7.05, 18.45, 5.25, 20.25] },
      SLASH,
    ],
  },
  {
    name: 'timer-off',
    category: 'time',
    tags: ['stop', 'countdown off', 'disabled', 'cancel', 'paused'],
    layers: [
      { circle: [12, 13.5, 7.5] },
      { line: [10, 2.5, 14, 2.5] },
      { line: [12, 2.5, 12, 6] },
      SLASH,
    ],
  },
]
