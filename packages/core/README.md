# @maniculeicons/icons

The framework-free core of Manicule Icons: every icon's drawing, the renderer
that turns one drawing into seven styles, and a `<manicule-icon>` web component.

```bash
npm i @maniculeicons/icons
```

## Renderer

```ts
import { getIcon, renderSvg, iconToNode } from '@maniculeicons/icons'

const svg = renderSvg(getIcon('camera')!, { style: 'gradient', size: 32 })

// or a small element tree to map onto any framework (Vue h(), Svelte, Solid…)
const node = iconToNode(getIcon('camera')!, { style: 'duotone' })
```

Options: `style`, `size`, `strokeWidth`, `absoluteStrokeWidth`, `color`,
`secondaryColor`, `tintOpacity`, `duration`, `loop`, `idPrefix` (make it
unique per page when you inline several gradient or glass icons).

## Checking a drawing

```ts
import { lintIcon } from '@maniculeicons/icons'

lintIcon({ name: 'my-icon', category: 'objects', layers: [{ path: 'M4 4h16v16', role: 'accent' }] })
// → [{ level: 'error', layer: 0, message: 'An accent path must be closed (end with Z).' }]
```

The same rules `bun run check` enforces in the repository, returned as data.

## Web component

```html
<script type="module">
  import '@maniculeicons/icons/element'
</script>

<manicule-icon name="bell" variant="glass" size="32"></manicule-icon>
```

Every option has a kebab-case attribute, plus `label` for an accessible name.
It renders into light DOM, so `color` inherits. This entry includes every
icon; use the renderer for the smallest bundles.

## Data

`icons` is the full list, `iconNames` the names, and `@maniculeicons/icons/icons.json`
the raw drawings. MIT licensed.
