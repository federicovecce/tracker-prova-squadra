import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { creaApp } from "../../api/src/app.ts";
import { apriDatabase } from "../../api/src/db/connessione.ts";
import {
  cancellaEAggiorna,
  correggiEAggiorna,
  eseguiInvio,
  nonCancellatoDopo,
  registraEAggiorna,
} from "../src/App.tsx";
import { Modulo } from "../src/Modulo.tsx";
import { Storico } from "../src/Storico.tsx";
import {
  statoCorrezione,
  statoDopoAnnulla,
  statoDopoCancellazione,
  statoDopoRisposta,
  statoIniziale,
  valoriVuoti,
  type StatoModulo,
  type Valori,
} from "../src/modulo.ts";
import { leggiStorico, type Allenamento, type StatoStorico } from "../src/storico.ts";
import { pulsanti, testoPulsante } from "./albero.ts";

afterEach(() => vi.unstubAllGlobals());

const corsa: Valori = {
  data: "2026-11-02",
  tipo: "corsa",
  durata: "42",
  distanza: "",
  nota: "",
  saltato: false,
};

const html = (stato: StatoModulo) =>
  renderToStaticMarkup(
    <Modulo stato={stato} onCambia={() => {}} onInvia={() => {}} />,
  );

/** Il tag del campo che ha l'id indicato, come testo HTML. */
const campo = (pagina: string, id: string) =>
  new RegExp(`<(?:input|select|textarea)[^>]*id="${id}"[^>]*>`).exec(pagina)?.[0] ?? "";

test("Scenario: Allenamento salvato", () => {
  const stato = statoDopoRisposta(corsa, { stato: 201 });

  expect(stato.esito).toBe("salvato");
  expect(stato.valori).toEqual(statoIniziale.valori);
  expect(stato.errori).toEqual([]);
});

test("Scenario: Salvataggio non riuscito per un rifiuto", () => {
  const scritti = { ...corsa, durata: "0", nota: "piscina" };
  const errori = [
    { campo: "durata", messaggio: "La durata va da 1 a 600 minuti" },
  ];

  const stato = statoDopoRisposta(scritti, { stato: 400, errori });

  expect(stato.esito).toBe("non-salvato");
  expect(stato.valori).toEqual(scritti);
  expect(stato.errori).toEqual(errori);
});

test("Scenario: Salvataggio non riuscito per un guasto", () => {
  const stato = statoDopoRisposta(corsa, null);

  expect(stato.esito).toBe("non-salvato");
  expect(stato.valori).toEqual(corsa);
  expect(stato.errori).toEqual([]);
});

test("un altro stato HTTP è un salvataggio non riuscito, con i valori conservati", () => {
  const stato = statoDopoRisposta(corsa, { stato: 500 });

  expect(stato.esito).toBe("non-salvato");
  expect(stato.valori).toEqual(corsa);
});

test("Scenario: Apertura del modulo", () => {
  const pagina = html(statoIniziale);

  expect(campo(pagina, "campo-data")).toContain('value=""');
  expect(campo(pagina, "campo-durata")).toContain('value=""');
  expect(campo(pagina, "campo-distanza")).toContain('value=""');
  expect(pagina).toMatch(/<textarea[^>]*id="campo-nota"[^>]*><\/textarea>/);
  // nessun tipo scelto: è selezionata solo la prima voce, vuota
  expect(pagina).toContain('<option value="" selected=""></option>');
  expect(pagina.match(/selected=""/g)).toHaveLength(1);
  expect(campo(pagina, "campo-saltato")).not.toContain("checked");
  expect(pagina).not.toContain("Allenamento");
  expect(pagina).not.toContain("Annulla"); // "Annulla" c'è solo in correzione
  expect(pagina).toContain("<form noValidate");
});

test("il modulo disegnato con lo stato salvato mostra la conferma e campi vuoti", () => {
  const pagina = html(statoDopoRisposta(corsa, { stato: 201 }));

  expect(pagina).toContain('<p role="status">Allenamento registrato</p>');
  expect(campo(pagina, "campo-data")).toContain('value=""');
  expect(campo(pagina, "campo-durata")).toContain('value=""');
  expect(pagina).toContain('<option value="" selected=""></option>');
});

test("il modulo disegnato con lo stato non salvato mostra il messaggio e i valori scritti", () => {
  const scritti = { ...corsa, durata: "0", nota: "piscina" };
  const pagina = html(statoDopoRisposta(scritti, null));

  expect(pagina).toContain('<p role="status">Allenamento non salvato</p>');
  expect(campo(pagina, "campo-data")).toContain('value="2026-11-02"');
  expect(campo(pagina, "campo-durata")).toContain('value="0"');
  expect(pagina).toContain('<option value="corsa" selected="">corsa</option>');
  expect(pagina).toContain(">piscina</textarea>");
});

