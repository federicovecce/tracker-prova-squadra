// Cerca le change aperte che toccano lo stesso requisito della stessa capability.
// Perché esiste: `openspec validate` valida ogni change da sola, e `openspec archive` applica un blocco
// MODIFIED sostituendo l'intero requisito. Due change aperte che modificano lo stesso requisito passano
// entrambe la validazione, e la seconda archiviata cancella in silenzio la modifica della prima
// (prova in tracker/esperimenti/capitolo-21-team/). Questo controllo le fa fallire prima.
//
// Uso: node scripts/change-in-conflitto.ts [cartella delle change]   (predefinita: openspec/changes)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type Tocco = { change: string; capability: string; requisito: string; tipo: string };
export type Conflitto = { capability: string; requisito: string; change: string[] };

/** Legge i titoli dei requisiti toccati da un delta: per sezione, `MODIFIED`, `REMOVED` o `RENAMED` (da e verso). */
export function leggiTocchi(change: string, capability: string, testo: string): Tocco[] {
  const tocchi: Tocco[] = [];
  let sezione = "";
  for (const riga of testo.split(/\r?\n/)) {
    const s = /^##\s+(ADDED|MODIFIED|REMOVED|RENAMED)\s+Requirements\s*$/.exec(riga);
    if (s) {
      sezione = s[1]!;
      continue;
    }
    if (/^##\s/.test(riga)) sezione = "";
    if (sezione === "") continue;
    const r = /^###\s+Requirement:\s*(.+?)\s*$/.exec(riga);
    if (r) {
      if (sezione !== "ADDED") tocchi.push({ change, capability, requisito: r[1]!, tipo: sezione });
      continue;
    }
    // RENAMED: `- FROM: ### Requirement: Vecchio` e `- TO: ### Requirement: Nuovo`
    const rn = /^-\s*(FROM|TO):\s*`?###\s+Requirement:\s*(.+?)`?\s*$/.exec(riga);
    if (rn && sezione === "RENAMED") {
      tocchi.push({ change, capability, requisito: rn[2]!, tipo: `RENAMED ${rn[1]!}` });
    }
  }
  return tocchi;
}

/** I requisiti toccati (modificati, rimossi o rinominati) da più di una change aperta. */
export function trovaConflitti(cartellaChange: string): Conflitto[] {
  if (!existsSync(cartellaChange)) return [];
  const tocchi: Tocco[] = [];
  for (const change of readdirSync(cartellaChange, { withFileTypes: true })) {
    if (!change.isDirectory() || change.name === "archive") continue;
    const specs = join(cartellaChange, change.name, "specs");
    if (!existsSync(specs)) continue;
    for (const capability of readdirSync(specs)) {
      const file = join(specs, capability, "spec.md");
      if (existsSync(file)) tocchi.push(...leggiTocchi(change.name, capability, readFileSync(file, "utf8")));
    }
  }
  const perChiave = new Map<string, Tocco[]>();
  for (const t of tocchi) {
    const chiave = `${t.capability}\u0000${t.requisito}`;
    perChiave.set(chiave, [...(perChiave.get(chiave) ?? []), t]);
  }
  const conflitti: Conflitto[] = [];
  for (const gruppo of perChiave.values()) {
    const change = [...new Set(gruppo.map((t) => t.change))].sort();
    if (change.length > 1) conflitti.push({ capability: gruppo[0]!.capability, requisito: gruppo[0]!.requisito, change });
  }
  return conflitti.sort((a, b) => (a.capability + a.requisito).localeCompare(b.capability + b.requisito));
}

if (import.meta.main) {
  const cartella = process.argv[2] ?? "openspec/changes";
  const conflitti = trovaConflitti(cartella);
  if (conflitti.length === 0) {
    console.log("Nessuna change aperta tocca lo stesso requisito di un'altra.");
  } else {
    for (const c of conflitti) {
      console.error(`CONFLITTO in ${c.capability}: il requisito "${c.requisito}" è toccato da ${c.change.join(", ")}`);
    }
    console.error("Archivia una change alla volta e riallinea l'altra (openspec/REVISIONE.md, punto 6).");
    process.exit(1);
  }
}
