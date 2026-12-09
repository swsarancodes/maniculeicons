import { existsSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

/** First Chromium-family browser on this machine; CHROME_PATH wins. */
export function chromePath() {
  const found = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((p) => p && existsSync(p))
  if (!found) throw new Error('No Chromium browser found; set CHROME_PATH.')
  return found
}

export function launch() {
  return puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: [
      '--hide-scrollbars',
      '--force-color-profile=srgb',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-gpu-rasterization',
      '--autoplay-policy=no-user-gesture-required',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
    ],
  })
}
