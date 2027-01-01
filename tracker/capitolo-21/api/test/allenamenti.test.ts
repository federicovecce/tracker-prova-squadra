import { afterEach, expect, test } from "vitest";
import { creaApp } from "../src/app.ts";
import { apriDatabase } from "../src/db/connessione.ts";
import { allenamenti } from "../src/db/schema.ts";

function nuovoTracker(adesso?: () => Date) {
  const db = apriDatabase(":memory:");
  const app = creaApp(db, adesso);
  const registra = (corpo: object) =>
    app.request("/api/allenamenti", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
    });
  return { app, db, registra };
}

test("Scenario: Corsa con distanza", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "2026-11-02",
    tipo: "corsa",
    durata: "42",
    distanza: "7,5",
  });

  expect(risposta.status).toBe(201);
  const righe = db.select().from(allenamenti).all();
  expect(righe).toHaveLength(1);
  expect(righe[0]).toMatchObject({
    data: "2026-11-02",
    tipo: "corsa",
    durata: 42,
    distanza: 7.5,
  });
});

test("Scenario: Palestra senza distanza", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "2026-11-04",
    tipo: "palestra",
    durata: "60",
  });

  expect(risposta.status).toBe(201);
  const righe = db.select().from(allenamenti).all();
  expect(righe).toHaveLength(1);
  expect(righe[0]?.distanza).toBeNull();
});

test("Scenario: Nota facoltativa", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "2026-11-09",
    tipo: "nuoto",
    durata: "35",
    distanza: "1,5",
    nota: "piscina comunale",
  });

  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()?.nota).toBe("piscina comunale");
});

test("Scenario: Due corse nello stesso giorno", async () => {
  const { db, registra } = nuovoTracker();
  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42" });

  const risposta = await registra({
    data: "2026-11-02",
    tipo: "corsa",
    durata: "30",
  });

  expect(risposta.status).toBe(201);
  const righe = db.select().from(allenamenti).all();
  expect(righe).toHaveLength(2);
  expect(righe.map((r) => [r.data, r.tipo])).toEqual([
    ["2026-11-02", "corsa"],
    ["2026-11-02", "corsa"],
  ]);
});

test("Scenario: Nota vuota", async () => {
  const { db, registra } = nuovoTracker();

  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42", nota: "" });

  expect(db.select().from(allenamenti).get()?.nota).toBeNull();
});

test("Scenario: Nota di soli spazi", async () => {
  const { db, registra } = nuovoTracker();

  await registra({
    data: "2026-11-02",
    tipo: "corsa",
    durata: "42",
    nota: "   ",
  });

  expect(db.select().from(allenamenti).get()?.nota).toBeNull();
});

test("Scenario: Nota lunga", async () => {
  const { db, registra } = nuovoTracker();
  const nota = "a".repeat(5000);

  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42", nota });

  expect(db.select().from(allenamenti).get()?.nota).toBe(nota);
});

test("Scenario: Distanza vuota", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "2026-11-02",
    tipo: "corsa",
    durata: "42",
    distanza: "",
  });

  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()?.distanza).toBeNull();
});

type Errori = { errori: { campo: string; messaggio: string }[] };

async function rifiutato(
  corpo: object,
  campi: string[],
  contiene?: Record<string, string>,
) {
  const { db, registra } = nuovoTracker();
  const risposta = await registra(corpo);
  expect(risposta.status).toBe(400);
  const { errori } = (await risposta.json()) as Errori;
  expect(errori.map((e) => e.campo).sort()).toEqual([...campi].sort());
  for (const [campo, testo] of Object.entries(contiene ?? {})) {
    expect(errori.find((e) => e.campo === campo)?.messaggio).toContain(testo);
  }
  expect(db.select().from(allenamenti).all()).toHaveLength(0);
}

const corsa = { data: "2026-11-02", tipo: "corsa", durata: "42" };
const elencoTipi = "corsa, bici, nuoto, palestra, altro";

test("Scenario: Tipo sconosciuto", async () => {
  await rifiutato({ data: "2026-11-02", tipo: "yoga", durata: "40" }, ["tipo"], {
    tipo: `Il tipo yoga non è ammesso. Tipi ammessi: ${elencoTipi}`,
  });
});

test("Scenario: Tipo mancante", async () => {
  await rifiutato({ data: "2026-11-02", durata: "40" }, ["tipo"], {
    tipo: `Il tipo è obbligatorio. Tipi ammessi: ${elencoTipi}`,
  });
});

test("Scenario: Tipo mancante, scritto come tipo vuoto (come lo invia il modulo)", async () => {
  await rifiutato({ data: "2026-11-02", tipo: "", durata: "40" }, ["tipo"], {
    tipo: elencoTipi,
  });
});

