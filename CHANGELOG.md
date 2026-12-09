# Changelog

## 0.1.0 — unreleased

First public release.

### Icons
- 499 icons across 15 categories, each drawn once on a 24px grid.
- Seven styles from every drawing: outline, solid, duotone, bulk, gradient,
  glass and animated.

### Packages
- `@maniculeicons/react`: tree-shakable components, `ManiculeProvider` for
  defaults, and `@maniculeicons/react/dynamic` for icons by name.
- `@maniculeicons/icons`: icon data, `renderSvg` / `iconToNode`, and the
  `<manicule-icon>` web component (`@maniculeicons/icons/element`).
- `@maniculeicons/svg`: plain SVG files and a sprite per style.

### Site
- Library with search, categories, live style / size / stroke / color
  controls, and shareable search links.
- Studio: style a selection, per-icon overrides, background plates, undo and
  redo, share links, and export as SVG, PNG, sprite, React code or a zip.
- Command palette (⌘K) for every icon and page.
- Search that forgives: synonyms (`gear` → settings), plurals and verb endings,
  typo tolerance (`calender`, `setings`) and "did you mean" suggestions.
- Favorites and Recent: star icons from a tile, the icon panel or ⌘K; icons you
  open, copy or download are remembered. Both stay in the browser.
- Single-key actions on a focused tile: `C` copy SVG, `S` toggle Studio, `F` star.
- Icon panel: CSS (mask or background) and data-URI snippets, an actual-size
  ladder on light and dark, `1`–`7` to switch style, and a per-icon tab title.
- Studio mockup view (`M`): the styled set inside a phone app, a desktop window
  and a home screen, each icon clickable.
- Keyboard-shortcut sheet on `?`, a theme menu that can follow the OS again,
  site-wide toasts, and a loading skeleton for lazy pages.
- **Lab** (`#/lab`): draw an icon as layers with roles and watch all seven
  styles render live. Drag shapes, path nodes and curve handles with
  half-pixel snapping; undo and redo; an anatomy view tinted by role; import
  SVG from any icon set (other grids rescaled to 24), bare path data or an icon
  definition; remix any icon from its panel; live checks with the same rules as
  `bun run check`, plus the nearest look-alikes in the set; copy the icon
  source, copy SVG, share the drawing as a link, or propose it as a prefilled
  icon request. Drafts autosave in the browser.
- **Draw to search**: press `D` in the library (or the pen in the search field)
  and sketch a shape; icons are ranked by likeness while you draw.
- Installable and offline: a web manifest, app icons and a small service worker.
- A page that hits an error now shows a way back instead of a blank screen.
- Accessibility: the Lab's import dialog traps and returns focus, role and
  status colors meet 4.5:1, field errors and results are announced, looping
  previews respect reduced motion, and touch targets grow on touch screens.
- `bun run smoke`: builds the site and checks every page in headless Chrome.

### Core
- `lintIcon(icon)` and `layerRole(layer)` in `@maniculeicons/icons`: the drawing
  rules as data. `bun run check` now uses them.
