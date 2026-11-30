import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["react"],
  // Hooks need to run on the client when used from React Server Component trees.
  banner: { js: '"use client";' },
});
