/**
 * App icons for the web manifest → public/icon-192.png, icon-512.png, icon-maskable-512.png
 *
 *   bun scripts/pwa-icons.ts
 *
 * Renders the manicule mark with a headless Chromium (Chrome, Brave, Edge or
 * Chromium; set CHROME_PATH to pick one). The maskable icon keeps the mark
 * inside the 80% safe zone on a full-bleed plate.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const MARK =
  '<path d="M6 10A2.5 2.5 0 0 1 8.5 7.5h12a1.5 1.5 0 0 1 0 3h-7a1.5 1.5 0 0 1 0 3 1.5 1.5 0 0 1 0 3 1.5 1.5 0 0 1 0 3h-5A2.5 2.5 0 0 1 6 17Z"/><rect x="2" y="8.5" width="2" height="10" rx="1"/>'
const svg = (maskable: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="${maskable ? 0 : 5.5}" fill="#16140F"/>` +
  `<g transform="translate(${maskable ? '4.8 4.8) scale(.6' : '2.4 2.4) scale(.8'})" fill="#FF5A36" stroke="#FF5A36" stroke-width="2" stroke-linejoin="round">${MARK}</g></svg>`

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]
  .filter(Boolean)
  .find((p) => existsSync(p!))
if (!chrome) throw new Error('No Chromium browser found; set CHROME_PATH.')

const tmp = resolve(join(process.env.TMPDIR ?? '/tmp', 'manicule-pwa'))
mkdirSync(tmp, { recursive: true })
const pub = join(import.meta.dir, '..', 'public')
for (const [file, size, maskable] of [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
] as const) {
  const page = join(tmp, `${file}.html`)
  writeFileSync(page, `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg(maskable)}`)
  execFileSync(
    chrome,
    ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', '--force-device-scale-factor=1', `--window-size=${size},${size}`, `--screenshot=${join(pub, file)}`, `file://${page}`],
    { stdio: 'ignore' },
  )
  console.log(join(pub, file))
}