test("Scenario: Doppio clic", () => {
  const pagina = html({ ...statoIniziale, valori: corsa, invioInCorso: true });

  expect(pagina).toMatch(/<button[^>]*disabled=""[^>]*>Registra<\/button>/);
  // a risposta arrivata il pulsante torna attivo
  expect(html(statoDopoRisposta(corsa, null))).not.toMatch(/<button[^>]*disabled/);
});

test("con «saltato» spuntato gli altri campi restano attivi", () => {
  const pagina = html({
    ...statoIniziale,
    valori: { ...corsa, saltato: true },
  });

  expect(campo(pagina, "campo-saltato")).toContain('checked=""');
  for (const id of ["campo-data", "campo-tipo", "campo-durata", "campo-distanza", "campo-nota"]) {
    expect(campo(pagina, id)).not.toContain("disabled");
  }
  expect(campo(pagina, "campo-durata")).toContain('value="42"');
});

// --- Correggere e cancellare (change correggi-cancella, 3.2, 3.3, 4.1, 4.3, 4.4)

/** L'API vera, su `:memory:`, al posto di `fetch`; `richieste` elenca i metodi arrivati. */
function apiSimulata() {
  const app = creaApp(apriDatabase(":memory:"));
  const richieste: string[] = [];
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const richiesta = new Request(
      new URL(String(input instanceof Request ? input.url : input), "http://tracker"),
      init,
    );
    richieste.push(richiesta.method);
    return app.request(richiesta);
  });
  return { app, richieste };
}

const valori = (parziali: Partial<Valori>): Valori => ({ ...valoriVuoti, ...parziali });
const corsaConDistanza = (distanza: string, nota = "") =>
  valori({ data: "2026-11-02", tipo: "corsa", durata: "42", distanza, nota });

const elenco = async (): Promise<Allenamento[]> => {
  const storico = await leggiStorico();
  return storico.stato === "letto" ? storico.elenco : [];
};

test("Scenario: Correggi su una corsa", async () => {
  apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5", "lungo il fiume"));
  const [riga] = await elenco();

  const pagina = html(statoCorrezione(riga!));

  expect(campo(pagina, "campo-data")).toContain('value="2026-11-02"');
  expect(pagina).toContain('<option value="corsa" selected="">corsa</option>');
  expect(campo(pagina, "campo-durata")).toContain('value="42"');
  expect(campo(pagina, "campo-distanza")).toContain('value="7,5"'); // con la virgola
  expect(pagina).toContain(">lungo il fiume</textarea>");
  expect(campo(pagina, "campo-saltato")).not.toContain("checked");
});

test("Scenario: Correggi su un allenamento saltato", async () => {
  apiSimulata();
  await registraEAggiorna(
    valori({ data: "2026-11-11", tipo: "palestra", saltato: true, nota: "influenza" }),
  );
  const [riga] = await elenco();

  const pagina = html(statoCorrezione(riga!));

  expect(campo(pagina, "campo-data")).toContain('value="2026-11-11"');
  expect(pagina).toContain('<option value="palestra" selected="">palestra</option>');
  expect(campo(pagina, "campo-durata")).toContain('value=""');
  expect(campo(pagina, "campo-distanza")).toContain('value=""');
  expect(pagina).toContain(">influenza</textarea>");
  expect(campo(pagina, "campo-saltato")).toContain('checked=""');
});

test("Scenario: Correzione salvata", async () => {
  apiSimulata();
  await registraEAggiorna(corsaConDistanza("75"));
  const [riga] = await elenco();

  const { modulo } = await correggiEAggiorna(riga!.id, corsaConDistanza("7,5"));
  const pagina = html(modulo);

  expect(pagina).toContain('<p role="status">Allenamento corretto</p>');
  expect(pagina).not.toContain("Allenamento registrato");
  expect(campo(pagina, "campo-data")).toContain('value=""');
  expect(campo(pagina, "campo-durata")).toContain('value=""');
  expect(campo(pagina, "campo-distanza")).toContain('value=""');
  expect(pagina).toContain('<option value="" selected=""></option>');
  expect(modulo.correzione).toBeNull(); // rientra nel modo registrazione
  expect(pagina).not.toContain("Annulla");
});

test("Una correzione non riuscita resta nel modo correzione, con i valori scritti", async () => {
  apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  const [riga] = await elenco();

  const esito = await correggiEAggiorna(riga!.id, { ...corsaConDistanza("7,5"), durata: "0" });

  expect(esito.modulo.esito).toBe("non-salvato");
  expect(esito.modulo.correzione).toBe(riga!.id);
  expect(esito.modulo.valori.durata).toBe("0");
  expect(esito.storico).toBeUndefined(); // nessuna rilettura
  expect(html(esito.modulo)).toContain("Annulla");
});

