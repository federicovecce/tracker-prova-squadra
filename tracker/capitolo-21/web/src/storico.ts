// Prova della protezione del ramo: questa riga non cambia il comportamento.
import { api } from "./api.ts";

/** Un allenamento come lo restituisce `GET /api/allenamenti`. */
export type Allenamento = {
  id: number;
  data: string;
  tipo: string;
  saltato: boolean;
  durata: number | null;
  distanza: number | null;
  nota: string | null;
};

/** L'elenco è "non ancora letto", "letto" o "non disponibile" (design, decisione 6). */
export type StatoStorico =
  | { stato: "non-letto" }
  | { stato: "letto"; elenco: Allenamento[] }
  | { stato: "non-disponibile" };

export const MESSAGGIO_VUOTO = "Nessun allenamento registrato";
export const MESSAGGIO_VUOTO_CON_FILTRI = "Nessun allenamento con questi filtri";
export const MESSAGGIO_NON_DISPONIBILE = "Storico non disponibile";

export const MESI = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];

/** `2026-11-02` diventa "2 novembre 2026": senza `Date` né `Intl` (design, decisione 3). */
export function scriviData(data: string): string {
  const [anno, mese, giorno] = data.split("-");
  return `${Number(giorno)} ${MESI[Number(mese) - 1]} ${anno}`;
}

/** `7.5` diventa "7,5 km", `32` diventa "32 km" (design, decisione 4). */
export function scriviDistanza(distanza: number): string {
  return `${String(distanza).replace(".", ",")} km`;
}

/** "42 minuti", al singolare "1 minuto" (design, decisione 7). */
export function scriviDurata(durata: number): string {
  return durata === 1 ? "1 minuto" : `${durata} minuti`;
}

/** I tre valori del filtro "stato". */
export type FiltroStato = "tutti" | "svolti" | "saltati";

/** I filtri dello storico: `""` è "tutti" per il tipo e "nessun limite" per le date. */
export type Filtri = {
  tipo: string;
  inizio: string;
  fine: string;
  stato: FiltroStato;
};

/** Tutto spento: lo storico mostra tutto. */
export const filtriSpenti: Filtri = {
  tipo: "",
  inizio: "",
  fine: "",
  stato: "tutti",
};

/**
 * Tiene gli allenamenti che rispettano tutti i filtri insieme. Le date `AAAA-MM-GG`
 * si confrontano come stringhe, estremi inclusi; inizio dopo fine dà elenco vuoto
 * (design, decisioni 3 e 7).
 */
export function filtra(elenco: Allenamento[], filtri: Filtri): Allenamento[] {
  return elenco.filter(
    (a) =>
      (filtri.tipo === "" || a.tipo === filtri.tipo) &&
      (filtri.inizio === "" || a.data >= filtri.inizio) &&
      (filtri.fine === "" || a.data <= filtri.fine) &&
      (filtri.stato === "tutti" || a.saltato === (filtri.stato === "saltati")),
  );
}

/** Legge l'elenco dall'API; ogni mancata lettura, per qualunque motivo, è "non disponibile". */
export async function leggiStorico(): Promise<StatoStorico> {
  try {
    const risposta = await api.api.allenamenti.$get();
    if (!risposta.ok) return { stato: "non-disponibile" };
    const elenco = (await risposta.json()) as Allenamento[];
    if (!Array.isArray(elenco)) return { stato: "non-disponibile" };
    return { stato: "letto", elenco };
  } catch {
    return { stato: "non-disponibile" };
  }
}
