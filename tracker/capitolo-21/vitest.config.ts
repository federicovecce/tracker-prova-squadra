import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // I test di `e2e/` sono di Playwright (`npm run e2e`), non di Vitest.
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
