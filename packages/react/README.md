# @maniculeicons/react

Manicule Icons for React: one tree-shakable component per icon, in seven
styles from a single drawing.

```bash
npm i @maniculeicons/react
```

```tsx
import { BellIcon, CameraIcon, ManiculeProvider } from '@maniculeicons/react'

<CameraIcon />                                    // outline, 24px, currentColor
<CameraIcon variant="solid" size={20} />
<BellIcon variant="glass" secondaryColor="#FF5A36" />
<BellIcon variant="animated" loop title="Notifications" />

<ManiculeProvider variant="duotone" size={20}>    // defaults for a subtree
  <Sidebar />
</ManiculeProvider>
```

| Prop                  | Default        |                                                             |
|-----------------------|----------------|-------------------------------------------------------------|
| `variant`             | `outline`      | outline, solid, duotone, bulk, gradient, glass, animated    |
| `size`                | `24`           | number (px) or any CSS length                               |
| `strokeWidth`         | `2`            | on the 24 grid                                              |
| `absoluteStrokeWidth` | `false`        | keep the stroke in px at any size                           |
| `color`               | `currentColor` |                                                             |
| `secondaryColor`      | vermilion      | the second color in gradient and glass                      |
| `tintOpacity`         | `0.3` / `0.4`  | duotone / bulk tint                                         |
| `duration`, `loop`    | `0.9`, `false` | animated style                                              |
| `title`               |                | accessible name; without it the icon is `aria-hidden`       |

Any other SVG prop (`className`, `style`, `onClick`, …) passes through.

Icons by name, when the name is only known at runtime (includes the whole set):

```tsx
import { DynamicIcon } from '@maniculeicons/react/dynamic'

<DynamicIcon name={item.icon} variant="duotone" />
```

Browse every icon and style them in the Studio at [manicule.online](https://manicule.online).
MIT licensed, premium styles included.
