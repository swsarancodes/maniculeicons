import type { IconDef } from '../types'

const r2 = (n: number) => Math.round(n * 100) / 100

/**
 * The visible part of a back circle (bx, by, br) that sits behind a front circle
 * (fx, fy, fr): the back circle minus the front one grown by `clear`.
 */
function crescent(bx: number, by: number, br: number, fx: number, fy: number, fr: number, clear: number) {
  const R = fr + clear
  const d = Math.hypot(fx - bx, fy - by)
  const a = (br * br - R * R + d * d) / (2 * d)
  const h = Math.sqrt(br * br - a * a)
  const ux = (fx - bx) / d
  const uy = (fy - by) / d
  const px = bx + a * ux
  const py = by + a * uy
  const p1 = [r2(px - h * uy), r2(py + h * ux)]
  const p2 = [r2(px + h * uy), r2(py - h * ux)]
  return `M${p1[0]} ${p1[1]}A${br} ${br} 0 1 1 ${p2[0]} ${p2[1]}A${R} ${R} 0 0 0 ${p1[0]} ${p1[1]}Z`
}

/** A badge with `n` rounded bumps between radius `ri` (valleys) and `ro` (tips). */
function badge(cx: number, cy: number, ro: number, ri: number, n: number) {
  const pt = (r: number, deg: number) => {
    const a = (deg * Math.PI) / 180
    return `${r2(cx + r * Math.sin(a))} ${r2(cy - r * Math.cos(a))}`
  }
  const step = 360 / n
  let d = `M${pt(ri, -step / 2)}`
  for (let i = 0; i < n; i++) {
    const c = i * step
    d += `C${pt(ro, c - step * 0.32)} ${pt(ro, c + step * 0.32)} ${pt(ri, c + step / 2)}`
  }
  return d + 'Z'
}

