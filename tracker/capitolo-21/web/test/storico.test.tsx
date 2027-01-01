import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { creaApp } from "../../api/src/app.ts";
import { apriDatabase } from "../../api/src/db/connessione.ts";
import { App, cancellaEAggiorna, correggiEAggiorna, registraEAggiorna } from "../src/App.tsx";
import { espandi, pulsanti, testoPulsante } from "./albero.ts";
import { Filtri as CampiFiltri } from "../src/Filtri.tsx";
import { Storico } from "../src/Storico.tsx";
import {
  filtriSpenti,
  leggiStorico,
  type Filtri,
  scriviData,
  scriviDistanza,
  type Allenamento,
  type StatoStorico,
} from "../src/storico.ts";
import { valoriVuoti, type Valori } from "../src/modulo.ts";

afterEach(() => vi.unstubAllGlobals());

/** Mette l'API vera, su un database `:memory:`, al posto di `fetch`; `guasta` fa fallire la lettura. */
function apiSimulata() {
  const app = creaApp(apriDatabase(":memory:"));
  const stato = { guasta: false };
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const richiesta = new Request(new URL(String(input instanceof Request ? input.url : input), "http://tracker"), init);
    if (stato.guasta && richiesta.method === "GET") {
      throw new TypeError("rete assente");
    }
    return app.request(richiesta);
  });
  return stato;
}

const valori = (parziali: Partial<Valori>): Valori => ({ ...valoriVuoti, ...parziali });
const corsa = valori({ data: "2026-11-02", tipo: "corsa", durata: "42" });
const palestra = valori({ data: "2026-11-04", tipo: "palestra", durata: "60" });

const riga = (parziali: Partial<Allenamento>): Allenamento => ({
  id: 1,
  data: "2026-11-02",
  tipo: "corsa",
  saltato: false,
  durata: 42,
  distanza: null,
  nota: null,
  ...parziali,
});

const letto = (...elenco: Allenamento[]): StatoStorico => ({ stato: "letto", elenco });
const disegna = (stato: StatoStorico) => renderToStaticMarkup(<Storico stato={stato} />);
/** Il testo visibile, senza tag, con gli spazi ridotti a uno. */
const testo = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
// Il contenuto di una riga, senza i pulsanti "Correggi" e "Cancella" (provati a parte).
const righe = (html: string) =>
  [...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) =>
    testo((m[1] ?? "").replace(/<button.*?<\/button>/g, "")),
  );

// --- Scrittura di data e distanza (2.1, 2.2)

test("Scenario: Giorno a una cifra", () => {
  expect(scriviData("2026-11-02")).toBe("2 novembre 2026");
  const html = disegna(letto(riga({ data: "2026-11-02" })));
  expect(html).toContain("2 novembre 2026");
  expect(html).not.toContain("02/11/2026");
  expect(html).not.toContain("02 novembre 2026");
});

test("Scenario: Giorno a due cifre", () => {
  expect(scriviData("2026-11-14")).toBe("14 novembre 2026");
  expect(disegna(letto(riga({ data: "2026-11-14", tipo: "bici" })))).toContain("14 novembre 2026");
});

test("Scenario: Mese scritto in minuscolo", () => {
  expect(scriviData("2026-12-01")).toBe("1 dicembre 2026");
  expect(disegna(letto(riga({ data: "2026-12-01", tipo: "palestra" })))).toContain("1 dicembre 2026");
});

test("Scenario: Un decimale", () => {
  expect(scriviDistanza(7.5)).toBe("7,5 km");
  expect(disegna(letto(riga({ distanza: 7.5 })))).toContain("7,5 km");
});

test("Scenario: Due decimali", () => {
  expect(scriviDistanza(7.25)).toBe("7,25 km");
  const html = disegna(letto(riga({ distanza: 7.25 })));
  expect(html).toContain("7,25 km");
  expect(html).not.toContain("7,3 km");
});

test("Scenario: Distanza intera", () => {
  expect(scriviDistanza(32)).toBe("32 km");
  const html = disegna(letto(riga({ tipo: "bici", distanza: 32 })));
  expect(html).toContain("32 km");
  expect(html).not.toContain("32,0 km");
});

// --- Il componente (3.1)

