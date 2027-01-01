import { Filtri } from "./Filtri.tsx";
import {
  filtra,
  filtriSpenti,
  MESSAGGIO_NON_DISPONIBILE,
  MESSAGGIO_VUOTO,
  MESSAGGIO_VUOTO_CON_FILTRI,
  scriviData,
  scriviDistanza,
  scriviDurata,
  type Allenamento,
  type Filtri as ValoriFiltri,
  type StatoStorico,
} from "./storico.ts";

export const MESSAGGIO_NON_CANCELLATO = "Allenamento non cancellato";

type Props = {
  stato: StatoStorico;
  /** Vero dopo una cancellazione non riuscita: il messaggio sta sopra l'elenco (design, decisione 9). */
  nonCancellato?: boolean;
  /** I filtri attivi; il loro stato sta in `App` (design, decisione 6). */
  filtri?: ValoriFiltri;
  onCambiaFiltri?: (filtri: ValoriFiltri) => void;
  onCorreggi?: (allenamento: Allenamento) => void;
  onCancella?: (allenamento: Allenamento) => void;
};

/** Disegna i filtri e lo storico per lo `stato` ricevuto; durante il caricamento non scrive nulla sotto i filtri. */
export function Storico({
  stato,
  nonCancellato = false,
  filtri = filtriSpenti,
  onCambiaFiltri,
  onCorreggi,
  onCancella,
}: Props) {
  return (
    <section aria-labelledby="titolo-storico">
      <h2 id="titolo-storico">Storico</h2>
      <Filtri filtri={filtri} onCambia={onCambiaFiltri} />
      {nonCancellato && <p role="status">{MESSAGGIO_NON_CANCELLATO}</p>}
      <Contenuto
        stato={stato}
        filtri={filtri}
        onCorreggi={onCorreggi}
        onCancella={onCancella}
      />
    </section>
  );
}

const ARTICOLI: Record<string, string> = {
  corsa: "la corsa",
  bici: "la bici",
  nuoto: "il nuoto",
  palestra: "la palestra",
  altro: "altro",
};

/** "la corsa del 2 novembre 2026": il nome accessibile dei pulsanti (design, decisione 8). */
const dellAllenamento = (a: Allenamento) =>
  `${ARTICOLI[a.tipo] ?? a.tipo} del ${scriviData(a.data)}`;

function Contenuto({
  stato,
  filtri = filtriSpenti,
  onCorreggi,
  onCancella,
}: Pick<Props, "stato" | "filtri" | "onCorreggi" | "onCancella">) {
  if (stato.stato === "non-letto") return null;
  if (stato.stato === "non-disponibile") {
    return <p>{MESSAGGIO_NON_DISPONIBILE}</p>;
  }
  // Il messaggio dipende dall'elenco letto, non da quello filtrato (design, decisione 4).
  if (stato.elenco.length === 0) return <p>{MESSAGGIO_VUOTO}</p>;
  const visibili = filtra(stato.elenco, filtri);
  if (visibili.length === 0) return <p>{MESSAGGIO_VUOTO_CON_FILTRI}</p>;
  return (
    <ul>
      {visibili.map((a) => (
        <li key={a.id}>
          <span>{scriviData(a.data)}</span> <span>{a.tipo}</span>{" "}
          <span>
            {a.saltato || a.durata === null ? "saltato" : scriviDurata(a.durata)}
          </span>
          {a.distanza !== null && (
            <>
              {" "}
              <span>{scriviDistanza(a.distanza)}</span>
            </>
          )}
          {a.nota !== null && (
            <>
              {" "}
              <span>{a.nota}</span>
            </>
          )}{" "}
          <button
            type="button"
            data-id={a.id}
            aria-label={`Correggi ${dellAllenamento(a)}`}
            onClick={() => onCorreggi?.(a)}
          >
            Correggi
          </button>{" "}
          <button
            type="button"
            data-id={a.id}
            aria-label={`Cancella ${dellAllenamento(a)}`}
            onClick={() => onCancella?.(a)}
          >
            Cancella
          </button>
        </li>
      ))}
    </ul>
  );
}
