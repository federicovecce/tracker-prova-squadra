import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema.ts";

// Il percorso si ricava da import.meta, non dalla cartella da cui parte il processo.
const CARTELLA_MIGRAZIONI = fileURLToPath(new URL("./migrazioni", import.meta.url));

/** Apre il database SQLite. Nei test il percorso è ":memory:": niente file. */
export function apriDatabase(percorso: string) {
  if (percorso !== ":memory:") {
    mkdirSync(dirname(percorso), { recursive: true });
  }
  const client = new Database(percorso);
  const db = drizzle({ client, schema });
  // Le tabelle nascono dalle migrazioni generate da schema.ts (design, decisione 1).
  migrate(db, { migrationsFolder: CARTELLA_MIGRAZIONI });
  return db;
}

export type Db = ReturnType<typeof apriDatabase>;