test("Scenario: Corsa con distanza e nota", () => {
  const html = disegna(letto(riga({ distanza: 7.5, nota: "lungo il fiume" })));

  expect(righe(html)).toEqual(["2 novembre 2026 corsa 42 minuti 7,5 km lungo il fiume"]);
});

test("Scenario: Palestra senza distanza", () => {
  const html = disegna(letto(riga({ data: "2026-11-04", tipo: "palestra", durata: 60 })));

  expect(righe(html)).toEqual(["4 novembre 2026 palestra 60 minuti"]);
  expect(html).not.toContain("km");
});

test("Scenario: Un allenamento saltato", () => {
  const html = disegna(
    letto(riga({ data: "2026-11-11", tipo: "palestra", saltato: true, durata: null })),
  );

  expect(righe(html)).toEqual(["11 novembre 2026 palestra saltato"]);
  expect(html).not.toContain("minuti");
});

test("Scenario: Primo avvio", () => {
  expect(testo(disegna(letto()))).toContain("Nessun allenamento registrato");
});

// --- App e lettura (3.2, 3.3)

test("Scenario: Pagina del tracker", async () => {
  apiSimulata();
  await registraEAggiorna(corsa);
  const html = renderToStaticMarkup(<App />);

  expect(html).toContain("<form");
  expect(html).toContain("Storico");
  expect(html.indexOf("<form")).toBeLessThan(html.indexOf('id="titolo-storico"'));
  // lo storico, con la corsa, è nello stesso documento del modulo
  const storico = await leggiStorico();
  expect(storico.stato === "letto" && storico.elenco.map((a) => a.data)).toEqual(["2026-11-02"]);
});

test("Scenario: Registrazione con lo storico non vuoto", async () => {
  apiSimulata();
  await registraEAggiorna(corsa);

  const esito = await registraEAggiorna(palestra);

  expect(esito.modulo.esito).toBe("salvato");
  expect(righe(disegna(esito.storico as StatoStorico))).toEqual([
    "4 novembre 2026 palestra 60 minuti",
    "2 novembre 2026 corsa 42 minuti",
  ]);
});

test("Scenario: Prima registrazione", async () => {
  apiSimulata();
  expect(testo(disegna(await leggiStorico()))).toContain("Nessun allenamento registrato");

  const esito = await registraEAggiorna(corsa);

  const html = disegna(esito.storico as StatoStorico);
  expect(righe(html)).toEqual(["2 novembre 2026 corsa 42 minuti"]);
  expect(html).not.toContain("Nessun allenamento registrato");
});

test("Scenario: Allenamento con una data più vecchia", async () => {
  apiSimulata();
  await registraEAggiorna(palestra);

  const esito = await registraEAggiorna(corsa);

  expect(righe(disegna(esito.storico as StatoStorico))).toEqual([
    "4 novembre 2026 palestra 60 minuti",
    "2 novembre 2026 corsa 42 minuti",
  ]);
});

test("Scenario: Allenamento non salvato", async () => {
  apiSimulata();
  await registraEAggiorna(corsa);

  const esito = await registraEAggiorna(valori({ data: "2026-11-03", tipo: "corsa", durata: "0" }));

  expect(esito.modulo.esito).toBe("non-salvato");
  expect(esito.storico).toBeUndefined(); // nessuna rilettura: lo storico resta com'è
  expect(righe(disegna(await leggiStorico()))).toEqual(["2 novembre 2026 corsa 42 minuti"]);
});

test("Scenario: Lettura non riuscita all'apertura", async () => {
  apiSimulata().guasta = true;

  const html = disegna(await leggiStorico());

  expect(html).toContain("Storico non disponibile");
  expect(html).not.toContain("Nessun allenamento registrato");
  expect(html).not.toContain("<li>");
});

test("Scenario: Lettura non riuscita dopo un salvataggio riuscito", async () => {
  const api = apiSimulata();
  api.guasta = true;

  const esito = await registraEAggiorna(corsa);

  expect(esito.modulo.esito).toBe("salvato"); // il modulo dice "Allenamento registrato"
  const html = disegna(esito.storico as StatoStorico);
  expect(html).toContain("Storico non disponibile");
  expect(html).not.toContain("Nessun allenamento registrato");
});

test("durante il caricamento lo storico non scrive nessun messaggio", () => {
  const html = disegna({ stato: "non-letto" });

  expect(html).not.toContain("<p>");
  expect(html).not.toContain("<li>");
});

