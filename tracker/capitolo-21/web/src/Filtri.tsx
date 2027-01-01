import type { Filtri as ValoriFiltri, FiltroStato } from "./storico.ts";

const TIPI = ["corsa", "bici", "nuoto", "palestra", "altro"];

const STATI: { valore: FiltroStato; testo: string }[] = [
  { valore: "tutti", testo: "tutti" },
  { valore: "svolti", testo: "solo svolti" },
  { valore: "saltati", testo: "solo saltati" },
];

type Props = {
  filtri: ValoriFiltri;
  onCambia?: (filtri: ValoriFiltri) => void;
};

/**
 * I filtri sopra lo storico: ognuno ha un'etichetta visibile collegata al campo
 * (design, decisione 10). Nessun pulsante per azzerarli (decisione 8).
 */
export function Filtri({ filtri, onCambia }: Props) {
  const cambia = (parziali: Partial<ValoriFiltri>) =>
    onCambia?.({ ...filtri, ...parziali });
  return (
    <div role="group" aria-label="Filtri dello storico">
      <div>
        <label htmlFor="filtro-tipo">Tipo</label>
        <select
          id="filtro-tipo"
          value={filtri.tipo}
          onChange={(e) => cambia({ tipo: e.target.value })}
        >
          <option value="">tutti</option>
          {TIPI.map((tipo) => (
            <option key={tipo} value={tipo}>
              {tipo}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filtro-inizio">Data di inizio</label>
        <input
          id="filtro-inizio"
          type="date"
          value={filtri.inizio}
          onChange={(e) => cambia({ inizio: e.target.value })}
        />
      </div>

      <div>
        <label htmlFor="filtro-fine">Data di fine</label>
        <input
          id="filtro-fine"
          type="date"
          value={filtri.fine}
          onChange={(e) => cambia({ fine: e.target.value })}
        />
      </div>

      <div>
        <label htmlFor="filtro-stato">Stato</label>
        <select
          id="filtro-stato"
          value={filtri.stato}
          onChange={(e) => cambia({ stato: e.target.value as FiltroStato })}
        >
          {STATI.map(({ valore, testo }) => (
            <option key={valore} value={valore}>
              {testo}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