test("Scenario: Annulla una correzione", async () => {
  const { richieste } = apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  const [riga] = await elenco();
  const inCorrezione = {
    ...statoCorrezione(riga!),
    valori: { ...statoCorrezione(riga!).valori, durata: "45" },
  };
  let nuovo: StatoModulo | undefined;
  const prima = richieste.length;

  const [annulla] = pulsanti(
    <Modulo
      stato={inCorrezione}
      onCambia={() => {}}
      onInvia={() => {}}
      onAnnulla={() => (nuovo = statoIniziale)}
    />,
  ).filter((p) => testoPulsante(p) === "Annulla");
  annulla!.props.onClick?.();

  expect(nuovo).toEqual(statoIniziale);
  expect(html(nuovo!)).toContain('<option value="" selected=""></option>');
  expect(campo(html(nuovo!), "campo-durata")).toContain('value=""');
  expect(richieste.length).toBe(prima); // niente inviato
  expect(await elenco()).toEqual([riga]); // durata 42 e distanza 7,5 come prima
});

test("«Correggi» su un'altra riga sostituisce i valori senza chiedere", async () => {
  apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  await registraEAggiorna(valori({ data: "2026-11-04", tipo: "palestra", durata: "60" }));
  const righe = await elenco();

  const altra = statoCorrezione(righe.find((a) => a.tipo === "palestra")!);

  expect(altra.valori.tipo).toBe("palestra");
  expect(altra.valori.distanza).toBe("");
  expect(altra.correzione).toBe(righe.find((a) => a.tipo === "palestra")!.id);
});

/** Un `window.confirm` finto: ricorda le domande e risponde come gli si dice. */
const conferma = (risposta: boolean) => {
  const domande: string[] = [];
  return { domande, chiedi: (d: string) => (domande.push(d), risposta) };
};

test("Scenario: Cancellazione non confermata", async () => {
  const { richieste } = apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  const prima = await elenco();
  const { domande, chiedi } = conferma(false);
  const inviate = richieste.length;

  const esito = await cancellaEAggiorna(prima[0]!, chiedi);

  expect(domande).toEqual(["Cancellare l'allenamento del 2 novembre 2026?"]);
  expect(esito.esito).toBe("non-confermata");
  expect(richieste.slice(inviate)).not.toContain("DELETE");
  expect(richieste.length).toBe(inviate); // nessuna richiesta, nemmeno di lettura
  expect(await elenco()).toEqual(prima); // la corsa ha gli stessi valori
});

const disegnaStorico = (stato: StatoStorico, nonCancellato: boolean) =>
  renderToStaticMarkup(<Storico stato={stato} nonCancellato={nonCancellato} />);

test("Scenario: Allenamento già cancellato", async () => {
  const { app } = apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  const letta = { stato: "letto", elenco: await elenco() } as const;
  // un'altra scheda cancella la stessa corsa
  await app.request(`/api/allenamenti/${letta.elenco[0]!.id}`, { method: "DELETE" });
  const { chiedi } = conferma(true);

  const esito = await cancellaEAggiorna(letta.elenco[0]!, chiedi);

  expect(esito.esito).toBe("non-cancellato");
  expect(esito.storico).toBeUndefined(); // né rilettura né cambiamenti
  expect(esito.statistiche).toBeUndefined();
  // il messaggio sta nella sezione dello storico, sopra l'elenco
  const nonCancellato = nonCancellatoDopo(false, "cancellazione-fallita");
  const pagina = disegnaStorico(letta, nonCancellato);
  expect(pagina).toContain("Allenamento non cancellato");
  expect(pagina.indexOf("Allenamento non cancellato")).toBeLessThan(pagina.indexOf("<ul>"));
  expect(pagina.indexOf("Allenamento non cancellato")).toBeGreaterThan(pagina.indexOf("<h2"));
  // fino a un'azione riuscita resta, anche aprendo un'altra correzione
  expect(nonCancellatoDopo(nonCancellato, "altro")).toBe(true);
  // sparisce dopo una registrazione, una correzione o una cancellazione salvate
  const registrata = await registraEAggiorna(corsaConDistanza("5"));
  expect(registrata.storico).toBeDefined();
  expect(nonCancellatoDopo(nonCancellato, registrata.storico ? "riuscita" : "altro")).toBe(false);
  const [viva] = await elenco();
  const corretta = await correggiEAggiorna(viva!.id, corsaConDistanza("6"));
  expect(nonCancellatoDopo(true, corretta.storico ? "riuscita" : "altro")).toBe(false);
  const cancellata = await cancellaEAggiorna(viva!, chiedi);
  expect(nonCancellatoDopo(true, cancellata.esito === "cancellato" ? "riuscita" : "altro")).toBe(false);
  expect(disegnaStorico(letta, false)).not.toContain("Allenamento non cancellato");
});

