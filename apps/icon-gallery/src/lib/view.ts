// The theme switch of the top bar: System follows the device, Light and Dark set the whole page.
// The head script of Layout.astro has already applied the saved choice before the first paint.

type Theme = "system" | "light" | "dark";
const KEY = "fg-gallery-theme";

function saved(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  for (const b of document.querySelectorAll<HTMLButtonElement>("#theme button")) {
    const on = b.dataset.v === theme;
    b.setAttribute("aria-pressed", String(on));
    b.toggleAttribute("data-pressed", on);
  }
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // Private mode: the choice lasts for the page.
  }
}

// Wired on every page the client router shows (`astro:page-load` also fires on the first load).
document.addEventListener("astro:page-load", () => {
  apply(saved());
  for (const b of document.querySelectorAll<HTMLButtonElement>("#theme button")) {
    b.addEventListener("click", () => apply((b.dataset.v as Theme | undefined) ?? "system"));
  }
});
// The client router swaps the root's attributes for the new page's: set the theme again before it paints.
document.addEventListener("astro:after-swap", () => apply(saved()));
