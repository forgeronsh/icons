# @forgeron/icon-gallery

The gallery of [`@forgeron/icons`](../../packages/icons/README.md), in the same identity as the component
gallery ([`apps/ui-gallery`](../ui-gallery/README.md)), on `icons.forgeron.sh`. A release of `@forgeron/icons`
deploys it; a pull request that touches it gets a preview link.

```sh
bun run --cwd apps/icon-gallery dev   # http://localhost:5179
```

- `/`: every icon of the catalog. Search by name, label or alias (`/` focuses the search, Escape clears
  it, the down arrow goes to the grid), filter by category, switch mono and duo, draw the grid at 24, 36
  or 48 px. In the grid, the arrows move, Enter opens and `C` copies the SVG; a tile pointed at shows a
  key that copies it too.
- An icon opens in a panel docked beside the grid (floating over it on narrower screens), which keeps
  its settings from icon to icon: size, primary and secondary tones (the theme's ink by default, so a
  pasted SVG follows the text around it), backdrop, the pixel grid. Copy the SVG, the React line, the
  import or the name; download SVG, PNG, WEBP or JPG. Its labels and aliases search for themselves.
- The query lives in the address bar (`/?q=trash&category=interface&icon=delete-01`).

## Design

The shell (top bar, hero, dotted bands, sidebar, footer) is the component gallery's: an app cannot
import another app, so `src/styles/shell.css` is a copy of its `lab.css` without the parts the controls
now take from `@forgeron/ui`, and `public/fonts` a copy of Forgeron Sans. The theme switch shares the
component gallery's saved choice. The controls are Forgeron UI's own: `SearchBox`, `Segmented`,
`Slider`, `Switch`, `Button`, `IconButton`, `Badge`, `EmptyState`, `Toaster`; every wait is a
`PixelLoader`.
