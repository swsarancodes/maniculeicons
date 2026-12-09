# Improvement plan — December 2026

An audit of the site (Home, Library, icon drawer, Studio, Docs, ⌘K palette) on
desktop and at phone width, plus `check`, `test`, `tsc` and `oxlint`.

## What is already strong

- One drawing → seven styles, with a clean renderer and 18k passing assertions.
- Library, drawer, Studio and palette are fast, keyboard-friendly and themed.
- Share links, undo/redo, zip export, a web component and React bindings.

## Gaps found

| Area | Finding |
|---|---|
| Search | Substring only. `calender`, `trashcan`, `gear`, `photos`, `profile` find nothing or the wrong thing. No "did you mean". |
| Library | No way to keep favorites or see what you used recently. Hint text says ⌘-click on phones. Tile actions need the drawer for everything. |
| Drawer | Snippets cover React, web component and SVG only. No CSS / data-URI / Vue / Svelte copy. No actual-size check. Tray covers the drawer on phones. |
| Studio | You judge a set only as loose icons. No way to see it inside a real interface before exporting. |
| Shortcuts | Many shortcuts (`/`, ⌘K, arrows, ⌘Z, Space) but nothing lists them. |
| Loading | Lazy routes fall back to a blank page for a beat. |
| Theme | Toggle is light/dark only; once clicked, the site stops following the OS. |
| Titles | Opening an icon does not change the tab title, so shared tabs all read "Icons". |
| Code health | 10 oxlint warnings: mixed component/helper exports break fast refresh; a setState-in-effect in Library. |

## The plan

### 1. Search that forgives (`src/lib/search.ts`)
- Synonym map (gear → settings, trash → delete, profile → user, photo → camera…).
- Light stemming (plurals, -ing/-ed) and typo tolerance (edit distance ≤ 1–2 by word length).
- "Did you mean …" suggestions in the empty state.
- Tested in `tests/search.test.ts`.

### 2. Favorites and recents (`src/lib/collections.tsx`)
- Star any icon from a tile, the drawer or the palette (`F` on a focused tile).
- "Favorites" and "Recent" views in the Library sidebar; recents are recorded on copy/download/open.
- Both appear in the ⌘K palette when the query is empty. Stored in localStorage.

### 3. Tile quick actions
- Focused or hovered tile: `C` copies SVG, `S` toggles Studio, `F` favorites, `Enter` opens.
- A shared toast confirms every copy across the site.

### 4. Drawer: more ways to take an icon
- New snippet tabs: CSS (mask-image, inherits `currentColor`) and Data URI.
  (Vue and Svelte already have the web component, so no separate tab.)
- An actual-size strip (16 · 20 · 24 · 32 · 48) on light and dark.
- Favorite button and per-icon tab title (`camera — Manicule Icons`).
- Tray hides while the drawer is open on narrow screens.

### 5. Studio: Mockup mode
- A canvas switch between **Specimen** (today) and **Mockup**: the set placed in a
  phone tab bar, a sidebar nav, a toolbar, buttons and a notification list, all
  using the current look and colors — so you judge a set where it will live.

### 6. Shortcuts sheet
- `?` anywhere opens a sheet of every shortcut, grouped by page; also in ⌘K.

### 7. Theme: system / light / dark
- Three-way theme that can follow the OS again; live updates when the OS changes.

### 8. Polish and health
- Skeleton loader for lazy routes.
- Split helpers out of component modules to clear every oxlint warning; derive
  the Library query instead of setting state in an effect.
- Docs: "CSS & data URIs" and "Using the site" sections; changelog and README.
- Verify all of it in the browser at desktop and phone width, both themes.
