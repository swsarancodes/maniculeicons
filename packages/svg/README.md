# @maniculeicons/svg

Manicule Icons as plain SVG files: a folder per style and a `<symbol>` sprite
per style. No JavaScript.

```bash
npm i @maniculeicons/svg
```

```html
<!-- a file -->
<img src="node_modules/@maniculeicons/svg/duotone/camera.svg" width="24" height="24" alt="" />

<!-- a sprite: include sprite-outline.svg once, then -->
<svg width="24" height="24"><use href="#camera" /></svg>
```

Styles: `outline`, `solid`, `duotone`, `bulk`, `gradient`, `glass`,
`animated`. Files use `currentColor`, so inlined icons follow the text color.
MIT licensed.
