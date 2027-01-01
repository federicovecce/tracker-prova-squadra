import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { leggiTocchi, trovaConflitti } from "./change-in-conflitto.ts";

function cartella(change: Record<string, Record<string, string>>) {
  const radice = mkdtempSync(join(tmpdir(), "change-"));
  for (const [nome, capability] of Object.entries(change)) {
    for (const [cap, testo] of Object.entries(capability)) {
      const dir = join(radice, nome, "specs", cap);
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "spec.md"), testo);
    }
  }
  return radice;
}

const modificato = (requisito: string) => `## MODIFIED Requirements\n### Requirement: ${requisito}\nTesto.\n\n#### Scenario: x\n- **GIVEN** a\n`;
const aggiunto = (requisito: string) => `## ADDED Requirements\n### Requirement: ${requisito}\nTesto.\n\n#### Scenario: x\n- **GIVEN** a\n`;

test("due change che modificano lo stesso requisito sono un conflitto", () => {
  const c = trovaConflitti(cartella({ a: { storico: modificato("Ordine dello storico") }, b: { storico: modificato("Ordine dello storico") } }));
  expect(c).toEqual([{ capability: "storico", requisito: "Ordine dello storico", change: ["a", "b"] }]);
});

test("requisiti diversi della stessa capability non sono un conflitto", () => {
  expect(trovaConflitti(cartella({ a: { storico: modificato("Ordine dello storico") }, b: { storico: modificato("Contenuto di una riga") } }))).toEqual([]);
});

test("lo stesso titolo in capability diverse non è un conflitto", () => {
  expect(trovaConflitti(cartella({ a: { storico: modificato("Nessun dato") }, b: { statistiche: modificato("Nessun dato") } }))).toEqual([]);
});

test("due requisiti ADDED con lo stesso titolo non contano: li ferma openspec validate", () => {
  expect(trovaConflitti(cartella({ a: { storico: aggiunto("Nuovo") }, b: { storico: aggiunto("Nuovo") } }))).toEqual([]);
});

test("una change che rimuove e un'altra che modifica lo stesso requisito sono un conflitto", () => {
  const rimosso = "## REMOVED Requirements\n### Requirement: Ordine dello storico\n**Reason**: x\n";
  const c = trovaConflitti(cartella({ a: { storico: rimosso }, b: { storico: modificato("Ordine dello storico") } }));
  expect(c).toHaveLength(1);
});

test("una change rinominata e una che modifica il vecchio nome sono un conflitto", () => {
  const rinominato = "## RENAMED Requirements\n- FROM: `### Requirement: Ordine dello storico`\n- TO: `### Requirement: Ordine`\n";
  const c = trovaConflitti(cartella({ a: { storico: rinominato }, b: { storico: modificato("Ordine dello storico") } }));
  expect(c).toHaveLength(1);
});

test("una cartella senza change, o che non esiste, non ha conflitti", () => {
  expect(trovaConflitti(cartella({}))).toEqual([]);
  expect(trovaConflitti(join(tmpdir(), "non-esiste-davvero"))).toEqual([]);
});

test("l'archivio non conta", () => {
  const radice = cartella({ b: { storico: modificato("Ordine dello storico") } });
  const dir = join(radice, "archive", "2026-12-20-a", "specs", "storico");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "spec.md"), modificato("Ordine dello storico"));
  expect(trovaConflitti(radice)).toEqual([]);
});

test("leggiTocchi legge i titoli di MODIFIED e ignora ADDED", () => {
  const t = leggiTocchi("c", "storico", `${aggiunto("Nuovo")}\n${modificato("Vecchio")}`);
  expect(t.map((x) => x.requisito)).toEqual(["Vecchio"]);
});
