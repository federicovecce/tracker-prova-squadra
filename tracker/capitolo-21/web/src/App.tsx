import { useEffect, useState } from "react";
import { api } from "./api.ts";
import { Modulo } from "./Modulo.tsx";
import {
  statoCorrezione,
  statoDopoAnnulla,
  statoDopoCancellazione,
  statoDopoRisposta,
  statoIniziale,
  type ErroreCampo,
  type Risposta,
  type StatoModulo,
  type Valori,
} from "./modulo.ts";
import { StatoApi, type Collegamento } from "./StatoApi.tsx";
import { Obiettivi } from "./Obiettivi.tsx";
import { Statistiche } from "./Statistiche.tsx";
import { Storico } from "./Storico.tsx";
import {
  leggiObiettivi,
  statoDopoRispostaObiettivo,
  statoModuloObiettivoIniziale,
  type StatoModuloObiettivo,
  type StatoObiettivi,
  type ValoriObiettivo,
} from "./obiettivi.ts";
import { leggiStatistiche, type StatoStatistiche } from "./statistiche.ts";
import {
  filtriSpenti,
  leggiStorico,
  scriviData,
  type Allenamento,
  type Filtri,
  type StatoStorico,
} from "./storico.ts";

/** Legge la risposta a un invio: 400 con i suoi errori, altri stati solo il numero. */
async function leggiRisposta(risposta: Response): Promise<Risposta> {
  const stato: number = risposta.status;
  if (stato === 200 || stato === 201) return { stato };
  if (stato === 400) {
    const corpo = (await risposta.json()) as { errori?: ErroreCampo[] };
    return { stato: 400, errori: corpo.errori ?? [] };
  }
  return { stato };
}

/** Invia l'allenamento all'API. Nessuna risposta (rete, tracker chiuso) è `null`. */
async function inviaAllenamento(valori: Valori): Promise<Risposta> {
  try {
    return await leggiRisposta(await api.api.allenamenti.$post({ json: valori }));
  } catch {
    return null;
  }
}

/** Invia la correzione dell'allenamento `id` con `PUT`. */
async function inviaCorrezione(id: number, valori: Valori): Promise<Risposta> {
  try {
    return await leggiRisposta(
      await api.api.allenamenti[":id"].$put({
        param: { id: String(id) },
        json: valori,
      }),
    );
  } catch {
    return null;
  }
}

type Riletti = {
  storico?: StatoStorico;
  statistiche?: StatoStatistiche;
  obiettivi?: StatoObiettivi;
};

/**
 * Rilegge storico, statistiche e obiettivi: l'ordine, i totali e il progresso
 * li decide solo l'API (design, decisione 5).
 */
async function rileggi(): Promise<Riletti> {
  const [storico, statistiche, obiettivi] = await Promise.all([
    leggiStorico(),
    leggiStatistiche(),
    leggiObiettivi(),
  ]);
  return { storico, statistiche, obiettivi };
}

/** Invia l'obiettivo all'API. Nessuna risposta (rete, tracker chiuso) è `null`. */
async function inviaObiettivo(valori: ValoriObiettivo): Promise<Risposta> {
  try {
    return await leggiRisposta(await api.api.obiettivi.$post({ json: valori }));
  } catch {
    return null;
  }
}

/** Imposta un obiettivo e, solo dopo un 200, rilegge gli obiettivi; senza 200 non li tocca. */
export async function impostaEAggiorna(
  valori: ValoriObiettivo,
): Promise<{ modulo: StatoModuloObiettivo; obiettivi?: StatoObiettivi }> {
  const risposta = await inviaObiettivo(valori);
  const modulo = statoDopoRispostaObiettivo(valori, risposta);
  if (risposta?.stato !== 200) return { modulo };
  return { modulo, obiettivi: await leggiObiettivi() };
}

/**
 * Invia l'allenamento e, solo dopo un 201, rilegge lo storico (design,
 * decisione 2) e le statistiche. Senza 201 non si toccano: `storico` e
 * `statistiche` sono `undefined`.
 */
export async function registraEAggiorna(
  valori: Valori,
): Promise<{ modulo: StatoModulo } & Riletti> {
  const risposta = await inviaAllenamento(valori);
  const modulo = statoDopoRisposta(valori, risposta);
  if (risposta?.stato !== 201) return { modulo };
  return { modulo, ...(await rileggi()) };
}

/** Come `registraEAggiorna`, per la correzione dell'allenamento `id`: rilegge solo dopo un 200. */
export async function correggiEAggiorna(
  id: number,
  valori: Valori,
): Promise<{ modulo: StatoModulo } & Riletti> {
  const risposta = await inviaCorrezione(id, valori);
  const modulo = statoDopoRisposta(valori, risposta, id);
  if (risposta?.stato !== 200) return { modulo };
  return { modulo, ...(await rileggi()) };
}

/**
 * Avvia l'invio del modulo, registrazione o correzione. Finché un invio non ha
 * avuto risposta non ne parte un altro: `null`, nessuna richiesta.
 */
export function eseguiInvio(
  stato: StatoModulo,
): ReturnType<typeof registraEAggiorna> | null {
  if (stato.invioInCorso) return null;
  return stato.correzione === null
    ? registraEAggiorna(stato.valori)
    : correggiEAggiorna(stato.correzione, stato.valori);
}

/** Il testo della conferma, con la data della riga scritta come nello storico (design, decisione 7). */
export const domandaCancella = (a: Allenamento) =>
  `Cancellare l'allenamento del ${scriviData(a.data)}?`;

