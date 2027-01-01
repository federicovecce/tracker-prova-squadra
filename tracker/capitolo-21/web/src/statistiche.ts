import { api } from "./api.ts";

/** Il totale di un tipo come lo restituisce `GET /api/statistiche`; `km` manca senza distanze. */
export type TotaleTipo = {
  tipo: string;
  sedute: number;
  minuti: number;
  km?: number;
};

/** Le statistiche sono "non ancora lette", "lette" o "non disponibili" (design, decisione 5). */
export type StatoStatistiche =
  | { stato: "non-letto" }
  | { stato: "letto"; tipi: TotaleTipo[] }
  | { stato: "non-disponibile" };

export const MESSAGGIO_VUOTO = "Nessun allenamento svolto";
export const MESSAGGIO_NON_DISPONIBILE = "Statistiche non disponibili";

/** "2 sedute", al singolare "1 seduta" (design, decisione 6). */
export function scriviSedute(sedute: number): string {
  return sedute === 1 ? "1 seduta" : `${sedute} sedute`;
}

/** Legge le statistiche dall'API; ogni mancata lettura, per qualunque motivo, è "non disponibile". */
export async function leggiStatistiche(): Promise<StatoStatistiche> {
  try {
    const risposta = await api.api.statistiche.$get();
    if (!risposta.ok) return { stato: "non-disponibile" };
    const corpo = (await risposta.json()) as { tipi?: TotaleTipo[] };
    if (!Array.isArray(corpo.tipi)) return { stato: "non-disponibile" };
    return { stato: "letto", tipi: corpo.tipi };
  } catch {
    return { stato: "non-disponibile" };
  }
}
