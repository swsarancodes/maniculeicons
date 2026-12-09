# ☞ Manicule Icons

[manicule.online](https://manicule.online) · [Studio](https://manicule.online/#/studio) · [Lab](https://manicule.online/#/lab) · [Docs](https://manicule.online/#/docs)

**Icons drawn once, rendered seven ways.** An open-source icon library where every
icon is a single 24px drawing, and a small renderer turns it into seven styles:

| Style      | Looks like                              |                |
|------------|-----------------------------------------|----------------|
| `outline`  | round 2px line, no fill                 |                |
| `solid`    | filled, interior details cut out        |                |
| `duotone`  | line with a soft tinted accent          |                |
| `bulk`     | filled at 40%, accent at full strength  |                |
| `gradient` | solid with a two-color sweep            | premium · free |
| `glass`    | frosted front pane over a vivid back    | premium · free |
| `animated` | line that draws itself in (SMIL)        | premium · free |

Everything, including the premium styles, is MIT-licensed.

## Packages

| Package           | What it is                                                        |
|-------------------|-------------------------------------------------------------------|
| `@maniculeicons/react` | Tree-shakable React components, one per icon                      |
| `@maniculeicons/icons` | Framework-free core: icon data, SVG renderer, `<manicule-icon>` web component |
| `@maniculeicons/svg`   | Plain `.svg` files and `<symbol>` sprites, one folder per style   |

```bash
npm i @maniculeicons/react
```

```tsx
import { CameraIcon, BellIcon, ManiculeProvider } from '@maniculeicons/react'

<CameraIcon />                                      // outline, 24px, currentColor
<CameraIcon variant="solid" size={20} />
<BellIcon variant="glass" secondaryColor="#FF5A36" />
<CameraIcon variant="animated" loop title="Camera" />

<ManiculeProvider variant="duotone" size={20}>      // defaults for a subtree
  <Sidebar />
</ManiculeProvider>
```

Props: `variant`, `size`, `strokeWidth`, `absoluteStrokeWidth`, `color`,
`secondaryColor`, `tintOpacity`, `duration`, `loop`, `title`, plus any SVG prop.

```ts
import { getIcon, renderSvg, lintIcon } from '@maniculeicons/icons'

renderSvg(getIcon('camera')!, { style: 'gradient', size: 32 })
lintIcon(myIcon)   // the drawing rules `bun run check` enforces, as data
```

Not using React? The web component works in Vue, Svelte, Astro or plain HTML:

```html
<script type="module">import '@maniculeicons/icons/element'</script>

<manicule-icon name="bell" variant="glass" size="32"></manicule-icon>
```

## The site

- **Library**: search every icon (synonyms, plurals and typos welcome), switch
  styles live, tune size, stroke and color, star favorites, and copy SVG, JSX,
  web-component, CSS or data-URI code. Search links are shareable.
- **Draw to search**: can't name it? Press **D** and sketch the shape; icons
  are ranked by likeness while you draw.
- **Studio**: collect icons, style the whole set or single icons (color,
  stroke, background plate, motion), preview the set in phone, desktop and
  home-screen mockups, undo and redo, share the set as a link, and export SVG,
  PNG, a sprite, React code or a zip.
- **Lab**: draw an icon as layers and see it in all seven styles as you work.
  Drag shapes, path nodes and curve handles on the 24 grid; paste SVG from any
  icon set (other grids are rescaled); remix any icon; get the same checks as
  `bun run check`; copy the icon source, share the drawing as a link or propose
  it as an icon request.
- **Offline**: installable, and works without a connection after the first visit.
- **⌘K** anywhere: jump to any icon, copy it, star it, or add it to the Studio.
  Press **?** for every shortcut.

## How it works

Each icon is a list of layers, and each layer has a role:

```ts
{
  name: 'camera',
  category: 'media',
  tags: ['photo', 'picture'],
  layers: [
    { path: 'M3 9a2 2 0 0 1 2-2h2.2l1.4-2.1…Z' },   // base — the silhouette
    { circle: [12, 13, 3.5], role: 'accent' },      // accent — the lens
  ],
}
```

- `base` — the main closed shape: a line in outline, filled in solid.
- `accent` — a highlighted part: tinted in duotone, full-strength in bulk, the
  vivid back pane in glass, with a gap cut around it in solid.
- `line` — an open stroke, drawn as a line in every style.
- `cut` — an interior detail, punched out of the fill in solid styles.

That is the whole trick. Fix a drawing once, and all seven styles are fixed.

## Developing

```bash
bun install
bun run dev                 # generates code from icon sources, starts the site
bun run check               # validates every icon
bun test                    # renders every icon in every style
bun run smoke               # builds the site and clicks through it in headless Chrome
bun run sheet -- --names camera,heart --scale 3   # contact sheet PNG, all styles
bun run build:packages      # builds packages/*/dist
bun run og                  # regenerates the social preview image
bun scripts/pwa-icons.ts    # regenerates the app icons for the web manifest
```

Repository layout:

```
packages/core/src/icons/*.ts   icon sources, one file per category
packages/core/src/render.ts    the style renderer
packages/react/src/            React bindings (icons.gen.ts is generated)
packages/svg/                  generated SVG files and sprites
scripts/                       build, check and contact-sheet tools
src/                           the website
docs/DRAWING-ICONS.md          how to draw an icon
```

## Contributing an icon

The fastest way is the [Lab](https://manicule.online/#/lab): draw or paste your
icon, fix what the checks flag, and copy the icon source. Then read
[CONTRIBUTING.md](CONTRIBUTING.md) and
[docs/DRAWING-ICONS.md](docs/DRAWING-ICONS.md), add your icon to the right
category file, check it in every style with the contact sheet, run
`bun run check && bun test`, and open a pull request. Want an icon you can't
draw? Open an icon request.

## License

[MIT](LICENSE). Use the icons in anything — personal, commercial, client work,
templates — with no attribution required.