/**
 * Cancella un allenamento dopo la conferma. Senza il sì non parte nessuna
 * richiesta; solo con un 204 si rilegge. Ogni altro esito, anche un 404 o
 * nessuna risposta, è "non cancellato" e non rilegge nulla (design,
 * decisioni 5 e 7).
 */
export async function cancellaEAggiorna(
  a: Allenamento,
  conferma: (domanda: string) => boolean,
): Promise<
  { esito: "non-confermata" | "cancellato" | "non-cancellato" } & Riletti
> {
  if (!conferma(domandaCancella(a))) return { esito: "non-confermata" };
  try {
    const risposta = await api.api.allenamenti[":id"].$delete({
      param: { id: String(a.id) },
    });
    if (risposta.status !== 204) return { esito: "non-cancellato" };
  } catch {
    return { esito: "non-cancellato" };
  }
  return { esito: "cancellato", ...(await rileggi()) };
}

/**
 * "Allenamento non cancellato" resta fino alla prossima azione riuscita
 * (registrazione, correzione o cancellazione salvata), anche se si apre
 * un'altra correzione (design, decisione 9).
 */
export function nonCancellatoDopo(
  corrente: boolean,
  azione: "riuscita" | "cancellazione-fallita" | "altro",
): boolean {
  if (azione === "riuscita") return false;
  if (azione === "cancellazione-fallita") return true;
  return corrente;
}

export function App() {
  const [collegamento, setCollegamento] = useState<Collegamento>("attesa");
  const [modulo, setModulo] = useState<StatoModulo>(statoIniziale);
  const [storico, setStorico] = useState<StatoStorico>({ stato: "non-letto" });
  const [statistiche, setStatistiche] = useState<StatoStatistiche>({
    stato: "non-letto",
  });
  const [obiettivi, setObiettivi] = useState<StatoObiettivi>({
    stato: "non-letto",
  });
  const [moduloObiettivo, setModuloObiettivo] = useState<StatoModuloObiettivo>(
    statoModuloObiettivoIniziale,
  );
  // "Allenamento non cancellato": resta fino alla prossima azione riuscita (design, decisione 9).
  const [nonCancellato, setNonCancellato] = useState(false);
  // I filtri dello storico: solo in memoria, spenti a ogni caricamento, mai azzerati da un salvataggio.
  const [filtri, setFiltri] = useState<Filtri>(filtriSpenti);

  useEffect(() => {
    api.api.stato
      .$get()
      .then(async (risposta) => {
        if (!risposta.ok) throw new Error(`Stato ${risposta.status}`);
        const stato = await risposta.json();
        setCollegamento(stato.database);
      })
      .catch(() => setCollegamento("errore"));
    leggiStorico().then(setStorico);
    leggiStatistiche().then(setStatistiche);
    leggiObiettivi().then(setObiettivi);
  }, []);

  async function invia() {
    const invio = eseguiInvio(modulo);
    if (!invio) return;
    const { valori, correzione } = modulo;
    // Ogni invio sostituisce i messaggi del precedente.
    setModulo({
      valori,
      invioInCorso: true,
      esito: "nessuno",
      errori: [],
      correzione,
    });
    const esito = await invio;
    setModulo(esito.modulo);
    if (esito.storico) {
      setStorico(esito.storico);
      setNonCancellato((n) => nonCancellatoDopo(n, "riuscita"));
    }
    if (esito.statistiche) setStatistiche(esito.statistiche);
    if (esito.obiettivi) setObiettivi(esito.obiettivi);
  }

  async function impostaObiettivo() {
    if (moduloObiettivo.invioInCorso) return;
    const { valori } = moduloObiettivo;
    setModuloObiettivo({
      valori,
      invioInCorso: true,
      esito: "nessuno",
      errori: [],
    });
    const esito = await impostaEAggiorna(valori);
    setModuloObiettivo(esito.modulo);
    if (esito.obiettivi) setObiettivi(esito.obiettivi);
  }

  async function cancella(a: Allenamento) {
    const esito = await cancellaEAggiorna(a, (domanda) =>
      window.confirm(domanda),
    );
    if (esito.esito === "non-confermata") return;
    if (esito.esito === "non-cancellato") {
      setNonCancellato((n) => nonCancellatoDopo(n, "cancellazione-fallita"));
      return;
    }
    setNonCancellato((n) => nonCancellatoDopo(n, "riuscita"));
    setModulo((corrente) => statoDopoCancellazione(corrente, a.id));
    if (esito.storico) setStorico(esito.storico);
    if (esito.statistiche) setStatistiche(esito.statistiche);
    if (esito.obiettivi) setObiettivi(esito.obiettivi);
  }

  return (
    <main>
      <h1>Tracker</h1>
      <StatoApi collegamento={collegamento} />
      <Modulo
        stato={modulo}
        onCambia={(valori) => setModulo({ ...modulo, valori })}
        onInvia={invia}
        onAnnulla={() => setModulo(statoDopoAnnulla)}
      />
      <Storico
        stato={storico}
        nonCancellato={nonCancellato}
        filtri={filtri}
        onCambiaFiltri={setFiltri}
        onCorreggi={(a) =>
          setModulo((corrente) => statoCorrezione(a, corrente.invioInCorso))
        }
        onCancella={cancella}
      />
      <Statistiche stato={statistiche} />
      <Obiettivi
        stato={obiettivi}
        modulo={moduloObiettivo}
        onCambia={(valori) => setModuloObiettivo({ ...moduloObiettivo, valori })}
        onInvia={impostaObiettivo}
      />
    </main>
  );
}
