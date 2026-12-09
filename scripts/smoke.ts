/**
 * End-to-end smoke test of the built site in headless Chrome:
 *   builds into a temp dir, serves it with `vite preview`, visits every route
 *   (home, library, drawer, draw-to-search, lab + import, studio, docs) and the
 *   service worker, and fails on page errors, console errors or missing content.
 *
 *   bun scripts/smoke.ts                       build, then test
 *   bun scripts/smoke.ts --no-build --dir dist test an existing build
 *
 * Uses the Chromium launcher from video/lib/browser.ts (set CHROME_PATH to pick one).
 */
import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { Browser, ElementHandle, Page } from 'puppeteer-core'
import { launch } from '../video/lib/browser'

const root = join(import.meta.dir, '..')
const args = process.argv.slice(2)
const flag = (name: string) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const noBuild = args.includes('--no-build')
const given = flag('--dir')
if (noBuild && !given) throw new Error('--no-build needs --dir <path>')

const outDir = given ? resolve(given) : mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'manicule-smoke-'))
const sh = (cmd: string, argv: string[]) => execFileSync(cmd, argv, { cwd: root, stdio: 'inherit' })

/** Let the OS pick a free port, then release it for vite. */
const freePort = () =>
  new Promise<number>((done, fail) => {
    const s = createServer()
    s.once('error', fail)
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as { port: number }
      s.close(() => done(port))
    })
  })

async function waitFor(url: string, ms = 30_000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return
    } catch {
      /* not up yet */
    }
    await Bun.sleep(200)
  }
  throw new Error(`server at ${url} did not respond within ${ms / 1000}s`)
}

// checks ----------------------------------------------------------------------

type Check = { name: string; route: string; run: (page: Page) => Promise<void> }
const checks: Check[] = []
const check = (name: string, route: string, run: Check['run'] = async () => {}) => checks.push({ name, route, run })

function assert(ok: unknown, msg: string): asserts ok {
  if (!ok) throw new Error(msg)
}
const count = (page: Page, sel: string) => page.$$eval(sel, (els) => els.length)
const names = (page: Page) => page.$$eval('.tile-name', (els) => els.map((e) => e.textContent?.trim() ?? ''))

check('home renders an h1', '#/', async (page) => {
  await page.waitForSelector('h1', { timeout: 10_000 })
})

check('library lists icons and forgives typos', '#/icons', async (page) => {
  await page.waitForSelector('.tile')
  const n = await count(page, '.tile')
  assert(n > 400, `expected >400 tiles, got ${n}`)
  await page.type('input[aria-label="Search icons"]', 'calender')
  const found = await page
    .waitForFunction(() => [...document.querySelectorAll('.tile-name')].some((e) => e.textContent?.trim() === 'calendar'), { timeout: 5_000 })
    .then(() => true, () => false)
  assert(found, `no "calendar" tile for "calender"; got ${(await names(page)).slice(0, 8).join(', ')}`)
})

check('icon drawer opens with a Lab link', '#/icons/camera', async (page) => {
  await page.waitForSelector('aside.drawer')
  const head = await page.$$eval('aside.drawer :is(h1,h2,h3)', (els) => els.map((e) => e.textContent?.trim()))
  assert(head.includes('camera'), `drawer headings: ${JSON.stringify(head)}`)
  const link = await page.$$eval('aside.drawer a[href="#/lab/camera"]', (els) => els.map((e) => e.textContent?.trim()))
  assert(link.some((t) => t?.includes('Remix in Lab')), `no "Remix in Lab" link to #/lab/camera (found ${JSON.stringify(link)})`)
})

check('draw to search finds a heart', '#/icons?draw=1', async (page) => {
  const canvas = await page.waitForSelector('.sketch-pad canvas')
  const box = (await canvas!.boundingBox())!
  const s = (Math.min(box.width, box.height) * 0.4) / 16
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2 + 2 * s
  const pt = (t: number) => [cx + 16 * Math.sin(t) ** 3 * s, cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s] as const
  await page.mouse.move(...pt(0))
  await page.mouse.down()
  for (let i = 1; i <= 64; i++) await page.mouse.move(...pt((i / 64) * Math.PI * 2), { steps: 2 })
  await page.mouse.up()
  const ok = await page
    .waitForFunction(() => document.querySelector('.tile-name')?.textContent?.trim() === 'heart', { timeout: 5_000 })
    .then(() => true, () => false)
  assert(ok, `first tiles after drawing a heart: ${(await names(page)).slice(0, 5).join(', ')}`)
})

