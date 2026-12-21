import { Button, Logo, PixelText, SiteFooter } from "@forgeron/ui";

// The frame of the site, as on font.forgeron.sh: the anvil, a slash and the name in the header; the
// Forgeron lockup, the columns and the flag in the footer. Rendered on the server, no script.

const SLASH_ROWS = Array.from({ length: 14 }, (_, y) => Math.floor((13 - y) / 2));

function Slash({ size }: { size: number }) {
  return (
    <svg
      className="fg-site-brand-sep"
      width={(size * 8) / 14}
      height={size}
      viewBox="0 0 8 14"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {SLASH_ROWS.map((x, y) => (
        <rect key={y} x={x} y={y} width="2" height="1" fill="currentColor" />
      ))}
    </svg>
  );
}

/** A pixel-art French flag: three bands of 2 × 4 pixels, no outline. */
function PixelFlag() {
  const u = 2;
  return (
    <svg
      className="site-flag"
      width={6 * u}
      height={4 * u}
      viewBox={`${u} ${u} ${6 * u} ${4 * u}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x={1 * u} y={1 * u} width={2 * u} height={4 * u} fill="#0055A4" />
      <rect x={3 * u} y={1 * u} width={2 * u} height={4 * u} fill="#FFFFFF" />
      <rect x={5 * u} y={1 * u} width={2 * u} height={4 * u} fill="#EF4135" />
    </svg>
  );
}

export interface NavLink {
  readonly label: string;
  readonly href: string;
}

export function Header({ nav, explore = true }: { nav: readonly NavLink[]; explore?: boolean }) {
  const size = 21;
  const height = Math.max(7, Math.round(size / 7) * 7);
  return (
    <header data-slot="site-header" className="fg-site-head">
      <div className="fg-site-head-in" data-nav="">
        <a
          className="fg-site-brand"
          href="/"
          aria-label="Forgeron icons, home"
          style={{ gap: (size * 6) / 14 }}
        >
          <Logo variant="symbol" size={size} aria-hidden="true" role="presentation" />
          <Slash size={size} />
          <PixelText text="icons" bold className="fg-site-brand-name" style={{ height }} />
        </a>
        <nav className="fg-site-head-nav" aria-label="Pages">
          {nav.map((l) => (
            <Button key={l.href} size="sm" variant="ghost" href={l.href}>
              {l.label}
            </Button>
          ))}
        </nav>
        <span className="fg-site-head-act">
          {explore ? (
            <Button size="sm" href="/explore">
              Explore
            </Button>
          ) : null}
          <Button size="sm" variant="primary" href="/#use">
            Install
          </Button>
        </span>
      </div>
    </header>
  );
}

function Made() {
  return (
    <span className="site-made">
      <PixelFlag />
      Made in France
    </span>
  );
}

export function Footer() {
  return (
    <SiteFooter
      current="icons"
      labs={false}
      about={
        <>
          <span className="site-lockup" aria-label="Forgeron">
            <Logo variant="symbol" size={28} aria-hidden="true" role="presentation" />
            <PixelText text="forgeron" bold className="fg-site-brand-name" style={{ height: 28 }} />
          </span>
          Sovereign software
          <br />
          for modern companies.
        </>
      }
      columns={[
        {
          title: "Forgeron",
          links: [
            { label: "forgeron.sh", href: "https://forgeron.sh", external: true },
            {
              label: "Stackforge",
              href: "https://github.com/forgeronsh/stackforge",
              external: true,
            },
            { label: "GitHub", href: "https://github.com/forgeronsh", external: true },
          ],
        },
        {
          title: "Toolkit",
          links: [
            { label: "UI", href: "https://ui.forgeron.sh", external: true },
            { label: "Icons", href: "https://icons.forgeron.sh", external: true },
            { label: "Font", href: "https://font.forgeron.sh", external: true },
            { label: "Blueprints", href: "https://blueprint.forgeron.sh", external: true },
          ],
        },
        {
          title: "Icons",
          links: [
            { label: "Explore", href: "/explore" },
            { label: "Install", href: "/#use" },
            { label: "Source", href: "https://github.com/forgeronsh/icons", external: true },
          ],
        },
      ]}
      note={<Made />}
    />
  );
}

/** The footer of the explorer: a tool, not a page to read, so one line. */
export function MiniFooter() {
  return (
    <footer className="ex-foot">
      <span className="ex-foot-l">
        <Logo variant="symbol" size={14} aria-hidden="true" role="presentation" />
        <a href="https://forgeron.sh">Forgeron</a>
        <span>© 2026 · Apache 2.0</span>
      </span>
      <Made />
    </footer>
  );
}
