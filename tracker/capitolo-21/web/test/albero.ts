import { isValidElement, type ReactElement, type ReactNode } from "react";

/**
 * Senza DOM nei test: srotola i componenti a funzione senza stato (`Modulo`,
 * `Storico`) fino ai soli elementi HTML, per trovare un pulsante e premerlo.
 */
export function espandi(nodo: ReactNode): ReactNode {
  if (Array.isArray(nodo)) return nodo.map(espandi);
  if (!isValidElement(nodo)) return nodo;
  const elemento = nodo as ReactElement<{ children?: ReactNode }>;
  if (typeof elemento.type === "function") {
    const componente = elemento.type as (props: object) => ReactNode;
    return espandi(componente(elemento.props));
  }
  return { ...elemento, props: { ...elemento.props, children: espandi(elemento.props.children) } };
}

type Pulsante = ReactElement<{
  children?: ReactNode;
  onClick?: () => void;
  type?: string;
  "aria-label"?: string;
}>;

/** Tutti i `<button>` dell'albero, nell'ordine in cui compaiono. */
export function pulsanti(nodo: ReactNode): Pulsante[] {
  const espanso = espandi(nodo);
  const trovati: Pulsante[] = [];
  const visita = (n: ReactNode) => {
    if (Array.isArray(n)) return n.forEach(visita);
    if (typeof n !== "object" || n === null || !("props" in n)) return;
    const el = n as Pulsante;
    if (el.type === "button") trovati.push(el);
    visita(el.props.children);
  };
  visita(espanso);
  return trovati;
}

/** Il testo scritto sul pulsante (non il nome accessibile). */
export const testoPulsante = (p: Pulsante) => String(p.props.children);
