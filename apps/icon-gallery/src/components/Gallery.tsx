import type { IconVariant } from "@forgeron/icons";
import { ArrowDown01Icon, Copy01Icon } from "@forgeron/icons";
import { Icon } from "@forgeron/icons/react";
// The renderer alone: the package entry re-exports every icon, which the island should not load.
import { toSvg } from "@forgeron/icons/render";
import {
  ActionMenu,
  Button,
  EmptyState,
  Input,
  PixelLoader,
  Segmented,
  type ActionMenuEntry,
} from "@forgeron/ui";
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { copyText, download, rasterize } from "../lib/export";
import { gridStep, TILE_SIZES } from "../lib/grid";
import { createLoader, type Catalog, type GalleryEntry, type Loader } from "../lib/loader";
import {
  countByCategory,
  EMPTY_QUERY,
  filterEntries,
  queryFromSearch,
  searchFromQuery,
  type GalleryQuery,
} from "../lib/search";

// The explorer: categories on the left, search and the grid in the middle, the open icon on the
// right. One button copies the SVG; its chevron holds the other ways to take the icon.

const PAGE = 360;
const DEFAULT_ICON = "anvil";

/** The colours to try an icon in. The first is the page's own ink, so a pasted SVG follows the text. */
const COLORS = [
  { id: "ink", label: "Ink", value: "currentColor" },
  { id: "red", label: "Red", value: "#E5484D" },
  { id: "orange", label: "Orange", value: "#F76B15" },
  { id: "green", label: "Green", value: "#30A46C" },
  { id: "blue", label: "Blue", value: "#3E63DD" },
  { id: "violet", label: "Violet", value: "#8E4EC6" },
] as const;

const initial = () => queryFromSearch(window.location.search);

function Tile({
  entry,
  loader,
  variant,
  open,
  onOpen,
}: {
  entry: GalleryEntry;
  loader: Loader;
  variant: IconVariant;
  open: boolean;
  onOpen: (name: string) => void;
}) {
  const data = loader.get(entry.name);
  return (
    <li className="ex-cell">
      <button
        type="button"
        className="ex-tile"
        data-name={entry.name}
        aria-pressed={open}
        title={data?.description ?? entry.name}
        onClick={() => onOpen(entry.name)}
      >
        {data ? (
          <Icon icon={data.icon} variant={entry.duo ? variant : "mono"} size={TILE_SIZES.s} />
        ) : (
          <PixelLoader cells={3} size="sm" pattern="wave" />
        )}
        <small>{entry.name}</small>
      </button>
    </li>
  );
}