// --- Correggere e cancellare (change correggi-cancella, 3.1, 3.4, 4.2)

/** I pulsanti di una riga, con il nome accessibile, e quello che succede se si premono. */
function pulsantiDi(a: Allenamento) {
  const premuti: string[] = [];
  const elementi = pulsanti(
    <Storico
      stato={letto(a)}
      onCorreggi={(x) => premuti.push(`correggi ${x.id}`)}
      onCancella={(x) => premuti.push(`cancella ${x.id}`)}
    />,
  );
  elementi.forEach((p) => p.props.onClick?.());
  return {
    testi: elementi.map(testoPulsante),
    nomi: elementi.map((p) => p.props["aria-label"]),
    premuti,
  };
}

test("Scenario: Riga di un allenamento svolto", () => {
  const html = disegna(letto(riga({ id: 7 })));

  const { testi, nomi, premuti } = pulsantiDi(riga({ id: 7 }));

  expect(html.match(/<li>.*<\/li>/)?.[0]).toContain(">Correggi</button>");
  expect(html.match(/<li>.*<\/li>/)?.[0]).toContain(">Cancella</button>");
  expect(testi).toEqual(["Correggi", "Cancella"]);
  // il nome accessibile dice anche data e tipo (design, decisione 8)
  expect(nomi).toEqual([
    "Correggi la corsa del 2 novembre 2026",
    "Cancella la corsa del 2 novembre 2026",
  ]);
  // i pulsanti agiscono sull'id della loro riga
  expect(premuti).toEqual(["correggi 7", "cancella 7"]);
});

test("Scenario: Riga di un allenamento saltato", () => {
  const saltata = riga({ id: 3, data: "2026-11-11", tipo: "palestra", saltato: true, durata: null });

  const html = disegna(letto(saltata));
  const { testi, nomi, premuti } = pulsantiDi(saltata);

  expect(html).toContain("saltato");
  expect(testi).toEqual(["Correggi", "Cancella"]);
  expect(nomi).toEqual([
    "Correggi la palestra del 11 novembre 2026",
    "Cancella la palestra del 11 novembre 2026",
  ]);
  expect(premuti).toEqual(["correggi 3", "cancella 3"]);
});

test("Scenario: Correzione della data", async () => {
  apiSimulata();
  await registraEAggiorna(corsa);
  await registraEAggiorna(palestra);
  const prima = await leggiStorico();
  const daCorreggere = prima.stato === "letto" ? prima.elenco.find((a) => a.tipo === "corsa") : undefined;

  const esito = await correggiEAggiorna(daCorreggere!.id, { ...corsa, data: "2026-11-06" });

  expect(esito.modulo.esito).toBe("corretto");
  expect(righe(disegna(esito.storico as StatoStorico))).toEqual([
    "6 novembre 2026 corsa 42 minuti",
    "4 novembre 2026 palestra 60 minuti",
  ]);
});

test("Scenario: Cancellazione dell'ultimo allenamento", async () => {
  apiSimulata();
  await registraEAggiorna(corsa);
  const prima = await leggiStorico();
  const unica = prima.stato === "letto" ? prima.elenco[0] : undefined;

  const esito = await cancellaEAggiorna(unica!, () => true);

  expect(esito.esito).toBe("cancellato");
  expect(testo(disegna(esito.storico as StatoStorico))).toContain("Nessun allenamento registrato");
});

// --- Filtri dello storico (change filtri-storico, 3.1)

const conFiltri = (stato: StatoStorico, filtri: Partial<Filtri>) =>
  renderToStaticMarkup(<Storico stato={stato} filtri={{ ...filtriSpenti, ...filtri }} />);

/** Un allenamento del tipo e della data dati. */
const del = (tipo: string, data: string, parziali: Partial<Allenamento> = {}) =>
  riga({ id: Number(data.replaceAll("-", "")), tipo, data, ...parziali });

