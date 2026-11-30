import { defineConfig } from "tsup"

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "state/index": "src/state/index.ts",
    "timing/index": "src/timing/index.ts",
    "lifecycle/index": "src/lifecycle/index.ts",
    "browser/index": "src/browser/index.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["react"],
  // Hooks need to run on the client when used from React Server Component trees.
  banner: { js: '"use client";' },
})
