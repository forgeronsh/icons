import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://icons.forgeron.sh",
  server: { port: 5179 },
  integrations: [react()],
  // The workspace packages ship as TypeScript sources: Vite compiles them.
  vite: { ssr: { noExternal: ["@forgeron/ui", "@forgeron/icons"] } },
});
