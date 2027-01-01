import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { creaApp } from "../../api/src/app.ts";
import { apriDatabase } from "../../api/src/db/connessione.ts";
import { App, cancellaEAggiorna, correggiEAggiorna, registraEAggiorna } from "../src/App.tsx";
import { filtriSpenti, leggiStorico } from "../src/storico.ts";
import { Statistiche } from "../src/Statistiche.tsx";
import { Storico } from "../src/Storico.tsx";
import {
  leggiStatistiche,
  type StatoStatistiche,
  type TotaleTipo,
} from "../src/statistiche.ts";
import { valoriVuoti, type Valori } from "../src/modulo.ts";

afterEach(() => vi.unstubAllGlobals());

/**
 * Mette l'API vera, su un database `:memory:`, al posto di `fetch`.
 * `guasta` fa fallire le letture con un errore di rete; `rifiuta` le fa
 * rispondere 500.
 */
function apiSimulata() {
  const app = creaApp(apriDatabase(":memory:"));
  const stato = { guasta: false, rifiuta: false };
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const richiesta = new Request(
      new URL(String(input instanceof Request ? input.url : input), "http://tracker"),
      init,
    );
    if (richiesta.method === "GET") {
      if (stato.guasta) throw new TypeError("rete assente");
      if (stato.rifiuta) return new Response("errore", { status: 500 });
    }
    return app.request(richiesta);
  });
  return stato;
}

const valori = (parziali: Partial<Valori>): Valori => ({ ...valoriVuoti, ...parziali });
const data = "2026-11-02";
const corsa = (durata: string, distanza = "") =>
  valori({ data, tipo: "corsa", durata, distanza });
const saltata = (tipo: string) => valori({ data, tipo, saltato: true });

const totale = (parziali: Partial<TotaleTipo>): TotaleTipo => ({
  tipo: "corsa",
  sedute: 1,
  minuti: 42,
  ...parziali,
});
const letto = (tipi: TotaleTipo[]): StatoStatistiche => ({ stato: "letto", tipi });
const disegna = (stato: StatoStatistiche) =>
  renderToStaticMarkup(<Statistiche stato={stato} />);
/** Il testo visibile, senza tag, con gli spazi ridotti a uno. */
const testo = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const righe = (html: string) =>
  [...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) => testo(m[1] ?? ""));

// --- Filtri dello storico (change filtri-storico, 3.2)

test("Scenario: Filtro attivo sullo storico", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("42", "7,5"));
  await registraEAggiorna(valori({ data, tipo: "nuoto", durata: "30", distanza: "1" }));

  // scelgo il tipo nuoto nei filtri dello storico
  const storico = renderToStaticMarkup(
    <Storico stato={await leggiStorico()} filtri={{ ...filtriSpenti, tipo: "nuoto" }} />,
  );

  const righeStorico = [...storico.matchAll(/<li>(.*?)<\/li>/g)].map((m) =>
    testo((m[1] ?? "").replace(/<button.*?<\/button>/g, "")),
  );
  expect(righeStorico).toEqual(["2 novembre 2026 nuoto 30 minuti 1 km"]);
  // le statistiche restano sui totali di sempre
  expect(righe(disegna(await leggiStatistiche()))).toEqual([
    "corsa: 1 seduta, 42 minuti, 7,5 km",
    "nuoto: 1 seduta, 30 minuti, 1 km",
  ]);
});

// --- Scrittura dei km totali (2.1)

test("Scenario: Somma con decimali", async () => {
  apiSimulata();
  await registraEAggiorna(valori({ data, tipo: "nuoto", durata: "30", distanza: "1,1" }));
  await registraEAggiorna(valori({ data, tipo: "nuoto", durata: "30", distanza: "2,2" }));

  const html = disegna(await leggiStatistiche());

  expect(righe(html)).toEqual(["nuoto: 2 sedute, 60 minuti, 3,3 km"]);
});