export const commerceIcons: IconDef[] = [
  {
    name: 'shopping-bag',
    category: 'commerce',
    tags: ['shop', 'purchase', 'store', 'buy', 'tote'],
    layers: [
      { path: 'M5 7.5h14l.9 11.3a2 2 0 0 1-2 2.2H6.1a2 2 0 0 1-2-2.2Z' },
      { path: 'M8.5 7.5V7a3.5 3.5 0 0 1 7 0v.5', role: 'line' },
      { path: 'M9 11a3 3 0 0 0 6 0', role: 'cut' },
    ],
  },
  {
    name: 'shopping-cart',
    category: 'commerce',
    tags: ['cart', 'checkout', 'buy', 'trolley', 'shop'],
    layers: [
      { path: 'M6 6.5h14.5l-1.6 6.9a2 2 0 0 1-2 1.6H7.8Z' },
      { path: 'M2.5 3h1.7a1 1 0 0 1 1 .8l2.2 11.4a1.5 1.5 0 0 0 1.5 1.3H19', role: 'line' },
      { circle: [9, 20, 1.5], role: 'accent' },
      { circle: [17.5, 20, 1.5], role: 'accent' },
    ],
  },
  {
    name: 'credit-card',
    category: 'commerce',
    tags: ['payment', 'card', 'debit', 'checkout', 'bank'],
    layers: [
      { rect: [2.5, 5, 19, 14, 2.5] },
      { line: [2.5, 9.5, 21.5, 9.5], role: 'cut' },
      { line: [6.5, 14.5, 9.5, 14.5], role: 'cut' },
    ],
  },
  {
    name: 'wallet',
    category: 'commerce',
    tags: ['money', 'payment', 'purse', 'finance', 'cash'],
    layers: [
      { rect: [2.5, 6, 19, 14, 2.5] },
      { rect: [15, 10.5, 6.5, 5, 1.5], role: 'accent' },
      { path: 'M5 6l10.3-2.7a1.5 1.5 0 0 1 1.9 1.4V6', role: 'line' },
    ],
  },
  {
    name: 'gift',
    category: 'commerce',
    tags: ['present', 'reward', 'birthday', 'surprise', 'box'],
    layers: [
      { path: 'M4.5 11.5h15V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Z' },
      { rect: [3, 7.5, 18, 4, 1.5], role: 'accent' },
      { line: [12, 7.5, 12, 21], role: 'cut' },
      {
        path: 'M12 7.5C11 5 9.5 3.5 8 3.5a2 2 0 0 0 0 4M12 7.5c1-2.5 2.5-4 4-4a2 2 0 0 1 0 4',
        role: 'line',
      },
    ],
  },
  {
    name: 'tag',
    category: 'commerce',
    tags: ['price', 'label', 'sale', 'discount'],
    layers: [
      {
        path: 'M3 4.5v6.3a2 2 0 0 0 .6 1.4l8.2 8.2a2 2 0 0 0 2.8 0l5.8-5.8a2 2 0 0 0 0-2.8L12.2 3.6a2 2 0 0 0-1.4-.6H4.5A1.5 1.5 0 0 0 3 4.5Z',
      },
      { circle: [7.5, 7.5, 1.5], role: 'accent' },
    ],
  },
  {
    name: 'receipt',
    category: 'commerce',
    tags: ['bill', 'invoice', 'purchase', 'order', 'transaction'],
    layers: [
      { path: 'M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v17l-2.33-1.5L14.33 21 12 19.5 9.67 21l-2.34-1.5L5 21Z' },
      { path: 'M8.5 6.5h7M8.5 10h7M8.5 13.5h4', role: 'cut' },
    ],
  },
  {
    name: 'store',
    category: 'commerce',
    tags: ['shop', 'market', 'storefront', 'retail', 'business'],
    layers: [
      { path: 'M4.6 4.2A2 2 0 0 1 6.5 3h11a2 2 0 0 1 1.9 1.2L21 8.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z' },
      { path: 'M4.5 14h15v5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Z' },
      { path: 'M10 21v-2.5a2 2 0 0 1 4 0V21Z', role: 'accent' },
    ],
  },
  {
    name: 'coins',
    category: 'commerce',
    tags: ['money', 'cash', 'currency', 'finance', 'change'],
    layers: [
      { path: crescent(15, 9, 6, 9, 15, 6, 3) },
      { circle: [9, 15, 6], role: 'accent' },
    ],
  },
  {
    name: 'banknote',
    category: 'commerce',
    tags: ['money', 'cash', 'bill', 'payment', 'currency'],
    layers: [
      { rect: [2, 6, 20, 12, 2] },
      { circle: [12, 12, 2.5], role: 'accent' },
      { path: 'M5.5 12h.01M18.5 12h.01', role: 'cut' },
    ],
  },
  {
    name: 'piggy-bank',
    category: 'commerce',
    tags: ['savings', 'money', 'save', 'budget', 'finance'],
    layers: [
      {
        path: 'M18.5 5.5c-1.4 0-2.5 1.1-2.9 1.9C11.8 6 5 7.4 5 12.5c0 1.8.6 3.1 2 4.2V20h3.5v-2h3v2H17v-3.4c.9-.5 1.6-1.2 2-2.1h2v-4h-2c-.2-.8-.6-1.4-1-1.9Z',
      },
      { line: [15.5, 11, 15.5, 11.01], role: 'cut' },
      { path: 'M5 11.5H4a1.5 1.5 0 0 1-1.5-1.5v-1', role: 'line' },
    ],
  },
  {
    name: 'percent',
    category: 'commerce',
    tags: ['discount', 'sale', 'rate', 'offer'],
    layers: [{ circle: [7, 7, 2.5] }, { circle: [17, 17, 2.5] }, { line: [19, 5, 5, 19] }],
  },
  {
    name: 'truck',
    category: 'commerce',
    tags: ['delivery', 'shipping', 'transport', 'vehicle', 'logistics'],
    layers: [
      {
        path: 'M2.5 6.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2h3.1a2 2 0 0 1 1.6.8l2.4 3.2a2 2 0 0 1 .4 1.2V16h-19Z',
      },
      { line: [14.5, 8.5, 14.5, 16], role: 'cut' },
      { circle: [7, 18, 2], role: 'accent' },
      { circle: [17, 18, 2], role: 'accent' },
    ],
  },
  {
    name: 'package',
    category: 'commerce',
    tags: ['parcel', 'box', 'shipping', 'delivery', 'order'],
    layers: [
      { path: 'M12 2.5l8.5 4.75v9.5L12 21.5l-8.5-4.75v-9.5Z' },
      { path: 'M3.5 7.25 12 12l8.5-4.75M12 12v9.5', role: 'cut' },
      { line: [7.75, 4.88, 16.25, 9.63], role: 'cut' },
    ],
  },
  {
    name: 'dollar',
    category: 'commerce',
    tags: ['currency', 'usd', 'money', 'price', 'payment'],
    layers: [
      { circle: [12, 12, 9] },
      { path: 'M14.75 8.75h-3.5a1.75 1.75 0 0 0 0 3.5h1.5a1.75 1.75 0 0 1 0 3.5h-3.5M12 7v1.75M12 15.75V17', role: 'cut' },
    ],
  },
  {
    name: 'gem',
    category: 'commerce',
    tags: ['diamond', 'jewel', 'premium', 'luxury', 'value'],
    layers: [
      { path: 'M2.5 9h19L12 21Z' },
      { path: 'M6.5 3.5h11l4 5.5h-19Z', role: 'accent' },
      { path: 'M8 9l3.2 9.6M16 9l-3.2 9.6', role: 'cut' },
    ],
  },
  {
    name: 'ticket',
    category: 'commerce',
    tags: ['event', 'admission', 'pass', 'coupon', 'movie'],
    layers: [
      {
        path: 'M4.5 5.5h15a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v2a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-2a2.5 2.5 0 0 0 0-5v-2a2 2 0 0 1 2-2Z',
      },
      { path: 'M15 8.75h.01M15 12h.01M15 15.25h.01', role: 'cut' },
    ],
  },
  {
    name: 'bank',
    category: 'commerce',
    tags: ['finance', 'building', 'institution', 'money', 'savings'],
    layers: [
      { path: 'M2.5 8.5 12 3l9.5 5.5Z', role: 'accent' },
      { rect: [3, 18.5, 18, 2.5, 1] },
      { path: 'M5.5 11.5v4M10 11.5v4M14 11.5v4M18.5 11.5v4', role: 'line' },
    ],
  },
  {
    name: 'calculator',
    category: 'commerce',
    tags: ['math', 'accounting', 'finance', 'calculate', 'numbers'],
    layers: [
      { rect: [4.5, 2.5, 15, 19, 2.5] },
      { rect: [7.5, 5.5, 9, 3.5, 1], role: 'accent' },
      { path: 'M8.5 13.5h.01M12 13.5h.01M15.5 13.5h.01M8.5 17h.01M12 17h.01M15.5 17h.01', role: 'cut' },
    ],
  },
  {
    name: 'basket',
    category: 'commerce',
    tags: ['shopping', 'groceries', 'cart', 'buy'],
    layers: [
      { path: 'M4.5 12h15l-1.3 6.9a2 2 0 0 1-2 1.6H7.8a2 2 0 0 1-2-1.6Z' },
      { rect: [2.5, 8.5, 19, 3.5, 1.5], role: 'accent' },
      { path: 'M9.5 14.5v3M14.5 14.5v3', role: 'cut' },
      { path: 'M7.5 8.5 10 3.5M16.5 8.5 14 3.5', role: 'line' },
    ],
  },
  {
    name: 'discount',
    category: 'commerce',
    tags: ['badge', 'percent', 'sale', 'offer', 'promo', 'badge-percent'],
    layers: [
      { path: badge(12, 12, 10.25, 8.25, 8) },
      { line: [8.75, 15.25, 15.25, 8.75], role: 'cut' },
      { path: 'M9 9h.01M15 15h.01', role: 'cut' },
    ],
  },
  {
    name: 'euro',
    category: 'commerce',
    tags: ['currency', 'eur', 'money', 'europe', 'price'],
    layers: [
      { circle: [12, 12, 9] },
      { path: 'M16.5 9a4.25 4.25 0 1 0 0 6M7.5 10.5h5M7.5 13.5h5', role: 'cut' },
    ],
  },
  {
    name: 'pound',
    category: 'commerce',
    tags: ['currency', 'gbp', 'sterling', 'money', 'price'],
    layers: [
      { circle: [12, 12, 9] },
      { path: 'M15.15 8.75A2.5 2.5 0 0 0 10.5 10v4.5c0 1-.5 1.75-1.5 2.25h6.5M8.5 12.5h5', role: 'cut' },
    ],
  },
  {
    name: 'yen',
    category: 'commerce',
    tags: ['currency', 'jpy', 'yuan', 'money', 'price'],
    layers: [
      { circle: [12, 12, 9] },
      { path: 'M8.75 7 12 11.5 15.25 7M12 11.5V17M9 12.5h6M9 15.5h6', role: 'cut' },
    ],
  },
  {
    name: 'rupee',
    category: 'commerce',
    tags: ['currency', 'inr', 'india', 'money', 'price'],
    layers: [
      { circle: [12, 12, 9] },
      { path: 'M8.5 7h7M8.5 10h7M14 17l-5.5-4h2a3 3 0 0 0 0-6', role: 'cut' },
    ],
  },
  {
    name: 'scale',
    category: 'commerce',
    tags: ['balance', 'justice', 'law', 'legal', 'compare', 'weigh'],
    layers: [
      { path: 'M2.5 14h6a3 3 0 0 1-6 0Z', role: 'accent' },
      { path: 'M15.5 14h6a3 3 0 0 1-6 0Z', role: 'accent' },
      { path: 'M3 14 5.5 6.5 8 14M16 14l2.5-7.5L21 14M5.5 6.5h13M12 3.5v17M8 20.5h8', role: 'line' },
    ],
  },
  {
    name: 'landmark',
    category: 'commerce',
    tags: ['government', 'capitol', 'museum', 'institution', 'civic'],
    layers: [
      { path: 'M8 9.5V9a4 4 0 0 1 8 0v.5Z', role: 'accent' },
      { rect: [3, 18.5, 18, 2.5, 1] },
      { path: 'M12 2.5V5M3.5 9.5h17M6 12.5v3M10 12.5v3M14 12.5v3M18 12.5v3', role: 'line' },
    ],
  },
  {
    name: 'barcode',
    category: 'commerce',
    tags: ['scan', 'product', 'sku', 'upc', 'checkout'],
    layers: [
      { rect: [11, 5, 2, 14, 0.5], role: 'accent' },
      { path: 'M4 5v14M7.5 5v14M16.5 5v14M20 5v14', role: 'line' },
    ],
  },
  {
    name: 'wallet-cards',
    category: 'commerce',
    tags: ['wallet', 'cards', 'payment', 'credit', 'finance'],
    layers: [
      { rect: [2.5, 9, 19, 12.5, 2.5] },
      { rect: [15, 12.75, 6.5, 5, 1.5], role: 'accent' },
      {
        path: 'M4.5 9V7.5A1.5 1.5 0 0 1 6 6h12a1.5 1.5 0 0 1 1.5 1.5V9M6.5 6V4.5A1.5 1.5 0 0 1 8 3h8a1.5 1.5 0 0 1 1.5 1.5V6',
        role: 'line',
      },
    ],
  },
  {
    name: 'receipt-text',
    category: 'commerce',
    tags: ['bill', 'invoice', 'itemized', 'order', 'total'],
    layers: [
      { path: 'M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v17l-2.33-1.5L14.33 21 12 19.5 9.67 21l-2.34-1.5L5 21Z' },
      { path: 'M8.5 6.5h3M14.5 6.5h1M8.5 10h3M14.5 10h1M8.5 14.5h7', role: 'cut' },
    ],
  },
  {
    name: 'hand-coins',
    category: 'commerce',
    tags: ['pay', 'donate', 'tip', 'savings', 'income'],
    layers: [
      { rect: [2.5, 12.5, 3.5, 9, 1.25] },
      { circle: [15.5, 7, 3.5], role: 'accent' },
      { circle: [6.5, 8, 2.5] },
      { path: 'M6 14h5.75a2 2 0 0 1 0 4H9.5M6 20.5h7.6a2 2 0 0 0 1.4-.6l5.3-5.1a1.6 1.6 0 0 0-2.3-2.3L14 16.3', role: 'line' },
    ],
  },
]
