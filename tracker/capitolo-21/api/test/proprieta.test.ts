import * as fc from "fast-check";
import { expect, test } from "vitest";
import { creaApp } from "../src/app.ts";
import { apriDatabase } from "../src/db/connessione.ts";

type Statistiche = { tipi: { tipo: string; sedute: number; minuti: number; km?: number }[] };

const TIPI = ["corsa", "bici", "nuoto", "palestra", "altro"];
const CON_DISTANZA = ["corsa", "bici", "nuoto"];

// Date valide e non future (l'API rifiuta quelle dopo oggi).
const data = fc
  .date({ min: new Date("2000-01-01T00:00:00Z"), max: new Date("2025-12-31T00:00:00Z"), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));

// Centesimi di km dove la virgola mobile sbaglia: 0,07 * 100 dà 7.000000000000001, e
// 0,1 + 0,1 + 0,1 dà 0.30000000000000004. Sono i primi per cui `(c / 100) * 100 !== c`,
// più 10, 20 e 30 (0,1, 0,2 e 0,3 km) per le somme di km in virgola mobile.
const centesimiInsidiosi = [
  ...Array.from({ length: 300 }, (_, i) => i + 1).filter((c) => (c / 100) * 100 !== c),
  10,
  20,
  30,
];

// Distanza in centesimi di km (1 .. 999999 = 9999,99 km): metà delle volte una delle insidiose.
const centesimi = fc.oneof(
  fc.constantFrom(...centesimiInsidiosi),
  fc.constantFrom(...centesimiInsidiosi),
  fc.integer({ min: 1, max: 999_999 }),
);

/** Il testo che l'utente scriverebbe: punto o virgola, e zeri finali a volte omessi. */
const comeTesto = (c: number, separatore: string) => {
  const intero = Math.floor(c / 100);
  const dec = c % 100;
  if (dec === 0) return String(intero);
  if (dec % 10 === 0 && separatore === ",") return `${intero},${dec / 10}`;
  return `${intero}${separatore}${String(dec).padStart(2, "0")}`;
};

const allenamento = fc.record({
  data,
  tipo: fc.constantFrom(...TIPI),
  durata: fc.integer({ min: 1, max: 600 }),
  distanza: fc.option(fc.tuple(centesimi, fc.constantFrom(".", ",")), { nil: undefined }),
  saltato: fc.boolean(),
});

type Registrato = { data: string; tipo: string; durata: number; distanza?: [number, string]; saltato: boolean };

async function registra(app: ReturnType<typeof creaApp>, a: Registrato) {
  const corpo: Record<string, unknown> = { data: a.data, tipo: a.tipo, saltato: a.saltato };
  if (!a.saltato) {
    corpo.durata = String(a.durata);
    if (CON_DISTANZA.includes(a.tipo) && a.distanza !== undefined) corpo.distanza = comeTesto(...a.distanza);
  }
  const r = await app.request("/api/allenamenti", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(corpo),
  });
  expect(r.status).toBe(201);
}

async function statistiche(lista: Registrato[]) {
  const app = creaApp(apriDatabase(":memory:"));
  for (const a of lista) await registra(app, a);
  return ((await (await app.request("/api/statistiche")).json()) as Statistiche).tipi;
}

// I valori attesi si ricavano dalla lista inviata, non da ciò che l'API restituisce.
function attesi(lista: Registrato[]) {
  const per = new Map<string, { sedute: number; minuti: number; centesimi?: number }>();
  for (const a of lista) {
    if (a.saltato) continue;
    const t = per.get(a.tipo) ?? { sedute: 0, minuti: 0 };
    t.sedute += 1;
    t.minuti += a.durata;
    if (CON_DISTANZA.includes(a.tipo) && a.distanza !== undefined) t.centesimi = (t.centesimi ?? 0) + a.distanza[0];
    per.set(a.tipo, t);
  }
  return per;
}

test("Proprietà: sedute e minuti contano solo gli allenamenti svolti, e un tipo solo di saltati non ha riga", async () => {
  await fc.assert(
    fc.asyncProperty(fc.array(allenamento, { maxLength: 25 }), async (lista) => {
      const tipi = await statistiche(lista);
      const per = attesi(lista);
      // Stesse righe, in ordine alfabetico: nessun tipo in più (es. con soli saltati), nessuno in meno.
      expect(tipi.map((r) => r.tipo)).toEqual([...per.keys()].sort());
      for (const riga of tipi) {
        expect(riga.sedute).toBe(per.get(riga.tipo)!.sedute);
        expect(riga.minuti).toBe(per.get(riga.tipo)!.minuti);
      }
    }),
  );
});

test("Proprietà: i km totali di ogni tipo sono la somma esatta delle distanze svolte", async () => {
  await fc.assert(
    fc.asyncProperty(fc.array(allenamento, { maxLength: 25 }), async (lista) => {
      const tipi = await statistiche(lista);
      const per = attesi(lista);
      for (const riga of tipi) {
        const c = per.get(riga.tipo)!.centesimi;
        // Senza distanze la riga non ha i km (mai "0 km"); altrimenti sono esattamente c / 100,
        // cioè il decimale scritto con due cifre (nessuna tolleranza, nessun arrotondamento).
        if (c === undefined) expect(riga.km).toBeUndefined();
        else expect(riga.km).toBe(Number(`${Math.floor(c / 100)}.${String(c % 100).padStart(2, "0")}`));
      }
    }),
    { numRuns: 300 },
  );
});

test("Esempio: tre corse da 0,1 km fanno 0,3 km, non 0.30000000000000004", async () => {
  const corsa: Registrato = { data: "2025-01-01", tipo: "corsa", durata: 30, distanza: [10, ","], saltato: false };
  const tipi = await statistiche([corsa, corsa, corsa]);
  expect(tipi).toEqual([{ tipo: "corsa", sedute: 3, minuti: 90, km: 0.3 }]);
});

// L'API non espone un totale generale dei km (solo `tipi`): la somma dei totali per tipo
// non ha un valore con cui essere confrontata, quindi non c'è una proprietà da scrivere.
test("API: le statistiche non espongono un totale generale", async () => {
  const app = creaApp(apriDatabase(":memory:"));
  const corpo = (await (await app.request("/api/statistiche")).json()) as object;
  expect(Object.keys(corpo)).toEqual(["tipi"]);
});