// --- Un invio alla volta (change correggi-anno-e-doppio-invio, 2.3, 2.4, 2.5)

const pulsanteInvioDisabilitato = (stato: StatoModulo) =>
  /<button[^>]*disabled=""[^>]*>Registra<\/button>/.test(html(stato));

test("Scenario: Correggi durante una registrazione in attesa", async () => {
  const { richieste } = apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  const [riga] = await elenco();
  const prima = richieste.length;
  // invio dal modulo e nessuna risposta: l'invio è in corso, come lo scrive App
  const registrazione: StatoModulo = { ...statoIniziale, valori: corsa, invioInCorso: true };

  // "Correggi" su una riga, con lo stato corrente come in App
  const dopoCorreggi = statoCorrezione(riga!, registrazione.invioInCorso);

  expect(dopoCorreggi.correzione).toBe(riga!.id);
  expect(pulsanteInvioDisabilitato(dopoCorreggi)).toBe(true);
  expect(eseguiInvio(dopoCorreggi)).toBeNull(); // un clic non manda nulla
  expect(richieste.length).toBe(prima);
  expect(await elenco()).toHaveLength(1); // nessun secondo allenamento
});

test("Scenario: Annulla durante una correzione in attesa", async () => {
  const { richieste } = apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  const [riga] = await elenco();
  // correzione salvata, nessuna risposta: l'invio è in corso
  const inAttesa: StatoModulo = { ...statoCorrezione(riga!), invioInCorso: true };
  const prima = richieste.length;

  const dopoAnnulla = statoDopoAnnulla(inAttesa);

  expect(dopoAnnulla.correzione).toBeNull();
  expect(pulsanteInvioDisabilitato(dopoAnnulla)).toBe(true);
  expect(eseguiInvio(dopoAnnulla)).toBeNull();
  expect(richieste.length).toBe(prima); // né un POST né un PUT
});

test("Scenario: Cancellazione durante una correzione in attesa", async () => {
  const { richieste } = apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  const [riga] = await elenco();
  const inAttesa: StatoModulo = { ...statoCorrezione(riga!), invioInCorso: true };

  // "Cancella" sulla stessa riga, con conferma, e la cancellazione riesce
  const esito = await cancellaEAggiorna(riga!, () => true);
  const dopoCancella = statoDopoCancellazione(inAttesa, riga!.id);
  const prima = richieste.length;

  expect(esito.esito).toBe("cancellato");
  expect(dopoCancella.correzione).toBeNull();
  expect(pulsanteInvioDisabilitato(dopoCancella)).toBe(true);
  expect(eseguiInvio(dopoCancella)).toBeNull();
  expect(richieste.length).toBe(prima);
});

test("senza invio in corso, l'invio parte", async () => {
  const { richieste } = apiSimulata();

  expect(pulsanteInvioDisabilitato(statoDopoRisposta(corsa, null))).toBe(false);
  await eseguiInvio({ ...statoIniziale, valori: corsa });

  expect(richieste[0]).toBe("POST");
});

test("Cancellare l'allenamento in correzione svuota il modulo; un'altra riga lo lascia", async () => {
  apiSimulata();
  await registraEAggiorna(corsaConDistanza("7,5"));
  await registraEAggiorna(valori({ data: "2026-11-04", tipo: "palestra", durata: "60" }));
  const righe = await elenco();
  const corsa = righe.find((a) => a.tipo === "corsa")!;
  const palestra = righe.find((a) => a.tipo === "palestra")!;
  const inCorrezione = statoCorrezione(corsa);

  // si cancella un'altra riga: la correzione resta
  const altra = await cancellaEAggiorna(palestra, () => true);
  expect(altra.esito).toBe("cancellato");
  expect(statoDopoCancellazione(inCorrezione, palestra.id)).toBe(inCorrezione);

  // si cancella la stessa riga, con conferma: il modulo è vuoto, senza "Annulla"
  const stessa = await cancellaEAggiorna(corsa, () => true);
  expect(stessa.esito).toBe("cancellato");
  const dopo = statoDopoCancellazione(inCorrezione, corsa.id);
  expect(dopo).toEqual(statoIniziale);
  expect(html(dopo)).not.toContain("Annulla");
  expect(campo(html(dopo), "campo-data")).toContain('value=""');
});