function GalleryBody({ version }: { version: string }) {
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
  const [colour, setColour] = useState<(typeof COLORS)[number]["id"]>("ink");
  const [open, setOpen] = useState<string>(() => initial().icon ?? DEFAULT_ICON);
  // On a phone the icon opens in a sheet over the grid; elsewhere the side panel is always there.
  const [sheet, setSheet] = useState(false);
  const pick = (name: string) => {
    setOpen(name);
    setSheet(true);
  };
  const [done, setDone] = useState("");
  const grid = useRef<HTMLUListElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLLIElement>(null);
  const deferredText = useDeferredValue(query.text);
  // How many tiles are shown, for this query only: a new query starts again from one page.
  const key = JSON.stringify({ ...query, text: deferredText });
  const [page, setPage] = useState({ key, limit: PAGE });
  const limit = page.key === key ? page.limit : PAGE;

  // The address bar holds the query, so a search, a category or an icon can be linked.
  useEffect(() => {
    const next = `${window.location.pathname}${searchFromQuery({ ...query, icon: open === DEFAULT_ICON ? null : open })}`;
    try {
      window.history.replaceState(window.history.state, "", next);
    } catch {
      // A sandboxed frame may refuse to change the address: the explorer works without it.
    }
  }, [query, open]);

  const results = useMemo(
    () => filterEntries(entries, { ...query, text: deferredText }),
    [entries, query, deferredText],
  );
  const more = results.length > limit;
  useEffect(() => {
    const el = sentinel.current;
    if (!more || !el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setPage({ key, limit: limit + PAGE });
      },
      { root: scroller.current, rootMargin: "800px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [key, limit, more]);

  // `/` goes to the search from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest("input, textarea, select");
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        document.querySelector<HTMLInputElement>(".ex-search input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const shown = useMemo(() => results.slice(0, limit), [results, limit]);
  const openEntry = byName.get(open);
  const openData = openEntry ? loader.get(openEntry.name) : undefined;
  // The batches of the tiles on screen and of the open icon, each asked once.
  useEffect(() => loader.need(shown), [loader, shown]);
  useEffect(() => {
    if (openEntry) loader.need([openEntry]);
  }, [loader, openEntry]);

  const update = (patch: Partial<GalleryQuery>) => setQuery((q) => ({ ...q, ...patch }));
  const picked = COLORS.find((c) => c.id === colour) ?? COLORS[0];
  const tone = openEntry?.duo ? variant : "mono";

  const act = async (id: string, text: string) => {
    try {
      await copyText(text);
      setDone(id);
    } catch {
      setDone("refused");
    }
    setTimeout(() => setDone(""), 1400);
  };

  const svgOf = () =>
    openData ? toSvg(openData.icon, { size: 24, variant: tone, color: picked.value }) : "";
  const reactOf = () => {
    if (!openEntry || !openData) return "";
    const props = [`icon={${openData.export}}`];
    if (tone === "duo") props.push(`variant="duo"`);
    if (picked.value !== "currentColor") props.push(`color="${picked.value}"`);
    return `<Icon ${props.join(" ")} />`;
  };
  const onSelect = (id: string) => {
    if (!openEntry || !openData) return;
    if (id === "name") void act(id, openEntry.name);
    if (id === "react") void act(id, reactOf());
    if (id === "import") void act(id, `import { ${openData.export} } from "@forgeron/icons";`);
    if (id === "download-svg") {
      download(
        new Blob([toSvg(openData.icon, { size: 96, variant: tone, color: picked.value })], {
          type: "image/svg+xml",
        }),
        `${openEntry.name}.svg`,
      );
    }
    if (id === "download-png") {
      const ink = picked.value === "currentColor" ? "#0a0a0a" : picked.value;
      void rasterize(
        toSvg(openData.icon, { size: 96, variant: tone, color: ink }),
        96,
        "png",
        null,
      ).then((blob) => download(blob, `${openEntry.name}.png`));
    }
  };
  const label = (id: string, text: string) => (done === id ? "Copied" : text);
  const menu: ActionMenuEntry[] = [
    { id: "name", label: label("name", "Copy name") },
    { id: "react", label: label("react", "Copy React") },
    { id: "import", label: label("import", "Copy import") },
    { separator: true },
    { id: "download-svg", label: "Download SVG" },
    { id: "download-png", label: "Download PNG" },
  ];

  // Arrows walk the grid row by row, as before.
  const onGridKey = (e: ReactKeyboardEvent<HTMLUListElement>) => {
    const tile = (e.target as HTMLElement).closest<HTMLButtonElement>(".ex-tile");
    if (!tile || !grid.current) return;
    const tiles = [...grid.current.querySelectorAll<HTMLButtonElement>(".ex-tile")];
    const step = gridStep(e.key, grid.current);
    if (step !== 0) {
      e.preventDefault();
      tiles[Math.max(0, Math.min(tiles.length - 1, tiles.indexOf(tile) + step))]?.focus();
    }
  };

  const category = totals.find((c) => c.id === query.category);
  const side: CSSProperties = {
    ["--icon-secondary" as string]: picked.value === "currentColor" ? "var(--ink)" : picked.value,
  };
  const sizeOf = (s: number) => (openData ? s : 0);

  return (
    <main className="ic ic-wide">
      <div className="ex">
        <nav className="ex-cats" aria-label="Categories">
          <button
            type="button"
            aria-pressed={query.category === null}
            onClick={() => update({ category: null })}
          >
            All <span>{entries.length.toLocaleString("en")}</span>
          </button>
          {totals.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={query.category === c.id}
              onClick={() => update({ category: query.category === c.id ? null : c.id })}
            >
              {c.label} <span>{c.total.toLocaleString("en")}</span>
            </button>
          ))}
        </nav>

        <section className="ex-main" aria-label="Icons">
          <div className="ex-bar fg-bar">
            <Input
              className="ex-search"
              aria-label="Search icons by name, label or alias"
              placeholder={`Search ${entries.length.toLocaleString("en")} icons`}
              value={query.text}
              onChange={(e) => update({ text: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Escape") update({ text: "" });
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  grid.current?.querySelector<HTMLElement>(".ex-tile")?.focus();
                }
              }}
              autoComplete="off"
              spellCheck={false}
            />
            <Segmented
              label="Tone"
              size="sm"
              value={variant}
              onChange={(v) => setVariant(v as IconVariant)}
              options={[
                { value: "mono", label: "One tone" },
                { value: "duo", label: "Two tones" },
              ]}
            />
          </div>
          <span className="ex-count">
            {results.length.toLocaleString("en")} {results.length === 1 ? "icon" : "icons"}
            {category ? ` in ${category.label}` : ""}
            {query.text ? ` for “${query.text}”` : ""}
          </span>
          <div className="ex-scroll" ref={scroller}>
            {!catalog ? (
              <div className="ex-empty">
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
              <div className="ex-empty">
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
              <ul ref={grid} className="ex-tiles" aria-label="Results" onKeyDown={onGridKey}>
                {shown.map((entry) => (
                  <Tile
                    key={entry.name}
                    entry={entry}
                    loader={loader}
                    variant={variant}
                    open={entry.name === open}
                    onOpen={pick}
                  />
                ))}
                {more ? (
                  <li ref={sentinel} className="ex-more" aria-hidden="true">
                    <PixelLoader cells={3} size="md" />
                  </li>
                ) : null}
              </ul>
            )}
          </div>
        </section>

        {sheet ? (
          <button
            type="button"
            className="ex-sheet-veil"
            aria-label="Close"
            onClick={() => setSheet(false)}
          />
        ) : null}
        <aside
          className="ex-side"
          aria-label="Icon"
          style={side}
          data-sheet={sheet ? "" : undefined}
        >
          {openEntry ? (
            <>
              <button
                type="button"
                className="ex-sheet-close"
                aria-label="Close"
                onClick={() => setSheet(false)}
              >
                Close
              </button>
              <div
                className="ex-big ic-grid-bg"
                style={{ ["--g" as string]: openData?.icon.grid ?? 12 }}
              >
                {openData ? (
                  <Icon icon={openData.icon} variant={tone} size={320} color={picked.value} />
                ) : (
                  <PixelLoader cells={5} size="lg" pattern="wave" />
                )}
              </div>
              <div>
                <h2 className="ex-name">{openEntry.name}</h2>
                <p className="ex-desc">{openData?.description ?? ""}</p>
              </div>
              <div className="ex-split">
                <Button
                  variant="primary"
                  disabled={!openData}
                  onClick={() => void act("svg", svgOf())}
                >
                  <Icon icon={Copy01Icon} size={12} variant="mono" />
                  {done === "svg"
                    ? "Copied"
                    : done === "refused"
                      ? "Clipboard refused"
                      : "Copy SVG"}
                </Button>
                <span className="ex-split-sep" aria-hidden="true" />
                <ActionMenu
                  label="Other ways to take the icon"
                  align="end"
                  trigger={
                    <Button
                      variant="primary"
                      size="icon"
                      disabled={!openData}
                      aria-label="Other ways to take the icon"
                    >
                      <Icon icon={ArrowDown01Icon} size={12} variant="mono" />
                    </Button>
                  }
                  items={menu}
                  onSelect={onSelect}
                />
              </div>
              <div className="ex-views">
                {[16, 24, 48].map((s) => (
                  <figure key={s}>
                    {openData ? (
                      <Icon
                        icon={openData.icon}
                        variant={tone}
                        size={sizeOf(s)}
                        color={picked.value}
                      />
                    ) : null}
                    <figcaption>{s} px</figcaption>
                  </figure>
                ))}
              </div>
              <div className="ex-swatches" role="group" aria-label="Colour">
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={colour === c.id}
                    aria-label={c.label}
                    title={c.label}
                    onClick={() => setColour(c.id)}
                    style={{ background: c.value === "currentColor" ? "var(--ink)" : c.value }}
                  />
                ))}
              </div>
              <dl className="ex-facts">
                <div>
                  <dt>Category</dt>
                  <dd>{catalog?.categories.find((c) => c.id === openEntry.category)?.label}</dd>
                </div>
                <div>
                  <dt>Grid</dt>
                  <dd>
                    {openData?.icon.grid} × {openData?.icon.grid}
                  </dd>
                </div>
                <div>
                  <dt>Import</dt>
                  <dd>{openData?.export}</dd>
                </div>
                {openEntry.aliases.length > 0 ? (
                  <div>
                    <dt>Also called</dt>
                    <dd>{openEntry.aliases.slice(0, 3).join(", ")}</dd>
                  </div>
                ) : null}
                {openData?.trademark ? (
                  <div>
                    <dt>Trademark</dt>
                    <dd>{openData.trademark}</dd>
                  </div>
                ) : null}
              </dl>
            </>
          ) : (
            <p className="ex-desc">Pick an icon to see it larger and take it.</p>
          )}
        </aside>
      </div>
    </main>
  );
}

export default function Gallery({ version }: { version: string }) {
  return <GalleryBody version={version} />;
}
