import { Logo, MadeInFrance, SiteFooter, SiteHeader, type SiteLink } from "@forgeron/ui";

// The frame of the site is the kit's: SiteHeader (with its phone menu) and SiteFooter, as on every
// Forgeron site. Rendered on the server.

export type NavLink = SiteLink;

export function Header({ nav, current }: { nav: readonly NavLink[]; current?: string }) {
  return (
    <SiteHeader
      site="icons"
      nav={nav}
      current={current}
      action={{ label: "Install", href: "/#use" }}
    />
  );
}

export function Footer() {
  return (
    <SiteFooter
      current="icons"
      own={{
        title: "Icons",
        links: [
          { label: "Explore", href: "/explore" },
          { label: "Install", href: "/#use" },
          { label: "Source", href: "https://github.com/forgeronsh/icons", external: true },
        ],
      }}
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
      <MadeInFrance />
    </footer>
  );
}