check('lab remixes camera and imports SVG', '#/lab/camera', async (page) => {
  await page.waitForSelector('svg.lab-board')
  assert((await count(page, '.lab-layer')) === 2, `expected 2 layers, got ${await count(page, '.lab-layer')}`)
  const checksText = await page.$eval('.lab-right', (e) => e.textContent ?? '')
  assert(/camera.{0,3} is already in the set/.test(checksText), `checks don't flag camera as taken: ${checksText.slice(0, 160)}`)
  assert((await count(page, '.lab-styles button')) === 7, `expected 7 style buttons, got ${await count(page, '.lab-styles button')}`)

  const buttonByText = (text: string) =>
    page.evaluateHandle((t) => [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === t) ?? null, text)
  const importBtn = (await buttonByText('Import')).asElement() as ElementHandle<Element> | null
  assert(importBtn, 'no "Import" button')
  await importBtn.click()
  await page.waitForSelector('[role="dialog"] textarea')
  await page.type('[role="dialog"] textarea', '<svg viewBox="0 0 16 16"><path d="M2 2h12v12H2Z"/><polyline points="5 7 8 10 11 7"/></svg>')
  const ready = await page
    .waitForFunction(() => [...document.querySelectorAll('[role="dialog"] button')].some((b) => b.textContent?.trim() === 'Replace drawing' && !(b as HTMLButtonElement).disabled), { timeout: 5_000 })
    .then(() => true, () => false)
  assert(ready, `"Replace drawing" never enabled (dialog open: ${(await count(page, '[role="dialog"]')) > 0}, lab still rendered: ${(await count(page, '.lab-board')) > 0})`)
  await page.evaluate(() => ([...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent?.trim() === 'Replace drawing') as HTMLElement).click())
  await page.waitForSelector('[role="dialog"]', { hidden: true })
  const layers = await count(page, '.lab-layer')
  assert(layers === 2, `expected 2 layers after import, got ${layers}`)
  const geom = await page.$eval('.lab-geom', (e) => (e as HTMLInputElement).value)
  assert(geom.includes('M3 3'), `first geometry should be rescaled to M3 3…, got "${geom}"`)
})

check('studio renders', '#/studio', async (page) => {
  await page.waitForSelector('main, #root > *')
})

check('docs render with a #lab section', '#/docs', async (page) => {
  const ok = await page.waitForSelector('#lab', { timeout: 5_000 }).then(() => true, () => false)
  assert(ok, 'no element with id "lab" on the docs page')
})

// The worker only controls a page from the second visit on, so reload a few times too.
check('service worker, manifest and repeat visits', '', async (page) => {
  const ready = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 10_000))]))
  assert(ready, 'navigator.serviceWorker.ready did not resolve within 10s')
  const manifest = await page.evaluate(() => fetch('/manifest.webmanifest').then((r) => r.json()))
  assert(manifest.name === 'Manicule Icons', `manifest name is ${JSON.stringify(manifest.name)}`)
  for (let i = 0; i < 5; i++) {
    await page.reload({ waitUntil: 'networkidle0' })
    await Bun.sleep(500)
  }
  assert(await page.evaluate(() => !!navigator.serviceWorker.controller), 'page is not controlled by the service worker after reloading')
})

// run -------------------------------------------------------------------------

/** Each check gets a fresh profile (no shared service worker or storage), so checks can't leak into each other. */
async function runCheck(browser: Browser, base: string, c: Check) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`page error: ${(e as Error).message ?? e}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console error: ${m.text()}${m.location().url ? ` (${m.location().url})` : ''}`)
  })
  try {
    await page.setViewport({ width: 1280, height: 800 })
    await page.goto(`${base}/${c.route}`, { waitUntil: 'networkidle0', timeout: 30_000 })
    await c.run(page)
    await Bun.sleep(300) // let late effects surface their errors
    assert(errors.length === 0, 'errors on the page')
    console.log(`PASS  ${c.name}`)
    return true
  } catch (e) {
    console.log(`FAIL  ${c.name}  (${c.route || '/'})`)
    for (const line of [(e as Error).message, ...errors]) if (line !== 'errors on the page') console.log(`    ${line}`)
    return false
  } finally {
    await context.close()
  }
}

let server: ReturnType<typeof spawn> | undefined
let browser: Browser | undefined
let failed = 0
try {
  if (!noBuild) {
    sh('bun', ['scripts/build.ts'])
    sh('bunx', ['vite', 'build', '--outDir', outDir, '--emptyOutDir', '--logLevel', 'warn'])
  }
  const port = await freePort()
  const base = `http://localhost:${port}`
  server = spawn('bunx', ['vite', 'preview', '--outDir', outDir, '--port', String(port), '--strictPort', '--bypass-lock'], { cwd: root, stdio: 'ignore', detached: true })
  await waitFor(base)
  browser = await launch()
  for (const c of checks) if (!(await runCheck(browser, base, c))) failed++
  console.log(`\n${checks.length - failed}/${checks.length} checks passed`)
} catch (e) {
  console.error('smoke test crashed:', e)
  failed++
} finally {
  await browser?.close().catch(() => {})
  // bunx runs vite as a child: kill the whole process group
  if (server?.pid) try { process.kill(-server.pid) } catch { server.kill() }
  if (!given) rmSync(outDir, { recursive: true, force: true })
}
process.exit(failed ? 1 : 0)
