import {
  AnvilIcon,
  CloudIcon,
  DatabaseIcon,
  FireIcon,
  HammerIcon,
  HeartIcon,
  LockIcon,
  UserIcon,
  type IconDefinition,
} from "@forgeron/icons";
import { Icon } from "@forgeron/icons/react";
// The renderer alone: the package entry re-exports every icon, which the page should not load.
import { toSvg } from "@forgeron/icons/render";
import { Button, CommandLine, Segmented } from "@forgeron/ui";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { WALL } from "./wall";

// The landing page: how the icons are drawn and what for. The catalog is on /explore.

const HERO: readonly { name: string; icon: IconDefinition }[] = [
  { name: "anvil", icon: AnvilIcon },
  { name: "hammer", icon: HammerIcon },
  { name: "fire", icon: FireIcon },
  { name: "lock", icon: LockIcon },
  { name: "cloud", icon: CloudIcon },
  { name: "user", icon: UserIcon },
  { name: "database", icon: DatabaseIcon },
  { name: "heart", icon: HeartIcon },
];
const TONES = [AnvilIcon, CloudIcon, LockIcon, UserIcon, DatabaseIcon, FireIcon];

const pad = (rows: readonly string[], n = 12) =>
  Array.from({ length: n }, (_, y) => (rows[y] ?? "").padEnd(n, "."));

/** The second tone of every drawing on this page: the ink, softened. */
const SOFT: CSSProperties = {
  ["--icon-secondary" as string]: "var(--ink)",
  ["--icon-secondary-opacity" as string]: 0.4,
};

function Hero({ total }: { total: string }) {
  const [k, setK] = useState(0);
  const [rows, setRows] = useState(0);
  const { name, icon } = HERO[k % HERO.length] ?? HERO[0]!;
  // The icon draws itself row by row, rests, then the next one starts.
  useEffect(() => {
    const t = setTimeout(
      () => {
        if (rows < 12) setRows(rows + 1);
        else {
          setK((x) => x + 1);
          setRows(0);
        }
      },
      rows < 12 ? 110 : 2600,
    );
    return () => clearTimeout(t);
  }, [rows]);
  const shown = { ...icon, rows: pad(icon.rows, icon.grid).map((r, y) => (y < rows ? r : "")) };
  return (
    <section className="ic-hero">
      <div className="ic-hero-l">
        <h1>Pixel icons, drawn by hand.</h1>
        <p className="ic-lead">
          Every icon sits on a grid of twelve pixels, in one tone or two. {total} of them, free for
          any use.
        </p>
        <div className="ic-stack">
          <CommandLine>bun add @forgeron/icons</CommandLine>
          <div className="ic-row">
            <Button variant="primary" href="/explore">
              Explore the icons
            </Button>
            <Button href="#draw">See how they are drawn</Button>
          </div>
        </div>
      </div>
      <div>
        <button
          type="button"
          className="ic-stage ic-grid-bg"
          aria-label={`${name}, click for the next icon`}
          onClick={() => {
            setK((x) => x + 1);
            setRows(0);
          }}
        >
          <Icon
            icon={shown}
            variant="duo"
            size={480}
            style={{ width: "100%", height: "100%", ...SOFT }}
          />
        </button>
        <div className="ic-hero-sizes">
          {[12, 24, 36, 48].map((s) => (
            <Icon key={s} icon={icon} variant="duo" size={s} />
          ))}
          <span className="ic-meta" style={{ marginLeft: "auto" }}>
            {name}
          </span>
        </div>
      </div>
    </section>
  );
}

