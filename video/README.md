# Launch film

A 30-second, 60 fps launch film for Manicule Icons, made from plain HTML, CSS and TypeScript. It uses no video framework.

- **`index.html`** holds the 1920×1080 canvas.
- **`src/main.ts`** boots the stage, builds the film and exposes `__seek(t)`. Each impact adds a flash, a bloom kick and camera shake.
- **`src/film.ts`** is the film: eight shots in three.js on a 120 BPM grid, where one beat is 0.5 s. Every shot is a pure function of time.
- **`src/icon3d.ts`** builds real icons from `packages/core` as 3D objects. Strokes become tubes and fills become bevelled extrusions. Each of the seven styles gets its own material: chrome, ceramic, enamel, frost, gradient, refractive glass and neon.
- **`src/stage3d.ts`** sets up the studio: softbox area lights, environment reflections, 4× MSAA, depth of field, bloom, ACES tone mapping, and a film grade with grain, vignette and flash.
- **`src/text3d.ts`** draws type with the site's fonts onto planes in the scene, so the type gets depth of field and parallax too.
- **`src/score.ts`** synthesizes the score and every sound effect offline with Web Audio, placed on the film's event times. It includes braams, impacts, risers, whooshes, keystrokes, a sidechained bass ostinato, damped hall reverbs and a limiter.
- **`lab.html`** with **`src/lab.ts`** is a look-dev bench that shows one icon in every material (`--page 'lab.html?solo=glass'`).
- **`capture.ts`** takes real UI screenshots from manicule.online in dark mode and saves them to `assets/`.
- **`render.ts`** bundles the page, seeks it frame by frame in headless Chromium, and pipes the frames into ffmpeg. It then mixes the audio and normalizes it to −14 LUFS.

```sh
bun run video                       # → video/out/manicule-launch.mp4 (60 fps, motion blur)
bun run video:stills 3.2,12.9,27    # check single frames → video/out/stills/
bun video/render.ts --from 10 --to 15   # render one section, without audio
bun run video:capture               # refresh the UI screenshots
```

You need ffmpeg and a Chromium-based browser: Chrome, Brave or Edge, or set `CHROME_PATH`.
