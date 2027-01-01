import { expect, test } from "vitest";
import { creaApp } from "../src/app.ts";
import { apriDatabase } from "../src/db/connessione.ts";
import {
  ALLENAMENTI_DA_CREARE,
  SOGLIA_MS,
  attesi,
  misuraMediana,
  riempi,
} from "./riempi-database.ts";

function nuovoTracker() {
  const app = creaApp(apriDatabase(":memory:"));
  const registra = (corpo: object) =>
    app.request("/api/allenamenti", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
    });
  const leggi = async () => {
    const risposta = await app.request("/api/allenamenti");
    expect(risposta.status).toBe(200);
    return (await risposta.json()) as { data: string; tipo: string }[];
  };
  return { registra, leggi };
}

test("Scenario: Allenamenti registrati in disordine", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ data: "2026-11-09", tipo: "nuoto", durata: "30" });
  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42" });
  await registra({ data: "2026-11-04", tipo: "palestra", durata: "60" });

  const elenco = await leggi();

  expect(elenco.map((a) => [a.data, a.tipo])).toEqual([
    ["2026-11-09", "nuoto"],
    ["2026-11-04", "palestra"],
    ["2026-11-02", "corsa"],
  ]);
});

test("Scenario: Due allenamenti nella stessa data", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42" });
  await registra({ data: "2026-11-02", tipo: "palestra", durata: "60" });

  const elenco = await leggi();

  expect(elenco.map((a) => a.tipo)).toEqual(["palestra", "corsa"]);
});

test("Scenario: Primo avvio", async () => {
  const { leggi } = nuovoTracker();

  expect(await leggi()).toEqual([]);
});

test(
  "Scenario: Storico con 10.000 allenamenti",
  async () => {
    const db = apriDatabase(":memory:");
    riempi(db, ALLENAMENTI_DA_CREARE);
    const app = creaApp(db);

    const { mediana, corpo, stato } = await misuraMediana(app, "/api/allenamenti");

    // Il tempo è misurato prima; il contenuto si controlla fuori dalla misura.
    expect(stato).toBe(200);
    expect(
      mediana,
      `mediana ${mediana.toFixed(1)} ms, soglia ${SOGLIA_MS} ms`,
    ).toBeLessThan(SOGLIA_MS);
    const elenco = JSON.parse(corpo) as { id: number; data: string; tipo: string }[];
    expect(elenco).toHaveLength(ALLENAMENTI_DA_CREARE);
    expect(elenco.map((a) => a.data)).toEqual(attesi(ALLENAMENTI_DA_CREARE).dateDecrescenti);
    // Una data diversa per riga: l'ordine decrescente coincide con l'id decrescente.
    expect(elenco.map((a) => a.id)).toEqual(
      Array.from({ length: ALLENAMENTI_DA_CREARE }, (_, k) => ALLENAMENTI_DA_CREARE - k),
    );
    expect(elenco[0]).toEqual({
      id: 10_000,
      data: "2026-05-18",
      tipo: "altro",
      saltato: false,
      durata: 29,
      distanza: null,
      nota: "nota 9999",
    });
  },
  20_000,
);
