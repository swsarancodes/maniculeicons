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
