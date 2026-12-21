# @forgeron/icon-gallery

The gallery of [`@forgeron/icons`](../../packages/icons/README.md), in the same identity as the component
gallery ([`apps/ui-gallery`](../ui-gallery/README.md)), on `icons.forgeron.sh`. A release of `@forgeron/icons`
deploys it; a pull request that touches it gets a preview link.

```sh
bun run --cwd apps/icon-gallery dev   # http://localhost:5179
```

- `/`: the landing page. How the icons are drawn (a live editor of the 12 rows), one tone or two,
  the sizes that stay sharp, how to install and use them.
- `/explore`: the catalog, as a tool. Search by name, label or alias (`/` focuses the search, Escape
  clears it, the down arrow goes to the grid), filter by category, switch one or two tones. An icon
  opens on the right with its sizes and a colour to try it in; one button copies the SVG, and its
  chevron copies the name, the React line or the import, or downloads the SVG or a PNG. The query
  lives in the address bar (`/explore?q=trash&category=interface&icon=delete-01`).

## Design

The page frame (header, footer) is the kit's: `SiteHeader` parts and `SiteFooter` of `@forgeron/ui`, as
on font.forgeron.sh. The explorer has a one-line footer, since it is a tool and not a page to read.
Only our own faces are used: Forgeron Pixel and Forgeron Text, copied into `public/fonts` until the
kit ships them. The catalog is fetched as JSON files under a content hash (`src/lib/loader.ts`).
