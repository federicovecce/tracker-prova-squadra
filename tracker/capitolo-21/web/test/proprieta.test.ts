import * as fc from "fast-check";
import { expect, test } from "vitest";
import { filtra, filtriSpenti, type Allenamento, type Filtri } from "../src/storico.ts";

const TIPI = ["corsa", "bici", "nuoto", "palestra", "altro"];

// Date AAAA-MM-GG valide: partono da una `Date` valida, quindi il giorno esiste sempre.
const data = fc
  .date({ min: new Date("1990-01-01T00:00:00Z"), max: new Date("2060-12-31T00:00:00Z"), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));

// L'id è la posizione nell'elenco: rende riconoscibile ogni allenamento e il suo ordine.
const elenco = fc
  .array(
    fc.record({
      data,
      tipo: fc.constantFrom(...TIPI),
      saltato: fc.boolean(),
    }),
    { maxLength: 40 },
  )
  .map((righe): Allenamento[] =>
    righe.map((r, i) => ({ id: i, ...r, durata: r.saltato ? null : 30, distanza: null, nota: null })),
  );

const opzionale = <T>(valore: fc.Arbitrary<T>) => fc.oneof(fc.constant(""), valore);

const filtri: fc.Arbitrary<Filtri> = fc.record({
  tipo: opzionale(fc.constantFrom(...TIPI)),
  inizio: opzionale(data),
  fine: opzionale(data),
  stato: fc.constantFrom("tutti", "svolti", "saltati"),
});

const ids = (e: Allenamento[]) => e.map((a) => a.id);

test("Proprietà: con i filtri spenti l'elenco è restituito uguale", async () => {
  // fast-check 5: `fc.assert` restituisce sempre una Promise; senza `await` un fallimento non fa fallire il test.
  await fc.assert(
    fc.property(elenco, (e) => {
      expect(filtra(e, filtriSpenti)).toEqual(e);
    }),
  );
});

test("Proprietà: il risultato è un sottoinsieme dell'elenco, nello stesso ordine", async () => {
  // fast-check 5: `fc.assert` restituisce sempre una Promise; senza `await` un fallimento non fa fallire il test.
  await fc.assert(
    fc.property(elenco, filtri, (e, f) => {
      const risultato = filtra(e, f);
      // Ogni elemento è proprio quello dell'elenco (stesso oggetto) e le posizioni crescono.
      let precedente = -1;
      for (const a of risultato) {
        const posizione = e.indexOf(a);
        expect(posizione).toBeGreaterThan(precedente);
        precedente = posizione;
      }
    }),
  );
});

test("Proprietà: filtrare due volte dà lo stesso risultato di filtrare una volta", async () => {
  // fast-check 5: `fc.assert` restituisce sempre una Promise; senza `await` un fallimento non fa fallire il test.
  await fc.assert(
    fc.property(elenco, filtri, (e, f) => {
      const una = filtra(e, f);
      expect(filtra(una, f)).toEqual(una);
    }),
  );
});

test("Proprietà: svolti e saltati insieme danno tutto l'elenco, senza doppioni", async () => {
  // fast-check 5: `fc.assert` restituisce sempre una Promise; senza `await` un fallimento non fa fallire il test.
  await fc.assert(
    fc.property(elenco, opzionale(fc.constantFrom(...TIPI)), opzionale(data), opzionale(data), (e, tipo, inizio, fine) => {
      const base = { tipo, inizio, fine };
      const tutti = filtra(e, { ...base, stato: "tutti" });
      const svolti = filtra(e, { ...base, stato: "svolti" });
      const saltati = filtra(e, { ...base, stato: "saltati" });
      const uniti = [...ids(svolti), ...ids(saltati)];
      expect(new Set(uniti).size).toBe(uniti.length);
      expect(uniti.sort((a, b) => a - b)).toEqual(ids(tutti));
    }),
  );
});

// --- Perché un elemento è dentro o fuori ---------------------------------------------------

const giorni = (aaaammgg: string) => Date.parse(aaaammgg + "T00:00:00Z") / 86_400_000;
const aData = (g: number) => new Date(g * 86_400_000).toISOString().slice(0, 10);

/** I filtri che un allenamento viola, letti uno a uno e in modo indipendente (date come giorni, non come testo). */
function violati(a: Allenamento, f: Filtri): string[] {
  const v: string[] = [];
  if (f.tipo !== "" && a.tipo !== f.tipo) v.push("tipo");
  if (f.inizio !== "" && giorni(a.data) < giorni(f.inizio)) v.push("inizio");
  if (f.fine !== "" && giorni(a.data) > giorni(f.fine)) v.push("fine");
  if (f.stato === "svolti" && a.saltato) v.push("stato");
  if (f.stato === "saltati" && !a.saltato) v.push("stato");
  return v;
}

// Prima i filtri, poi un elenco le cui date cadono spesso sugli estremi (o a un giorno di distanza)
// e i cui tipi coincidono spesso con quello del filtro.
const filtriEElenco = filtri.chain((f) => {
  const vicine = [f.inizio, f.fine]
    .filter((d) => d !== "")
    .flatMap((d) => [aData(giorni(d) - 1), d, aData(giorni(d) + 1)]);
  const dataVicina = vicine.length > 0 ? fc.oneof(data, fc.constantFrom(...vicine), fc.constantFrom(...vicine)) : data;
  const tipoDelFiltro =
    f.tipo !== "" ? fc.oneof(fc.constantFrom(...TIPI), fc.constant(f.tipo)) : fc.constantFrom(...TIPI);
  return fc
    .array(fc.record({ data: dataVicina, tipo: tipoDelFiltro, saltato: fc.boolean() }), { maxLength: 40 })
    .map((righe): { f: Filtri; e: Allenamento[] } => ({
      f,
      e: righe.map((r, i) => ({ id: i, ...r, durata: r.saltato ? null : 30, distanza: null, nota: null })),
    }));
});

test("Proprietà: ogni elemento restituito rispetta tutti i filtri", async () => {
  // fast-check 5: `fc.assert` restituisce sempre una Promise; senza `await` un fallimento non fa fallire il test.
  await fc.assert(
    fc.property(filtriEElenco, ({ f, e }) => {
      for (const a of filtra(e, f)) expect(violati(a, f)).toEqual([]);
    }),
    { numRuns: 500 },
  );
});

test("Proprietà: ogni elemento escluso viola almeno un filtro", async () => {
  // fast-check 5: `fc.assert` restituisce sempre una Promise; senza `await` un fallimento non fa fallire il test.
  await fc.assert(
    fc.property(filtriEElenco, ({ f, e }) => {
      const dentro = new Set(filtra(e, f));
      for (const a of e) {
        if (!dentro.has(a)) expect(violati(a, f).length).toBeGreaterThan(0);
      }
    }),
    { numRuns: 500 },
  );
});
