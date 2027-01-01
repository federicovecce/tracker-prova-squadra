import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { expect, test } from "vitest";
import { apriDatabase } from "../src/db/connessione.ts";
import { allenamenti, obiettivi } from "../src/db/schema.ts";

test("la tabella allenamenti ammette due righe con stessa data e stesso tipo", () => {
  const db = apriDatabase(":memory:");
  const riga = { data: "2026-11-02", tipo: "corsa", saltato: false };

  db.insert(allenamenti).values(riga).run();
  db.insert(allenamenti).values(riga).run();
  const righe = db.select().from(allenamenti).all();

  expect(righe).toHaveLength(2);
  const [prima, seconda] = righe;
  expect(prima?.id).toBeDefined();
  expect(seconda?.id).toBeGreaterThan(prima?.id ?? Infinity);
  expect(prima?.durata).toBeNull();
});

test("la tabella obiettivi salva e rilegge una riga su :memory:", () => {
  const db = apriDatabase(":memory:");

  db.insert(obiettivi)
    .values({ mese: "2026-11", tipo: "corsa", misura: "km", quantita: 50 })
    .run();
  const righe = db.select().from(obiettivi).all();

  expect(righe).toHaveLength(1);
  expect(righe[0]).toMatchObject({ mese: "2026-11", tipo: "corsa", misura: "km", quantita: 50 });
  // l'indice univoco è nel database, non solo nel codice
  expect(() =>
    db
      .insert(obiettivi)
      .values({ mese: "2026-11", tipo: "corsa", misura: "km", quantita: 60 })
      .run(),
  ).toThrow();
});

test("riaprire lo stesso database su file non fallisce e non perde righe", () => {
  const cartella = mkdtempSync(join(tmpdir(), "tracker-"));
  try {
    const percorso = join(cartella, "dati", "tracker.db");
    const primo = apriDatabase(percorso);
    primo
      .insert(allenamenti)
      .values({ data: "2026-11-02", tipo: "corsa", saltato: false, durata: 42 })
      .run();
    primo.$client.close();

    const secondo = apriDatabase(percorso);
    const righe = secondo.select().from(allenamenti).all();
    secondo.$client.close();

    expect(righe).toHaveLength(1);
    expect(righe[0]?.data).toBe("2026-11-02");
    expect(righe[0]?.durata).toBe(42);
  } finally {
    rmSync(cartella, { recursive: true, force: true });
  }
});

test("un database creato con il vecchio create table si apre senza perdere la riga e accetta una riga nuova", () => {
  const cartella = mkdtempSync(join(tmpdir(), "tracker-"));
  try {
    const percorso = join(cartella, "vecchio.db");
    const vecchio = new Database(percorso);
    vecchio.exec(`create table if not exists allenamenti (
      id integer primary key autoincrement,
      data text not null,
      tipo text not null,
      saltato integer not null,
      durata integer,
      distanza real,
      nota text
    )`);
    vecchio.exec(
      "insert into allenamenti (data, tipo, saltato, durata) values ('2026-11-02', 'corsa', 0, 42)",
    );
    vecchio.close();

    const db = apriDatabase(percorso);
    db.insert(allenamenti)
      .values({ data: "2026-11-03", tipo: "bici", saltato: false, durata: 60 })
      .run();
    const righe = db.select().from(allenamenti).all();
    db.$client.close();

    expect(righe.map((r) => [r.data, r.tipo, r.durata])).toEqual([
      ["2026-11-02", "corsa", 42],
      ["2026-11-03", "bici", 60],
    ]);
  } finally {
    rmSync(cartella, { recursive: true, force: true });
  }
});
