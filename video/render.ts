/**
 * Render the launch film to MP4, frame by frame.
 *
 *   bun video/render.ts                     full film → video/out/manicule-launch.mp4
 *   bun video/render.ts --stills 1,3.2,6    PNG stills → video/out/stills/
 *   bun video/render.ts --from 10 --to 15   a section, no audio
 *   bun video/render.ts --fps 60 --blur 2   render 2 sub-frames per frame and blend them (motion blur)
 *   bun video/render.ts --audio             audio only → video/out/audio.wav
 *
 * Needs ffmpeg and a Chromium browser (Chrome, Brave, Edge; or CHROME_PATH).
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, normalize } from 'node:path'
import { launch } from './lib/browser'

const ROOT = import.meta.dir
const OUT = join(ROOT, 'out')
mkdirSync(OUT, { recursive: true })

const args = process.argv.slice(2)
const opt = (k: string, d?: string) => {
  const i = args.indexOf(`--${k}`)
  return i < 0 ? d : (args[i + 1] ?? 'true')
}
const fps = Number(opt('fps', '60'))
const blur = Number(opt('blur', '1'))
const stills = opt('stills')
const audioOnly = args.includes('--audio')

// 1. bundle
const built = await Bun.build({ entrypoints: [join(ROOT, 'src/main.ts'), join(ROOT, 'src/lab.ts')], outdir: join(ROOT, 'dist'), target: 'browser', format: 'esm' })
if (!built.success) {
  for (const l of built.logs) console.error(l)
  process.exit(1)
}

// 2. serve
const server = Bun.serve({
  port: 0,
  fetch(req) {
    const path = normalize(decodeURIComponent(new URL(req.url).pathname)).replace(/^\/+/, '') || 'index.html'
    if (path.includes('..')) return new Response('no', { status: 403 })
    const file = Bun.file(join(ROOT, path))
    return file.size ? new Response(file) : new Response('not found', { status: 404 })
  },
})

const browser = await launch()
const page = await browser.newPage()
page.on('pageerror', (e) => console.error('page error:', e))
page.on('console', (m) => m.type() === 'error' && console.error('console:', m.text()))
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 })
await page.goto(`http://localhost:${server.port}/${opt('page', 'index.html')}`, { waitUntil: 'networkidle0' })
await page.waitForFunction(() => window.__ready === true, { timeout: 60000 })
const duration = await page.evaluate(() => window.__duration)

const seek = (t: number) => page.evaluate((x) => window.__seek(x), t)

async function renderAudioFile() {
  const b64 = await page.evaluate(() => window.__audio())
  const p = join(OUT, 'audio.wav')
  writeFileSync(p, Buffer.from(b64, 'base64'))
  console.log('✓ audio', p)
  return p
}

function run(cmd: string, a: string[]) {
  return new Promise<void>((res, rej) => {
    const p = spawn(cmd, a, { stdio: ['ignore', 'inherit', 'inherit'] })
    p.on('exit', (c) => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}`))))
  })
}

try {
  if (stills) {
    const dir = join(OUT, 'stills')
    mkdirSync(dir, { recursive: true })
    for (const s of stills.split(',')) {
      await seek(Number(s))
      await page.screenshot({ path: join(dir, `${opt('prefix', 't')}${Number(s).toFixed(2)}.png`) as `${string}.png` })
      console.log('✓ still', s)
    }
  } else if (audioOnly) {
    await renderAudioFile()
  } else {
    const from = Number(opt('from', '0'))
    const to = Number(opt('to', String(duration)))
    const section = from > 0 || to < duration
    const rate = fps * blur
    const frames = Math.round((to - from) * rate)
    const silent = join(OUT, section ? `section-${from}-${to}.mp4` : 'frames.mp4')
    const vf = blur > 1 ? ['-vf', `tmix=frames=${blur}:weights=${Array(blur).fill(1).join(' ')},framestep=${blur}`] : []
    const ff = spawn('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(rate), '-c:v', 'mjpeg', '-i', '-',
      ...vf,
      '-r', String(fps), '-c:v', 'libx264', '-preset', 'slow', '-crf', opt('crf', '17')!, '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      silent,
    ], { stdio: ['pipe', 'inherit', 'inherit'] })
    const done = new Promise<void>((res, rej) => ff.on('exit', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg ${c}`)))))
    const t0 = performance.now()
    for (let f = 0; f < frames; f++) {
      await seek(from + f / rate)
      const jpg = await page.screenshot({ type: 'jpeg', quality: 96, optimizeForSpeed: true })
      if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r))
      if (f % rate === 0) {
        const el = (performance.now() - t0) / 1000
        process.stdout.write(`\r  ${(from + f / rate).toFixed(1)}s / ${to}s   ${(f / el || 0).toFixed(1)} fps   `)
      }
    }
    ff.stdin.end()
    await done
    console.log(`\n✓ video ${silent}`)
    if (!section) {
      const wav = await renderAudioFile()
      const final = join(OUT, 'manicule-launch.mp4')
      await run('ffmpeg', [
        '-y', '-loglevel', 'error', '-i', silent, '-i', wav,
        '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9,afade=t=out:st=29.4:d=0.6',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', '-movflags', '+faststart', final,
      ])
      console.log('✓ film', final)
    }
  }
} finally {
  await browser.close()
  server.stop(true)
}
