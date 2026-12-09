# Launch film

A 30-second, 60 fps launch film for Manicule Icons, made from plain HTML, CSS and TypeScript. It uses no video framework.

- **`index.html`** holds the 1920×1080 stage and its styles.
- **`src/main.ts`** is the film itself: eight scenes on a single paused GSAP timeline, on a 120 BPM grid where one beat is 0.5 s. It uses the real icon renderer from `packages/core`, DrawSVG, and CSS 3D for the 2.5D shots.
- **`src/gl.ts`** has the WebGL2 layers: fog and key light, the pulsing 24px grid, vignette, hit flashes, an anamorphic streak and film grain.
- **`src/audio.ts`** synthesizes the score and every sound effect offline with Web Audio. Each visual hit in the timeline pushes a cue, so the sound lands on the frame.
- **`capture.ts`** takes real UI screenshots from manicule.online in dark mode and saves them to `assets/`.
- **`render.ts`** bundles the page, seeks it frame by frame in headless Chromium, and pipes the frames into ffmpeg. It then mixes the audio and normalizes it to −14 LUFS.

```sh
bun run video                       # → video/out/manicule-launch.mp4 (60 fps, motion blur)
bun run video:stills 3.2,12.9,27    # check single frames → video/out/stills/
bun video/render.ts --from 10 --to 15   # render one section, without audio
bun run video:capture               # refresh the UI screenshots
```

To scrub the film live, serve `video/` after a render (which writes `dist/main.js`) and open `index.html?play`, or `index.html?t=12.4` to freeze on one frame.

You need ffmpeg and a Chromium-based browser: Chrome, Brave or Edge, or set `CHROME_PATH`.
