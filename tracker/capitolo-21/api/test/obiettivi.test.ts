import { describe, expect, test } from "vitest";
import { creaApp } from "../src/app.ts";
import { apriDatabase } from "../src/db/connessione.ts";
import { obiettivi } from "../src/db/schema.ts";

type Obiettivo = {
  mese: string;
  tipo: string;
  misura: string;
  quantita: number;
  progresso: number;
  raggiunto: boolean;
};

function nuovoTracker() {
  const db = apriDatabase(":memory:");
  const app = creaApp(db);
  const invia = (percorso: string, corpo: object) =>
    app.request(percorso, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
    });
  const imposta = (corpo: object) => invia("/api/obiettivi", corpo);
  const registra = async (corpo: object) => {
    const risposta = await invia("/api/allenamenti", { saltato: false, ...corpo });
    expect(risposta.status).toBe(201);
  };
  const leggi = async () => {
    const risposta = await app.request("/api/obiettivi");
    expect(risposta.status).toBe(200);
    return (await risposta.json()) as Obiettivo[];
  };
  return { db, imposta, registra, leggi };
}

const obiettivo = (mese: string, tipo: string, misura: string, quantita: string) => ({
  mese,
  tipo,
  misura,
  quantita,
});
const novembre = "2026-11";

async function campiRifiutati(risposta: Response) {
  expect(risposta.status).toBe(400);
  const corpo = (await risposta.json()) as { errori: { campo: string }[] };
  return corpo.errori.map((e) => e.campo);
}

describe("Impostare un obiettivo mensile", () => {
  test("Scenario: Obiettivo in km", async () => {
    const { imposta, leggi } = nuovoTracker();

    const risposta = await imposta(obiettivo(novembre, "corsa", "km", "50"));

    expect(risposta.status).toBe(200);
    expect(await leggi()).toMatchObject([
      { mese: novembre, tipo: "corsa", misura: "km", quantita: 50 },
    ]);
  });

  test("Scenario: Obiettivo in minuti", async () => {
    const { imposta, leggi } = nuovoTracker();

    await imposta(obiettivo(novembre, "palestra", "minuti", "300"));

    expect(await leggi()).toMatchObject([
      { mese: novembre, tipo: "palestra", misura: "minuti", quantita: 300 },
    ]);
  });
});

describe("Valori di un obiettivo", () => {
  test("Scenario: Quantità zero", async () => {
    const { db, imposta } = nuovoTracker();

    const risposta = await imposta(obiettivo(novembre, "corsa", "km", "0"));

    expect(await campiRifiutati(risposta)).toEqual(["quantita"]);
    expect(db.select().from(obiettivi).all()).toHaveLength(0);
  });

  test("Scenario: Obiettivo senza mese", async () => {
    const { db, imposta } = nuovoTracker();

    const risposta = await imposta({ tipo: "corsa", misura: "km", quantita: "50" });

    expect(await campiRifiutati(risposta)).toEqual(["mese"]);
    expect(db.select().from(obiettivi).all()).toHaveLength(0);
  });

  test("Scenario: Quantità in km oltre il massimo", async () => {
    const { db, imposta, leggi } = nuovoTracker();

    const risposta = await imposta(obiettivo(novembre, "corsa", "km", "12345678901234567890"));

    expect(await campiRifiutati(risposta)).toEqual(["quantita"]);
    expect(db.select().from(obiettivi).all()).toHaveLength(0);
    expect(await leggi()).toHaveLength(0);
  });

  test("tipo e misura mancanti sono errori sul loro campo", async () => {
    const { imposta } = nuovoTracker();

    expect(await campiRifiutati(await imposta({ mese: novembre, misura: "km", quantita: "5" }))).toEqual(["tipo"]);
    expect(await campiRifiutati(await imposta({ mese: novembre, tipo: "corsa", quantita: "5" }))).toEqual(["misura"]);
  });

  test("minuti: solo interi da 1 in su; km: formato della distanza, fino a quattro cifre intere", async () => {
    const { imposta, leggi } = nuovoTracker();

    for (const quantita of ["0", "1,5", "abc", "-3"]) {
      const risposta = await imposta(obiettivo(novembre, "palestra", "minuti", quantita));
      expect(await campiRifiutati(risposta)).toEqual(["quantita"]);
    }
    for (const quantita of ["1,234", "1,", "-1", "x", "99999.99"]) {
      const risposta = await imposta(obiettivo(novembre, "corsa", "km", quantita));
      expect(await campiRifiutati(risposta)).toEqual(["quantita"]);
    }
    expect((await imposta(obiettivo(novembre, "corsa", "km", "0,5"))).status).toBe(200);
    expect((await imposta(obiettivo(novembre, "bici", "km", "9999.99"))).status).toBe(200);
    expect((await imposta(obiettivo(novembre, "altro", "minuti", "100000"))).status).toBe(200);
    expect(await leggi()).toHaveLength(3);
  });

  test("il mese è qualunque, passato o futuro", async () => {
    const { imposta } = nuovoTracker();

    expect((await imposta(obiettivo("1999-01", "corsa", "km", "5"))).status).toBe(200);
    expect((await imposta(obiettivo("2999-12", "corsa", "km", "5"))).status).toBe(200);
  });

  test("mese malformato, tipo o misura fuori elenco: errore sul campo sbagliato", async () => {
    const { db, imposta } = nuovoTracker();

    for (const mese of ["2026-13", "2026-00", "2026-1", "novembre", "2026-11-01", "26-11"]) {
      const risposta = await imposta(obiettivo(mese, "corsa", "km", "5"));
      expect(await campiRifiutati(risposta)).toEqual(["mese"]);
    }
    expect(await campiRifiutati(await imposta(obiettivo(novembre, "yoga", "minuti", "5")))).toEqual(["tipo"]);
    expect(await campiRifiutati(await imposta(obiettivo(novembre, "corsa", "ore", "5")))).toEqual(["misura"]);
    expect(db.select().from(obiettivi).all()).toHaveLength(0);
  });
});

