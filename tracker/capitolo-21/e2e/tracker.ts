import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Una porta libera: se ne apre una sulla 0, si legge quale è e si chiude. */
function portaLibera(): Promise<number> {
  return new Promise((risolvi, rifiuta) => {
    const server = createServer();
    server.once("error", rifiuta);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as { port: number };
      server.close(() => risolvi(port));
    });
  });
}

/** Il tracker vero (`node api/src/server.ts`) su un database in un file temporaneo. */
export class Tracker {
  readonly indirizzo: string;
  private processo: ChildProcess | null = null;

  private constructor(
    private readonly porta: number,
    private readonly cartella: string,
  ) {
    this.indirizzo = `http://127.0.0.1:${porta}`;
  }

  static async crea(): Promise<Tracker> {
    const cartella = mkdtempSync(join(tmpdir(), "tracker-e2e-"));
    const tracker = new Tracker(await portaLibera(), cartella);
    await tracker.avvia();
    return tracker;
  }

  /** Avvia il processo e aspetta che risponda; lo stesso file di database si riapre com'è. */
  async avvia(): Promise<void> {
    const processo = spawn("node", ["api/src/server.ts"], {
      env: {
        ...process.env,
        PORTA_API: String(this.porta),
        TRACKER_DB: join(this.cartella, "tracker.sqlite"),
      },
      stdio: ["ignore", "pipe", "inherit"],
    });
    this.processo = processo;
    await new Promise<void>((risolvi, rifiuta) => {
      processo.once("error", rifiuta);
      processo.once("exit", (codice) =>
        rifiuta(new Error(`Il tracker è uscito all'avvio (codice ${codice})`)),
      );
      processo.stdout!.on("data", (dati: Buffer) => {
        if (dati.toString().includes("Tracker su")) risolvi();
      });
    });
    processo.removeAllListeners("exit");
  }

  /** Ferma il processo e aspetta che sia davvero finito: la porta torna libera. */
  async ferma(): Promise<void> {
    const processo = this.processo;
    if (!processo) return;
    this.processo = null;
    await new Promise<void>((risolvi) => {
      processo.once("exit", () => risolvi());
      processo.kill("SIGTERM");
    });
  }

  /** Ferma il tracker e toglie il database temporaneo. */
  async chiudi(): Promise<void> {
    await this.ferma();
    rmSync(this.cartella, { recursive: true, force: true });
  }
}
