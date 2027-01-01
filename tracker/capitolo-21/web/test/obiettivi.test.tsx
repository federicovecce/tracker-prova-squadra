import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { creaApp } from "../../api/src/app.ts";
import { apriDatabase } from "../../api/src/db/connessione.ts";
import {
  App,
  cancellaEAggiorna,
  correggiEAggiorna,
  impostaEAggiorna,
  registraEAggiorna,
} from "../src/App.tsx";
import { ModuloObiettivi, Obiettivi } from "../src/Obiettivi.tsx";
import { valoriVuoti, type Valori } from "../src/modulo.ts";
import {
  leggiObiettivi,
  statoModuloObiettivoIniziale,
  valoriObiettivoVuoti,
  type StatoModuloObiettivo,
  type StatoObiettivi,
  type ValoriObiettivo,
} from "../src/obiettivi.ts";
import { leggiStorico } from "../src/storico.ts";

afterEach(() => vi.unstubAllGlobals());

/**
 * L'API vera, su `:memory:`, al posto di `fetch`. `guasta` fa fallire le
 * richieste con un errore di rete, `rifiuta` fa rispondere 500 alle letture
 * degli obiettivi; `richieste` elenca "METODO percorso" di ogni richiesta.
 */
function apiSimulata() {
  const app = creaApp(apriDatabase(":memory:"));
  const stato = { guasta: false, rifiuta: false, richieste: [] as string[] };
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const richiesta = new Request(
      new URL(String(input instanceof Request ? input.url : input), "http://tracker"),
      init,
    );
    stato.richieste.push(`${richiesta.method} ${new URL(richiesta.url).pathname}`);
    if (stato.guasta) throw new TypeError("rete assente");
    if (stato.rifiuta && richiesta.method === "GET") {
      return new Response("errore", { status: 500 });
    }
    return app.request(richiesta);
  });
  return stato;
}

const valori = (parziali: Partial<Valori>): Valori => ({ ...valoriVuoti, ...parziali });
const corsa = (data: string, durata: string, distanza = "") =>
  valori({ data, tipo: "corsa", durata, distanza });
const obiettivo = (parziali: Partial<ValoriObiettivo>): ValoriObiettivo => ({
  ...valoriObiettivoVuoti,
  ...parziali,
});
const corsa50 = obiettivo({ mese: "2026-11", tipo: "corsa", misura: "km", quantita: "50" });

const disegna = (stato: StatoObiettivi, modulo: StatoModuloObiettivo = statoModuloObiettivoIniziale) =>
  renderToStaticMarkup(
    <Obiettivi stato={stato} modulo={modulo} onCambia={() => {}} onInvia={() => {}} />,
  );
const disegnaModulo = (modulo: StatoModuloObiettivo) =>
  renderToStaticMarkup(<ModuloObiettivi stato={modulo} onCambia={() => {}} onInvia={() => {}} />);
/** Il testo visibile, senza tag, con gli spazi ridotti a uno. */
const testo = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const righe = (html: string) =>
  [...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) => testo(m[1] ?? ""));
const letti = async () => disegna(await leggiObiettivi());

// --- Scrittura del progresso (3.1)

describe("Progresso scritto in km", () => {
  test("Scenario: Corsa a metà", async () => {
    apiSimulata();
    await impostaEAggiorna(corsa50);
    await registraEAggiorna(corsa("2026-11-03", "100", "20"));
    await registraEAggiorna(corsa("2026-11-10", "70", "12,5"));

    expect(righe(await letti())).toEqual(["corsa, novembre 2026: 32,5 di 50 km"]);
  });
});

describe("Obiettivo raggiunto", () => {
  test("Scenario: Quantità superata", async () => {
    apiSimulata();
    await impostaEAggiorna(corsa50);
    await registraEAggiorna(corsa("2026-11-03", "300", "55"));

    const html = await letti();

    expect(righe(html)).toEqual(["corsa, novembre 2026: 55 di 50 km Obiettivo raggiunto"]);
  });

  test("l'obiettivo in minuti si scrive con numeri interi", async () => {
    apiSimulata();
    await impostaEAggiorna(obiettivo({ mese: "2026-11", tipo: "palestra", misura: "minuti", quantita: "150" }));
    await registraEAggiorna(valori({ data: "2026-11-03", tipo: "palestra", durata: "60" }));
    await registraEAggiorna(valori({ data: "2026-11-10", tipo: "palestra", durata: "30" }));

    const html = await letti();

    expect(righe(html)).toEqual(["palestra, novembre 2026: 90 di 150 minuti"]);
    expect(html).not.toContain("Obiettivo raggiunto");
  });

  test("\"Obiettivo raggiunto\" compare dopo la registrazione che porta il progresso alla quantità", async () => {
    apiSimulata();
    await impostaEAggiorna(corsa50);
    await registraEAggiorna(corsa("2026-11-03", "200", "40"));
    expect(await letti()).not.toContain("Obiettivo raggiunto");

    const esito = await registraEAggiorna(corsa("2026-11-04", "50", "10"));

    expect(disegna(esito.obiettivi as StatoObiettivi)).toContain("Obiettivo raggiunto");
  });
});

