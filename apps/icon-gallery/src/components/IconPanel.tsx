import type { IconRenderOptions, IconVariant } from "@forgeron/icons";
import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon } from "@forgeron/icons";
import { Icon } from "@forgeron/icons/react";
// The renderer alone: the package entry re-exports every icon, which a page should not load.
import { toSvg } from "@forgeron/icons/render";
import { Badge, Button, IconButton, PixelLoader, Segmented, Slider, Switch } from "@forgeron/ui";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  copyText,
  download,
  importSnippet,
  rasterize,
  reactSnippet,
  type RasterFormat,
} from "../lib/export";
import type { GalleryEntry, IconData } from "../lib/loader";

type Backdrop = "auto" | "light" | "dark" | "checker";

interface Settings {
  size: number;
  /** null: the text colour of the page (`currentColor`). */
  color: string | null;
  /** null: the primary tone at 40%, the package's default. */
  secondaryColor: string | null;
  backdrop: Backdrop;
  grid: boolean;
}

const DEFAULTS: Settings = {
  size: 96,
  color: null,
  secondaryColor: null,
  backdrop: "auto",
  grid: false,
};

/** A key that says what it did for a moment: Copied, Saved, Failed. */
function Action({
  label,
  done = "Copied",
  run,
  disabled,
  primary,
}: {
  label: string;
  done?: string;
  run: () => Promise<void> | void;
  disabled?: boolean;
  primary?: boolean;
}) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 1400);
    return () => clearTimeout(t);
  }, [state]);
  return (
    <Button
      size="sm"
      variant={primary ? "primary" : "secondary"}
      disabled={disabled}
      onClick={async () => {
        try {
          await run();
          setState("done");
        } catch {
          setState("failed");
        }
      }}
    >
      {state === "done" ? done : state === "failed" ? "Failed" : label}
    </Button>
  );
}

/** A colour well: the swatch is the native picker, the reset key goes back to the theme's ink. */
function ColorWell({
  label,
  value,
  fallback,
  disabled,
  onChange,
}: {
  label: string;
  value: string | null;
  fallback: string;
  disabled?: boolean;
  onChange: (value: string | null) => void;
}) {
  return (
    <div className="ig-well" data-disabled={disabled ? "" : undefined}>
      <label className="ig-well-pick">
        <input
          type="color"
          value={value ?? "#808080"}
          disabled={disabled}
          aria-label={label}
          onChange={(e) => onChange(e.target.value)}
        />
        <span
          className="ig-well-mark"
          data-auto={value ? undefined : ""}
          style={value ? { background: value } : undefined}
          aria-hidden="true"
        />
        <span className="ig-well-text">
          <span>{label}</span>
          <code>{value ?? fallback}</code>
        </span>
      </label>
      {value ? (
        <button type="button" className="ig-well-reset" onClick={() => onChange(null)}>
          Reset
        </button>
      ) : null}
    </div>
  );
}

/**
 * The open icon, docked beside the grid: a stage to look at it, the settings of the copy, then the
 * copy and download keys and what the catalog knows of it. It keeps its settings from icon to icon.
 */
