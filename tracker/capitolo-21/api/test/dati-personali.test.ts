import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { creaApp } from "../src/app.ts";
import { apriDatabase } from "../src/db/connessione.ts";

test("Scenario: Riapertura del tracker con un obiettivo", async () => {
  const cartella = mkdtempSync(join(tmpdir(), "tracker-"));
  try {
    const percorso = join(cartella, "tracker.db");
    const primo = apriDatabase(percorso);
    const impostato = await creaApp(primo).request("/api/obiettivi", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mese: "2026-11", tipo: "corsa", misura: "km", quantita: "50" }),
    });
    expect(impostato.status).toBe(200);
    // chiudo il tracker e lo riapro
    primo.$client.close();

    const secondo = apriDatabase(percorso);
    const risposta = await creaApp(secondo).request("/api/obiettivi");
    const elenco = await risposta.json();
    secondo.$client.close();

    expect(elenco).toMatchObject([
      { mese: "2026-11", tipo: "corsa", misura: "km", quantita: 50 },
    ]);
    expect(elenco).toHaveLength(1);
  } finally {
    rmSync(cartella, { recursive: true, force: true });
  }
});