/** Cambia un filtro come fa chi sceglie un valore nel campo `id`: richiama il suo `onChange`. */
function scegli(id: string, valore: string, filtri: Filtri = filtriSpenti): Filtri {
  let nuovi: Filtri = filtri;
  const visita = (n: unknown): void => {
    if (Array.isArray(n)) return n.forEach(visita);
    if (typeof n !== "object" || n === null || !("props" in n)) return;
    const el = n as { props: { id?: string; onChange?: (e: unknown) => void; children?: unknown } };
    if (el.props.id === id) el.props.onChange?.({ target: { value: valore } });
    visita(el.props.children);
  };
  visita(espandi(<CampiFiltri filtri={filtri} onCambia={(f) => (nuovi = f)} />));
  return nuovi;
}

const nuoto = (data: string) => valori({ data, tipo: "nuoto", durata: "30" });

test("Scenario: Ordine con un filtro attivo", async () => {
  apiSimulata();
  await registraEAggiorna(nuoto("2026-11-02"));
  await registraEAggiorna(valori({ data: "2026-11-05", tipo: "corsa", durata: "40" }));
  await registraEAggiorna(nuoto("2026-11-09"));

  const filtri = scegli("filtro-tipo", "nuoto");

  expect(righe(conFiltri(await leggiStorico(), filtri))).toEqual([
    "9 novembre 2026 nuoto 30 minuti",
    "2 novembre 2026 nuoto 30 minuti",
  ]);
});

test("Scenario: Registrazione con un filtro attivo che non la comprende", async () => {
  apiSimulata();
  await registraEAggiorna(nuoto("2026-11-02"));
  const filtri = scegli("filtro-tipo", "nuoto");

  const esito = await registraEAggiorna(palestra);

  expect(esito.modulo.esito).toBe("salvato"); // il modulo dice "Allenamento registrato"
  const html = conFiltri(esito.storico as StatoStorico, filtri);
  expect(righe(html)).toEqual(["2 novembre 2026 nuoto 30 minuti"]);
  expect(html).not.toContain("palestra</span>");
  // il tipo scelto è ancora nuoto: i filtri stanno in App e il salvataggio non li tocca
  expect(html).toContain('<option value="nuoto" selected="">');
});

test("Scenario: Apertura del tracker", async () => {
  apiSimulata();
  await registraEAggiorna(corsa);
  await registraEAggiorna(nuoto("2026-11-09"));

  const html = conFiltri(await leggiStorico(), {});

  // i filtri stanno dopo il titolo dello storico e sopra l'elenco
  expect(html.indexOf("filtro-tipo")).toBeGreaterThan(html.indexOf("titolo-storico"));
  expect(html.indexOf("filtro-stato")).toBeLessThan(html.indexOf("<ul>"));
  for (const id of ["filtro-tipo", "filtro-inizio", "filtro-fine", "filtro-stato"]) {
    expect(html).toContain(`id="${id}"`);
    expect(renderToStaticMarkup(<App />)).toContain(`id="${id}"`);
  }
  // tutto spento
  expect(html).toContain('<option value="" selected="">tutti</option>');
  expect(html).toContain('<option value="tutti" selected="">tutti</option>');
  expect(html).toMatch(/id="filtro-inizio"[^>]*value=""/);
  expect(html).toMatch(/id="filtro-fine"[^>]*value=""/);
  expect(righe(html)).toEqual([
    "9 novembre 2026 nuoto 30 minuti",
    "2 novembre 2026 corsa 42 minuti",
  ]);
});

test("Scenario: Solo nuoto", () => {
  const elenco = [
    del("nuoto", "2026-11-09", { durata: 30 }),
    del("nuoto", "2026-11-04", { saltato: true, durata: null }),
    del("corsa", "2026-11-02"),
  ];

  const html = conFiltri(letto(...elenco), scegli("filtro-tipo", "nuoto"));

  expect(righe(html)).toEqual(["9 novembre 2026 nuoto 30 minuti", "4 novembre 2026 nuoto saltato"]);
  expect(html).not.toContain("<span>corsa</span>");
});

test("Scenario: Periodo con inizio e fine", () => {
  const date = ["2026-12-01", "2026-11-30", "2026-11-15", "2026-11-01", "2026-10-31"];
  const filtri = scegli("filtro-fine", "2026-11-30", scegli("filtro-inizio", "2026-11-01"));

  const html = conFiltri(letto(...date.map((d) => del("corsa", d))), filtri);

  expect(righe(html)).toEqual([
    "30 novembre 2026 corsa 42 minuti",
    "15 novembre 2026 corsa 42 minuti",
    "1 novembre 2026 corsa 42 minuti",
  ]);
});