export function IconPanel({
  entry,
  data,
  categories,
  variant,
  onVariant,
  onClose,
  onMove,
  onCategory,
  onSearch,
}: {
  entry: GalleryEntry;
  /** Undefined while the batch of the icon is on its way. */
  data: IconData | undefined;
  categories: readonly { id: string; label: string }[];
  variant: IconVariant;
  onVariant: (v: IconVariant) => void;
  onClose: () => void;
  onMove: (step: number) => void;
  onCategory: (id: string) => void;
  onSearch: (text: string) => void;
}) {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const stage = useRef<HTMLDivElement>(null);
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setS((p) => ({ ...p, [key]: value }));

  // Escape closes; the arrows go to the next icon unless a control has the keys.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key === "Escape" && !target?.closest("input")) onClose();
      const busy = target?.closest("input, select, textarea, [role=slider], .ig-grid");
      if (busy) return;
      if (e.key === "ArrowRight") onMove(1);
      if (e.key === "ArrowLeft") onMove(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onMove]);

  const drawn = data?.icon;
  const duo = entry.duo && variant === "duo";
  // What the copies carry: only what was changed from the defaults, so a pasted SVG follows the
  // colour of the text around it.
  const options: IconRenderOptions = {
    variant: duo ? "duo" : "mono",
    size: s.size,
    ...(s.color ? { color: s.color } : {}),
    ...(duo && s.secondaryColor ? { secondaryColor: s.secondaryColor } : {}),
  };
  const svg = drawn ? toSvg(drawn, options) : null;
  const file = (ext: string) => `${entry.name}${duo ? "-duo" : ""}-${s.size}.${ext}`;
  // A picture has no text around it: the theme's ink is written in, as the stage shows it.
  const raster = (format: RasterFormat) => async () => {
    if (!drawn || !stage.current) throw new Error("Not loaded yet");
    const style = getComputedStyle(stage.current);
    const ink = s.color ?? style.color;
    const picture = toSvg(drawn, {
      ...options,
      color: ink,
      ...(duo
        ? { secondaryColor: s.secondaryColor ?? ink, secondaryOpacity: s.secondaryColor ? 1 : 0.4 }
        : {}),
    });
    const ground = s.backdrop === "checker" ? null : style.backgroundColor;
    download(
      await rasterize(picture, s.size, format, format === "jpg" ? ground : null),
      file(format),
    );
  };
  const category = categories.find((c) => c.id === entry.category);
  const previewSize = Math.min(s.size, 192);
  const cell = drawn ? previewSize / drawn.grid : 0;
  const words = [...new Set([...entry.name.split("-"), ...entry.labels])];

  return (
    <aside className="ig-panel" aria-labelledby="ig-panel-title">
      <header className="ig-panel-head">
        <div className="ig-panel-id">
          <h2 id="ig-panel-title" className="ig-panel-name">
            {entry.name}
          </h2>
          <code className="ig-panel-export">{data?.export ?? "…"}</code>
        </div>
        <div className="ig-panel-nav">
          <IconButton
            icon={ArrowLeft01Icon}
            label="Previous icon"
            size="sm"
            onClick={() => onMove(-1)}
          />
          <IconButton
            icon={ArrowRight01Icon}
            label="Next icon"
            size="sm"
            onClick={() => onMove(1)}
          />
          <IconButton icon={Cancel01Icon} label="Close" size="sm" onClick={onClose} />
        </div>
      </header>

      <div
        ref={stage}
        className="ig-stage"
        data-backdrop={s.backdrop}
        style={
          {
            "--cell": `${cell}px`,
            ...(s.color ? { color: s.color } : {}),
          } as CSSProperties
        }
      >
        <span className="ig-stage-meta">
          {drawn ? `${drawn.grid}×${drawn.grid} grid` : ""} · {s.size}px
        </span>
        <div
          className="ig-stage-art"
          data-grid={s.grid && drawn ? "" : undefined}
          style={{ width: previewSize, height: previewSize }}
        >
          {drawn ? (
            <Icon icon={drawn} {...options} size={previewSize} />
          ) : (
            <PixelLoader cells={5} size="md" label="Loading the drawing" />
          )}
        </div>
        {drawn ? (
          <div className="ig-stage-sizes" aria-label="At small sizes">
            {[12, 16, 24, 36].map((px) => (
              <span key={px} className="ig-stage-size">
                <Icon icon={drawn} {...options} size={px} />
                <span>{px}</span>
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="ig-panel-body">
        <div className="ig-controls">
          <div className="ig-row">
            <span className="ig-row-label">Variant</span>
            {entry.duo ? (
              <Segmented
                label="Variant"
                value={duo ? "duo" : "mono"}
                onChange={(v) => onVariant(v as IconVariant)}
                options={[
                  { value: "mono", label: "Mono" },
                  { value: "duo", label: "Duo" },
                ]}
              />
            ) : (
              <span className="ig-row-note">One tone only</span>
            )}
          </div>
          <div className="ig-row">
            <span className="ig-row-label">Backdrop</span>
            <Segmented
              label="Backdrop"
              value={s.backdrop}
              onChange={(v) => set("backdrop", v as Backdrop)}
              options={[
                { value: "auto", label: "Theme" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "checker", label: "None" },
              ]}
            />
          </div>
          <Slider
            label="Size"
            showValue
            min={12}
            max={512}
            step={drawn?.grid ?? 12}
            value={s.size}
            onChange={(v) => set("size", typeof v === "number" ? v : v[0])}
            marks={[24, 96, 192, 512]}
          />
          <div className="ig-wells">
            <ColorWell
              label="Primary"
              value={s.color}
              fallback="currentColor"
              onChange={(v) => set("color", v)}
            />
            <ColorWell
              label="Secondary"
              value={duo ? s.secondaryColor : null}
              fallback={duo ? "primary · 40%" : "duo only"}
              disabled={!duo}
              onChange={(v) => set("secondaryColor", v)}
            />
          </div>
          <Switch
            label="Show the pixel grid"
            checked={s.grid}
            disabled={!drawn}
            onChange={(e) => set("grid", e.target.checked)}
          />
        </div>

        <div className="ig-actions">
          <span className="ig-row-label">Copy</span>
          <div className="ig-keys">
            <Action label="SVG" primary disabled={!svg} run={() => copyText(svg ?? "")} />
            <Action
              label="React"
              disabled={!data}
              run={() => copyText(data ? reactSnippet(data, options) : "")}
            />
            <Action
              label="Import"
              disabled={!data}
              run={() => copyText(data ? importSnippet(data) : "")}
            />
            <Action label="Name" run={() => copyText(entry.name)} />
          </div>
          <span className="ig-row-label">Download</span>
          <div className="ig-keys">
            <Action
              label="SVG"
              done="Saved"
              disabled={!svg}
              run={() => download(new Blob([svg ?? ""], { type: "image/svg+xml" }), file("svg"))}
            />
            <Action label="PNG" done="Saved" disabled={!svg} run={raster("png")} />
            <Action label="WEBP" done="Saved" disabled={!svg} run={raster("webp")} />
            <Action label="JPG" done="Saved" disabled={!svg} run={raster("jpg")} />
          </div>
        </div>

        <pre className="ig-snippet">
          <code>{data ? reactSnippet(data, options) : "…"}</code>
        </pre>

        <dl className="ig-spec">
          <dt>Category</dt>
          <dd>
            <button type="button" className="ig-link" onClick={() => onCategory(entry.category)}>
              {category?.label ?? entry.category}
            </button>
          </dd>
          <dt>Description</dt>
          <dd>{data?.description ?? "…"}</dd>
          {entry.aliases.length > 0 ? (
            <>
              <dt>Aliases</dt>
              <dd className="ig-words">
                {entry.aliases.map((a) => (
                  <button key={a} type="button" className="ig-word" onClick={() => onSearch(a)}>
                    <Badge>{a}</Badge>
                  </button>
                ))}
              </dd>
            </>
          ) : null}
          <dt>Labels</dt>
          <dd className="ig-words">
            {words.map((l) => (
              <button key={l} type="button" className="ig-word" onClick={() => onSearch(l)}>
                <Badge>{l}</Badge>
              </button>
            ))}
          </dd>
          {data?.reference ? (
            <>
              <dt>Reference</dt>
              <dd>{data.reference}</dd>
            </>
          ) : null}
          {data?.trademark ? (
            <>
              <dt>Trademark</dt>
              <dd>
                <Badge tone="warning">Third-party brand</Badge> {data.trademark}
              </dd>
            </>
          ) : null}
        </dl>
      </div>
    </aside>
  );
}
