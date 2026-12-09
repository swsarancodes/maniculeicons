/**
 * Real UI frames for the launch film, captured from the live site in dark mode.
 *
 *   bun video/capture.ts [baseUrl]
 *
 * Writes video/assets/ui-*.png at 2× (3200×2000).
 */
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { launch } from './lib/browser'

const BASE = process.argv[2] ?? 'https://manicule.online'
const OUT = join(import.meta.dir, 'assets')
mkdirSync(OUT, { recursive: true })

const browser = await launch()
const page = await browser.newPage()
await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 })
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }])
await page.evaluateOnNewDocument(() => {
  localStorage.setItem('manicule-theme', 'dark')
})

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
async function shot(name: string, hash: string, prep?: () => Promise<void>, settle = 2500) {
  await page.goto(`${BASE}/${hash}`, { waitUntil: 'networkidle0' })
  await page.evaluate(() => document.fonts.ready)
  if (prep) await prep()
  await wait(settle)
  await page.screenshot({ path: join(OUT, `ui-${name}.png`) as `${string}.png` })
  console.log('✓', name)
}

// Home: let the hero field draw and the loupe settle on the right.
await shot('home', '#/', async () => {
  await wait(3500)
  await page.mouse.move(1160, 430)
}, 1800)

await shot('library', '#/icons/rocket', async () => {
  await page.mouse.move(800, 900)
})

await shot('studio', '#/studio', async () => {
  await page.evaluate(() => localStorage.removeItem('manicule-studio'))
  await page.reload({ waitUntil: 'networkidle0' })
  await wait(800)
  const click = (text: string) =>
    page.evaluate((t) => {
      const b = [...document.querySelectorAll('button')].find((el) => el.textContent?.trim().startsWith(t))
      b?.click()
      return !!b
    }, text)
  console.log('  starter set:', await click('App navigation'))
  await wait(600)
  // Pick the glass style so the stage shows color.
  console.log('  glass:', await click('Glass'))
})

await shot('styles', '#/', async () => {
  await page.evaluate(() => document.getElementById('styles')?.scrollIntoView())
  await page.evaluate(() => window.scrollBy(0, -40))
  await page.mouse.move(700, 470)
})

await shot('docs', '#/docs')

await browser.close()
