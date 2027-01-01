// Le tabelle del tracker, descritte con Drizzle.
import {
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const allenamenti = sqliteTable("allenamenti", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  data: text("data").notNull(),
  tipo: text("tipo").notNull(),
  saltato: integer("saltato", { mode: "boolean" }).notNull(),
  durata: integer("durata"),
  distanza: real("distanza"),
  nota: text("nota"),
});

// Al massimo un obiettivo per mese, tipo e misura (design, decisione 3).
export const obiettivi = sqliteTable(
  "obiettivi",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    mese: text("mese").notNull(),
    tipo: text("tipo").notNull(),
    misura: text("misura").notNull(),
    quantita: real("quantita").notNull(),
  },
  (t) => [uniqueIndex("obiettivi_mese_tipo_misura").on(t.mese, t.tipo, t.misura)],
);
