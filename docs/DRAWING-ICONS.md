# Drawing Manicule icons

Every icon is drawn **once** as a list of layers. The renderer
(`packages/core/src/render.ts`) turns that drawing into seven styles: outline,
solid, duotone, bulk, gradient, glass and animated. Your job is to draw the
outline version well and tag each layer with the right **role**, so the filled
styles also come out right.

## The grid

- 24 × 24 viewBox, 2px stroke, round caps, round joins. Stroke width is applied
  by the renderer — never put `stroke-width`, `fill` or colors in the data.
- Keep geometry within **2 … 22** (live area 20 × 20). Strokes overhang by 1.
- Snap to whole or half units. Corners on boxes: `rx` 2–2.5 for large shapes,
  1–1.5 for small ones.
- Optical size: a circle ≈ r 9, a square ≈ 17 × 17, a wide rectangle ≈ 18 × 14.
  Keep ≥ 2 units between parallel strokes (ideally 2.5+), or they merge at
  small sizes and in solid styles.
- Use the same metaphor and proportions as similar icons in the set
  (look at `icons/interface.ts` first; it is the reference).

## Layers

```ts
{ path: 'M…Z' }                 // any SVG path
{ circle: [cx, cy, r] }
{ rect: [x, y, w, h, rx?] }
{ ellipse: [cx, cy, rx, ry] }
{ line: [x1, y1, x2, y2] }
{ poly: 'x1 y1 x2 y2 …' }      // open polyline
```

Helpers in `packages/core/src/geometry.ts`: `starPath`, `polygonPath`, `gearPath`.

## Roles — the important part

| role     | use it for                                        | outline | solid / gradient                 | duotone            | bulk                 |
|----------|---------------------------------------------------|---------|----------------------------------|--------------------|----------------------|
| `base`   | the main **closed** silhouette (default for path/circle/rect/ellipse) | stroke | filled                        | stroke             | filled at 40%        |
| `accent` | a **closed** secondary part (lens, door, head, badge, screen) | stroke | filled, with a gap cut around it in the base | stroke + 30% tint | filled at 100%       |
| `line`   | an **open** stroke that stays a line everywhere (handles, waves, rays, arrows; default for line/poly) | stroke | stroke | stroke | stroke |
| `cut`    | an interior detail inside a base (text lines, check marks, keyholes, folds) | stroke | punched out of the fill | stroke | stroke on top |

Rules of thumb:

1. **Every `base` and `accent` must be closed** (end paths with `Z`, or use
   circle/rect/ellipse). An open path tagged base fills into garbage.
2. An open path is a `line` (outside any base) or a `cut` (lying inside a base).
   A `line` lying inside a base disappears in solid; a `cut` lying outside any
   base disappears in solid. Pick carefully.
3. Give most icons one `accent` — the part a designer would highlight. Duotone
   tints only accents (or the base if there are none); bulk and glass use the
   accent as the strong colour.
4. An accent can sit inside the base (camera lens, house door) — the solid
   style cuts a 1.25-unit gap around it automatically. Do not draw that gap.
5. Do not stack two closed shapes exactly on top of each other.
6. Fewer, cleaner layers beat many. 1–5 layers is typical.

## Example

```ts
{
  name: 'camera',
  category: 'media',
  tags: ['photo', 'picture', 'snapshot'],
  layers: [
    { path: 'M3 9a2 2 0 0 1 2-2h2.2l1.4-2.1A2 2 0 0 1 10.3 4h3.4a2 2 0 0 1 1.7.9L16.8 7H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z' },
    { circle: [12, 13, 3.5], role: 'accent' },
  ],
}
```

## Check your work

```bash
bun scripts/sheet.ts --file media --scale 3     # prints a PNG path; open it
bun scripts/sheet.ts --names camera,heart
bun scripts/check.ts                            # validates names, roles, bounds
```

Look at every style, not just outline. Typical fixes: a detail that vanished in
solid (wrong role), strokes too close together, an icon that looks smaller or
heavier than its neighbours.

Names are kebab-case and unique across the whole set; `tags` are search words.
