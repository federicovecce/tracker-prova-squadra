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

type Statistiche = {
  tipi: { tipo: string; sedute: number; minuti: number; km?: number }[];
};

function nuovoTracker() {
  const app = creaApp(apriDatabase(":memory:"));
  const registra = async (corpo: object) => {
    const risposta = await app.request("/api/allenamenti", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data: "2026-11-02", ...corpo }),
    });
    expect(risposta.status).toBe(201);
  };
  const leggi = async () => {
    const risposta = await app.request("/api/statistiche");
    expect(risposta.status).toBe(200);
    return (await risposta.json()) as Statistiche;
  };
  return { registra, leggi };
}

test("Scenario: Tre tipi", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "corsa", durata: "42", distanza: "7,5" });
  await registra({ tipo: "corsa", durata: "55", distanza: "10" });
  await registra({ tipo: "palestra", durata: "60" });
  await registra({ tipo: "nuoto", durata: "35", distanza: "1,5" });

  expect(await leggi()).toEqual({
    tipi: [
      { tipo: "corsa", sedute: 2, minuti: 97, km: 17.5 },
      { tipo: "nuoto", sedute: 1, minuti: 35, km: 1.5 },
      { tipo: "palestra", sedute: 1, minuti: 60 },
    ],
  });
});

test("Scenario: Tipi senza allenamenti svolti", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "corsa", durata: "42", distanza: "7,5" });

  expect((await leggi()).tipi.map((t) => t.tipo)).toEqual(["corsa"]);
});

test("Scenario: Una palestra saltata", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "palestra", durata: "60" });
  await registra({ tipo: "palestra", saltato: true });

  const risposta = await leggi();

  expect(risposta).toEqual({ tipi: [{ tipo: "palestra", sedute: 1, minuti: 60 }] });
  expect(Object.keys(risposta)).toEqual(["tipi"]);
});

test("Scenario: Solo allenamenti saltati", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "palestra", saltato: true });

  const risposta = await leggi();

  expect(risposta).toEqual({ tipi: [] });
  expect(Object.keys(risposta)).toEqual(["tipi"]);
});

test("Scenario: Righe in ordine alfabetico", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "palestra", durata: "60" });
  await registra({ tipo: "corsa", durata: "30" });
  await registra({ tipo: "nuoto", durata: "30" });
  await registra({ tipo: "bici", durata: "30" });
  await registra({ tipo: "altro", durata: "30" });

  expect((await leggi()).tipi.map((t) => t.tipo)).toEqual([
    "altro",
    "bici",
    "corsa",
    "nuoto",
    "palestra",
  ]);
});

test("Scenario: Ordine con alcuni tipi assenti", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "palestra", durata: "60" });
  await registra({ tipo: "bici", durata: "30" });

  expect((await leggi()).tipi.map((t) => t.tipo)).toEqual(["bici", "palestra"]);
});

test("Scenario: Corse senza distanza", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "corsa", durata: "30" });
  await registra({ tipo: "corsa", durata: "40" });

  const { tipi } = await leggi();

  expect(tipi).toEqual([{ tipo: "corsa", sedute: 2, minuti: 70 }]);
  expect("km" in (tipi[0] as object)).toBe(false);
});

test("Scenario: Tracker vuoto", async () => {
  const { leggi } = nuovoTracker();

  const risposta = await leggi();

  expect(risposta).toEqual({ tipi: [] });
  expect(Object.keys(risposta)).toEqual(["tipi"]);
});

test("Scenario: Somma con decimali", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "nuoto", durata: "30", distanza: "1,1" });
  await registra({ tipo: "nuoto", durata: "30", distanza: "2,2" });

  expect((await leggi()).tipi[0]?.km).toBe(3.3);
});

test("Scenario: Somma intera", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "bici", durata: "60", distanza: "20" });
  await registra({ tipo: "bici", durata: "45", distanza: "15" });

  expect((await leggi()).tipi[0]?.km).toBe(35);
});

test("Scenario: Somma con due decimali", async () => {
  const { registra, leggi } = nuovoTracker();
  await registra({ tipo: "corsa", durata: "10", distanza: "0,1" });
  await registra({ tipo: "corsa", durata: "15", distanza: "0,15" });

  expect((await leggi()).tipi[0]?.km).toBe(0.25);
});

test(
  "Scenario: Statistiche con 10.000 allenamenti",
  async () => {
    const db = apriDatabase(":memory:");
    riempi(db, ALLENAMENTI_DA_CREARE);
    const app = creaApp(db);

    const { mediana, corpo, stato } = await misuraMediana(app, "/api/statistiche");

    // Il tempo è misurato prima; il contenuto si controlla fuori dalla misura.
    expect(stato).toBe(200);
    expect(
      mediana,
      `mediana ${mediana.toFixed(1)} ms, soglia ${SOGLIA_MS} ms`,
    ).toBeLessThan(SOGLIA_MS);
    const { tipi } = JSON.parse(corpo) as Statistiche;
    expect(tipi.map((t) => t.tipo)).toEqual(["altro", "bici", "corsa", "nuoto", "palestra"]);
    expect(tipi).toEqual(attesi(ALLENAMENTI_DA_CREARE).tipi);
    // Palestra e altro non hanno km; i saltati non entrano nelle sedute (10.000 meno 1.428).
    expect(tipi.find((t) => t.tipo === "palestra")).not.toHaveProperty("km");
    expect(tipi.reduce((somma, t) => somma + t.sedute, 0)).toBe(8572);
  },
  20_000,
);
