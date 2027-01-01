import { scriviDistanza, scriviDurata } from "./storico.ts";
import {
  MESSAGGIO_NON_DISPONIBILE,
  MESSAGGIO_VUOTO,
  scriviSedute,
  type StatoStatistiche,
} from "./statistiche.ts";

/** Disegna le statistiche per lo `stato` ricevuto; durante il caricamento non scrive nulla. */
export function Statistiche({ stato }: { stato: StatoStatistiche }) {
  return (
    <section aria-labelledby="titolo-statistiche">
      <h2 id="titolo-statistiche">Statistiche</h2>
      <Contenuto stato={stato} />
    </section>
  );
}

function Contenuto({ stato }: { stato: StatoStatistiche }) {
  if (stato.stato === "non-letto") return null;
  if (stato.stato === "non-disponibile") {
    return <p>{MESSAGGIO_NON_DISPONIBILE}</p>;
  }
  if (stato.tipi.length === 0) return <p>{MESSAGGIO_VUOTO}</p>;
  return (
    <ul>
      {stato.tipi.map((t) => (
        <li key={t.tipo}>
          {[
            `${t.tipo}: ${scriviSedute(t.sedute)}`,
            scriviDurata(t.minuti),
            ...(t.km === undefined ? [] : [scriviDistanza(t.km)]),
          ].join(", ")}
        </li>
      ))}
    </ul>
  );
}
