import { defineConfig } from "drizzle-kit";

// Solo per sviluppo: genera i file SQL in api/src/db/migrazioni/ da schema.ts.
export default defineConfig({
  dialect: "sqlite",
  schema: "./api/src/db/schema.ts",
  out: "./api/src/db/migrazioni",
});