test("Scenario: Somma intera", async () => {
  apiSimulata();
  await registraEAggiorna(valori({ data, tipo: "bici", durata: "60", distanza: "20" }));
  await registraEAggiorna(valori({ data, tipo: "bici", durata: "45", distanza: "15" }));

  const html = disegna(await leggiStatistiche());

  expect(righe(html)).toEqual(["bici: 2 sedute, 105 minuti, 35 km"]);
  expect(html).not.toContain("35,");
});

test("Scenario: Somma con due decimali", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("10", "0,1"));
  await registraEAggiorna(corsa("15", "0,15"));

  const html = disegna(await leggiStatistiche());

  expect(righe(html)).toEqual(["corsa: 2 sedute, 25 minuti, 0,25 km"]);
  expect(html).not.toContain("0,3 km");
});

// --- Componente (3.1)

test("Scenario: Tre tipi", () => {
  const html = disegna(
    letto([
      totale({ sedute: 2, minuti: 97, km: 17.5 }),
      totale({ tipo: "nuoto", minuti: 35, km: 1.5 }),
      totale({ tipo: "palestra", minuti: 60 }),
    ]),
  );

  expect(righe(html)).toEqual([
    "corsa: 2 sedute, 97 minuti, 17,5 km",
    "nuoto: 1 seduta, 35 minuti, 1,5 km",
    "palestra: 1 seduta, 60 minuti",
  ]);
});

test("Scenario: Tipi senza allenamenti svolti", () => {
  const html = disegna(letto([totale({ minuti: 42, km: 7.5 })]));

  expect(righe(html)).toEqual(["corsa: 1 seduta, 42 minuti, 7,5 km"]);
});

test("Scenario: Una palestra saltata", () => {
  const html = disegna(letto([totale({ tipo: "palestra", minuti: 60 })]));

  expect(righe(html)).toEqual(["palestra: 1 seduta, 60 minuti"]);
  expect(testo(html)).not.toContain("saltati");
});

test("Scenario: Solo allenamenti saltati", () => {
  const html = disegna(letto([]));

  expect(html).not.toContain("<li>");
  expect(testo(html)).not.toContain("saltati");
});

test("Scenario: Corse senza distanza", () => {
  const html = disegna(letto([totale({ sedute: 2, minuti: 70 })]));

  expect(righe(html)).toEqual(["corsa: 2 sedute, 70 minuti"]);
  expect(html).not.toContain("km");
});

test("Scenario: Tracker vuoto", () => {
  const html = testo(disegna(letto([])));

  expect(html).toContain("Nessun allenamento svolto");
  expect(html).not.toContain("saltati");
});

test("Nessuna schermata mostra \"Allenamenti saltati\"", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("42", "7,5"));
  await registraEAggiorna(saltata("palestra"));
  const stati: StatoStatistiche[] = [
    { stato: "non-letto" },
    { stato: "non-disponibile" },
    letto([]),
    await leggiStatistiche(),
  ];

  const schermate = [
    ...stati.map(disegna),
    renderToStaticMarkup(<App />),
    renderToStaticMarkup(<Storico stato={await leggiStorico()} filtri={filtriSpenti} />),
    renderToStaticMarkup(
      <Storico stato={await leggiStorico()} filtri={{ ...filtriSpenti, stato: "saltati" }} />,
    ),
  ];

  for (const html of schermate) expect(html).not.toContain("Allenamenti saltati");
});

test("durante il caricamento le statistiche non scrivono nessun messaggio", () => {
  const html = disegna({ stato: "non-letto" });

  expect(html).not.toContain("<p>");
  expect(html).not.toContain("<li>");
});

// --- App e lettura (3.2)

test("Scenario: Pagina del tracker", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("42", "7,5"));
  const html = renderToStaticMarkup(<App />);

  const modulo = html.indexOf("<form");
  const storico = html.indexOf('id="titolo-storico"');
  const statistiche = html.indexOf('id="titolo-statistiche"');
  expect(modulo).toBeGreaterThan(-1);
  expect(modulo).toBeLessThan(storico);
  expect(storico).toBeLessThan(statistiche);
  // la riga della corsa è quella che l'API restituisce per le statistiche
  expect(righe(disegna(await leggiStatistiche()))).toEqual([
    "corsa: 1 seduta, 42 minuti, 7,5 km",
  ]);
});

