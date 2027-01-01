import { expect, test } from "vitest";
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

type Errori = { errori: { campo: string; messaggio: string }[] };

function conCorrezioni() {
  const tracker = nuovoTracker();
  const correggi = (id: number, corpo: object) =>
    tracker.app.request(`/api/allenamenti/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
    });
  const cancella = (id: number) =>
    tracker.app.request(`/api/allenamenti/${id}`, { method: "DELETE" });
  return { ...tracker, correggi, cancella };
}

test("Scenario: Distanza sbagliata", async () => {
  const { db, registra, correggi } = conCorrezioni();
  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42", distanza: "75" });
  const prima = db.select().from(allenamenti).get()!;

  const risposta = await correggi(prima.id, {
    data: "2026-11-02",
    tipo: "corsa",
    durata: "42",
    distanza: "7,5",
  });

  expect(risposta.status).toBe(200);
  const righe = db.select().from(allenamenti).all();
  expect(righe).toHaveLength(1);
  expect(righe[0]).toMatchObject({
    id: prima.id,
    data: "2026-11-02",
    tipo: "corsa",
    durata: 42,
    distanza: 7.5,
  });
  expect(righe.some((r) => r.distanza === 75)).toBe(false);
});

test("Scenario: Da svolto a saltato", async () => {
  const { db, registra, correggi } = conCorrezioni();
  await registra({ data: "2026-11-04", tipo: "palestra", durata: "60" });
  const prima = db.select().from(allenamenti).get()!;

  const risposta = await correggi(prima.id, {
    data: "2026-11-04",
    tipo: "palestra",
    durata: "",
    saltato: true,
  });

  expect(risposta.status).toBe(200);
  expect(db.select().from(allenamenti).all()).toHaveLength(1);
  expect(db.select().from(allenamenti).get()).toMatchObject({
    saltato: true,
    durata: null,
    distanza: null,
  });
});

test("Scenario: Durata zero in una correzione", async () => {
  const { db, registra, correggi } = conCorrezioni();
  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42", distanza: "7,5" });
  const prima = db.select().from(allenamenti).get()!;
  const comeRegistrazione = await registra({
    data: "2026-11-02",
    tipo: "corsa",
    durata: "0",
  });
  const { errori: attesi } = (await comeRegistrazione.json()) as Errori;

  const risposta = await correggi(prima.id, {
    data: "2026-11-02",
    tipo: "corsa",
    durata: "0",
    distanza: "7,5",
  });

  expect(risposta.status).toBe(400);
  const { errori } = (await risposta.json()) as Errori;
  expect(errori.map((e) => e.campo)).toEqual(["durata"]);
  expect(errori).toEqual(attesi);
  expect(db.select().from(allenamenti).get()).toEqual(prima);
});

test("Scenario: Distanza a un tipo che non la ammette", async () => {
  const { db, registra, correggi } = conCorrezioni();
  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42", distanza: "7,5" });
  const prima = db.select().from(allenamenti).get()!;

  const risposta = await correggi(prima.id, {
    data: "2026-11-02",
    tipo: "palestra",
    durata: "42",
    distanza: "7,5",
  });

  expect(risposta.status).toBe(400);
  const { errori } = (await risposta.json()) as Errori;
  expect(errori.map((e) => e.campo)).toEqual(["distanza"]);
  expect(db.select().from(allenamenti).get()).toEqual(prima);
  expect(prima.tipo).toBe("corsa");
});

test("Scenario: Saltato con la durata ancora scritta", async () => {
  const { db, registra, correggi } = conCorrezioni();
  await registra({ data: "2026-11-04", tipo: "palestra", durata: "60" });
  const prima = db.select().from(allenamenti).get()!;

  const risposta = await correggi(prima.id, {
    data: "2026-11-04",
    tipo: "palestra",
    durata: "60",
    saltato: true,
  });

  expect(risposta.status).toBe(400);
  const { errori } = (await risposta.json()) as Errori;
  expect(errori).toEqual([
    { campo: "durata", messaggio: "Un allenamento saltato non ha durata" },
  ]);
  expect(db.select().from(allenamenti).get()).toEqual(prima);
});

test("Una correzione di un id inesistente risponde 404", async () => {
  const { correggi } = conCorrezioni();

  const risposta = await correggi(99, {
    data: "2026-11-02",
    tipo: "corsa",
    durata: "42",
  });

  expect(risposta.status).toBe(404);
});

test("Scenario: Cancellazione confermata", async () => {
  const { db, registra, cancella } = conCorrezioni();
  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42" });
  await registra({ data: "2026-11-04", tipo: "palestra", durata: "60" });
  const [corsa, palestra] = db.select().from(allenamenti).all();

  const risposta = await cancella(corsa!.id);

  expect(risposta.status).toBe(204);
  expect(db.select().from(allenamenti).all()).toEqual([palestra]);
});

test("Scenario: Allenamento registrato due volte", async () => {
  const { db, registra, cancella } = conCorrezioni();
  const corsa = { data: "2026-11-02", tipo: "corsa", durata: "42", distanza: "7,5" };
  await registra(corsa);
  await registra(corsa);
  const [prima] = db.select().from(allenamenti).all();

  const risposta = await cancella(prima!.id);

  expect(risposta.status).toBe(204);
  const righe = db.select().from(allenamenti).all();
  expect(righe).toHaveLength(1);
  expect(righe[0]).toMatchObject({
    data: "2026-11-02",
    tipo: "corsa",
    durata: 42,
    distanza: 7.5,
  });
});

test("Una cancellazione di un id inesistente risponde 404", async () => {
  const { db, registra, cancella } = conCorrezioni();
  await registra({ data: "2026-11-02", tipo: "corsa", durata: "42" });

  const risposta = await cancella(99);

  expect(risposta.status).toBe(404);
  expect(db.select().from(allenamenti).all()).toHaveLength(1);
});

async function conCorsa() {
  const tracker = conCorrezioni();
  await tracker.registra({ data: "2026-11-02", tipo: "corsa", durata: "42" });
  const prima = tracker.db.select().from(allenamenti).all();
  expect(prima).toHaveLength(1);
  expect(prima[0]!.id).toBe(1);
  const intatta = () =>
    expect(tracker.db.select().from(allenamenti).all()).toEqual(prima);
  const cancellaTesto = (id: string) =>
    tracker.app.request("/api/allenamenti/" + encodeURIComponent(id), {
      method: "DELETE",
    });
  const correggiTesto = (id: string, corpo: object) =>
    tracker.app.request("/api/allenamenti/" + encodeURIComponent(id), {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
    });
  return { ...tracker, intatta, cancellaTesto, correggiTesto };
}

async function eNonEsiste(risposta: Response) {
  expect(risposta.status).toBe(404);
  expect(await risposta.text()).toBe("");
}

test("Scenario: Identificativo scritto in esadecimale", async () => {
  const { cancellaTesto, intatta } = await conCorsa();
  await eNonEsiste(await cancellaTesto("0x1"));
  intatta();
});

test("Scenario: Identificativo con segno, esponente, zeri o decimali", async () => {
  const { correggiTesto, intatta } = await conCorsa();
  for (const id of ["1e0", "+1", "01", "1.0"]) {
    await eNonEsiste(
      await correggiTesto(id, { data: "2026-11-02", tipo: "corsa", durata: "50" }),
    );
  }
  intatta();
});

test("Scenario: Identificativo non numerico", async () => {
  const { cancellaTesto, intatta } = await conCorsa();
  await eNonEsiste(await cancellaTesto("abc"));
  intatta();
});

test("Scenario: Identificativo zero o negativo", async () => {
  const { cancellaTesto, intatta } = await conCorsa();
  await eNonEsiste(await cancellaTesto("0"));
  await eNonEsiste(await cancellaTesto("-1"));
  intatta();
});

test("Scenario: Identificativo troppo grande", async () => {
  const { cancellaTesto, intatta } = await conCorsa();
  await eNonEsiste(await cancellaTesto("99999999999999999999"));
  intatta();
});

test("Scenario: Identificativo scritto con le sole cifre", async () => {
  const { cancellaTesto, db } = await conCorsa();
  expect((await cancellaTesto("1")).status).toBe(204);
  expect(db.select().from(allenamenti).all()).toHaveLength(0);
});

// Decisione 6 del design: l'identificativo si controlla prima del corpo (senza scenario).
test("PUT con identificativo non valido e corpo sbagliato risponde 404", async () => {
  const { correggiTesto, intatta } = await conCorsa();
  await eNonEsiste(await correggiTesto("abc", { data: 5 }));
  intatta();
});