test("Scenario: Solo la data di inizio", () => {
  const date = ["2026-12-01", "2026-11-01", "2026-10-31"];

  const html = conFiltri(letto(...date.map((d) => del("corsa", d))), scegli("filtro-inizio", "2026-11-01"));

  expect(righe(html)).toEqual(["1 dicembre 2026 corsa 42 minuti", "1 novembre 2026 corsa 42 minuti"]);
});

const svolta = del("corsa", "2026-11-02");
const saltataPalestra = del("palestra", "2026-11-11", { saltato: true, durata: null });

test("Scenario: Solo saltati", () => {
  const html = conFiltri(letto(saltataPalestra, svolta), scegli("filtro-stato", "saltati"));

  expect(righe(html)).toEqual(["11 novembre 2026 palestra saltato"]);
  expect(html).not.toContain("<span>corsa</span>");
});

test("Scenario: Solo svolti", () => {
  const html = conFiltri(letto(saltataPalestra, svolta), scegli("filtro-stato", "svolti"));

  expect(righe(html)).toEqual(["2 novembre 2026 corsa 42 minuti"]);
  expect(html).not.toContain("<span>palestra</span>");
});

test("Scenario: Nuoto di novembre", () => {
  const elenco = [
    del("nuoto", "2026-11-20", { durata: 30 }),
    del("corsa", "2026-11-12"),
    del("nuoto", "2026-11-09", { durata: 30 }),
    del("nuoto", "2026-10-28", { durata: 30 }),
  ];
  let filtri = scegli("filtro-tipo", "nuoto");
  filtri = scegli("filtro-inizio", "2026-11-01", filtri);
  filtri = scegli("filtro-fine", "2026-11-30", filtri);

  const html = conFiltri(letto(...elenco), filtri);

  expect(righe(html)).toEqual(["20 novembre 2026 nuoto 30 minuti", "9 novembre 2026 nuoto 30 minuti"]);
});

test("Scenario: Filtri che escludono tutto", () => {
  const html = conFiltri(letto(del("palestra", "2026-11-04"), svolta), scegli("filtro-tipo", "nuoto"));

  expect(html).not.toContain("<li>");
  expect(testo(html)).toContain("Nessun allenamento con questi filtri");
  expect(html).not.toContain("Nessun allenamento registrato");
});

test("Scenario: Nessun allenamento registrato con i filtri attivi", () => {
  const html = conFiltri(letto(), scegli("filtro-tipo", "nuoto"));

  expect(testo(html)).toContain("Nessun allenamento registrato");
  expect(html).not.toContain("Nessun allenamento con questi filtri");
});

test("inizio dopo fine non è un errore: elenco vuoto con il messaggio dei filtri", () => {
  let filtri = scegli("filtro-inizio", "2026-11-30");
  filtri = scegli("filtro-fine", "2026-11-01", filtri);

  const html = conFiltri(letto(del("corsa", "2026-11-15")), filtri);

  expect(testo(html)).toContain("Nessun allenamento con questi filtri");
});

test("i filtri restano visibili sopra Storico non disponibile", () => {
  const html = conFiltri({ stato: "non-disponibile" }, { tipo: "nuoto" });

  expect(html).toContain('id="filtro-tipo"');
  expect(html.indexOf("filtro-tipo")).toBeLessThan(html.indexOf("Storico non disponibile"));
});

test("Scenario: Ricaricamento della pagina", async () => {
  apiSimulata();
  await registraEAggiorna(corsa);
  await registraEAggiorna(nuoto("2026-11-09"));
  scegli("filtro-tipo", "nuoto"); // il tipo scelto vive solo nello stato di App

  // una pagina nuova (stato iniziale di App) parte con tutto spento
  const html = renderToStaticMarkup(<App />);

  expect(html).toContain('<option value="" selected="">tutti</option>');
  expect(html).toContain('<option value="tutti" selected="">tutti</option>');
  expect(html).not.toContain('<option value="nuoto" selected="">');
  expect(html).toMatch(/id="filtro-inizio"[^>]*value=""/);
  expect(righe(conFiltri(await leggiStorico(), filtriSpenti))).toEqual([
    "9 novembre 2026 nuoto 30 minuti",
    "2 novembre 2026 corsa 42 minuti",
  ]);
});
