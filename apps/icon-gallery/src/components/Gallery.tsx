import type { IconVariant } from "@forgeron/icons";
import { Copy01Icon, GridViewIcon } from "@forgeron/icons";
import { Icon } from "@forgeron/icons/react";
// The renderer alone: the package entry re-exports every icon, which the island should not load.
import { toSvg } from "@forgeron/icons/render";
import {
  Button,
  EmptyState,
  IconButton,
  PixelLoader,
  SearchBox,
  Segmented,
  Select,
  Toaster,
  useToast,
} from "@forgeron/ui";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { copyText } from "../lib/export";
import { createLoader, type Catalog, type GalleryEntry, type Loader } from "../lib/loader";
import {
  countByCategory,
  EMPTY_QUERY,
  filterEntries,
  queryFromSearch,
  searchFromQuery,
  type GalleryQuery,
} from "../lib/search";
import { gridStep, TILE_SIZES, type TileSize } from "../lib/grid";
import { IconPanel } from "./IconPanel";

const PAGE = 240;

/** The query in the address bar when the page opens (the island renders on the client only). */
const initial = () => queryFromSearch(window.location.search);

/** One icon of the grid: a slab that opens the detail, a key that copies the SVG at once. */
function Tile({
  entry,
  loader,
  variant,
  size,
  open,
  onOpen,
  onCopy,
}: {
  entry: GalleryEntry;
  loader: Loader;
  variant: IconVariant;
  size: number;
  open: boolean;
  onOpen: (name: string) => void;
  onCopy: (entry: GalleryEntry) => void;
}) {
  const data = loader.get(entry.name);
  return (
    <li className="ig-cell">
      <button
        type="button"
        className="ig-tile"
        data-name={entry.name}
        aria-pressed={open}
        title={data?.description ?? entry.name}
        onClick={() => onOpen(entry.name)}
      >
        <span className="ig-tile-art">
          {data ? (
            <Icon icon={data.icon} variant={entry.duo ? variant : "mono"} size={size} />
          ) : (
            <PixelLoader cells={3} size="sm" pattern="wave" />
          )}
        </span>
        <span className="ig-tile-name">{entry.name}</span>
      </button>
      <IconButton
        icon={Copy01Icon}
        label={`Copy the SVG of ${entry.name}`}
        size="sm"
        variant="boxed"
        className="ig-tile-copy"
        tabIndex={-1}
        disabled={!data}
        onClick={() => onCopy(entry)}
      />
    </li>
  );
}

