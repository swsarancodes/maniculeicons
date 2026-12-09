import { CATEGORIES, type IconDef } from '@maniculeicons/icons'

/**
 * Search that forgives: names beat tags, plurals and verb endings fold together,
 * common synonyms map onto the words the set uses, and a typo or two still lands.
 * Every word in the query has to hit something for an icon to show.
 */

/** Everyday words people type → words the icon names and tags use. */
const SYNONYMS: Record<string, string[]> = {
  gear: ['settings'],
  cog: ['settings'],
  preference: ['settings', 'sliders'],
  config: ['settings', 'sliders'],
  configuration: ['settings'],
  option: ['settings', 'sliders'],
  bin: ['trash'],
  garbage: ['trash'],
  rubbish: ['trash'],
  delete: ['trash', 'x'],
  remove: ['trash', 'minus', 'x'],
  trashcan: ['trash'],
  profile: ['user'],
  account: ['user'],
  avatar: ['user'],
  person: ['user'],
  member: ['user', 'users'],
  team: ['users'],
  group: ['users'],
  people: ['users'],
  photo: ['camera', 'image'],
  picture: ['image', 'camera'],
  pic: ['image'],
  gallery: ['images'],
  notification: ['bell'],
  notify: ['bell'],
  alarm: ['bell', 'alarm-clock'],
  favorite: ['heart', 'star'],
  favourite: ['heart', 'star'],
  like: ['heart', 'thumbs-up'],
  love: ['heart'],
  rate: ['star'],
  rating: ['star'],
  close: ['x'],
  cancel: ['x'],
  dismiss: ['x'],
  cross: ['x'],
  add: ['plus'],
  new: ['plus'],
  create: ['plus'],
  pencil: ['edit'],
  write: ['edit', 'pen-tool'],
  modify: ['edit'],
  email: ['mail'],
  envelope: ['mail'],
  letter: ['mail'],
  chat: ['message'],
  comment: ['message'],
  talk: ['message'],
  conversation: ['messages'],
  sms: ['message'],
  cart: ['shopping-cart'],
  buy: ['shopping-cart', 'shopping-bag'],
  checkout: ['shopping-cart', 'credit-card'],
  money: ['banknote', 'coins', 'wallet', 'dollar'],
  cash: ['banknote', 'coins'],
  pay: ['credit-card', 'wallet'],
  payment: ['credit-card', 'wallet'],
  card: ['credit-card'],
  price: ['tag', 'dollar'],
  time: ['clock'],
  date: ['calendar'],
  schedule: ['calendar'],
  event: ['calendar'],
  appointment: ['calendar'],
  house: ['home'],
  magnifier: ['search'],
  magnifying: ['search'],
  find: ['search'],
  lookup: ['search'],
  padlock: ['lock'],
  secure: ['lock', 'shield'],
  security: ['lock', 'shield'],
  private: ['lock'],
  password: ['lock', 'key'],
  hamburger: ['menu'],
  nav: ['menu', 'navigation'],
  floppy: ['save'],
  location: ['map-pin'],
  place: ['map-pin'],
  gps: ['map-pin', 'navigation', 'locate'],
  marker: ['map-pin'],
  address: ['map-pin'],
  song: ['music'],
  audio: ['music', 'volume', 'speaker'],
  sound: ['volume', 'speaker'],
  mute: ['volume-x', 'mic-off'],
  movie: ['film', 'video'],
  cinema: ['film', 'clapperboard'],
  spinner: ['loader'],
  loading: ['loader'],
  wait: ['loader', 'hourglass'],
  programming: ['code', 'terminal'],
  dev: ['code', 'terminal'],
  developer: ['code', 'terminal'],
  console: ['terminal'],
  shell: ['terminal'],
  db: ['database'],
  sql: ['database'],
  storage: ['database', 'hard-drive'],
  ai: ['sparkles', 'bot', 'brain'],
  robot: ['bot'],
  magic: ['sparkles', 'magic-wand'],
  graph: ['chart'],
  stats: ['chart'],
  statistics: ['chart'],
  analytics: ['chart'],
  warning: ['alert-triangle'],
  caution: ['alert-triangle'],
  danger: ['alert-triangle'],
  error: ['alert-circle', 'x-circle'],
  question: ['help-circle'],
  support: ['help-circle', 'headset'],
  faq: ['help-circle'],
  logout: ['log-out'],
  signout: ['log-out'],
  exit: ['log-out'],
  login: ['log-in'],
  signin: ['log-in'],
  enter: ['log-in'],
  reload: ['refresh'],
  sync: ['refresh'],
  visible: ['eye'],
  show: ['eye'],
  view: ['eye'],
  hide: ['eye-off'],
  hidden: ['eye-off'],
  invisible: ['eye-off'],
  duplicate: ['copy'],
  url: ['link'],
  chain: ['link'],
  attach: ['paperclip'],
  attachment: ['paperclip'],
  call: ['phone'],
  telephone: ['phone'],
  mobile: ['smartphone'],
  cellphone: ['smartphone'],
  computer: ['laptop', 'monitor'],
  pc: ['monitor'],
  screen: ['monitor'],
  display: ['monitor'],
  fire: ['flame'],
  hot: ['flame', 'thermometer-sun'],
  water: ['droplet', 'waves'],
  rain: ['cloud-rain'],
  night: ['moon'],
  dark: ['moon'],
  day: ['sun'],
  light: ['sun', 'lightbulb'],
  idea: ['lightbulb'],
  launch: ['rocket'],
  startup: ['rocket'],
  dashboard: ['layout', 'gauge'],
  print: ['printer'],
  document: ['file-text'],
  doc: ['file-text'],
  page: ['file'],
  directory: ['folder'],
  flight: ['plane'],
  airport: ['plane'],
  vehicle: ['car'],
  drive: ['car'],
  bicycle: ['bike'],
  globe: ['earth', 'globe'],
  world: ['globe', 'earth'],
  internet: ['globe', 'wifi'],
  language: ['languages'],
  translate: ['languages'],
  share: ['share', 'send'],
  export: ['download', 'share'],
  import: ['upload'],
  tick: ['check'],
  done: ['check'],
  ok: ['check'],
  success: ['check-circle'],
  verified: ['badge-check', 'shield-check'],
  toggle: ['toggle'],
  switch: ['toggle'],
  drag: ['move'],
  fullscreen: ['maximize'],
  back: ['arrow-left', 'chevron-left'],
  next: ['arrow-right', 'chevron-right'],
  previous: ['arrow-left', 'chevron-left'],
  forward: ['arrow-right', 'fast-forward'],
  up: ['arrow-up'],
  down: ['arrow-down'],
  caret: ['chevron'],
  burger: ['menu'],
  kebab: ['more-vertical'],
  ellipsis: ['more-horizontal'],
  dots: ['more-horizontal', 'more-vertical'],
  food: ['utensils', 'pizza', 'apple'],
  restaurant: ['utensils', 'chef-hat'],
  drink: ['coffee', 'wine', 'beer'],
  health: ['heart-pulse', 'stethoscope', 'pill'],
  medical: ['stethoscope', 'pill', 'heart-pulse'],
  doctor: ['stethoscope'],
  medicine: ['pill'],
  gym: ['dumbbell'],
  fitness: ['dumbbell', 'activity'],
  pet: ['paw'],
  dog: ['paw', 'bone'],
  cat: ['paw'],
  game: ['gamepad', 'dice', 'puzzle'],
  gaming: ['gamepad'],
  school: ['graduation-cap', 'book'],
  education: ['graduation-cap', 'book'],
  work: ['briefcase'],
  job: ['briefcase'],
  office: ['briefcase', 'building'],
  design: ['palette', 'pen-tool', 'brush'],
  paint: ['brush', 'palette'],
  color: ['palette', 'pipette'],
  tool: ['wrench', 'hammer'],
  repair: ['wrench', 'hammer'],
  science: ['atom', 'flask', 'test-tube'],
  party: ['party-popper', 'balloon'],
  birthday: ['cake', 'balloon', 'gift'],
  present: ['gift'],
  shipping: ['truck', 'package'],
  delivery: ['truck', 'package'],
  parcel: ['package', 'box'],
  shop: ['store', 'shopping-bag'],
  bank: ['bank', 'landmark'],
}