// --- Componente e lettura (3.2)

describe("Obiettivi sotto le statistiche", () => {
  test("Scenario: Pagina del tracker", async () => {
    apiSimulata();
    await impostaEAggiorna(corsa50);
    const html = renderToStaticMarkup(<App />);

    const modulo = html.indexOf("<form");
    const storico = html.indexOf('id="titolo-storico"');
    const statistiche = html.indexOf('id="titolo-statistiche"');
    const obiettivi = html.indexOf('id="titolo-obiettivi"');
    const moduloObiettivi = html.indexOf('id="obiettivo-mese"');
    expect(modulo).toBeGreaterThan(-1);
    expect(modulo).toBeLessThan(storico);
    expect(storico).toBeLessThan(statistiche);
    expect(statistiche).toBeLessThan(obiettivi);
    expect(obiettivi).toBeLessThan(moduloObiettivi);
    // l'obiettivo è quello che l'API restituisce
    expect(righe(await letti())).toEqual(["corsa, novembre 2026: 0 di 50 km"]);
  });
});

describe("Nessun obiettivo", () => {
  test("Scenario: Nessun obiettivo impostato", async () => {
    apiSimulata();

    const html = await letti();

    expect(testo(html)).toContain("Nessun obiettivo");
    expect(html).not.toContain("<li>");
  });
});

describe("Obiettivi non disponibili", () => {
  test("Scenario: Lettura non riuscita (errore di rete)", async () => {
    apiSimulata().guasta = true;

    const html = await letti();

    expect(html).toContain("Obiettivi non disponibili");
    expect(html).not.toContain("Nessun obiettivo");
    expect(html).not.toContain("<li>");
  });

  test("Scenario: Lettura non riuscita (risposta non 2xx)", async () => {
    apiSimulata().rifiuta = true;

    const html = await letti();

    expect(html).toContain("Obiettivi non disponibili");
    expect(html).not.toContain("Nessun obiettivo");
  });

  test("durante il caricamento l'elenco non scrive nessun messaggio", () => {
    const html = disegna({ stato: "non-letto" });

    expect(html).not.toContain("Nessun obiettivo");
    expect(html).not.toContain("Obiettivi non disponibili");
    expect(html).not.toContain("<li>");
  });
});

// --- Modulo (3.3): un test per ogni testo del design, decisione 8

describe("Modulo degli obiettivi", () => {
  test("\"Obiettivo salvato\" dopo il salvataggio, e il modulo torna vuoto", async () => {
    apiSimulata();

    const esito = await impostaEAggiorna(corsa50);

    expect(esito.modulo.esito).toBe("salvato");
    expect(testo(disegnaModulo(esito.modulo))).toContain("Obiettivo salvato");
    expect(esito.modulo.valori).toEqual(valoriObiettivoVuoti);
    expect(righe(disegna(esito.obiettivi as StatoObiettivi))).toEqual([
      "corsa, novembre 2026: 0 di 50 km",
    ]);
  });

  test("\"Obiettivo salvato\" anche quando sostituisce un obiettivo", async () => {
    apiSimulata();
    await impostaEAggiorna({ ...corsa50, quantita: "500" });

    const esito = await impostaEAggiorna(corsa50);

    expect(esito.modulo.esito).toBe("salvato");
    expect(testo(disegnaModulo(esito.modulo))).toContain("Obiettivo salvato");
    expect(righe(disegna(esito.obiettivi as StatoObiettivi))).toEqual([
      "corsa, novembre 2026: 0 di 50 km",
    ]);
  });

  test("Scenario: Obiettivo non salvato per un rifiuto", async () => {
    apiSimulata();
    const sbagliato = obiettivo({ mese: "2026-11", tipo: "palestra", misura: "km", quantita: "0" });

    const esito = await impostaEAggiorna(sbagliato);
    const html = disegnaModulo(esito.modulo);

    expect(esito.modulo.esito).toBe("non-salvato");
    expect(testo(html)).toContain("Obiettivo non salvato");
    expect(esito.obiettivi).toBeUndefined();
    expect(esito.modulo.valori).toEqual(sbagliato);
    expect(esito.modulo.errori.map((e) => e.campo).sort()).toEqual(["misura", "quantita"]);
    for (const campo of ["misura", "quantita"]) {
      const messaggio = esito.modulo.errori.find((e) => e.campo === campo)?.messaggio;
      expect(html).toContain(`<p id="errore-obiettivo-${campo}">${messaggio}</p>`);
      const elemento = new RegExp(`<(input|select)[^>]*id="obiettivo-${campo}"[^>]*>`).exec(html)?.[0];
      expect(elemento).toContain(`aria-describedby="errore-obiettivo-${campo}"`);
      expect(elemento).toContain('aria-invalid="true"');
    }
    expect(html.match(/aria-invalid/g)).toHaveLength(2);
    // i valori scritti restano nel modulo
    expect(html).toMatch(/<input[^>]*id="obiettivo-quantita"[^>]*value="0"/);
    expect(html).toMatch(/<input[^>]*id="obiettivo-mese"[^>]*value="2026-11"/);
  });

  test("Scenario: Obiettivo non salvato per un guasto", async () => {
    apiSimulata().guasta = true;

    const esito = await impostaEAggiorna(corsa50);
    const html = disegnaModulo(esito.modulo);

    expect(esito.modulo.esito).toBe("non-salvato");
    expect(testo(html)).toContain("Obiettivo non salvato");
    expect(esito.modulo.valori).toEqual(corsa50);
    expect(esito.modulo.errori).toEqual([]);
    expect(html).not.toContain("aria-invalid");
    expect(html).not.toContain('id="errore-obiettivo-');
    expect(html).toMatch(/<input[^>]*id="obiettivo-quantita"[^>]*value="50"/);
    expect(esito.obiettivi).toBeUndefined();
  });

  test("il campo mese è quello del browser", () => {
    expect(disegnaModulo(statoModuloObiettivoIniziale)).toMatch(
      /<input[^>]*id="obiettivo-mese"[^>]*type="month"|<input[^>]*type="month"[^>]*id="obiettivo-mese"/,
    );
  });
});