function GalleryBody({ version }: { version: string }) {
  const toast = useToast();
  const loader = useMemo(() => createLoader(version), [version]);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    loader.catalog().then(setCatalog, () => setFailed(true));
  }, [loader]);
  // Renders again whenever a batch of drawings arrives.
  useSyncExternalStore(loader.subscribe, loader.size);
  const entries = useMemo(() => catalog?.entries ?? [], [catalog]);
  const totals = useMemo(
    () => (catalog ? countByCategory(catalog.entries, catalog.categories) : []),
    [catalog],
  );
  const byName = useMemo(() => new Map(entries.map((e) => [e.name, e])), [entries]);

  const [query, setQuery] = useState<GalleryQuery>(() => {
    const { icon: _icon, ...q } = initial();
    return q;
  });
  const [variant, setVariant] = useState<IconVariant>("duo");
  const [tileSize, setTileSize] = useState<TileSize>("m");
  const [open, setOpen] = useState<string | null>(() => initial().icon);
  const grid = useRef<HTMLUListElement>(null);
  const sentinel = useRef<HTMLLIElement>(null);
  const deferredText = useDeferredValue(query.text);
  // How many tiles are shown, for this query only: a new query starts again from one page.
  const key = JSON.stringify({ ...query, text: deferredText });
  const [page, setPage] = useState({ key, limit: PAGE });
  const limit = page.key === key ? page.limit : PAGE;

  // The address bar holds the query, so a search, a category or an icon can be linked.
  useEffect(() => {
    const next = `${window.location.pathname}${searchFromQuery({ ...query, icon: open })}`;
    try {
      window.history.replaceState(window.history.state, "", next);
    } catch {
      // A sandboxed frame may refuse to change the address: the gallery works without it.
    }
  }, [query, open]);

  const results = useMemo(
    () => filterEntries(entries, { ...query, text: deferredText }),
    [entries, query, deferredText],
  );

  // The sentinel exists only once the index is in and while tiles remain: observe it again then.
  const more = results.length > limit;
  useEffect(() => {
    const el = sentinel.current;
    if (!more || !el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setPage({ key, limit: limit + PAGE });
      },
      { rootMargin: "800px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [key, limit, more]);

  // `/` goes to the search from anywhere, as on the component gallery.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest("input, textarea, select");
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        document.querySelector<HTMLInputElement>(".ig-search input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const update = useCallback(
    (patch: Partial<GalleryQuery>) => setQuery((q) => ({ ...q, ...patch })),
    [],
  );
  const shown = useMemo(() => results.slice(0, limit), [results, limit]);
  const openEntry = open ? byName.get(open) : undefined;
  // The batches of the tiles on screen and of the open icon, each asked once.
  useEffect(() => loader.need(shown), [loader, shown]);
  useEffect(() => {
    if (openEntry) loader.need([openEntry]);
  }, [loader, openEntry]);

  const copySvg = useCallback(
    async (entry: GalleryEntry) => {
      const data = loader.get(entry.name);
      if (!data) return;
      try {
        await copyText(toSvg(data.icon, { variant: entry.duo ? variant : "mono" }));
        toast.add({ title: `Copied ${entry.name}`, description: "The SVG, in currentColor." });
      } catch {
        toast.add({ title: "The clipboard refused", type: "danger" });
      }
    },
    [loader, variant, toast],
  );

  const move = useCallback(
    (step: number) => {
      const i = results.findIndex((e) => e.name === open);
      const next = results[(i + step + results.length) % results.length];
      if (!next) return;
      setOpen(next.name);
      // Brings the new tile into view, the panel stays where it is.
      grid.current
        ?.querySelector<HTMLElement>(`[data-name="${next.name}"]`)
        ?.scrollIntoView({ block: "nearest" });
    },
    [results, open],
  );

  // Arrows walk the grid row by row, Enter opens (the button's own), C copies the SVG.
  const onGridKey = (e: ReactKeyboardEvent<HTMLUListElement>) => {
    const tile = (e.target as HTMLElement).closest<HTMLButtonElement>(".ig-tile");
    if (!tile || !grid.current) return;
    const tiles = [...grid.current.querySelectorAll<HTMLButtonElement>(".ig-tile")];
    const at = tiles.indexOf(tile);
    const step = gridStep(e.key, grid.current);
    if (step !== 0) {
      e.preventDefault();
      tiles[Math.max(0, Math.min(tiles.length - 1, at + step))]?.focus();
      return;
    }
    if (e.key === "c" && !e.metaKey && !e.ctrlKey) {
      const entry = byName.get(tile.dataset.name ?? "");
      if (entry) void copySvg(entry);
    }
  };

  const category = totals.find((c) => c.id === query.category);
  const art = TILE_SIZES[tileSize];

  return (
    <div className="ig" data-open={openEntry ? "" : undefined}>
      <aside className="side ig-side" aria-label="Categories">
        <div className="side-group">
          <p className="side-head">Categories</p>
          <button
            type="button"
            className="ig-cat"
            aria-current={query.category === null ? "page" : undefined}
            onClick={() => update({ category: null })}
          >
            <span>All icons</span>
            <span className="ig-count">{entries.length.toLocaleString("en")}</span>
          </button>
          {totals.map((c) => (
            <button
              key={c.id}
              type="button"
              className="ig-cat"
              aria-current={query.category === c.id ? "page" : undefined}
              onClick={() => update({ category: query.category === c.id ? null : c.id })}
            >
              <span>{c.label}</span>
              <span className="ig-count">{c.total.toLocaleString("en")}</span>
            </button>
          ))}
        </div>
        <p className="ig-side-note t-small">
          Categories and labels are our own taxonomy, drawn from the names.
        </p>
      </aside>

      <section className="ig-main" aria-label="Icons">
        <div className="ig-bar">
          <SearchBox
            className="ig-search"
            shortcut="/"
            aria-label="Search icons by name, label or alias"
            placeholder={`Search ${entries.length.toLocaleString("en")} icons…`}
            value={query.text}
            onChange={(e) => update({ text: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Escape") update({ text: "" });
              if (e.key === "ArrowDown") {
                e.preventDefault();
                grid.current?.querySelector<HTMLElement>(".ig-tile")?.focus();
              }
            }}
            autoComplete="off"
            spellCheck={false}
          />
          <Select
            className="ig-cat-select"
            aria-label="Category"
            value={query.category ?? ""}
            onChange={(e) => update({ category: e.target.value || null })}
            options={[
              { value: "", label: `All icons (${entries.length})` },
              ...totals.map((c) => ({ value: c.id, label: `${c.label} (${c.total})` })),
            ]}
          />
          <Segmented
            label="Variant"
            value={variant}
            onChange={(v) => setVariant(v as IconVariant)}
            options={[
              { value: "mono", label: "Mono" },
              { value: "duo", label: "Duo" },
            ]}
          />
          <Segmented
            label="Size in the grid"
            value={tileSize}
            onChange={(v) => setTileSize(v as TileSize)}
            options={(Object.keys(TILE_SIZES) as TileSize[]).map((s) => ({
              value: s,
              label: String(TILE_SIZES[s]),
              ariaLabel: `${TILE_SIZES[s]} pixels`,
            }))}
          />
        </div>
        <div className="ig-status">
          <span className="ig-status-count">
            <strong>{results.length.toLocaleString("en")}</strong>{" "}
            {results.length === 1 ? "icon" : "icons"}
            {category ? <> in {category.label}</> : null}
            {query.text ? <> for “{query.text}”</> : null}
          </span>
          <span className="ig-status-keys">
            <Icon icon={GridViewIcon} size={12} variant="mono" /> Arrows to move, Enter to open, C
            to copy
          </span>
        </div>

        {!catalog ? (
          <div className="ig-empty">
            {failed ? (
              <EmptyState
                title="The catalog did not load"
                description="Check the connection, then reload the page."
              />
            ) : (
              <PixelLoader cells={5} size="lg" pattern="wave" label="Loading the catalog" />
            )}
          </div>
        ) : results.length === 0 ? (
          <div className="ig-empty">
            <EmptyState
              title="No icon matches"
              description="Try another word, a synonym, or clear the filters."
              action={
                <Button size="sm" onClick={() => setQuery(EMPTY_QUERY)}>
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <ul
            ref={grid}
            className="ig-grid"
            data-size={tileSize}
            aria-label="Results"
            onKeyDown={onGridKey}
          >
            {shown.map((entry) => (
              <Tile
                key={entry.name}
                entry={entry}
                loader={loader}
                variant={variant}
                size={art}
                open={entry.name === open}
                onOpen={setOpen}
                onCopy={copySvg}
              />
            ))}
            {shown.length < results.length ? (
              <li ref={sentinel} className="ig-more" aria-hidden="true">
                <PixelLoader cells={3} size="md" />
              </li>
            ) : null}
          </ul>
        )}
      </section>

      {openEntry && catalog ? (
        <IconPanel
          entry={openEntry}
          data={loader.get(openEntry.name)}
          categories={catalog.categories}
          variant={variant}
          onVariant={setVariant}
          onClose={() => {
            const name = openEntry.name;
            setOpen(null);
            grid.current?.querySelector<HTMLElement>(`[data-name="${name}"]`)?.focus();
          }}
          onMove={move}
          onCategory={(id) => update({ category: id, text: "" })}
          onSearch={(text) => update({ text, category: null })}
        />
      ) : null}
    </div>
  );
}

export default function Gallery({ version }: { version: string }) {
  return (
    <Toaster limit={2}>
      <GalleryBody version={version} />
    </Toaster>
  );
}
