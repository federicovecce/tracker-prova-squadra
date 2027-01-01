import {
  MESSAGGIO_NON_DISPONIBILE,
  MESSAGGIO_NON_SALVATO,
  MESSAGGIO_RAGGIUNTO,
  MESSAGGIO_SALVATO,
  MESSAGGIO_VUOTO,
  scriviObiettivo,
  type StatoModuloObiettivo,
  type StatoObiettivi,
  type ValoriObiettivo,
} from "./obiettivi.ts";

const TIPI = ["corsa", "bici", "nuoto", "palestra", "altro"];
const MISURE = ["minuti", "km"];

type Props = {
  stato: StatoObiettivi;
  modulo: StatoModuloObiettivo;
  onCambia: (valori: ValoriObiettivo) => void;
  onInvia: () => void;
};

/** Gli obiettivi con il loro modulo; durante il caricamento l'elenco non scrive nulla. */
export function Obiettivi({ stato, modulo, onCambia, onInvia }: Props) {
  return (
    <section aria-labelledby="titolo-obiettivi">
      <h2 id="titolo-obiettivi">Obiettivi</h2>
      <Elenco stato={stato} />
      <ModuloObiettivi stato={modulo} onCambia={onCambia} onInvia={onInvia} />
    </section>
  );
}

function Elenco({ stato }: { stato: StatoObiettivi }) {
  if (stato.stato === "non-letto") return null;
  if (stato.stato === "non-disponibile") {
    return <p>{MESSAGGIO_NON_DISPONIBILE}</p>;
  }
  if (stato.elenco.length === 0) return <p>{MESSAGGIO_VUOTO}</p>;
  return (
    <ul>
      {stato.elenco.map((o) => (
        <li key={o.id}>
          {scriviObiettivo(o)}
          {o.raggiunto && <> <strong>{MESSAGGIO_RAGGIUNTO}</strong></>}
        </li>
      ))}
    </ul>
  );
}

type PropsModulo = {
  stato: StatoModuloObiettivo;
  onCambia: (valori: ValoriObiettivo) => void;
  onInvia: () => void;
};

/** Il modulo degli obiettivi: non controlla nulla, lo fa l'API. */
export function ModuloObiettivi({ stato, onCambia, onInvia }: PropsModulo) {
  const { valori } = stato;
  const cambia = (parziale: Partial<ValoriObiettivo>) =>
    onCambia({ ...valori, ...parziale });

  const erroreDi = (campo: string) =>
    stato.errori.find((errore) => errore.campo === campo)?.messaggio;
  const perErrore = (campo: string) =>
    erroreDi(campo)
      ? { "aria-invalid": true, "aria-describedby": `errore-obiettivo-${campo}` }
      : {};
  const testoErrore = (campo: string) => {
    const testo = erroreDi(campo);
    return testo ? <p id={`errore-obiettivo-${campo}`}>{testo}</p> : null;
  };

  const messaggio =
    stato.esito === "salvato"
      ? MESSAGGIO_SALVATO
      : stato.esito === "non-salvato"
        ? MESSAGGIO_NON_SALVATO
        : "";

  return (
    <form
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault();
        onInvia();
      }}
    >
      <p role="status">{messaggio}</p>

      <div>
        <label htmlFor="obiettivo-mese">Mese</label>
        <input
          id="obiettivo-mese"
          type="month"
          value={valori.mese}
          {...perErrore("mese")}
          onChange={(e) => cambia({ mese: e.target.value })}
        />
        {testoErrore("mese")}
      </div>

      <div>
        <label htmlFor="obiettivo-tipo">Tipo</label>
        <select
          id="obiettivo-tipo"
          value={valori.tipo}
          {...perErrore("tipo")}
          onChange={(e) => cambia({ tipo: e.target.value })}
        >
          <option value=""></option>
          {TIPI.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </select>
        {testoErrore("tipo")}
      </div>

      <div>
        <label htmlFor="obiettivo-misura">Misura</label>
        <select
          id="obiettivo-misura"
          value={valori.misura}
          {...perErrore("misura")}
          onChange={(e) => cambia({ misura: e.target.value })}
        >
          <option value=""></option>
          {MISURE.map((misura) => (
            <option key={misura} value={misura}>
              {misura}
            </option>
          ))}
        </select>
        {testoErrore("misura")}
      </div>

      <div>
        <label htmlFor="obiettivo-quantita">Quantità</label>
        <input
          id="obiettivo-quantita"
          type="text"
          inputMode="decimal"
          value={valori.quantita}
          {...perErrore("quantita")}
          onChange={(e) => cambia({ quantita: e.target.value })}
        />
        {testoErrore("quantita")}
      </div>

      <button type="submit" disabled={stato.invioInCorso}>
        Imposta obiettivo
      </button>
    </form>
  );
}