// --- Aggiornamento senza ricaricare (3.4)

describe("Obiettivi aggiornati senza ricaricare", () => {
  test("Scenario: Registrazione di una corsa", async () => {
    apiSimulata();
    await impostaEAggiorna(corsa50);
    await registraEAggiorna(corsa("2026-11-03", "60", "10"));
    expect(righe(await letti())).toEqual(["corsa, novembre 2026: 10 di 50 km"]);

    const esito = await registraEAggiorna(corsa("2026-11-12", "40", "7,5"));

    expect(esito.modulo.esito).toBe("salvato");
    expect(righe(disegna(esito.obiettivi as StatoObiettivi))).toEqual([
      "corsa, novembre 2026: 17,5 di 50 km",
    ]);
  });

  test("Scenario: Cancellazione di una corsa", async () => {
    apiSimulata();
    await impostaEAggiorna(corsa50);
    await registraEAggiorna(corsa("2026-11-12", "40", "7,5"));
    expect(righe(await letti())).toEqual(["corsa, novembre 2026: 7,5 di 50 km"]);
    const storico = await leggiStorico();
    const riga = storico.stato === "letto" ? storico.elenco[0]! : undefined;

    const esito = await cancellaEAggiorna(riga!, () => true);

    expect(esito.esito).toBe("cancellato");
    expect(righe(disegna(esito.obiettivi as StatoObiettivi))).toEqual([
      "corsa, novembre 2026: 0 di 50 km",
    ]);
  });

  test("anche una correzione riuscita rilegge gli obiettivi", async () => {
    apiSimulata();
    await impostaEAggiorna(corsa50);
    await registraEAggiorna(corsa("2026-11-12", "40", "75"));
    const storico = await leggiStorico();
    const id = storico.stato === "letto" ? storico.elenco[0]!.id : -1;

    const esito = await correggiEAggiorna(id, corsa("2026-11-12", "40", "7,5"));

    expect(righe(disegna(esito.obiettivi as StatoObiettivi))).toEqual([
      "corsa, novembre 2026: 7,5 di 50 km",
    ]);
  });

  test("dopo un rifiuto o una cancellazione non confermata gli obiettivi non si rileggono", async () => {
    const api = apiSimulata();
    await impostaEAggiorna(corsa50);
    await registraEAggiorna(corsa("2026-11-12", "40", "7,5"));
    const storico = await leggiStorico();
    const riga = storico.stato === "letto" ? storico.elenco[0]! : undefined;
    api.richieste.length = 0;

    const rifiutata = await registraEAggiorna(corsa("2026-11-13", "0"));
    const annullata = await cancellaEAggiorna(riga!, () => false);

    expect(rifiutata.obiettivi).toBeUndefined();
    expect(annullata.obiettivi).toBeUndefined();
    expect(api.richieste).not.toContain("GET /api/obiettivi");
  });
});

// --- Nessuna richiesta verso altri indirizzi (3.5)

describe("Dati solo sul dispositivo", () => {
  test("il modulo e gli obiettivi chiamano solo l'API del tracker", async () => {
    const api = apiSimulata();

    await impostaEAggiorna(corsa50);
    await registraEAggiorna(corsa("2026-11-12", "40", "7,5"));

    expect(api.richieste.length).toBeGreaterThan(0);
    expect(api.richieste.every((r) => /^(GET|POST) \/api\//.test(r))).toBe(true);
  });
});