/** Folds plurals and common verb endings so `photos`, `loading` and `edited` meet their stems. */
export function stem(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 4 && /(ch|sh|x|ss)es$/.test(w)) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1)
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2)
  return w
}

/** Edit distance (with adjacent swaps as one edit), exiting early once it passes `max`. */
export function distance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let before: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      // "teh" → "the"
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, before[j - 2] + 1)
      cur.push(v)
      if (v < best) best = v
    }
    if (best > max) return max + 1
    before = prev
    prev = cur
  }
  return prev[b.length]
}

/** How many typos a word of this length may carry. */
const budget = (w: string) => (w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0)

interface Entry {
  name: string
  nameWords: string[]
  /** every searchable word: name parts, tags, category label — raw and stemmed */
  tokens: string[]
  hay: string
}

const cache = new WeakMap<IconDef, Entry>()
function entry(icon: IconDef): Entry {
  let e = cache.get(icon)
  if (e) return e
  const nameWords = icon.name.split('-')
  const tagWords = (icon.tags ?? []).flatMap((t) => t.toLowerCase().split(/[\s-]+/))
  const catWords = [icon.category, ...CATEGORIES[icon.category].toLowerCase().split(/[^a-z]+/)].filter(Boolean)
  const raw = [...nameWords, ...tagWords, ...catWords]
  const tokens = [...new Set([...raw, ...raw.map(stem)])]
  e = { name: icon.name, nameWords, tokens, hay: [nameWords.join(' '), ...(icon.tags ?? []), icon.category].join(' ').toLowerCase() }
  cache.set(icon, e)
  return e
}

