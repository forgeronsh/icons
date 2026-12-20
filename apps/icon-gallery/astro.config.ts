import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://icons.forgeron.sh",
  server: { port: 5179 },
  integrations: [react()],
  // The kit is a release tarball whose code imports `@forgeron/icons`, a workspace package that
  // ships as TypeScript sources: Vite bundles both, in every environment (Node cannot load the sources).
  vite: {
    ssr: { noExternal: [/^@forgeron\//] },
    environments: { prerender: { resolve: { noExternal: [/^@forgeron\//] } } },
  },
});