describe("Km solo per corsa, bici e nuoto", () => {
  test("Scenario: Obiettivo in km per la palestra", async () => {
    const { db, imposta } = nuovoTracker();

    const risposta = await imposta(obiettivo(novembre, "palestra", "km", "20"));

    expect(await campiRifiutati(risposta)).toEqual(["misura"]);
    expect(db.select().from(obiettivi).all()).toHaveLength(0);
  });

  test("anche per altro i km sono rifiutati sul campo misura", async () => {
    const { imposta } = nuovoTracker();

    const risposta = await imposta(obiettivo(novembre, "altro", "km", "20"));

    expect(await campiRifiutati(risposta)).toEqual(["misura"]);
  });

  test("Scenario: Obiettivo in minuti per un tipo senza distanza", async () => {
    const { imposta, leggi } = nuovoTracker();

    const risposta = await imposta(obiettivo(novembre, "altro", "minuti", "120"));

    expect(risposta.status).toBe(200);
    expect(await leggi()).toMatchObject([{ tipo: "altro", misura: "minuti", quantita: 120 }]);
  });
});

describe("Un obiettivo per tipo, mese e misura", () => {
  test("Scenario: Obiettivo riscritto", async () => {
    const { imposta, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "km", "500"));

    const risposta = await imposta(obiettivo(novembre, "corsa", "km", "50"));

    expect(risposta.status).toBe(200);
    const elenco = await leggi();
    expect(elenco).toHaveLength(1);
    expect(elenco[0]).toMatchObject({ tipo: "corsa", mese: novembre, quantita: 50 });
    expect(elenco.some((o) => o.quantita === 500)).toBe(false);
  });

  test("Scenario: Stessa misura, mese diverso", async () => {
    const { imposta, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "km", "50"));

    await imposta(obiettivo("2026-12", "corsa", "km", "60"));

    expect((await leggi()).map((o) => [o.mese, o.quantita])).toEqual([
      ["2026-12", 60],
      [novembre, 50],
    ]);
  });

  test("Scenario: Stesso mese, misura diversa", async () => {
    const { imposta, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "km", "50"));

    await imposta(obiettivo(novembre, "corsa", "minuti", "300"));

    expect((await leggi()).map((o) => [o.misura, o.quantita])).toEqual([
      ["km", 50],
      ["minuti", 300],
    ]);
  });
});

