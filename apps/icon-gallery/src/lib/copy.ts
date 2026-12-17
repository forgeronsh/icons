// `button[data-copy="<id>"]` copies the text of the element `#<id>` and says so for a moment.

document.addEventListener("astro:page-load", () => {
  for (const button of document.querySelectorAll<HTMLButtonElement>("button[data-copy]")) {
    if (button.dataset.wired !== undefined) continue;
    button.dataset.wired = "";
    const label = button.textContent;
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copy ?? "");
      try {
        await navigator.clipboard.writeText(source?.textContent?.trim() ?? "");
        button.textContent = "Copied";
      } catch {
        button.textContent = "Failed";
      }
      setTimeout(() => (button.textContent = label), 1400);
    });
  }
});
