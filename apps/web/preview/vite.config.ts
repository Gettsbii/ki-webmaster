// Build der statischen Vorschau (pnpm --filter @kiw/web build:preview). Ausgabe: apps/web/preview-dist
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const web = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  resolve: {
    alias: [
      { find: /^next\/link$/, replacement: `${web}preview/shims/next-link.tsx` },
      { find: /^next\/navigation$/, replacement: `${web}preview/shims/next-navigation.ts` },
      { find: /^@\//, replacement: web },
    ],
  },
  build: { outDir: `${web}preview-dist`, emptyOutDir: true, assetsInlineLimit: 0 },
});
