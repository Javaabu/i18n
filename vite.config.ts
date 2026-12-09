import { resolve } from "node:path"
import { defineConfig } from "vite"

/** Library entry points, mirrored by package.json `exports`. */
const entries = {
  index: "src/index.ts",
  react: "src/react.tsx",
  vue: "src/vue.ts",
  jquery: "src/jquery.ts",
  global: "src/global.ts",
  "date-fns/index": "src/date-fns/index.ts",
  "date-fns/react": "src/date-fns/react.tsx",
  "date-fns/vue": "src/date-fns/vue.ts",
}

export default defineConfig({
  build: {
    reportCompressedSize: false,
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    lib: {
      entry: Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, resolve(import.meta.dirname, v)])),
      formats: ["es", "cjs"],
    },
    rollupOptions: {
      // date-fns is an optional peer, only imported by the date-fns entries.
      external: (id) => /^(react|vue|date-fns)(\/|$)/.test(id),
      output: {
        // The React entries use hooks; mark them for React Server Components.
        banner: (chunk) => (/(^|\/)react$/.test(chunk.name) ? '"use client";' : ""),
      },
    },
  },
})
