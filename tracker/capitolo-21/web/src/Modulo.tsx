import {
  MESSAGGIO_CORRETTO,
  MESSAGGIO_NON_SALVATO,
  MESSAGGIO_SALVATO,
  type StatoModulo,
  type Valori,
} from "./modulo.ts";

const TIPI = ["corsa", "bici", "nuoto", "palestra", "altro"];

type Props = {
  stato: StatoModulo;
  onCambia: (valori: Valori) => void;
  onInvia: () => void;
  /** Riporta il modulo vuoto senza inviare; il pulsante compare solo in correzione. */
  onAnnulla?: () => void;
};

/** Disegna il modulo di registrazione per lo `stato` ricevuto: non controlla nulla, lo fa l'API. */
export function Modulo({ stato, onCambia, onInvia, onAnnulla }: Props) {
  const { valori } = stato;
  const cambia = (parziale: Partial<Valori>) =>
    onCambia({ ...valori, ...parziale });

  const erroreDi = (campo: string) =>
    stato.errori.find((errore) => errore.campo === campo)?.messaggio;
  // Attributi di un campo sbagliato: lo collegano al messaggio scritto sotto.
  const perErrore = (campo: string) =>
    erroreDi(campo)
      ? { "aria-invalid": true, "aria-describedby": `errore-${campo}` }
      : {};
  const testoErrore = (campo: string) => {
    const testo = erroreDi(campo);
    return testo ? <p id={`errore-${campo}`}>{testo}</p> : null;
  };

  const messaggio =
    stato.esito === "salvato"
      ? MESSAGGIO_SALVATO
      : stato.esito === "corretto"
        ? MESSAGGIO_CORRETTO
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
        <label htmlFor="campo-data">Data</label>
        <input
          id="campo-data"
          type="date"
          value={valori.data}
          {...perErrore("data")}
          onChange={(e) => cambia({ data: e.target.value })}
        />
        {testoErrore("data")}
      </div>

      <div>
        <label htmlFor="campo-tipo">Tipo</label>
        <select
          id="campo-tipo"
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
        <label htmlFor="campo-durata">Durata (minuti)</label>
        <input
          id="campo-durata"
          type="text"
          inputMode="numeric"
          value={valori.durata}
          {...perErrore("durata")}
          onChange={(e) => cambia({ durata: e.target.value })}
        />
        {testoErrore("durata")}
      </div>

      <div>
        <label htmlFor="campo-distanza">Distanza (km)</label>
        <input
          id="campo-distanza"
          type="text"
          inputMode="decimal"
          value={valori.distanza}
          {...perErrore("distanza")}
          onChange={(e) => cambia({ distanza: e.target.value })}
        />
        {testoErrore("distanza")}
      </div>

      <div>
        <label htmlFor="campo-nota">Nota</label>
        <textarea
          id="campo-nota"
          value={valori.nota}
          onChange={(e) => cambia({ nota: e.target.value })}
        />
      </div>

      <div>
        <input
          id="campo-saltato"
          type="checkbox"
          checked={valori.saltato}
          onChange={(e) => cambia({ saltato: e.target.checked })}
        />
        <label htmlFor="campo-saltato">Saltato</label>
      </div>

      <button type="submit" disabled={stato.invioInCorso}>
        Registra
      </button>
      {stato.correzione !== null && (
        <button type="button" onClick={() => onAnnulla?.()}>
          Annulla
        </button>
      )}
    </form>
  );
}
