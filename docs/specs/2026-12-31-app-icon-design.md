# App Icon Design

Approved by Guilherme on 2026-12-31. This replaces the icon artwork from plan Task 10.

## Why

The Home Screen icon should say "daily quote" and match the large `“` on the Today screen. The Task 10 icon used the Cascade mark, which is also the Favorites button inside the app, so the app looked like "favorites" from the Home Screen.

## Approaches

- **Chosen: a quotation mark drawn as SVG shapes.** It doesn't depend on any font, so the generated PNGs look the same on every machine.
- **Rejected: a typed `“` character in the SVG.** The icon generator would use whatever serif font is installed, and copying the shapes of New York or Georgia into a published icon raises licensing questions.
- **Options shown:** the mark alone (chosen), the mark with the Today screen's rule, the mark inside the "Mark as read" ring, and the mark on a light background.

## Design

- **Canvas:** 512 × 512, with a `#14181D` background (`--bg`).
- **Mark:** An opening quotation mark in `#6F8A75` (`--quote-mark`), drawn as two identical commas. Each has a round ball at the bottom and a tail curving up to the right.
- **Size and position:** The mark is about 51% of the icon's width and is centered. It stays inside the central 80% circle, so maskable crops don't cut it off.
- **Unchanged:**
  - The Cascade mark stays the Favorites header icon and the empty-state icon.
  - The icon-generation script, the manifest and the `index.html` tags don't change.

## Plan

1. Replace the artwork in `public/icon.svg`.
2. Run `npm run generate-pwa-assets` to regenerate the 64, 192 and 512 px icons, the maskable 512 px icon, the 180 px Apple icon and `favicon.ico`.
3. Check the generated PNGs at each size, including the maskable icon with a circular crop.
4. Run `npm run check`. Expected: it passes.
5. Review checkpoint, then one commit after approval: `feat(pwa): use the quotation mark as the app icon`.
