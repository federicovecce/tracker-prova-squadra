import { api } from "./api.ts";
import type { ErroreCampo, Risposta } from "./modulo.ts";
import { MESI, scriviDistanza } from "./storico.ts";

/** Un obiettivo come lo restituisce `GET /api/obiettivi`: progresso e "raggiunto" li calcola l'API. */
export type Obiettivo = {
  id: number;
  mese: string;
  tipo: string;
  misura: string;
  quantita: number;
  progresso: number;
  raggiunto: boolean;
};

/** Gli obiettivi sono "non ancora letti", "letti" o "non disponibili", come le statistiche. */
export type StatoObiettivi =
  | { stato: "non-letto" }
  | { stato: "letto"; elenco: Obiettivo[] }
  | { stato: "non-disponibile" };

export const MESSAGGIO_VUOTO = "Nessun obiettivo";
export const MESSAGGIO_NON_DISPONIBILE = "Obiettivi non disponibili";
export const MESSAGGIO_RAGGIUNTO = "Obiettivo raggiunto";
export const MESSAGGIO_SALVATO = "Obiettivo salvato";
export const MESSAGGIO_NON_SALVATO = "Obiettivo non salvato";

/** `2026-11` diventa "novembre 2026" (design, decisione 8). */
export function scriviMese(mese: string): string {
  const [anno, numero] = mese.split("-");
  return `${MESI[Number(numero) - 1]} ${anno}`;
}

/** I km come nelle statistiche (virgola, senza zeri aggiunti), senza l'unità. */
const numeroKm = (km: number) => scriviDistanza(km).replace(" km", "");

/** "corsa, novembre 2026: 32,5 di 50 km" oppure "palestra, novembre 2026: 90 di 150 minuti". */
export function scriviObiettivo(o: Obiettivo): string {
  const intestazione = `${o.tipo}, ${scriviMese(o.mese)}`;
  return o.misura === "km"
    ? `${intestazione}: ${numeroKm(o.progresso)} di ${numeroKm(o.quantita)} km`
    : `${intestazione}: ${o.progresso} di ${o.quantita} minuti`;
}

/** Legge gli obiettivi dall'API; ogni mancata lettura, per qualunque motivo, è "non disponibile". */
export async function leggiObiettivi(): Promise<StatoObiettivi> {
  try {
    const risposta = await api.api.obiettivi.$get();
    if (!risposta.ok) return { stato: "non-disponibile" };
    const corpo = (await risposta.json()) as unknown;
    if (!Array.isArray(corpo)) return { stato: "non-disponibile" };
    return { stato: "letto", elenco: corpo as Obiettivo[] };
  } catch {
    return { stato: "non-disponibile" };
  }
}

/** I valori del modulo degli obiettivi, tutti come testo: come li scrive chi li imposta. */
export type ValoriObiettivo = {
  mese: string;
  tipo: string;
  misura: string;
  quantita: string;
};

export type StatoModuloObiettivo = {
  valori: ValoriObiettivo;
  /** Vero dal clic su Imposta fino alla risposta. */
  invioInCorso: boolean;
  esito: "nessuno" | "salvato" | "non-salvato";
  errori: ErroreCampo[];
};

export const valoriObiettivoVuoti: ValoriObiettivo = {
  mese: "",
  tipo: "",
  misura: "",
  quantita: "",
};

/** Il modulo all'apertura, e dopo un salvataggio riuscito: tutto vuoto. */
export const statoModuloObiettivoIniziale: StatoModuloObiettivo = {
  valori: valoriObiettivoVuoti,
  invioInCorso: false,
  esito: "nessuno",
  errori: [],
};

/**
 * Lo stato dopo la risposta all'invio dei `valori`. Solo un 200 è un salvataggio,
 * anche quando l'obiettivo ne sostituisce un altro: il modulo torna vuoto.
 * Ogni altro esito, compresa nessuna risposta, lascia i valori scritti; un 400
 * porta gli errori sui campi, un guasto nessun errore (design, decisione 8).
 */
export function statoDopoRispostaObiettivo(
  valori: ValoriObiettivo,
  risposta: Risposta,
): StatoModuloObiettivo {
  if (risposta?.stato === 200) {
    return { ...statoModuloObiettivoIniziale, esito: "salvato" };
  }
  const errori =
    risposta?.stato === 400 && "errori" in risposta ? risposta.errori : [];
  return { valori, invioInCorso: false, esito: "non-salvato", errori };
}
