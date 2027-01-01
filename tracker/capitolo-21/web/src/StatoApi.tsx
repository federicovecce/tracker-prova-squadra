export type Collegamento = "attesa" | "ok" | "errore";

const testi: Record<Collegamento, string> = {
  attesa: "Collegamento all'API in corso",
  ok: "API e database pronti",
  errore: "L'API non risponde",
};

export function StatoApi({ collegamento }: { collegamento: Collegamento }) {
  return <p role="status">{testi[collegamento]}</p>;
}
