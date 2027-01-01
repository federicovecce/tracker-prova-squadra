import { scriviDistanza, type Allenamento } from "./storico.ts";

/** I valori del modulo, tutti come testo tranne `saltato`: come li scrive chi registra. */
export type Valori = {
  data: string;
  tipo: string;
  durata: string;
  distanza: string;
  nota: string;
  saltato: boolean;
};

export type ErroreCampo = { campo: string; messaggio: string };

export type StatoModulo = {
  valori: Valori;
  /** Vero dal clic su Registra fino alla risposta. */
  invioInCorso: boolean;
  esito: "nessuno" | "salvato" | "corretto" | "non-salvato";
  errori: ErroreCampo[];
  /** L'`id` dell'allenamento in correzione; `null` nel modo registrazione (design, decisione 6). */
  correzione: number | null;
};

/** Quello che serve della risposta dell'API; `null` se non ne è arrivata nessuna. */
export type Risposta =
  | { stato: 200 }
  | { stato: 201 }
  | { stato: 400; errori: ErroreCampo[] }
  | { stato: number }
  | null;

export const MESSAGGIO_SALVATO = "Allenamento registrato";
export const MESSAGGIO_CORRETTO = "Allenamento corretto";
export const MESSAGGIO_NON_SALVATO = "Allenamento non salvato";

export const valoriVuoti: Valori = {
  data: "",
  tipo: "",
  durata: "",
  distanza: "",
  nota: "",
  saltato: false,
};

/** Il modulo all'apertura: tutto vuoto, nel modo registrazione. */
export const statoIniziale: StatoModulo = {
  valori: valoriVuoti,
  invioInCorso: false,
  esito: "nessuno",
  errori: [],
  correzione: null,
};

/**
 * Il modulo di correzione con i valori della riga (design, decisioni 4 e 6).
 * La distanza si scrive con la virgola, come nello storico: "7,5".
 */
export function statoCorrezione(
  a: Allenamento,
  invioInCorso = false,
): StatoModulo {
  return {
    ...statoIniziale,
    invioInCorso,
    correzione: a.id,
    valori: {
      data: a.data,
      tipo: a.tipo,
      durata: a.durata === null ? "" : String(a.durata),
      distanza:
        a.distanza === null ? "" : scriviDistanza(a.distanza).replace(" km", ""),
      nota: a.nota ?? "",
      saltato: a.saltato,
    },
  };
}

/**
 * Lo stato dopo la risposta all'invio dei `valori`. Solo un 201 (registrazione)
 * o un 200 (correzione) è un salvataggio; ogni altro esito, compresa nessuna
 * risposta, non lo è e il modulo resta com'era, nel suo modo.
 */
export function statoDopoRisposta(
  valori: Valori,
  risposta: Risposta,
  correzione: number | null = null,
): StatoModulo {
  if (risposta?.stato === 201) {
    return { ...statoIniziale, esito: "salvato" };
  }
  if (risposta?.stato === 200) {
    return { ...statoIniziale, esito: "corretto" };
  }
  const errori =
    risposta?.stato === 400 && "errori" in risposta ? risposta.errori : [];
  return { valori, invioInCorso: false, esito: "non-salvato", errori, correzione };
}

/**
 * Dopo una cancellazione riuscita: se riguarda l'allenamento in correzione il
 * modulo torna vuoto, come con "Annulla"; altrimenti non cambia (design, decisione 10).
 */
export function statoDopoCancellazione(
  stato: StatoModulo,
  id: number,
): StatoModulo {
  return stato.correzione === id ? statoDopoAnnulla(stato) : stato;
}

/**
 * "Annulla": il modulo torna vuoto, nel modo registrazione. Un invio che non ha
 * ancora risposta resta in corso: il pulsante resta disabilitato fino alla
 * risposta (specifica "Un invio alla volta").
 */
export function statoDopoAnnulla(stato: StatoModulo): StatoModulo {
  return { ...statoIniziale, invioInCorso: stato.invioInCorso };
}