function Draw() {
  const start = pad(AnvilIcon.rows).join("\n");
  const [text, setText] = useState(start);
  const live = useMemo<IconDefinition>(
    () => ({
      name: "yours",
      style: "pixel",
      grid: 12,
      rows: pad(text.split("\n").map((r) => r.slice(0, 12))),
    }),
    [text],
  );
  return (
    <section className="ic-sec" id="draw">
      <h2 className="ic-h">Drawn, not traced</h2>
      <div className="ic-draw">
        <pre
          className="ic-rows"
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          aria-label="The rows of the icon, editable"
          onInput={(e) => setText(e.currentTarget.textContent ?? "")}
        >
          {start}
        </pre>
        <div>
          <div className="ic-canvas ic-grid-bg">
            <Icon icon={live} variant="duo" size={480} style={SOFT} />
          </div>
          <div className="ic-sizes">
            {[16, 24, 48].map((s) => (
              <figure key={s}>
                <Icon icon={live} variant="duo" size={s} style={SOFT} />
                <figcaption>{s} px</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
      <p className="ic-after">
        # is ink, o is the second tone. Each icon is drawn row by row, then judged at 16, 24 and 48
        pixels, on dark and on light. Edit the rows.
      </p>
    </section>
  );
}

function Tones() {
  const [variant, setVariant] = useState<"mono" | "duo">("duo");
  const [tint, setTint] = useState("ink");
  return (
    <section className="ic-sec" id="tones">
      <h2 className="ic-h">One tone or two</h2>
      <div className="ic-tones" data-tint={tint}>
        {TONES.map((icon) => (
          <Icon key={icon.name} icon={icon} variant={variant} size={96} />
        ))}
      </div>
      <div className="ic-row ic-tonebar">
        <Segmented
          label="Tone"
          size="sm"
          value={variant}
          onChange={(x) => setVariant(x as "mono" | "duo")}
          options={[
            { value: "mono", label: "One tone" },
            { value: "duo", label: "Two tones" },
          ]}
        />
        <Segmented
          label="Second tone"
          size="sm"
          value={tint}
          onChange={setTint}
          options={[
            { value: "ink", label: "Soft ink" },
            { value: "accent", label: "Accent" },
          ]}
        />
      </div>
    </section>
  );
}

function Scale() {
  return (
    <section className="ic-sec" id="sizes">
      <h2 className="ic-h">Sharp at every size</h2>
      <div className="ic-scale">
        {[12, 24, 36, 48, 96, 192].map((s) => (
          <figure key={s}>
            <Icon icon={AnvilIcon} variant="duo" size={s} style={SOFT} />
            <figcaption>{s} px</figcaption>
          </figure>
        ))}
      </div>
      <p className="ic-after">
        One grid pixel becomes a whole number of screen pixels when the size is a multiple of 12.
        Nothing blurs.
      </p>
    </section>
  );
}

const SNIPPETS: Record<string, string> = {
  react: `import { AnvilIcon } from "@forgeron/icons";\nimport { Icon } from "@forgeron/icons/react";\n\n<Icon icon={AnvilIcon} variant="duo" size={48} />`,
  svg: toSvg(AnvilIcon, { size: 48, variant: "duo" }).replace(/></g, ">\n  <"),
  script: `import { AnvilIcon, toSvg } from "@forgeron/icons";\n\nconst svg = toSvg(AnvilIcon, { size: 96, color: "#ededed" });`,
};

function Use() {
  const [tab, setTab] = useState("react");
  return (
    <section className="ic-sec" id="use">
      <h2 className="ic-h">Use them</h2>
      <div className="ic-use">
        <div className="ic-use-l">
          <p className="ic-lead">
            Import only the icons you use. The rest never reaches your bundle.
          </p>
          <div className="ic-stack">
            <CommandLine>bun add @forgeron/icons</CommandLine>
            <CommandLine prompt="npm">npm i @forgeron/icons</CommandLine>
          </div>
        </div>
        <div className="ic-stack ic-stack-wide">
          <Segmented
            label="Format"
            size="sm"
            value={tab}
            onChange={setTab}
            options={[
              { value: "react", label: "React" },
              { value: "svg", label: "SVG" },
              { value: "script", label: "Script" },
            ]}
          />
          <pre className="ic-code">{SNIPPETS[tab]}</pre>
        </div>
      </div>
    </section>
  );
}

function Wall({ total }: { total: string }) {
  return (
    <section className="ic-sec" id="find">
      <div className="ic-wall" aria-hidden="true">
        {WALL.map((icon) => (
          <span key={icon.name}>
            <Icon icon={icon} size={24} />
          </span>
        ))}
      </div>
      <div className="ic-cta">
        <p>{total} icons, one grid.</p>
        <Button variant="primary" size="lg" href="/explore">
          Explore the icons
        </Button>
      </div>
    </section>
  );
}

export default function Landing({ total }: { total: string }) {
  return (
    <main className="ic">
      <Hero total={total} />
      <Draw />
      <Tones />
      <Scale />
      <Use />
      <Wall total={total} />
    </main>
  );
}
