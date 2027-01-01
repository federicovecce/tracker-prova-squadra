// Aiuto dei test di prestazioni (change prestazioni-storico). Non è un `*.test.ts`:
// Vitest non lo esegue da solo.
import { allenamenti } from "../src/db/schema.ts";
import type { Db } from "../src/db/connessione.ts";

/** Soglia della specifica: mediana di cinque letture, con 10.000 allenamenti. */
export const SOGLIA_MS = 500;
export const ALLENAMENTI_DA_CREARE = 10_000;

const TIPI = ["corsa", "bici", "nuoto", "palestra", "altro"];
const TIPI_CON_DISTANZA = ["corsa", "bici", "nuoto"];

/** La riga `i`: dati deterministici, nessun numero casuale. */
function riga(i: number) {
  const tipo = TIPI[i % 5] as string;
  const saltato = i % 7 === 6;
  // Una data diversa per riga, dal 1999-01-01 un giorno dopo l'altro (l'ultima è del 2026-05-18).
  const data = new Date(Date.UTC(1999, 0, 1 + i)).toISOString().slice(0, 10);
  return {
    data,
    tipo,
    saltato,
    durata: saltato ? null : 20 + (i % 90),
    distanza:
      !saltato && TIPI_CON_DISTANZA.includes(tipo) ? (500 + (i % 1500)) / 100 : null,
    nota: i % 3 === 0 ? `nota ${i}` : null,
  };
}

/** Scrive `quanti` allenamenti, a gruppi di 1.000, in una sola transazione. */
export function riempi(db: Db, quanti: number) {
  db.transaction((tx) => {
    for (let inizio = 0; inizio < quanti; inizio += 1000) {
      const gruppo = [];
      for (let i = inizio; i < Math.min(inizio + 1000, quanti); i++) gruppo.push(riga(i));
      tx.insert(allenamenti).values(gruppo).run();
    }
  });
}

/** Ciò che le letture devono restituire per le prime `quanti` righe, ricalcolato qui. */
export function attesi(quanti: number) {
  const totali = new Map<string, { sedute: number; minuti: number; centesimi: number; km: boolean }>();
  const date: string[] = [];
  for (let i = 0; i < quanti; i++) {
    const r = riga(i);
    date.push(r.data);
    if (r.saltato) continue;
    const t = totali.get(r.tipo) ?? { sedute: 0, minuti: 0, centesimi: 0, km: false };
    t.sedute += 1;
    t.minuti += r.durata ?? 0;
    if (r.distanza !== null) {
      t.centesimi += Math.round(r.distanza * 100);
      t.km = true;
    }
    totali.set(r.tipo, t);
  }
  const tipi = [...totali.keys()].sort().map((tipo) => {
    const t = totali.get(tipo)!;
    return {
      tipo,
      sedute: t.sedute,
      minuti: t.minuti,
      ...(t.km ? { km: t.centesimi / 100 } : {}),
    };
  });
  return { tipi, dateDecrescenti: date.reverse() };
}

/** Una lettura di riscaldamento, poi cinque letture: mediana dei tempi e ultimo corpo. */
export async function misuraMediana(
  app: { request: (percorso: string) => Response | Promise<Response> },
  percorso: string,
) {
  await (await app.request(percorso)).text();
  const tempi: number[] = [];
  let corpo = "";
  let stato = 0;
  for (let n = 0; n < 5; n++) {
    const inizio = performance.now();
    const risposta = await app.request(percorso);
    corpo = await risposta.text();
    tempi.push(performance.now() - inizio);
    stato = risposta.status;
  }
  const mediana = [...tempi].sort((a, b) => a - b)[2] as number;
  return { mediana, tempi, corpo, stato };
}