test("Scenario: Distanza per un tipo che non la ammette", async () => {
  await rifiutato(
    { data: "2026-11-04", tipo: "palestra", durata: "60", distanza: "5" },
    ["distanza"],
  );
});

test("Scenario: Bici con distanza", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "2026-11-14",
    tipo: "bici",
    durata: "90",
    distanza: "32",
  });

  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()).toMatchObject({
    tipo: "bici",
    distanza: 32,
  });
});

test("Scenario: Durata zero", async () => {
  await rifiutato({ ...corsa, durata: "0" }, ["durata"]);
});

test("Scenario: Durata al limite superiore", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "2026-11-21",
    tipo: "altro",
    durata: "600",
  });

  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()?.durata).toBe(600);
});

test("Scenario: Durata oltre il limite", async () => {
  await rifiutato({ ...corsa, durata: "601" }, ["durata"]);
});

test("Scenario: Durata non intera", async () => {
  await rifiutato({ ...corsa, durata: "42,5" }, ["durata"]);
});

test("Scenario: Durata con spazi", async () => {
  await rifiutato({ ...corsa, durata: " 42 " }, ["durata"]);
});

test("Scenario: Durata mancante", async () => {
  await rifiutato({ data: "2026-11-02", tipo: "corsa" }, ["durata"]);
});

test("Scenario: Distanza zero", async () => {
  await rifiutato({ ...corsa, durata: "30", distanza: "0" }, ["distanza"]);
});

test("Scenario: Distanza con la virgola", async () => {
  const { db, registra } = nuovoTracker();
  const risposta = await registra({ ...corsa, distanza: "7,5" });
  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()?.distanza).toBe(7.5);
});

test("Scenario: Distanza con il punto", async () => {
  const { db, registra } = nuovoTracker();
  const risposta = await registra({ ...corsa, distanza: "7.5" });
  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()?.distanza).toBe(7.5);
});

test("Scenario: Distanza con due decimali", async () => {
  const { db, registra } = nuovoTracker();
  const risposta = await registra({ ...corsa, distanza: "7,25" });
  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()?.distanza).toBe(7.25);
});

test("Scenario: Distanza con più di due decimali", async () => {
  await rifiutato({ ...corsa, distanza: "7,256" }, ["distanza"]);
});

test("Scenario: Distanza con separatore delle migliaia", async () => {
  await rifiutato({ ...corsa, distanza: "1.000" }, ["distanza"]);
});

test("Scenario: Distanza non numerica", async () => {
  await rifiutato({ ...corsa, distanza: "sette" }, ["distanza"]);
});

test("Scenario: Distanza senza cifre prima della virgola", async () => {
  await rifiutato({ ...corsa, distanza: ",5" }, ["distanza"]);
});

test("Scenario: Distanza con spazi", async () => {
  await rifiutato({ ...corsa, distanza: " 7,5 " }, ["distanza"]);
});

test("Scenario: Distanza oltre il massimo", async () => {
  await rifiutato(
    { data: "2026-11-02", tipo: "corsa", durata: "42", distanza: "12345678901234567890" },
    ["distanza"],
  );
});

test("Scenario: Distanza al massimo", async () => {
  const { app, db, registra } = nuovoTracker();
  const risposta = await registra({
    data: "2026-11-14",
    tipo: "bici",
    durata: "600",
    distanza: "9999,99",
  });
  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()?.distanza).toBe(9999.99);

  const storico = await (await app.request("/api/allenamenti")).json();
  expect(storico).toMatchObject([{ tipo: "bici", distanza: 9999.99 }]);
});

test("Tipo e durata sbagliati insieme: due errori, uno per campo", async () => {
  await rifiutato({ data: "2026-11-02", tipo: "yoga", durata: "0" }, [
    "tipo",
    "durata",
  ]);
});

// "Oggi" è il 2026-12-17, a mezzogiorno nel fuso del processo.
const mezzogiornoDel17 = () => new Date(2026, 11, 17, 12, 0);

test("Scenario: Data mancante", async () => {
  await rifiutato({ tipo: "corsa", durata: "40" }, ["data"]);
});

test("Scenario: Data inesistente", async () => {
  await rifiutato({ data: "2026-02-31", tipo: "corsa", durata: "40" }, ["data"]);
});

test("Scenario: Data di un anno fra 0001 e 0099", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "0099-01-01",
    tipo: "corsa",
    durata: "40",
  });

  expect(risposta.status).toBe(201);
  const righe = db.select().from(allenamenti).all();
  expect(righe).toHaveLength(1);
  expect(righe[0]).toMatchObject({ data: "0099-01-01" });
});

