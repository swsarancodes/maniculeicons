# Improvement plan — round 2, December 2026

**Status: shipped.** Every item below is built, tested and in the changelog.

Round 1 (forgiving search, favorites, Studio mockups, shortcuts, theme menu) is
shipped; its plan is kept in [IMPROVEMENT-PLAN-2026-12-R1.md](IMPROVEMENT-PLAN-2026-12-R1.md).

## Where things stand

`check`, `test` (22 tests, 18.5k assertions), `tsc` and `oxlint` are all clean.
The Library, icon panel, Studio, Docs and ⌘K palette are fast and polished.
What the site still can't do is the thing the whole project is about:

| Gap | Why it matters |
|---|---|
| **No way to try the system on your own drawing.** "Draw once, render seven ways" is shown, never handed over. Contributors must clone the repo and run a contact sheet to see their icon in seven styles. | The renderer is the product's best idea and the contributor funnel's biggest hurdle. |
| **Search needs a word.** When you know the shape but not its name, there is no way in. | The most common icon-hunting failure. |
| **Lint rules live only in a Node script.** | Nothing in the browser can tell a contributor what `check` will reject. |
| **No offline / install.** | Designers keep the site open all day; it should load instantly and work on a plane. |

## The plan

### 1. Lab — draw your own (`#/lab`, `#/lab/<icon>`)
- Layer editor: path, circle, rect, ellipse, line, poly; each with a role
  (base, accent, line, cut), reorder, hide, delete, duplicate.
- Canvas on the 24 grid with keylines and an **anatomy** overlay that tints each
  layer by role; hovering a layer highlights it.
- All seven styles rendered live, plus the actual-size ladder on light and dark.
- **Import any SVG**: paste or drop a file; elements become layers with guessed
  roles, other grids (16, 20, 32, 48…) are rescaled to 24.
- **Remix** any library icon (`#/lab/camera`, and a button in the icon panel).
- Live lint with the same rules as `bun run check`.
- Export: copy as an `IconDef` ready to paste into a category file, copy SVG in
  any style, open a prefilled icon request, share the drawing as a link.
- Draft autosaves in the browser.

### 2. Draw to search (Library)
- A pencil button in the search bar (or `D`) opens a sketch pad; draw a shape
  and the grid ranks icons by likeness while you draw.
- Pure-TS matcher: icon geometry (paths with curves and arcs included) is
  flattened, normalized and rasterized to a 32×32 distance field; sketches are
  scored by symmetric chamfer distance. No canvas needed, so it's unit-tested.

### 3. Shared lint (`@maniculeicons/icons` → `lintIcon`)
- One rule set used by `scripts/check.ts`, the Lab and tests.

### 4. Installable and offline
- Web manifest and a small service worker (production only): hashed assets
  cache-first, the page network-first with an offline fallback.

### 5. Wiring and polish
- Lab in the nav, footer, ⌘K palette, shortcut sheet and home "Draw one" section.
- Docs "Lab" and "Draw to search" sections; README and changelog.
- Tests for SVG import, path flattening, sketch matching and lint.
- Verify in the browser at desktop and phone width, light and dark.
