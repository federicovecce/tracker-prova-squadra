import { expect, test } from "vitest";
import { creaApp } from "../src/app.ts";
import { apriDatabase } from "../src/db/connessione.ts";
import { allenamenti, obiettivi } from "../src/db/schema.ts";

type Errori = { errori: { campo: string; messaggio: string }[] };

function nuovoTracker() {
  const db = apriDatabase(":memory:");
  const app = creaApp(db);
  const invia = (percorso: string, corpo: object) =>
    app.request(percorso, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
    });
  return { db, invia };
}

const corsa = { data: "2026-11-02", tipo: "corsa", durata: "42" };

test("Scenario: Numero al posto del testo in un allenamento", async () => {
  const { db, invia } = nuovoTracker();
  const risposta = await invia("/api/allenamenti", { ...corsa, data: 5 });
  expect(risposta.status).toBe(400);
  const corpo = (await risposta.json()) as Errori;
  expect(corpo.errori).toEqual([
    { campo: "data", messaggio: "Il valore di data deve essere un testo" },
  ]);
  expect(db.select().from(allenamenti).all()).toHaveLength(0);
});

test("Scenario: Testo al posto di vero o falso", async () => {
  const { db, invia } = nuovoTracker();
  const risposta = await invia("/api/allenamenti", { ...corsa, saltato: "si" });
  expect(risposta.status).toBe(400);
  const corpo = (await risposta.json()) as Errori;
  expect(corpo.errori).toEqual([
    { campo: "saltato", messaggio: "Il valore di saltato deve essere vero o falso" },
  ]);
  expect(db.select().from(allenamenti).all()).toHaveLength(0);
});

test("Scenario: Numero al posto del testo in un obiettivo", async () => {
  const { db, invia } = nuovoTracker();
  const risposta = await invia("/api/obiettivi", {
    mese: "2026-11",
    tipo: "corsa",
    misura: "km",
    quantita: 10,
  });
  expect(risposta.status).toBe(400);
  const corpo = (await risposta.json()) as Errori;
  expect(corpo.errori).toEqual([
    { campo: "quantita", messaggio: "Il valore di quantita deve essere un testo" },
  ]);
  expect(db.select().from(obiettivi).all()).toHaveLength(0);
});

test("Scenario: Più campi con il tipo sbagliato", async () => {
  const { db, invia } = nuovoTracker();
  const risposta = await invia("/api/allenamenti", { ...corsa, data: 5, durata: 42 });
  expect(risposta.status).toBe(400);
  const corpo = (await risposta.json()) as Errori;
  expect(corpo.errori).toHaveLength(2);
  expect(corpo.errori).toContainEqual({
    campo: "data",
    messaggio: "Il valore di data deve essere un testo",
  });
  expect(corpo.errori).toContainEqual({
    campo: "durata",
    messaggio: "Il valore di durata deve essere un testo",
  });
  expect(JSON.stringify(corpo)).not.toMatch(/invalid|expected|received/i);
  expect(db.select().from(allenamenti).all()).toHaveLength(0);
});
