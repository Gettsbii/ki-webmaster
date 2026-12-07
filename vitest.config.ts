import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Ein gemeinsamer Testlauf für alle Pakete. Weitere Testarten (RLS, E2E) bekommen eigene Skripte, siehe docs/TESTING.md.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./apps/web", import.meta.url)) } },
  test: {
    include: ["packages/*/src/**/*.test.ts", "apps/web/**/*.test.ts", "tests/unit/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/.next/**"],
    environment: "node",
  },
});
