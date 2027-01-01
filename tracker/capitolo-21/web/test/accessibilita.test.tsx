import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Modulo } from "../src/Modulo.tsx";
import { ModuloObiettivi } from "../src/Obiettivi.tsx";
import { statoModuloObiettivoIniziale } from "../src/obiettivi.ts";
import { Storico } from "../src/Storico.tsx";
import { statoDopoRisposta, statoIniziale } from "../src/modulo.ts";

const pagina = renderToStaticMarkup(
  <Modulo stato={statoIniziale} onCambia={() => {}} onInvia={() => {}} />,
);

test("Scenario: Campi del modulo", () => {
  const campi = [
    ["campo-data", "Data"],
    ["campo-tipo", "Tipo"],
    ["campo-durata", "Durata (minuti)"],
    ["campo-distanza", "Distanza (km)"],
    ["campo-nota", "Nota"],
    ["campo-saltato", "Saltato"],
  ];

  for (const [id, testo] of campi) {
    // un <label> con testo visibile, collegato al campo con il suo id
    expect(pagina).toContain(`<label for="${id}">${testo}</label>`);
    expect(pagina).toMatch(new RegExp(`<(input|select|textarea)[^>]*id="${id}"`));
  }
});

test("Scenario: Campi del modulo degli obiettivi", () => {
  const html = renderToStaticMarkup(
    <ModuloObiettivi stato={statoModuloObiettivoIniziale} onCambia={() => {}} onInvia={() => {}} />,
  );
  const campi = [
    ["obiettivo-mese", "Mese"],
    ["obiettivo-tipo", "Tipo"],
    ["obiettivo-misura", "Misura"],
    ["obiettivo-quantita", "Quantità"],
  ];

  for (const [id, testo] of campi) {
    // un <label> con testo visibile, collegato al campo con il suo id: il nome del campo è l'etichetta
    expect(html).toContain(`<label for="${id}">${testo}</label>`);
    expect(html).toMatch(new RegExp(`<(input|select)[^>]*id="${id}"`));
    // nessun nome alternativo che scavalchi l'etichetta
    expect(new RegExp(`<(input|select)[^>]*id="${id}"[^>]*aria-label`).test(html)).toBe(false);
  }
});

test("Scenario: Campi dei filtri", () => {
  const html = renderToStaticMarkup(<Storico stato={{ stato: "letto", elenco: [] }} />);
  const campi = [
    ["filtro-tipo", "Tipo"],
    ["filtro-inizio", "Data di inizio"],
    ["filtro-fine", "Data di fine"],
    ["filtro-stato", "Stato"],
  ];

  for (const [id, testo] of campi) {
    // un <label> con testo visibile, collegato al campo con il suo id: il nome del campo è l'etichetta
    expect(html).toContain(`<label for="${id}">${testo}</label>`);
    expect(html).toMatch(new RegExp(`<(input|select)[^>]*id="${id}"`));
    // nessun nome alternativo che scavalchi l'etichetta
    expect(new RegExp(`<(input|select)[^>]*id="${id}"[^>]*aria-label`).test(html)).toBe(false);
  }
  // nessun pulsante per azzerare i filtri
  expect(html).not.toContain("<button");
});

const corsaSbagliata = {
  data: "2026-11-02",
  tipo: "corsa",
  durata: "0",
  distanza: "",
  nota: "",
  saltato: false,
};

const messaggioDurata = "La durata va da 1 a 600 minuti";

const disegna = (valori: typeof corsaSbagliata, errori: { campo: string; messaggio: string }[]) =>
  renderToStaticMarkup(
    <Modulo
      stato={statoDopoRisposta(valori, { stato: 400, errori })}
      onCambia={() => {}}
      onInvia={() => {}}
    />,
  );

test("Scenario: Durata zero", () => {
  const html = disegna(corsaSbagliata, [{ campo: "durata", messaggio: messaggioDurata }]);

  // il messaggio è scritto, e il campo durata lo indica con aria-describedby
  expect(html).toContain(`<p id="errore-durata">${messaggioDurata}</p>`);
  const durata = /<input[^>]*id="campo-durata"[^>]*>/.exec(html)?.[0] ?? "";
  expect(durata).toContain('aria-describedby="errore-durata"');
  expect(durata).toContain('aria-invalid="true"');
  // gli altri campi non sono segnati come sbagliati
  expect(html.match(/aria-invalid/g)).toHaveLength(1);
});

test("con due campi sbagliati compaiono entrambi i messaggi", () => {
  const html = disegna({ ...corsaSbagliata, tipo: "" }, [
    { campo: "tipo", messaggio: "Il tipo è obbligatorio" },
    { campo: "durata", messaggio: messaggioDurata },
  ]);

  expect(html).toContain('<p id="errore-tipo">Il tipo è obbligatorio</p>');
  expect(html).toContain(`<p id="errore-durata">${messaggioDurata}</p>`);
  expect(/<select[^>]*id="campo-tipo"[^>]*>/.exec(html)?.[0]).toContain(
    'aria-describedby="errore-tipo"',
  );
  expect(/<input[^>]*id="campo-durata"[^>]*>/.exec(html)?.[0]).toContain(
    'aria-describedby="errore-durata"',
  );
});