test("Scenario: Registrazione di un allenamento svolto", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("42", "7,5"));

  const esito = await registraEAggiorna(corsa("30", "5"));

  expect(esito.modulo.esito).toBe("salvato");
  expect(righe(disegna(esito.statistiche as StatoStatistiche))).toEqual([
    "corsa: 2 sedute, 72 minuti, 12,5 km",
  ]);
});

test("Scenario: Registrazione di un allenamento saltato", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("42", "7,5"));

  const esito = await registraEAggiorna(saltata("palestra"));

  const html = disegna(esito.statistiche as StatoStatistiche);
  expect(esito.modulo.esito).toBe("salvato");
  expect(righe(html)).toEqual(["corsa: 1 seduta, 42 minuti, 7,5 km"]);
  expect(html).not.toContain("palestra");
});

test("Scenario: Allenamento non salvato", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("42", "7,5"));

  const esito = await registraEAggiorna(corsa("0"));

  expect(esito.modulo.esito).toBe("non-salvato");
  expect(esito.statistiche).toBeUndefined(); // nessuna rilettura: le statistiche restano come sono
  expect(righe(disegna(await leggiStatistiche()))).toEqual([
    "corsa: 1 seduta, 42 minuti, 7,5 km",
  ]);
});

test("Scenario: Lettura non riuscita all'apertura (errore di rete)", async () => {
  apiSimulata().guasta = true;

  const html = disegna(await leggiStatistiche());

  expect(html).toContain("Statistiche non disponibili");
  expect(html).not.toContain("Nessun allenamento svolto");
  expect(html).not.toContain("<li>");
  expect(html).not.toContain("Allenamenti saltati");
});

test("Scenario: Lettura non riuscita all'apertura (risposta non 2xx)", async () => {
  apiSimulata().rifiuta = true;

  const html = disegna(await leggiStatistiche());

  expect(html).toContain("Statistiche non disponibili");
  expect(html).not.toContain("Nessun allenamento svolto");
  expect(html).not.toContain("Allenamenti saltati");
});

test("Lettura non riuscita dopo un salvataggio riuscito", async () => {
  apiSimulata().guasta = true;

  const esito = await registraEAggiorna(corsa("42"));

  expect(esito.modulo.esito).toBe("salvato");
  expect(disegna(esito.statistiche as StatoStatistiche)).toContain("Statistiche non disponibili");
});

// --- Correggere e cancellare (change correggi-cancella, 3.4, 4.2)

test("Scenario: Distanza sbagliata corretta", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("42", "75"));
  expect(righe(disegna(await leggiStatistiche()))).toEqual(["corsa: 1 seduta, 42 minuti, 75 km"]);
  const storico = await leggiStorico();
  const id = storico.stato === "letto" ? storico.elenco[0]!.id : -1;

  const esito = await correggiEAggiorna(id, corsa("42", "7,5"));

  expect(esito.modulo.esito).toBe("corretto");
  expect(righe(disegna(esito.statistiche as StatoStatistiche))).toEqual([
    "corsa: 1 seduta, 42 minuti, 7,5 km",
  ]);
});

test("Scenario: Allenamento registrato due volte", async () => {
  apiSimulata();
  await registraEAggiorna(corsa("42", "7,5"));
  await registraEAggiorna(corsa("42", "7,5"));
  expect(righe(disegna(await leggiStatistiche()))).toEqual(["corsa: 2 sedute, 84 minuti, 15 km"]);
  const storico = await leggiStorico();
  const una = storico.stato === "letto" ? storico.elenco[0]! : undefined;

  const esito = await cancellaEAggiorna(una!, () => true);

  expect(esito.esito).toBe("cancellato");
  expect(righe(disegna(esito.statistiche as StatoStatistiche))).toEqual([
    "corsa: 1 seduta, 42 minuti, 7,5 km",
  ]);
});
