import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/react.tsx", "src/render.ts", "src/catalog.ts"],
  format: "esm",
  dts: true,
  clean: true,
  fixedExtension: false,
  outDir: "dist",
});