test("Scenario: Anno zero", async () => {
  await rifiutato({ data: "0000-01-01", tipo: "corsa", durata: "40" }, ["data"], {
    data: "La data non esiste nel calendario",
  });
});

test("Una data scritta in un'altra forma è rifiutata (regola provvisoria del design)", async () => {
  await rifiutato({ data: "17/12/2026", tipo: "corsa", durata: "40" }, ["data"]);
});

test("Scenario: Data di oggi", async () => {
  const { db, registra } = nuovoTracker(mezzogiornoDel17);

  const risposta = await registra({
    data: "2026-12-17",
    tipo: "corsa",
    durata: "40",
  });

  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).all()).toHaveLength(1);
});

test("Scenario: Data futura", async () => {
  const { db, registra } = nuovoTracker(mezzogiornoDel17);

  const risposta = await registra({
    data: "2026-12-18",
    tipo: "corsa",
    durata: "40",
  });

  expect(risposta.status).toBe(400);
  const { errori } = (await risposta.json()) as Errori;
  expect(errori.map((e) => e.campo)).toEqual(["data"]);
  expect(db.select().from(allenamenti).all()).toHaveLength(0);
});

const fusoOriginale = process.env.TZ;
afterEach(() => {
  if (fusoOriginale === undefined) delete process.env.TZ;
  else process.env.TZ = fusoOriginale;
});

test("Scenario: Dopo la mezzanotte in Italia", async () => {
  process.env.TZ = "Europe/Rome";
  // 23:30 UTC del 17 = 00:30 del 18 a Roma (ora solare, UTC+1).
  const adesso = () => new Date("2026-12-17T23:30:00Z");
  expect(adesso().toISOString().slice(0, 10)).toBe("2026-12-17");
  const { db, registra } = nuovoTracker(adesso);

  const risposta = await registra({
    data: "2026-12-18",
    tipo: "corsa",
    durata: "40",
  });

  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).all()).toHaveLength(1);
});

test("Tipo sbagliato e distanza non valida: l'errore sul tipo non nasconde quello sulla distanza", async () => {
  await rifiutato(
    { data: "2026-11-02", tipo: "yoga", durata: "40", distanza: "sette" },
    ["tipo", "distanza"],
  );
});

test("Scenario: Palestra saltata", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "2026-11-11",
    tipo: "palestra",
    saltato: true,
    nota: "influenza",
  });

  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()).toMatchObject({
    tipo: "palestra",
    saltato: true,
    durata: null,
    distanza: null,
    nota: "influenza",
  });
});

test("Scenario: Allenamento saltato con una durata", async () => {
  await rifiutato(
    { data: "2026-11-11", tipo: "palestra", saltato: true, durata: "30" },
    ["durata"],
    { durata: "saltato non ha durata" },
  );
});

test("Scenario: Allenamento saltato con una distanza", async () => {
  await rifiutato(
    { data: "2026-11-11", tipo: "corsa", saltato: true, distanza: "5" },
    ["distanza"],
    { distanza: "saltato non ha distanza" },
  );
});

test("Scenario: Palestra saltata con una distanza", async () => {
  await rifiutato(
    { data: "2026-11-11", tipo: "palestra", saltato: true, distanza: "5" },
    ["distanza"],
    { distanza: "saltato non ha distanza" },
  );
});

test("Scenario: Allenamento saltato con una distanza non valida", async () => {
  await rifiutato(
    { data: "2026-11-11", tipo: "corsa", saltato: true, distanza: "sette" },
    ["distanza"],
    { distanza: "saltato non ha distanza" },
  );
});

test("Scenario: Allenamento saltato con una data futura", async () => {
  const { db, registra } = nuovoTracker(mezzogiornoDel17);

  const risposta = await registra({
    data: "2026-12-18",
    tipo: "corsa",
    saltato: true,
  });

  expect(risposta.status).toBe(400);
  const { errori } = (await risposta.json()) as Errori;
  expect(errori.map((e) => e.campo)).toEqual(["data"]);
  expect(db.select().from(allenamenti).all()).toHaveLength(0);
});

test("Scenario: Saltato con durata e distanza vuote", async () => {
  const { db, registra } = nuovoTracker();

  const risposta = await registra({
    data: "2026-11-11",
    tipo: "corsa",
    saltato: true,
    durata: "",
    distanza: "",
  });

  expect(risposta.status).toBe(201);
  expect(db.select().from(allenamenti).get()).toMatchObject({
    saltato: true,
    durata: null,
    distanza: null,
  });
});