/** Score one query word against one icon. 0 = no hit. */
function direct(e: Entry, w: string, s: string): number {
  if (e.name === w) return 100
  if (e.nameWords.includes(w) || e.nameWords.includes(s)) return e.nameWords[0] === w || e.nameWords[0] === s ? 48 : 36
  if (e.name.startsWith(w)) return 40
  if (e.name.includes(w)) return 20
  if (e.tokens.includes(w) || e.tokens.includes(s)) return 12
  if (w.length >= 2 && e.tokens.some((t) => t.startsWith(w))) return 8
  if (e.hay.includes(w)) return 5
  return 0
}

/** An everyday word that maps onto the set's vocabulary: `gear` → settings. */
function synonym(e: Entry, w: string, s: string): number {
  const syn = SYNONYMS[w] ?? SYNONYMS[s]
  if (!syn) return 0
  let best = 0
  for (const target of syn) {
    if (e.name === target) best = Math.max(best, 30)
    else if (e.name.startsWith(target + '-')) best = Math.max(best, 16)
    else if (e.tokens.includes(target)) best = Math.max(best, 10)
  }
  return best
}

function scoreWord(e: Entry, w: string, allowFuzzy: boolean): number {
  const s = stem(w)
  const hit = Math.max(direct(e, w, s), synonym(e, w, s))
  if (hit || !allowFuzzy) return hit
  // typos: `calender`, `setings`, `bookmrk`
  const max = budget(w)
  if (!max) return 0
  for (const t of e.nameWords) if (t.length >= 3 && distance(w, t, max) <= max) return 6
  for (const t of e.tokens) if (t.length >= 4 && distance(w, t, max) <= max) return 2
  return 0
}

const words = (q: string) =>
  q
    .toLowerCase()
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)

/** Ranks name matches above tag matches; every word in the query must hit. */
export function searchIcons(list: IconDef[], q: string, { fuzzy = true } = {}): IconDef[] {
  const ws = words(q)
  if (!ws.length) return list
  const joined = ws.join('-')
  const run = (allowFuzzy: boolean) => {
    const scored: [IconDef, number][] = []
    for (const icon of list) {
      const e = entry(icon)
      let score = e.name === joined ? 200 : 0
      let ok = true
      for (const w of ws) {
        const s = scoreWord(e, w, allowFuzzy)
        if (!s) {
          ok = false
          break
        }
        score += s
      }
      // shorter names first among equals: `bell` before `bell-ring`
      if (ok) scored.push([icon, score - e.nameWords.length * 0.5])
    }
    return scored.sort((a, b) => b[1] - a[1]).map(([i]) => i)
  }
  // Exact matching first; typo tolerance only kicks in when that finds little.
  const exact = run(false)
  if (!fuzzy || exact.length >= 6) return exact
  const loose = run(true)
  return loose.length > exact.length ? [...exact, ...loose.filter((i) => !exact.includes(i))] : exact
}

/** Every word the set knows, for "did you mean". */
let vocab: string[] | null = null
function vocabulary(list: IconDef[]) {
  if (vocab) return vocab
  const set = new Set<string>()
  for (const i of list) for (const t of entry(i).tokens) if (t.length >= 3) set.add(t)
  for (const k of Object.keys(SYNONYMS)) set.add(k)
  vocab = [...set]
  return vocab
}

/** Up to three corrected queries that would find something, closest first. */
export function suggest(list: IconDef[], q: string): string[] {
  const ws = words(q)
  if (!ws.length) return []
  const vocabList = vocabulary(list)
  const options = ws.map((w) => {
    const near = vocabList
      .map((v) => [v, distance(w, v, 3)] as const)
      .filter(([, d]) => d <= Math.max(1, Math.min(3, Math.floor(w.length / 3))))
      .sort((a, b) => a[1] - b[1] || a[0].length - b[0].length)
      .slice(0, 3)
      .map(([v]) => v)
    return near.length ? near : [w]
  })
  const out: string[] = []
  for (let k = 0; k < 3; k++) {
    const candidate = options.map((o) => o[Math.min(k, o.length - 1)]).join(' ')
    if (candidate !== ws.join(' ') && !out.includes(candidate) && searchIcons(list, candidate, { fuzzy: false }).length) out.push(candidate)
  }
  return out
}