describe("Che cosa conta per il progresso", () => {
  test("Scenario: Obiettivo in km", async () => {
    const { imposta, registra, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "km", "50"));
    await registra({ data: "2026-11-03", tipo: "corsa", durata: "100", distanza: "20" });
    await registra({ data: "2026-11-10", tipo: "corsa", durata: "70", distanza: "12,5" });
    await registra({ data: "2026-10-31", tipo: "corsa", durata: "50", distanza: "8" });
    await registra({ data: "2026-11-05", tipo: "bici", durata: "90", distanza: "30" });
    await registra({ data: "2026-11-20", tipo: "corsa", saltato: true });

    expect(await leggi()).toMatchObject([{ progresso: 32.5, quantita: 50, raggiunto: false }]);
  });

  test("Scenario: Obiettivo in minuti", async () => {
    const { imposta, registra, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "palestra", "minuti", "150"));
    await registra({ data: "2026-11-03", tipo: "palestra", durata: "60" });
    await registra({ data: "2026-11-10", tipo: "palestra", durata: "30" });
    await registra({ data: "2026-12-01", tipo: "palestra", durata: "60" });

    expect(await leggi()).toMatchObject([{ progresso: 90, quantita: 150, raggiunto: false }]);
  });

  test("Scenario: Corse senza distanza", async () => {
    const { imposta, registra, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "km", "50"));
    await registra({ data: "2026-11-03", tipo: "corsa", durata: "40" });

    expect(await leggi()).toMatchObject([{ progresso: 0, quantita: 50 }]);
  });

  test("Scenario: Primo e ultimo giorno del mese", async () => {
    const { imposta, registra, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "bici", "km", "100"));
    await registra({ data: "2026-10-31", tipo: "bici", durata: "30", distanza: "10" });
    await registra({ data: "2026-11-01", tipo: "bici", durata: "30", distanza: "20" });
    await registra({ data: "2026-11-30", tipo: "bici", durata: "30", distanza: "30" });
    await registra({ data: "2026-12-01", tipo: "bici", durata: "30", distanza: "40" });

    expect(await leggi()).toMatchObject([{ progresso: 50, quantita: 100 }]);
  });
});

describe("Obiettivo raggiunto", () => {
  test("Scenario: Quantità raggiunta", async () => {
    const { imposta, registra, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "km", "50"));
    await registra({ data: "2026-11-03", tipo: "corsa", durata: "300", distanza: "50" });

    expect(await leggi()).toMatchObject([{ progresso: 50, raggiunto: true }]);
  });

  test("Scenario: Quantità superata", async () => {
    const { imposta, registra, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "km", "50"));
    await registra({ data: "2026-11-03", tipo: "corsa", durata: "300", distanza: "55" });

    expect(await leggi()).toMatchObject([{ progresso: 55, raggiunto: true }]);
  });

  test("Scenario: Somma con decimali", async () => {
    const { imposta, registra, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "nuoto", "km", "0,3"));
    await registra({ data: "2026-11-03", tipo: "nuoto", durata: "10", distanza: "0,1" });
    await registra({ data: "2026-11-04", tipo: "nuoto", durata: "10", distanza: "0,2" });

    expect(await leggi()).toMatchObject([{ progresso: 0.3, quantita: 0.3, raggiunto: true }]);
  });

  test("Scenario: Un allenamento saltato non porta avanti", async () => {
    const { imposta, registra, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "palestra", "minuti", "60"));
    await registra({ data: "2026-11-03", tipo: "palestra", durata: "30" });
    await registra({ data: "2026-11-04", tipo: "palestra", saltato: true });

    expect(await leggi()).toMatchObject([{ progresso: 30, raggiunto: false }]);
  });
});

describe("Ordine degli obiettivi", () => {
  test("Scenario: Obiettivi in ordine", async () => {
    const { imposta, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "km", "50"));
    await imposta(obiettivo("2026-12", "nuoto", "km", "5"));
    await imposta(obiettivo(novembre, "bici", "km", "100"));

    expect((await leggi()).map((o) => [o.mese, o.tipo])).toEqual([
      ["2026-12", "nuoto"],
      [novembre, "bici"],
      [novembre, "corsa"],
    ]);
  });

  test("a parità di mese e tipo, prima i km e poi i minuti, qualunque sia l'ordine di impostazione", async () => {
    const { imposta, leggi } = nuovoTracker();
    await imposta(obiettivo(novembre, "corsa", "minuti", "300"));
    await imposta(obiettivo(novembre, "corsa", "km", "50"));

    expect((await leggi()).map((o) => o.misura)).toEqual(["km", "minuti"]);
  });
});
